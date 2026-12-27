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
export function pick(state) {
  return state.items.filter(i=>!i.done && i.goal===state.goal && i.minutes<=state.minutes)
    .sort((a,b)=>Number(!!a.example)-Number(!!b.example)||b.minutes-a.minutes||b.createdAt-a.createdAt)[0]
}
export function linkInfo(value) {
  const url=new URL(value.trim())
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw Error('Use a public http or https link.')
  const host=url.hostname.replace(/^www\./,'')
  const names={'instagram.com':'Instagram','facebook.com':'Facebook','fb.watch':'Facebook','youtube.com':'YouTube','youtu.be':'YouTube','spotify.com':'Spotify'}
  const key=Object.keys(names).find(k=>host===k || host.endsWith('.'+k))
  return {url:url.href,source:names[key]||host}
}
export function complete(state,id,rating,reflection,now=Date.now()) {
  const entry=state.items.find(i=>i.id===id && !i.done)
  if(!entry) return state
  return {...state,items:state.items.map(i=>i.id===id?{...i,done:true}:i),
    diary:[{...entry,rating,reflection,finished:now},...state.diary]}
}
export function nudge(state){
  const item=pick(state)
  return item ? state.goal+' · '+item.minutes+' min. '+item.title : 'Take a pause. Your priority is '+state.goal.toLowerCase()+'.'
}
