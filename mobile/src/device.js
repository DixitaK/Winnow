import { Capacitor,registerPlugin } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { LocalNotifications as notifications } from '@capacitor/local-notifications'
import { Browser } from '@capacitor/browser'
import { initial,linkInfo } from './model.mjs'

export const os=Capacitor.getPlatform()
const key='winnow.mobile.v1'
export async function load(){
  const {value}=await Preferences.get({key})
  return value ? JSON.parse(value) : initial()
}
let tail=Promise.resolve()
export function persist(state){
  const value=JSON.stringify(state)
  tail=tail.catch(()=>{}).then(()=>Preferences.set({key,value}))
  return tail
}
export async function openLink(link){
  const {url}=linkInfo(link)
  if(os==='web') window.open(url,'_blank','noopener,noreferrer')
  else await Browser.open({url})
}
export async function permission(){
  if(os==='web') throw Error('This is a preview. Install the mobile build for device notifications.')
  if((await notifications.requestPermissions()).display!=='granted') throw Error('Allow notifications in Settings to enable reminders.')
}
export async function daily(time){
  if(time) await permission()
  await notifications.cancel({notifications:[{id:42}]})
  if(!time)return
  const [hour,minute]=time.split(':').map(Number)
  await notifications.schedule({notifications:[{id:42,title:'Winnow',body:'Have a few minutes? See what fits your priority.',
    schedule:{on:{hour,minute},repeats:true}}]})
}
export function observe(onHome){
  if(os==='web') return
  if(os==='android'){
    const handle=()=>access.takeOpen().then(({open})=>{if(open)onHome()}).catch(()=>{})
    window.addEventListener('winnowPick',handle)
    document.addEventListener('visibilitychange',handle)
    handle()
  }
  return notifications.addListener('localNotificationActionPerformed',onHome)
}

export const access=registerPlugin('WinnowAccess')
export async function deviceStatus(){
  const result=await access.status()
  return {...result,notifications:(await notifications.checkPermissions()).display==='granted'}
}
