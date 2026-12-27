import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,complete,pick,recommendation,weekReport} from '../src/model.mjs'
const now=new Date(2026,11,27,12)
function log(spent,rating='Yes',other={}){
  return {goal:'Learn',source:'YouTube',spent,rating,finished:+now,...other}
}
test('ROI weights rated minutes and separately reports coverage',()=>{
  const w=weekReport([log(15),log(3,'Somewhat'),log(2,'No'),log(40,'Unrated')],0,now)
  assert.equal(w.roi,75)
  assert.equal(w.coverage,33)
  assert.equal(w.byGoal.Learn,60)
  assert.equal(w.rated,20)
  assert.equal(w.byRating.Somewhat,3)
})
test('samples and estimates never affect results',()=>{
  const w=weekReport([log(10,'Yes',{example:true}),log(undefined,'No',{minutes:10})],0,now)
  assert.equal(w.roi,null)
  assert.equal(w.coverage,null)
  assert.equal(w.missing,1)
  assert.equal(w.count,1)
})
test('no rating and zero worthwhile time are distinct',()=>{
  assert.equal(weekReport([log(3,'Unrated')],0,now).roi,null)
  assert.equal(weekReport([log(3,'No')],0,now).roi,0)
})
test('week starts at local Monday and handles year rollover',()=>{
  const monday=new Date(2027,0,4)
  const entries=[log(2,'Yes',{finished:+monday}),log(4,'No',{finished:+monday-1})]
  assert.equal(weekReport(entries,0,monday).roi,100)
  assert.equal(weekReport(entries,-1,monday).roi,0)
  assert.equal(weekReport(entries,0,monday).logged,2)
})
test('adaptive preference respects time, intention, examples and opt-out',()=>{
  const s=initial()
  s.items=[{source:'YouTube',minutes:4,goal:'Learn',id:10},{source:'Medium',minutes:8,goal:'Learn',id:11},
   {source:'YouTube',minutes:10,goal:'Connect',id:12},{source:'YouTube',minutes:12,goal:'Learn',id:13}]
  assert.equal(pick(s).id,11)
  s.diary=[log(5)]
  assert.equal(pick(s).id,10)
  assert.equal(recommendation(s).influenced,true)
  assert.equal(pick({...s,adapt:false}).id,11)
  for(const ignored of [{example:true},{goal:'Create'},{rating:'Unrated'}]){
    assert.equal(pick({...s,diary:[log(5,'Yes',ignored)]}).id,11)
  }
  assert.equal(pick({...s,diary:[log(5,'No',{source:'Medium'})]}).id,10)
})
test('rating requires a choice and confirmed time stays distinct from estimate',()=>{
  const s=initial()
  assert.equal(complete(s,0,'','',+now,3),s)
  assert.equal(complete(s,0,'Yes','',+now,-1),s)
  const next=complete(s,0,'Unrated','',+now,3)
  assert.equal(next.diary[0].minutes,8)
  assert.equal(next.diary[0].spent,3)
})
