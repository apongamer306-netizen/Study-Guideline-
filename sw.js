// অ্যাপ লক: সেভ করা ভার্সনই চলবে, শুধু অ্যাপের আপডেট বাটন এটা বদলায়
const APP='coach-app';
const PAGE=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(APP);
  if(!await c.match(PAGE)){const r=await fetch(PAGE,{cache:'no-store'});if(!r.ok)throw new Error('install');await c.put(PAGE,r)}
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==APP)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin)return;
  const root=self.registration.scope;
  if(q.mode==='navigate'&&[new URL(root).pathname,new URL(PAGE).pathname].includes(u.pathname)){
    e.respondWith(caches.open(APP).then(async c=>(await c.match(PAGE))||fetch(q)));return;
  }
  if(u.search)return; // ভার্সন চেক সরাসরি ইন্টারনেট থেকে
  // আইকন ও ম্যানিফেস্ট: প্রথমবার সেভ, পরে সেভ করা কপি
  e.respondWith(caches.open(APP).then(async c=>{
    const hit=await c.match(q);if(hit)return hit;
    const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r;
  }));
});
