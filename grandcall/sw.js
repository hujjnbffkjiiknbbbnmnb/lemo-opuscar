const C="grandcall-v3",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
/* avviso di chiamata: arriva dal server quando qualcuno chiama */
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(x){}
  if(d.t!=="call"||!/^[0-9a-f]{32}$/.test(d.room||""))return;
  const from=String(d.from||"GrandCall").replace(/[<>]/g,"").slice(0,40);
  e.waitUntil((async()=>{
    await self.registration.showNotification(from+" ti chiama",{body:"Tocca per rispondere alla videochiamata",tag:"gc-"+d.room,renotify:true,requireInteraction:true,icon:"icon-192.png",badge:"icon-192.png",vibrate:[300,150,300,150,300],data:{room:d.room,from}});
    const cl=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    cl.filter(c=>c.visibilityState==="visible").forEach(c=>c.postMessage({t:"ring",room:d.room,from}))})())});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const d=e.notification.data||{};
  e.waitUntil((async()=>{
    const cl=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cl.length){const c=cl[0];try{await c.focus()}catch(x){}c.postMessage({t:"ring",room:d.room,from:d.from});return}
    await self.clients.openWindow(new URL("./?ring="+d.room+"&from="+encodeURIComponent(d.from||""),self.registration.scope).href)})())});
