import React,{useState,useEffect} from 'react'
import { os,access,permission,deviceStatus } from './device.js'
import { apps,selectApp,setLimit,setOptIn } from './model.mjs'
import { Bell,ShieldCheck,Check } from 'lucide-react'

const examples=[...apps,'TikTok','Reddit','Snapchat','LinkedIn','X','Threads','Pinterest']
export function AppRules({s,set,Choice,show}){
  const [name,rename]=useState('')
  const names=[...new Set([...examples,...(s.extraApps||[])])]
  const active=Object.keys(s.optedIn||{}).filter(k=>s.optedIn[k])
  const choose=v=>set(prev=>selectApp(prev,v))
  return <>
    <label>App to simulate<select value={s.platform} onChange={e=>choose(e.target.value)}>
      {names.map(n=><option key={n}>{n}</option>)}
    </select></label>
    <details><summary>Add another app by name</summary>
      <form className="inline" onSubmit={e=>{
        e.preventDefault()
        const title=name.trim()
        if(!title||Object.hasOwn(Object.prototype,title))return
        const existing=names.find(n=>n.toLowerCase()===title.toLowerCase())
        set(prev=>selectApp({...prev,extraApps:existing?prev.extraApps:[...(prev.extraApps||[]),title]},existing||title))
        rename('');e.currentTarget.closest('details').open=false
      }}><input placeholder="App name" aria-label="App name" required maxLength={32} value={name} onChange={e=>rename(e.target.value)}/><button className="secondary">Add</button></form>
    </details>
    <h3>Daily threshold for {s.platform}</h3>
    <Choice values={[10,20,30,60]} value={s.limit} onChange={v=>set(prev=>setLimit(prev,v))} suffix="m" label="Daily time threshold"/>
    <button className="row" onClick={()=>show('consent')}><ShieldCheck size={21}/><span><strong>{s.optedIn?.[s.platform]?'Manage preview access':'Set up preview access'}</strong><small>{s.platform} · {s.optedIn?.[s.platform]?'Enabled in demo':'Off by default'}</small></span></button>
    {active.length>0&&<div className="rules">{active.map(n=><button key={n} onClick={()=>choose(n)}><Check size={14}/>{n} · {s.limits?.[n]||20}m</button>)}</div>}
  </>
}
export function Consent({s,set,close,show}){
  const [usage,allowUsage]=useState(!!s.optedIn?.[s.platform]),[alerts,allowAlerts]=useState(!!s.optedIn?.[s.platform])
  function save(on){
    set(prev=>setOptIn(prev,on))
    if(on)show('nudge')
    else close()
  }
  return <>
    <div className="kicker">Permission preview · {s.platform}</div>
    <p>Try a reminder after {s.limit} minutes. These switches only change the demo. Your phone settings stay unchanged.</p>
    <label className="row"><ShieldCheck/><span>Allow usage time<small>Count minutes for {s.platform}. No posts or messages.</small></span><input type="checkbox" checked={usage} onChange={e=>allowUsage(e.target.checked)}/></label>
    <label className="row"><Bell/><span>Allow reminders<small>Show a suggestion at your threshold.</small></span><input type="checkbox" checked={alerts} onChange={e=>allowAlerts(e.target.checked)}/></label>
    <button className="primary" disabled={!usage||!alerts} onClick={()=>save(true)}>Enable and preview</button>
    <button className="text" onClick={()=>save(false)}>{s.optedIn?.[s.platform]?'Turn off preview':'Not now'}</button>
  </>
}
export function NativeAccess({Choice}){
  const [info,status]=useState({}),[message,say]=useState(''),[busy,wait]=useState(false)
  const [chosen,setChosen]=useState(''),[minutes,setMinutes]=useState(20)
  const android=os==='android'
  const ready=info.allowed&&info.notifications
  async function refresh(){
    try{status(await deviceStatus())}catch{say('Access status unavailable on this device.')}
  }
  useEffect(()=>{
    refresh()
    const resume=()=>{if(!document.hidden)refresh()}
    document.addEventListener('visibilitychange',resume)
    return ()=>document.removeEventListener('visibilitychange',resume)
  },[])
  async function ask(fn){
    say('');wait(true)
    try{await fn()}catch(e){say(e.message||'Permission not granted. You can keep using the queue.')}
    finally{await refresh();wait(false)}
  }
  const rules=Object.entries(info.rules||{})
  const label=chosen.trim()
  return <section className="panel">
    <div className="kicker">On this phone</div><h2>Usage reminders</h2>
    <p>Choose an app and a daily limit. Tap the alert to see your current pick. Alerts keep your saved titles private.</p>
    <p>{android?'Android grants device-wide Usage Access. Only selected apps are timed. Checks run periodically and may be delayed.':'Choose one app in Screen Time and give its reminder a name. Winnow uses Apple’s private selection and cannot read the app name.'}</p>
    <button className="secondary" disabled={busy} onClick={()=>ask(async()=>{
      await access.authorize()
      if(!android)setChosen('')
    })}>{android?(info.allowed?'Manage Usage Access':'Open Usage Access'):(info.allowed?'Select an app':'Allow Screen Time and select')}</button>
    {android&&info.allowed&&<button className="primary" disabled={busy} onClick={()=>ask(async()=>setChosen((await access.choose()).name))}>Choose installed app</button>}
    <button className="text" disabled={busy||info.notifications} onClick={()=>ask(permission)}>{info.notifications?'Notifications allowed':'Allow notifications'}</button>
    {info.allowed&&(android?chosen:info.count===1)&&<>
      {android?<p>Selected · {chosen}</p>:<label>Reminder name<input value={chosen} onChange={e=>setChosen(e.target.value)} maxLength={32} placeholder="e.g. Instagram"/></label>}
      <h3>Daily time limit</h3>
      <Choice values={[10,20,30,60]} label="Device limit" value={minutes} onChange={setMinutes} suffix="m"/>
      <button className="primary" disabled={busy||!ready||!label||Object.hasOwn(Object.prototype,label)} onClick={()=>ask(async()=>{
        await access.enable({app:label,minutes})
        setChosen('');say('Reminder saved on this phone.')
      })}>{Object.hasOwn(info.rules||{},label)?'Replace reminder':'Enable usage reminder'}</button>
      {!android&&<button className="text" disabled={busy} onClick={()=>ask(()=>access.clear())}>Clear selection</button>}
    </>}
    {rules.length>0&&<h3>{ready?'Configured reminders':'Paused · check permissions'}</h3>}
    {rules.map(([app,limit])=><div key={app} className="line nativeRule"><span>{app} · {limit}m</span>
      <button disabled={busy} onClick={()=>ask(()=>access.disable({app}))}>Turn off</button></div>)}
    <small>Revoke access in system settings at any time.</small>
    <p role="status">{message}</p>
  </section>
}
