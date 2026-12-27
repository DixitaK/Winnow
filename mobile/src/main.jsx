import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Sun, Bookmark, Bell, BookOpen, Plus, X, Check, ArrowUpRight, Clock3, Leaf, Coffee, Lightbulb, Users, ChevronRight, Sparkles, ShieldCheck, CalendarDays, ChartColumn } from 'lucide-react'
import { AppRules,Consent,NativeAccess } from './Access.jsx'
import { Week } from './Week.jsx'
import { goals, recommendation, complete, linkInfo, nudge } from './model.mjs'
import { os, openLink, persist, load, observe, daily } from './device.js'
import './style.css'

const tabs={Today:Sun,Saved:Bookmark,Nudges:Bell,Diary:BookOpen,Week:ChartColumn}
const icons=[Lightbulb,Coffee,Leaf,Users]
function Choice({values,value,onChange,label,suffix=''}) {
  return <div className="choices" role="group" aria-label={label}>{values.map(v=>{
    const Icon=icons[goals.indexOf(v)]
    return <button key={v} aria-pressed={value===v} onClick={()=>onChange(v)}>{Icon && <Icon size={17}/>}{v}{suffix}</button>
  })}</div>
}
function Scene({goal}){
  return <svg viewBox="0 0 340 116" preserveAspectRatio="xMidYMax slice" className={'scene '+goal} aria-hidden="true">
    <circle cx="238" cy="62" r="40" fill="var(--sun)"/>
    <path d="M0 63Q70 19 161 76T340 48V116H0Z" fill="var(--hill)"/>
    <path d="M0 78Q94 46 151 82T340 59V116H0Z" fill="var(--mid)"/>
    <path d="M0 106Q99 56 188 90T340 83V116H0Z" fill="var(--land)"/>
    <path d="M205 116Q154 101 221 96Q251 93 232 85Q269 93 233 98T256 116" fill="var(--sky)"/>
    <g fill="none" stroke="var(--land)" strokeWidth="1.8" strokeLinecap="round"><path d="M104 32q6 -2 10 4q3 -7 9 -7m10 -10q5 0 8 4q2 -5 7 -5M156 41q5 -1 9 3q2 -6 7 -6"/></g>
    {[24,45,69,295,317].map((x,i)=><path key={x} d={'M'+x+' 104v-32l-11 13 12-41 11 41-11-13v32'} fill="var(--land)" transform={'translate(0 '+[3,-15,8,6,-10][i]+')'}/>)}
  </svg>
}
function Sheet({title,close,children}){
  const ref=useRef(null)
  useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[])
  return <dialog ref={ref} aria-label={title} onCancel={close}><div className="line"><h2>{title}</h2><button className="circle" aria-label="Close" onClick={close}><X/></button></div>{children}</dialog>
}
function Save({state,add,close}){
  const [goal,setGoal]=useState(state.goal),[error,fail]=useState(''),[link,setLink]=useState('')
  let info
  try{info=linkInfo(link)}catch{}
  function submit(e){
    e.preventDefault()
    if(!info)return fail('Paste a valid link starting with https:// or http://.')
    if(state.items.some(i=>i.url===info.url))return fail('You already saved this link.')
    const f=new FormData(e.currentTarget),title=f.get('title').trim()
    if(!title)return fail('Give this pick a short title.')
    add({...info,goal,title,id:Date.now(),createdAt:Date.now(),minutes:Number(f.get('time')),note:f.get('note').trim()})
  }
  return <Sheet title="Save a link" close={close}><form onSubmit={submit}>
    <label>Link {info && ' · '+info.source}<input required type="url" value={link} placeholder="Paste a link from any app" onChange={e=>setLink(e.target.value)} maxLength={2048}/></label>
    <label>Title<input name="title" placeholder="Something worth returning to" required maxLength={100}/></label>
    <label>Minutes<input name="time" type="number" min="1" max="60" defaultValue={state.minutes} required/></label>
    <h3>Intention</h3><Choice values={goals} value={goal} onChange={setGoal} label="Save intention"/>
    <label>Why save it? <span>Optional</span><input name="note" maxLength={240} placeholder="What caught your attention?"/></label>
    {error&&<p role="alert">{error}</p>}<button className="primary">Save to queue</button>
  </form></Sheet>
}
function Mobile({start}){
  const [s,set]=useState(start),[page,go]=useState('Today'),[sheet,show]=useState(''),[target,select]=useState(null)
  const [rating,rate]=useState(''),[time,changeTime]=useState(s.reminder||'18:00'),[error,fail]=useState(''),[busy,wait]=useState(false)
  const {item:best,reason}=recommendation(s)
  const personal=s.diary.filter(i=>!i.example)
  const items=s.items.filter(i=>!i.done)
  const preview=os==='web'
  const close=()=>show('')
  const nav=name=>{close();go(name);window.scrollTo(0,0);document.querySelector('main')?.scrollTo(0,0)}
  const update=part=>set(prev=>({...prev,...part}))
  useEffect(()=>{persist(s).catch(()=>fail('Could not save on this device. Changes may be lost when you close Winnow.'))},[s])
  useEffect(()=>{observe(()=>nav('Today'))?.catch(()=>fail('Notification actions are unavailable.'))},[])
  const review=item=>{select(item);rate('');show('review')}
  async function schedule(t){
    fail('');wait(true)
    try{await daily(t);update({reminder:t})}catch(e){fail(e.message)}finally{wait(false)}
  }
  const row=i=><button className="row" key={i.id} onClick={()=>{select(i);show('detail')}}>
    <span className={'badge '+i.goal}>{React.createElement(icons[goals.indexOf(i.goal)],{size:20})}</span>
    <span><strong>{i.title}</strong><small>{i.source} · {i.minutes} min · {i.goal}{i.example?' · Sample':''}</small></span><ChevronRight size={18}/></button>
  const actions=i=><div className="actions">{i.url&&<button className="secondary" onClick={()=>openLink(i.url).catch(()=>{close();fail('This link could not be opened.')})}>Open <ArrowUpRight size={16}/></button>}
    <button className="primary" onClick={()=>review(i)}><Check size={17}/>{i.example?'Finish sample':'Mark done'}</button></div>
  return <div className="phone">
    <header><div className="logo"><b>w</b>Winnow</div><button className="circle" aria-label="Save a link" onClick={()=>show('save')}><Plus size={21}/></button></header>
    <main key={page}>
      {error&&<p role="alert">{error} <button onClick={()=>fail('')}>Dismiss</button></p>}
      {page==='Today'&&<>
        <div className="kicker"><Sun size={15}/> {new Date().toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'})}</div>
        <h1>Time well spent.</h1>
        <h3>What matters right now?</h3>
        <Choice values={goals} value={s.goal} onChange={goal=>update({goal})} label="Current intention"/>
        <h3><Clock3 size={15}/> I have</h3>
        <Choice values={[5,10,15,30,60]} value={s.minutes} onChange={minutes=>update({minutes})} suffix="m" label="Available minutes"/>
        {best?<section className={'hero '+best.goal}>
          <Scene goal={best.goal}/><div className="copy"><div className="kicker"><Sparkles size={15}/>Your pick · {best.minutes} min</div>
          <h2>{best.title}</h2><small>{best.source} · {best.goal}{best.example?' · Sample':''}</small>
          {best.note&&<p>{best.note}</p>}<small>{reason}</small>{actions(best)}</div></section>:<section className="panel"><h2>No match yet</h2><p>Try a longer window or save a shorter pick for this intention.</p><button className="primary" onClick={()=>show('save')}>Save a link</button></section>}
        <button className="row" onClick={()=>nav('Nudges')}><Bell size={21}/><span><strong>Set a gentle reminder</strong><small>See how a pause could work</small></span><ChevronRight size={18}/></button>
      </>}
      {page==='Saved'&&<><div className="kicker">Your queue · {items.length}</div><h1>Saved for later</h1>
        <button className="primary" onClick={()=>show('save')}><Plus size={18}/>Save a link</button>
        {items.map(row)}{!items.length&&<p>Paste a link from Instagram, Facebook, YouTube or any site.</p>}
        {items.some(i=>i.example)&&<button className="text" onClick={()=>update({items:s.items.filter(i=>!i.example||i.done)})}>Remove queue samples</button>}
      </>}
      {page==='Nudges'&&<>
        <div className="kicker"><Bell size={14}/>Reminders</div><h1>A gentle pause</h1>
        {!preview&&<NativeAccess Choice={Choice}/>}
        <h2>Try a simulation</h2>
        <p>Try a usage reminder with sample time. Preview controls do not change device access.</p>
        <AppRules s={s} set={set} Choice={Choice} show={show}/>
        <section className="panel"><div className="kicker">Priority · {s.goal} · {s.minutes} min</div>
        <h2>{s.limit} minutes on {s.platform}</h2><p>{nudge(s)}</p><button className="primary" onClick={()=>show(s.optedIn?.[s.platform]?'nudge':'consent')}>{s.optedIn?.[s.platform]?'Simulate notification':'Review permissions'}</button></section>
        <button className="row" onClick={()=>show('permissions')}><ShieldCheck size={20}/><span>How device access would work</span><ChevronRight size={18}/></button>
        <h3><CalendarDays size={16}/>Daily reminder</h3>
        {preview?<p>Scheduled notifications need the installed app. This preview sends none.</p>:<>
          <p>{s.reminder?'Scheduled daily at '+s.reminder:'Optional local notification. No usage access required.'}</p>
          <input type="time" aria-label="Daily reminder time" value={time} onChange={e=>changeTime(e.target.value)}/>
          <button className="primary" disabled={!time||busy} onClick={()=>schedule(time)}>Schedule daily</button>
          {s.reminder&&<button className="text" disabled={busy} onClick={()=>schedule('')}>Turn off reminder</button>}</>}
      </>}
      {page==='Week'&&<Week s={s} nav={nav}/>}
      {page==='Diary'&&<><div className="kicker">Your reflections</div><h1>Content diary</h1>
        <section className="panel"><h2>{personal.length?personal.length+' personal reflections':'What stayed with you?'}</h2>
        <p>Ratings guide future picks for the same intention. Samples never affect your results.</p>
        <button className="primary" onClick={()=>nav('Week')}>See weekly report</button>
        <label className="row"><span>Use my ratings for picks</span><input type="checkbox" checked={s.adapt!==false} onChange={e=>update({adapt:e.target.checked})}/></label>
        {!s.diary.length&&<button className="primary" onClick={()=>nav('Today')}>Find my pick</button>}</section>
        {s.diary.map(i=><section className="entry" key={i.id}><small>{new Date(i.finished).toLocaleDateString()} · {i.source} · {i.goal}{i.example?' · Sample':''}</small><h3>{i.title}</h3><strong>Worth it? {i.rating} · {i.spent?i.spent+' min':'Time unconfirmed'}</strong><p>{i.reflection}</p>
        <button className="text" onClick={()=>show('remove:'+i.id)}>Delete entry</button></section>)}
      </>}
    </main>
    <nav>{Object.entries(tabs).map(([name,Icon])=><button key={name} aria-current={page===name?'page':undefined} onClick={()=>nav(name)}><Icon size={21}/>{name}</button>)}</nav>
    {sheet==='save'&&<Save state={s} close={close} add={item=>{update({items:[item,...s.items],goal:item.goal,minutes:[5,10,15,30,60].find(n=>n>=item.minutes)});nav('Today')}}/>}
    {sheet==='detail'&&<Sheet title={target.title} close={close}><small>{target.source} · {target.minutes} min · {target.goal}</small><p>{target.note}</p>{actions(target)}
      <button className="text" onClick={()=>show('remove:'+target.id)}>Remove from queue</button></Sheet>}
    {sheet.startsWith('remove:')&&<Sheet title="Remove this item?" close={close}><p>This removes the item and any attached note from this device.</p><button className="primary" onClick={()=>{const keep=i=>'remove:'+i.id!==sheet;update({items:s.items.filter(keep),diary:s.diary.filter(keep)});close()}}>Confirm removal</button></Sheet>}
    {sheet==='review'&&<Sheet title="Worth your time?" close={close}><p>{target.title}</p>
      <Choice values={['Yes','Somewhat','No','Unrated']} value={rating} onChange={rate} label="Worth your time"/>
      <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget); if(!rating)return;set(complete(s,target.id,rating,f.get('note').trim(),Date.now(),Number(f.get('spent'))));nav('Diary')}}>
      <label>Minutes spent<input name="spent" type="number" required min="1" max="1440" step="1" placeholder={'Estimate was '+target.minutes+' min'}/></label>
      <small>{target.example?'Sample. Excluded from your weekly report and ranking.':'Choose Unrated to log time without scoring it.'}</small>
      <label>One thing to remember <span>Optional</span><textarea rows="3" name="note" maxLength={500} placeholder="What will you take away?"/></label><button className="primary" disabled={!rating}>Save reflection</button></form></Sheet>}
    {sheet==='consent'&&<Sheet title="Reminder access" close={close}><Consent s={s} set={set} close={close} show={show}/></Sheet>}
    {sheet==='nudge'&&<Sheet title="Winnow" close={close}><div className="kicker">Simulated notification · Now</div><h3>{s.limit} min on {s.platform} today</h3><p>{nudge(s)}</p>
      <button className="primary" onClick={()=>nav('Today')}>See my pick</button><button className="text" onClick={close}>Dismiss</button></Sheet>}
    {sheet==='permissions'&&<Sheet title="Device access" close={close}><p>Usage reminders need the installed app.</p><h3>Android</h3><p>Grant Usage Access in Settings, then allow notifications. Choose an installed app and turn on its reminder. Android may delay periodic checks.</p><h3>iPhone</h3><p>Authorize Screen Time, choose one app per rule in Apple’s picker, then allow notifications. Distribution requires Apple’s Family Controls approval.</p><p>Both use local activity data. No access to feeds or messages is needed.</p></Sheet>}
  </div>
}
const root=createRoot(document.getElementById('root'))
load().then(start=>root.render(<Mobile start={start}/>)).catch(()=>root.render(<p>Winnow couldn’t read local storage. Reopen with device storage enabled.</p>))
