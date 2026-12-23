/* Dinámicas PCEC · funciona sin señal: la app queda guardada en el celular */
const V='din-v4-040';
const SHELL=['./','index.html','manifest.webmanifest','logo.webp','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','jszip.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('din-v')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
async function fresh(req,name){const c=await caches.open(name);const hit=await c.match(req);const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}).catch(()=>hit);return hit||net}
async function first(req,name){const c=await caches.open(name);const hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r&&r.ok)c.put(req,r.clone());return r}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.hostname.endsWith('supabase.co'))return;
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(fresh(req,'din-fonts'));return}
  if(u.origin!==self.location.origin)return;
  if(u.pathname.endsWith('.pack')){e.respondWith(first(req,'din-pack'));return}
  if(req.mode==='navigate'&&!/\/dinamicas\/(index\.html)?$/.test(u.pathname)&&u.pathname!=='/'&&!u.pathname.endsWith('/index.html'))return;
  if(req.mode==='navigate'){e.respondWith(caches.open(V).then(c=>c.match('index.html')).then(r=>r||fetch(req)));return}
  e.respondWith(caches.open(V).then(c=>c.match(req,{ignoreSearch:true})).then(r=>r||fetch(req)));
});

self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Pequeños Cracks EC',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Pequeños Cracks EC',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'},tag:'buzon',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow(url)}))});
