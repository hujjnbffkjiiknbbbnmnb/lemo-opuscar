/* si apre subito dalla copia sul telefono, intanto controlla se c'e una versione nuova */
const C="eg-v20",F=["./","app.js?v=20","app.css?v=20","../stanze-di-eolo/fonts/onest-latin.woff2","../stanze-di-eolo/fonts/fraunces.woff2","../stanze-di-eolo/img/app-192.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F).catch(()=>{})))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("eg-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;const pag=e.request.mode==="navigate";
  e.respondWith(caches.open(C).then(async c=>{const k=pag?"./":e.request,v=await c.match(k);if(v&&!pag)return v;
    const vt=v&&await v.clone().text(),n=fetch(e.request,pag?{cache:"no-cache"}:{}).then(async r=>{if(r.ok){await c.put(k,r.clone());if(vt&&await r.clone().text()!==vt)(await self.clients.matchAll()).forEach(x=>x.postMessage("nuova"))}return r});
    if(v){e.waitUntil(n.catch(()=>{}));return v}return n.catch(()=>caches.match(e.request))}))});
