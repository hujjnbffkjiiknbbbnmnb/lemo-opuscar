/* Gestione: si apre subito dalla copia sul telefono e intanto controlla se c'è una versione nuova.
   In memoria ci sono solo i file dell'app, mai i dati di allievi e conti. */
const C="gestione-31-dicembre-3",F=["./","sito-pannello.js?v=3","jsqr.js?v=1","scheda-logo.png","app.bin?v=29-dicembre-11-45","icone.webp","pop4.woff2","pop6.woff2","pop7.woff2","mark-s.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>{const v=k.filter(x=>x.startsWith("gestione-")&&x!==C);return Promise.all(v.map(x=>caches.delete(x))).then(()=>self.clients.claim()).then(()=>v.length?self.clients.matchAll({type:"window"}).then(l=>Promise.all(l.map(c=>c.navigate(c.url).catch(()=>{})))):0)})));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  const nav=r.mode==="navigate",base=u.pathname.endsWith("/")||u.pathname.endsWith("/index.html");
  if(base){const key="./",net=fetch(new Request(self.registration.scope,{cache:"no-store"})).then(x=>{if(x.ok){const y=x.clone();return caches.open(C).then(c=>c.put(key,y)).then(()=>x)}return x});
    if(!nav||r.cache==="no-store"||r.cache==="reload"){e.respondWith(net);return}
    e.respondWith(caches.open(C).then(c=>c.match(key)).then(h=>{if(h){net.catch(()=>{});e.waitUntil(net.then(()=>{},()=>{}));return h}return net}));return}
  if(/\.(woff2|png|webp|js|bin)$/.test(u.pathname)&&!u.pathname.endsWith("sw.js"))e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))))});
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil(self.registration.showNotification(d.title||"DriveDar",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",data:{url:d.url||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const raw=((e.notification.data&&e.notification.data.url)||"./").replace(/^\//,"");let u=new URL(raw,self.registration.scope);if(!u.href.startsWith(self.registration.scope))u=new URL(self.registration.scope);
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c){if(c.navigate)c.navigate(u.href);return c.focus()}}return self.clients.openWindow(u.href)}))});
