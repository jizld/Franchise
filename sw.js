// Franchise 1.9.4. This worker handles notifications only, with no page cache.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
const validRoom=v=>typeof v==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v)
const text=(v,n)=>typeof v==='string'?v.slice(0,n):''
self.addEventListener('push',event=>{
 let payload={}
 try{payload=event.data.json()||{}}catch{}
 const room=validRoom(payload.room)?payload.room:''
 const tab=[0,1,2,3,4].includes(payload.tab)?payload.tab:0
 const title=text(payload.title,115)||'Franchise'
 const body=[text(payload.body,185),text(payload.league,30)].filter(Boolean).join(' · ')
 const icon=new URL('icon.png',self.registration.scope).href
 event.waitUntil(self.registration.showNotification(title,{body,icon,tag:text(payload.tag,90)||'franchise',
  data:{room,tab,kind:text(payload.kind,16)}}))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil((async()=>{
  const d=event.notification.data||{},base=new URL(self.registration.scope)
  const route={kind:'open194',room:validRoom(d.room)?d.room:'',tab:[0,1,2,3,4].includes(d.tab)?d.tab:0,test:d.kind==='test'}
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  for(const client of windows){
   const u=new URL(client.url)
   if(u.origin!==base.origin||![base.pathname,base.pathname+'index.html'].includes(u.pathname))continue
   try{await client.focus();client.postMessage(route);return}catch{}
  }
  if(route.room){base.searchParams.set('room194',route.room);base.searchParams.set('tab194',String(route.tab))}
  else if(route.test)base.searchParams.set('alerts194','test')
  await self.clients.openWindow(base.href)
 })())
})

