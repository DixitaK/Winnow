import {test} from 'node:test'
import assert from 'node:assert/strict'
import {selectApp,setLimit,setOptIn,initial,pick,linkInfo,complete,nudge} from '../src/model.mjs'
test('changing intention changes the recommendation within the same budget',()=>{
 const s=initial()
 assert.equal(pick(s).minutes,8)
 assert.equal(pick({...s,goal:'Unwind'}).minutes,5)
 assert.equal(pick({...s,minutes:5}).minutes,4)
 assert.equal(pick({...s,goal:'Create',minutes:5}),undefined)
})
test('a real link wins over samples, and newest wins equal times',()=>{
 const s=initial()
 s.items.push(...[6,7].map(id=>({id,goal:'Learn',minutes:3,createdAt:id})))
 assert.equal(pick(s).id,7)
})
test('reflection is dated and completion is idempotent',()=>{
 const s=initial(),id=pick(s).id
 const next=complete(s,id,'Yes','One insight',123)
 assert.notEqual(pick(next).id,id)
 assert.equal(next.diary[0].finished,123)
 assert.equal(next.diary[0].reflection,'One insight')
 assert.equal(complete(next,id,'No',''),next)
 assert.equal(s.diary.length,0)
})
test('detect platforms by domain, not substrings',()=>{
 for(const [domain,expected] of Object.entries({'m.facebook.com':'Facebook','instagram.com':'Instagram','youtu.be':'YouTube','www.youtube.com':'YouTube','instagram.com.example.org':'instagram.com.example.org'}))
   assert.equal(linkInfo('https://'+domain+'/a').source,expected)
})
test('reject executable schemes and URLs containing credentials',()=>{
 for(const value of ['javascript:alert(1)','file:///test','https://user@example.com','invalid'])assert.throws(()=>linkInfo(value))
})
test('reminder preview handles a queue without matches',()=>{
 const s=initial()
 assert.ok(nudge(s).includes(pick(s).title))
 assert.match(nudge({...s,items:[]}),/pause/)
})

test('app reminders are off by default and keep independent limits',()=>{
 let s=initial()
 assert.ok(!s.optedIn.Instagram)
 s=setOptIn(setLimit(s,10),true)
 s=selectApp(s,'YouTube')
 assert.ok(!s.optedIn.YouTube)
 s=setOptIn(setLimit(s,30),true)
 s=setOptIn(setLimit(selectApp(s,'Facebook'),60),true)
 assert.equal(selectApp(s,'Instagram').limit,10)
 assert.equal(selectApp(s,'YouTube').limit,30)
 assert.equal(selectApp(s,'Facebook').limit,60)
 s=setOptIn(s,false)
 assert.equal(s.optedIn.Facebook,false)
 assert.ok(s.optedIn.YouTube)
 assert.equal(selectApp(s,'Other social app').limit,20)
})
