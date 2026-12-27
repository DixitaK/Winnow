import React,{useState} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {goals,weekReport} from './model.mjs'

const date=d=>d.toLocaleDateString('en',{month:'short',day:'numeric'})
function example(now){
  return [['Learn','Yes',15],['Unwind','Somewhat',3],['Connect','No',2],['Create','Unrated',40]]
    .map(([goal,rating,spent])=>({goal,rating,spent,finished:+now}))
}
export function Week({s,nav}){
  const [offset,move]=useState(0),[sample,demo]=useState(false)
  const now=new Date()
  const diary=sample?example(now):s.diary
  const w=weekReport(diary,sample?0:offset,now)
  const prev=weekReport(diary,offset-1,now)
  const diff=w.roi!==null&&prev.roi!==null?w.roi-prev.roi:null
  const parts=[['Yes',w.byRating.Yes],['Somewhat',w.byRating.Somewhat],['No',w.byRating.No],['Unrated',w.logged-w.rated]]
  return <>
    <div className="kicker">{sample?'Illustrative data only':'Your content diary'}</div>
    <h1>Weekly report</h1>
    <div className="line">
      <button className="circle" aria-label="Previous week" disabled={sample} onClick={()=>move(offset-1)}><ArrowLeft size={18}/></button>
      <strong>{date(w.start)} – {date(new Date(+w.end-1))} · {w.start.getFullYear()}</strong>
      <button className="circle" aria-label="Next week" disabled={sample||offset===0} onClick={()=>move(offset+1)}><ArrowRight size={18}/></button>
    </div>
    <section className="panel report" aria-live="polite">
      <div className="kicker">{sample?'Example · ':''}Attention ROI</div>
      {w.roi===null?<><h2>No rated minutes</h2><p>Finish a real pick and log how long you spent. Samples stay out of your report.</p></>:<>
        <div className="score">{w.roi}%</div>
        <strong>{w.byRating.Yes} of {w.rated} rated minutes felt worthwhile.</strong>
        <p>{diff===null?'No comparison available for the prior week.':(diff>0?'+':'')+diff+' percentage points vs. prior week'}</p>
      </>}
      {w.logged>0&&<>
        <div className="stack" aria-hidden="true">{parts.map(([name,n],i)=><span key={name} className={'part p'+i} style={{width:n/w.logged*100+'%'}}/>)}</div>
        <div className="split">{parts.map(([name,n],i)=><div key={name}><i className={'part p'+i}/>{name} · {n}m</div>)}</div>
        <p>Rating coverage · {w.coverage}% ({w.rated} of {w.logged} logged minutes)</p>
      </>}
      <small>Only “Yes” minutes count toward ROI. Coverage uses your logged time. It does not measure all phone activity.</small>
      {w.missing>0&&<p>{w.missing} entries without confirmed time excluded.</p>}
    </section>
    {w.logged>0&&<section className="breakdown"><h2>Time by intention</h2>
      {goals.map(g=><div className="goalbar" key={g}><span>{g}</span><div><i style={{width:w.byGoal[g]/w.logged*100+'%'}}/></div><b>{w.byGoal[g]}m</b></div>)}
      <small>{w.count} diary entries · {w.logged} minutes logged</small></section>}
    <button className="text" onClick={()=>demo(!sample)}>{sample?'Back to my report':'Explore a sample week'}</button>
    {!sample&&<button className="primary" onClick={()=>nav('Today')}>Choose my next pick</button>}
  </>
}
