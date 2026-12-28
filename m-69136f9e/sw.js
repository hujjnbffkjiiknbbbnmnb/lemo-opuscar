/* niente cache dei dati: serve solo a rendere l'app installabile */
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",()=>{});

/* notifiche push */
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil(self.registration.showNotification(d.title||"DriveDar",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",data:{url:d.url||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const raw=((e.notification.data&&e.notification.data.url)||"./").replace(/^\//,"");const u=new URL(raw,self.registration.scope).href;e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c){if(c.navigate)c.navigate(u);return c.focus()}}return self.clients.openWindow(u)}))});
/* v5 */
/* v8 */
/* v12 */
/* v13 */
/* v15 */
/* v16 */
/* v17 */
/* v18 */
/* v29 */
/* v30 */
/* v31 */
/* v32 */
