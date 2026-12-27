export const goals = ['Learn', 'Unwind', 'Create', 'Connect']
export const apps = ['Instagram', 'YouTube', 'Facebook']
export function selectApp(state,platform) {
  return {...state,platform,limit:state.limits?.[platform] || 20}
}
export function setLimit(state,limit) {
  return {...state,limit,limits:{...state.limits,[state.platform]:limit}}
}
export function setOptIn(state,enabled) {
  return {...state,optedIn:{...state.optedIn,[state.platform]:enabled}}
}
export function initial() {
  const samples = [
    ['Learn', 'The art of a good question', 'YouTube', 8, 'Try one question at my next meeting.'],
    ['Unwind', 'A quiet morning in Kyoto', 'Instagram', 5, 'Take a moment between calls.'],
    ['Create', 'Sketch a face in three strokes', 'Instagram', 10, 'Draw a friend this weekend.'],
    ['Connect', 'A Sunday walk with friends', 'Facebook', 6, 'Pick a trail for this weekend.'],
    ['Learn', 'One small habit to start today', 'Podcast', 4, 'Make the next step easy.']
  ]
  return { goal:'Learn', minutes:10, platform:apps[0], limit:20, limits:{}, optedIn:{}, reminder:'',
    items:samples.map(([goal,title,source,minutes,note],id)=>({goal,title,source,minutes,note,id,url:'',example:true,createdAt:id})), diary:[] }
}
export const ratings=['Yes','Somewhat','No']

// A neutral prior keeps a lone rating from overwhelming later feedback.
function affinity(state,item){
  if(item.example || state.adapt===false) return 0
  const history=state.diary.filter(d=>!d.example && d.goal===item.goal &&
    d.source===item.source && ratings.includes(d.rating)).slice(0,20)
  return history.reduce((sum,d)=>sum+(d.rating==='Yes'?1:d.rating==='No'?-1:0),0)/(history.length+2)
}
export function recommendation(state){
  const eligible=state.items.filter(i=>!i.done && i.goal===state.goal && i.minutes<=state.minutes)
    .map(item=>({item,score:affinity(state,item)}))
    .sort((a,b)=>Number(!!a.item.example)-Number(!!b.item.example) ||
      b.score-a.score || b.item.minutes-a.item.minutes || b.item.createdAt-a.item.createdAt)
  const top=eligible[0]
  if(!top) return {}
  const influenced=eligible.some(x=>!!x.item.example===!!top.item.example && x.score<top.score)
  const reason=influenced
    ? 'Your '+state.goal+' ratings favor '+top.item.source+' over another source that fits.'
    : 'Fits your '+state.minutes+'-minute window for '+state.goal+'.'
  return {item:top.item,reason,influenced}
}
export const pick=state=>recommendation(state).item

export function weekReport(diary,offset=0,now=new Date()){
  const start=new Date(now)
  start.setHours(0,0,0,0)
  start.setDate(start.getDate()-(start.getDay()+6)%7 + offset*7)
  const end=new Date(start)
  end.setDate(end.getDate()+7)
  const entries=diary.filter(d=>!d.example && d.finished>=+start && d.finished<+end && d.finished<=+now)
  const byRating={Yes:0,Somewhat:0,No:0}
  const byGoal=Object.fromEntries(goals.map(g=>[g,0]))
  let rated=0,logged=0,missing=0
  for(const d of entries){
    if(!Number.isInteger(d.spent)||d.spent<1||d.spent>1440){missing++;continue}
    logged+=d.spent
    if(goals.includes(d.goal)) byGoal[d.goal]+=d.spent
    if(!ratings.includes(d.rating))continue
    rated+=d.spent
    byRating[d.rating]+=d.spent
  }
  return {start,end,byRating,byGoal,logged,rated,missing,count:entries.length,
    roi:rated?Math.round(100*byRating.Yes/rated):null,
    coverage:logged?Math.round(100*rated/logged):null}
}
export function linkInfo(value) {
  const url=new URL(value.trim())
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw Error('Use a public http or https link.')
  const host=url.hostname.replace(/^www\./,'')
  const names={'instagram.com':'Instagram','facebook.com':'Facebook','fb.watch':'Facebook','youtube.com':'YouTube','youtu.be':'YouTube','spotify.com':'Spotify'}
  const key=Object.keys(names).find(k=>host===k || host.endsWith('.'+k))
  return {url:url.href,source:names[key]||host}
}
export function complete(state,id,rating,reflection,now=Date.now(),spent=null) {
  const entry=state.items.find(i=>i.id===id && !i.done)
  if(!entry || ![...ratings,"Unrated"].includes(rating)) return state
  if(spent!==null && (!Number.isInteger(spent)||spent<1||spent>1440))return state
  return {...state,items:state.items.map(i=>i.id===id?{...i,done:true}:i),
    diary:[{...entry,rating,reflection,spent,finished:now},...state.diary]}
}
export function nudge(state){
  const item=pick(state)
  return item ? state.goal+' · '+item.minutes+' min. '+item.title : 'Take a pause. Your priority is '+state.goal.toLowerCase()+'.'
}
