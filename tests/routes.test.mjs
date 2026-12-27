import test from 'node:test'
import assert from 'node:assert/strict'
import * as items from '../app/api/items/route.js'
import * as goals from '../app/api/goals/route.js'
import * as item from '../app/api/items/[id]/route.js'
import * as recommend from '../app/api/recommend/route.js'

const endpoint = process.env.API_BASE_URL || 'http://localhost:4000'
for (const [fn,method,path,status] of [
  [items.GET,'GET','/items',200],
  [items.POST,'POST','/items',201],
  [goals.GET,'GET','/goals',200],
  [goals.POST,'POST','/goals',409],
  [item.PATCH,'PATCH','/items/a%2Fb',400],
  [item.DELETE,'DELETE','/items/a%2Fb',404],
  [recommend.GET,'GET','/recommend?time=5&intention=learn',200],
]) {
  test(method+' '+path+' forwards its request and preserves the upstream response', async t=>{
    const payload={title:'Test pick',completed:true}
    const body=['POST','PATCH'].includes(method)?JSON.stringify(payload):undefined
    const response={status,ok:status<400}
    const request=new Request('http://localhost/api'+path,{method,body})
    const mock=t.mock.method(globalThis,'fetch',async()=>Response.json(response,{status}))
    const result=await fn(request,{params:Promise.resolve({id:'a/b'})})
    assert.equal(mock.mock.callCount(),1)
    const [url,options]=mock.mock.calls[0].arguments
    assert.equal(url,endpoint+path)
    assert.equal(options.method||'GET',method)
    assert.equal(options.body,body)
    if(method==='GET') assert.equal(options.cache,'no-store')
    assert.equal(result.status,status)
    assert.deepEqual(await result.json(),response)
  })
}
