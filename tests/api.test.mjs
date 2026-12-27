import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'node:http'

test('Node queue API with isolated data and an in-process HTTP server',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'winnow-test-'))
  const original=process.env.DATA_DIR
  process.env.DATA_DIR=dir
  t.after(async()=>{
    if(original===undefined) delete process.env.DATA_DIR
    else process.env.DATA_DIR=original
    await rm(dir,{recursive:true,force:true})
  })
  // Capture the server without exposing the application on a network interface.
  const prototype=Object.getPrototypeOf(createServer())
  let api
  const listen=t.mock.method(prototype,'listen',function(){api=this;return this})
  try{await import('../services/api/server.mjs')}finally{listen.mock.restore()}
  assert.ok(api)
  async function request(path,method='GET',body){
    const req={url:path,method,headers:{host:'localhost'},async *[Symbol.asyncIterator](){
      if(body!==undefined)yield Buffer.from(JSON.stringify(body))
    }}
    return new Promise((resolve,reject)=>{
      let status
      const res={writeHead(s){status=s},end(buf){try{resolve([status,JSON.parse(buf)])}catch(e){reject(e)}}}
      api.emit('request',req,res)
    })
  }
  await t.test('seed data and health',async()=>{
    assert.deepEqual(await request('/health'),[200,{ok:true}])
    assert.equal((await request('/items'))[1].length,6)
  })
  const draft={title:'Short video',url:'https://youtu.be/example',minutes:5,goal:'learn'}
  await t.test('reject missing titles, invalid goals and unsupported durations',async()=>{
    for(const invalid of [{title:''},{goal:'no-goal'},{minutes:17}])assert.equal((await request('/items','POST',{...draft,...invalid}))[0],400)
  })
  await t.test('reject duplicate intentions regardless of case',async()=>{
    assert.equal((await request('/goals','POST',{label:'LeArN'}))[0],409)
  })
  await t.test('create, complete, restore and delete',async()=>{
    const [status,entry]=await request('/items','POST',draft)
    assert.equal(status,201)
    assert.equal(entry.source,'YOUTUBE')
    const path='/items/'+entry.id
    for(const completed of [true,false]){
      assert.equal((await request(path,'PATCH',{completed}))[1].completed,completed)
      assert.equal((await request('/items'))[1][0].completed,completed)
    }
    assert.equal((await request(path,'DELETE'))[0],200)
    assert.equal((await request(path,'DELETE'))[0],404)
  })
  await t.test('pass the queue and selected intention to the matcher',async t=>{
    const proxy=t.mock.method(globalThis,'fetch',async()=>Response.json({item:null,reason:'test'}))
    assert.equal((await request('/recommend?time=10&intention=learn'))[0],200)
    const [url,init]=proxy.mock.calls[0].arguments
    assert.equal(new URL(url).searchParams.get('intention'),'learn')
    assert.equal(new URL(url).searchParams.get('time'),'10')
    assert.equal(JSON.parse(init.body).items.length,6)
  })
})
