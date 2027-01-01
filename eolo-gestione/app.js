if(top!==self)throw new Error("Apri l'app dal suo indirizzo");
(()=>{
const SB="https://zukyunsdujbohfitiocg.supabase.co",KEY="sb_publishable_kwRar7n6xyJJ3LGWL6Wz9A_VL39Tttr",AK="sb-zukyunsdujbohfitiocg-auth-token";
const ROOMS=["Stanza 1","Stanza 2","Stanza 3","Stanza 4","Stanza 5"];
const CATI=["Soggiorno","Caparra","Extra","Altro"],CATO=["Pulizie","Lavanderia","Bollette","Manutenzione","Commissioni Booking","Tasse","Acquisti","Altro"];
const MESI=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],GG=["D","L","M","M","G","V","S"];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0"),iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),pd=s=>new Date(s+"T12:00:00");
const fd=(s,o)=>pd(s).toLocaleDateString("it-IT",o||{day:"numeric",month:"short"});
const nights=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const eur=n=>"€ "+(+n||0).toLocaleString("it-IT",{minimumFractionDigits:(+n)%1?2:0,maximumFractionDigits:2});
const seur=n=>(n<0?"− ":n>0?"+ ":"")+eur(Math.abs(n));
const SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={req:SVG('<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>'),cal:SVG('<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
 eur:SVG('<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9"/>'),tag:SVG('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),home:SVG('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),more:SVG('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),broom:SVG('<path d="M14 3l-4 8M6 12h9l2 9H4z"/><path d="M9 16v5M12.5 16v5"/>'),web:SVG('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>')};
const toast=t=>{const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)};
const DEMO=false;try{["eg_demo","eg_demo_db","eg_demo_db2","eg_demo_db3"].forEach(k=>localStorage.removeItem(k))}catch(e){}

/* ---------- accesso: stesso account di DriveDar ---------- */
let SES=null;
/* se in questo browser sei gia dentro DriveDar Gestione, si entra con lo stesso accesso */
const AG="dd_sb_gest",leggi=k=>{try{const j=JSON.parse(localStorage.getItem(k));return j&&j.access_token?j:null}catch(e){return null}},fuori=()=>{try{return sessionStorage.getItem("eg_out")}catch(e){return 0}};
const chiaveS=()=>leggi(AK)?AK:!fuori()&&leggi(AG)?AG:null,getSes=()=>{const k=chiaveS();return k?leggi(k):null};
let RF=null;const refresh=()=>RF||(RF=refresh1().finally(()=>RF=null));
async function refresh1(){const k=chiaveS(),s=getSes();if(!s)return null;if(!s.expires_at||s.expires_at*1000>Date.now()+60e3)return s;
  try{const r=await fetch(`${SB}/auth/v1/token?grant_type=refresh_token`,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.refresh_token})});
   if(!r.ok){const n=leggi(k);if(n&&n.refresh_token!==s.refresh_token)return n;if(r.status>=400&&r.status<429&&k===AK)localStorage.removeItem(AK);return null}
   const j=await r.json();if(!j.expires_at)j.expires_at=Math.floor(Date.now()/1000)+(j.expires_in||3600);localStorage.setItem(k,JSON.stringify(j));return j}catch(e){return s}}
async function login(email,pw){const r=await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password:pw})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error_description||j.msg||"Accesso non riuscito");if(!j.expires_at)j.expires_at=Math.floor(Date.now()/1000)+(j.expires_in||3600);localStorage.setItem(AK,JSON.stringify(j));return j}
const H=()=>({apikey:KEY,Authorization:"Bearer "+(SES?SES.access_token:KEY),"Content-Type":"application/json"});
async function rest(path,opt={},gia){const r=await fetch(`${SB}/rest/v1/${path}`,Object.assign({headers:Object.assign(H(),opt.prefer?{Prefer:opt.prefer}:{})},opt));
  if(r.status===401&&!gia){const v=SES&&SES.access_token,k=chiaveS(),c=getSes();if(c&&c.access_token===v){c.expires_at=1;localStorage.setItem(k,JSON.stringify(c))}SES=await refresh();if(SES)return rest(path,opt,1)}
  if(r.status===401){const e=new Error("Accesso scaduto: rientra.");e.fuori=1;throw e}
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw new Error((j&&(j.message||j.hint))||"Errore di connessione");return j}
/* il telefono deve essere approvato, come in DriveDar Gestione: senza approvazione il server risponde sempre vuoto */
const caso=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join(""),ids=()=>{let d=localStorage.getItem("dd_devid"),k=localStorage.getItem("dd_devkey");if(!d)localStorage.setItem("dd_devid",d="d"+caso(12));if(!k)localStorage.setItem("dd_devkey",k=caso(32));return{p_dev:d,p_secret:k,p_label:/iPhone/.test(navigator.userAgent)?"iPhone, EoloGestione":/Android/.test(navigator.userAgent)?"Android, EoloGestione":"Computer, EoloGestione"}};
async function porta(){let j=await rpc("dd_dev_open",ids());if(j&&j.why==="chiave"){localStorage.removeItem("dd_devid");localStorage.removeItem("dd_devkey");j=await rpc("dd_dev_open",ids())}return j||{ok:false}}
function portaView(j){return new Promise(res=>{let fine=0;const no=j.why==="rifiutato",tr=j.why==="troppe";$("#root").innerHTML=`<div class="login"><div class="lcard"><img class="eti" src="../stanze-di-eolo/img/gest-512.png" alt=""><h1>${no?"Accesso rifiutato":tr?"Troppe richieste":"Approva questo telefono"}</h1>
  <p>${no?"Da un telefono autorizzato hanno detto di no.":tr?"Riprova tra un'ora, oppure usa il codice di sicurezza.":"Apri DriveDar Gestione su un telefono già autorizzato e tocca Approva. Il numero deve essere questo:"}</p>${j.num?`<div class="pnum">${esc(j.num)}</div>`:""}
  <input class="in" id="pc" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="Codice di sicurezza" aria-label="Codice di sicurezza a 6 numeri"><div class="err" id="pe" role="alert"></div><button class="btn bk" id="pg" style="width:100%">Entra con il codice</button><button class="btn bo" id="px" style="width:100%;margin-top:8px">Annulla</button></div></div>`;
  const end=v=>{if(!fine){fine=1;res(v)}};$("#px").onclick=()=>end(false);$("#pg").onclick=async()=>{const c=$("#pc").value.trim();if(!/^\d{6}$/.test(c)){$("#pe").textContent="Il codice ha 6 numeri";return}try{const x=await rpc("dd_dev_code",Object.assign(ids(),{p_code:c}));x&&x.ok?end(true):$("#pe").textContent=(x&&x.err)||"Codice sbagliato"}catch(e){$("#pe").textContent=e.message}};
  (async()=>{while(!fine&&!no&&!tr){await new Promise(x=>setTimeout(x,3500));if(fine)return;try{const x=await porta();if(x.ok)return end(true);if(x.why!=="attesa")return}catch(e){}}})()})}
const rpc=(fn,b)=>rest("rpc/"+fn,{method:"POST",body:JSON.stringify(b||{})});

/* ---------- dati (in prova: solo su questo telefono) ---------- */
const DK="eg_demo_db3";
function demoDb(){return {eolo_requests:[],eolo_blocks:[],eolo_prices:[],eolo_conti:[],eolo_room_status:[],eolo_reviews:[],eolo_rooms:[],eolo_seasons:[],sito_config:[],sito_foto:[],eolo_uso:[]}}
const dsave=d=>localStorage.setItem(DK,JSON.stringify(d));
const DB={
 async list(t,q){if(DEMO)return demoDb()[t].slice();return rest(`${t}?select=*${q||""}`)},
 async add(t,o){if(DEMO){const d=demoDb();o=Object.assign({id:"x"+Math.random().toString(36).slice(2,9),created_at:new Date().toISOString()},o);d[t].push(o);dsave(d);return o}
   const j=await rest(t,{method:"POST",body:JSON.stringify(o),prefer:"return=representation"});return j&&j[0]},
 async upd(t,id,o,key){key=key||"id";if(DEMO){const d=demoDb();const r=d[t].find(x=>x[key]===id);if(r)Object.assign(r,o);else d[t].push(Object.assign({[key]:id},o));dsave(d);return}
   if(t==="eolo_rooms")return rest(`${t}?on_conflict=room`,{method:"POST",body:JSON.stringify(Object.assign({room:id},o)),prefer:"resolution=merge-duplicates"});
   return rest(`${t}?${key}=eq.${encodeURIComponent(id)}`,{method:"PATCH",body:JSON.stringify(o)})},
 async del(t,id){if(DEMO){const d=demoDb();d[t]=d[t].filter(x=>x.id!==id);dsave(d);return}return rest(`${t}?id=eq.${encodeURIComponent(id)}`,{method:"DELETE"})}};

/* ---------- stato ---------- */
const S={tab:"oggi",sub:"vis",reqF:"nuova",R:[],B:[],P:[],C:[],V:[],M:[],cal:new Date(),per:"mese",ref:new Date(),loaded:false};
async function loadAll(){const j=await rpc("eolo_tutto");if(!j){const e=new Error("Questo telefono non è approvato.");e.porta=1;throw e}
  if(j.CF){const g=(j.CF.stagione||{}).da;if(g&&!S.calS&&today()<g)S.cal=pd(g);S.calS=1}
  for(const k of ["R","B","P","C","V","M","Z","RS","US","FT"])S[k]=j[k]||[];S.CF=j.CF||S.CF;S.loaded=true;S.at=Date.now();
  try{const o={at:S.at};for(const k of ["R","B","P","C","V","M","Z","RS","US","FT","CF"])o[k]=S[k];localStorage.setItem(CK,JSON.stringify(o))}catch(e){}}
const CK="eg_cache_v2";
function fromCache(){try{const j=JSON.parse(localStorage.getItem(CK));if(j&&j.R){Object.assign(S,j,{loaded:true});return true}}catch(e){}return false}
const sig=()=>JSON.stringify([S.R,S.B,S.P,S.C,S.V,S.M,S.Z,S.RS,S.US,S.FT,S.CF]);
/* stanze: pulizia */
const today=()=>iso(new Date());
function roomState(room,day){day=day||today();const st=(S.RS||[]).find(x=>x.room===room)||{status:"pulita",updated_at:"2000-01-01T00:00:00Z"};
  const A=S.R.filter(r=>r.status==="accettata"&&r.room===room);
  const left=A.filter(r=>r.d_to<=day&&new Date(r.d_to+"T10:00:00").getTime()>new Date(st.updated_at).getTime());
  const stay=A.find(r=>day>=r.d_from&&day<r.d_to);
  return {status:st.status==="pulita"&&left.length?"sporca":st.status,auto:st.status==="pulita"&&left.length>0,updated_at:st.updated_at,stay,arr:A.find(r=>r.d_from===day),dep:A.find(r=>r.d_to===day)}}
async function setClean(room,status){const o={status,updated_at:new Date().toISOString()};const i=(S.RS||[]).findIndex(x=>x.room===room);
  if(i>=0)Object.assign(S.RS[i],o);else (S.RS=S.RS||[]).push(Object.assign({room},o));
  if(DEMO){DB.upd("eolo_room_status",room,o,"room");return}
  await rest(`eolo_room_status?room=eq.${encodeURIComponent(room)}`,{method:"PATCH",body:JSON.stringify(o)})}
/* codice ospite: A1…Z1, poi A2…Z2 (si riparte a ogni stagione) */
const codeAt=n=>String.fromCharCode(65+n%26)+(Math.floor(n/26)+1);
async function guestCode(id){if(DEMO){const d=demoDb();const r=d.eolo_requests.find(x=>x.id===id);if(r.guest_code)return r.guest_code;const n=d.eolo_requests.filter(x=>!x.season_id&&x.guest_code).length;r.guest_code=codeAt(n);dsave(d);return r.guest_code}
  return rpc("eolo_guest_code",{p_id:id})}
async function closeSeason(name){if(DEMO){const d=demoDb();const C=d.eolo_conti.filter(x=>!x.season_id),A=d.eolo_requests.filter(x=>!x.season_id&&x.status==="accettata");
   const codes=A.map(x=>x.guest_code).filter(Boolean).sort((a,b)=>(+a.slice(1)-+b.slice(1))||a.localeCompare(b));const id="s"+Date.now();
   d.eolo_seasons.unshift({id,name,closed_at:new Date().toISOString(),gross:sum(C,"in"),costs:sum(C,"out"),guests:A.reduce((a,x)=>a+(+x.guests||0),0),bookings:A.length,nights:A.reduce((a,x)=>a+nights(x.d_from,x.d_to),0),first_code:codes.length?"A1":null,last_code:codes.pop()||null});
   C.forEach(x=>x.season_id=id);d.eolo_requests.filter(x=>!x.season_id&&x.status!=="nuova").forEach(x=>x.season_id=id);dsave(d);return {ok:true}}
  return rpc("eolo_close_season",{p_name:name})}
const pending=()=>S.R.filter(r=>r.status==="nuova").length;
/* occupazione: una stanza conta una volta sola, da prenotazione o da blocco. Partenza e arrivo lo stesso giorno vanno bene */
const occup=(room,f,t,skip)=>[...S.R.filter(r=>r.status==="accettata"&&r.id!==skip&&r.room===room&&r.d_to>f&&r.d_from<t).map(r=>({k:"r",id:r.id,l:r.name,f:r.d_from,t:r.d_to})),...S.B.filter(b=>b.room===room&&b.d_to>f&&b.d_from<t).map(b=>({k:"b",id:b.id,l:b.label||"Chiusa",f:b.d_from,t:b.d_to}))].sort((a,b)=>a.f<b.f?-1:1);
const overlap=(room,f,t,skip)=>occup(room,f,t,skip).map(o=>o.l),piu=(d,n)=>iso(new Date(pd(d).getTime()+n*864e5)),libere=(f,t)=>ROOMS.filter(r=>!occup(r,f,t).length),num=r=>r.replace("Stanza ","");
const vicine=(f,n)=>{const o=[];for(let i=-10;i<=60&&o.length<3;i++){const a=piu(f,i);if(!i||a<today())continue;const l=libere(a,piu(a,n)).length;if(l&&(!o.length||a>=piu(o[o.length-1].a,2)))o.push({a,l})}return o};
function priceFor(room,f,t){let tot=0,miss=false;for(let x=pd(f);iso(x)<t;x.setDate(x.getDate()+1)){const d=iso(x);const p=S.P.filter(p=>(p.room===room)&&d>=p.d_from&&d<=p.d_to)[0];if(p)tot+= +p.night;else miss=true}return miss?null:tot}

/* ---------- foglio ---------- */
function sheet(title,html,bind){const o=document.createElement("div");o.className="ov";o.innerHTML=`<div class="sh" role="dialog"><div class="sht"><h2>${title}</h2><button class="sx" aria-label="Chiudi">${SVG('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>${html}</div>`;
  o.onclick=e=>{if(e.target===o)o.remove()};document.body.appendChild(o);o.querySelector(".sx").onclick=()=>o.remove();if(bind)bind(o);return o}
addEventListener("keydown",e=>{if(e.key==="Escape"){const o=$$(".ov").pop();o&&o.remove()}});

/* ---------- viste ---------- */
const TABS=[["oggi","Oggi",IC.home],["req","Richieste",IC.req],["cal","Calendario",IC.cal],["cnt","Conti",IC.eur],["altro","Altro",IC.more]];
function shell(inner){const p=pending();
  return `<div class="app"><header class="mtop"><img class="eti" src="../stanze-di-eolo/img/app-192.png" alt=""><div><b>Le Stanze di Eolo</b><span id="sync2" class="sync on"></span></div><button class="rel" data-sy aria-label="Aggiorna adesso"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.300-5.700L20 8.500M20 3.500v5h-5"/></svg></button></header><aside><div class="br"><img class="eti" src="../stanze-di-eolo/img/app-192.png" alt=""><div><b>Le Stanze di Eolo</b><small>Gestione</small></div></div>
   ${TABS.map(t=>`<button class="nb ${S.tab===t[0]?"on":""}" data-t="${t[0]}">${t[2]}${t[1]}${t[0]==="req"&&p?`<span class="pip">${p}</span>`:""}</button>`).join("")}
   <a class="nb" href="../m-69136f9e/" style="text-decoration:none;margin-top:10px"><img src="../m-69136f9e/mark.png" alt="" style="width:22px;height:22px;border-radius:6px">Autoscuola Valenti</a><div class="me"><button id="out">Esci</button></div></aside>
   <main>${inner}</main></div>
   <nav class="mob">${TABS.map(t=>`<button class="${S.tab===t[0]?"on":""}" data-t="${t[0]}">${t[2]}${t[1]}${t[0]==="req"&&p?`<span class="pip">${p}</span>`:""}</button>`).join("")}</nav>`}
function render(){const V={oggi:oggiView,req:reqView,cal:calView,altro:altroView,prz:przView,cnt:cntView,web:webView}[S.tab];
  $("#root").innerHTML=shell(V());
  $$("[data-t]").forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;render();scrollTo(0,0)});
  $$("#out,#out2").forEach(b=>b.onclick=esci);$$("[data-sy]").forEach(b=>b.onclick=async()=>{b.disabled=true;await sync();b.disabled=false;if(S.loaded&&!document.querySelector(".ov"))render();S.loaded&&toast(S.err?"Senza connessione":"Sincronizzato")});$$("[data-go]").forEach(b=>b.onclick=()=>{S.tab="altro";S.sub=b.dataset.go;render();scrollTo(0,0)});
  (BIND[S.tab==="altro"?S.sub:S.tab]||(()=>{}))();if(S.tab==="altro")$$("[data-sub]").forEach(b=>b.onclick=()=>{S.sub=b.dataset.sub;render()});
  $$("main [data-ved]").forEach(x=>x.onclick=()=>vedi(x.dataset.ved));$$("[data-pg]").forEach(x=>x.onclick=()=>{const[a,b]=x.dataset.pg.split("|");prenSheet(a,b,piu(b,1))});
  syncDot()}
function syncDot(){const o=S.at?new Date(S.at).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}):"";$$(".sync").forEach(d=>{d.className="sync "+(S.err?"off":"on");d.textContent=S.att?"Mi collego…":S.err?"Senza connessione"+(o?", dati delle "+o:""):o?"Sincronizzato alle "+o:"Mi collego…"})}
const BIND={};
const SUB=[["vis","Visite"],["imp","Il sito"],["fot","Foto dei siti"],["web","Recensioni"],["prz","Prezzi"]];
function altroView(){const v={vis:visView,imp:impView,fot:fotView,web:webView,prz:przView}[S.sub]();return `<div class="seg" style="margin-bottom:18px;flex-wrap:wrap;border-radius:28px">${SUB.map(x=>`<button data-sub="${x[0]}" class="${S.sub===x[0]?"on":""}">${x[1]}</button>`).join("")}</div>${v}
 <a class="card pad" href="../m-69136f9e/" style="display:flex;gap:14px;align-items:center;text-decoration:none;color:inherit;margin-top:14px"><img src="../m-69136f9e/mark.png" alt="" style="width:48px;height:48px;border-radius:14px"><span><b style="display:block;font-size:18px">Autoscuola Valenti</b><small style="color:var(--mute)">Apri DriveDar Gestione</small></span></a><p style="text-align:center;margin:22px 0 6px;opacity:.65;font-size:15px">App realizzata dalla famiglia Valenti</p><p style="text-align:center"><button class="btn bo" id="out2">Esci</button></p>`}
/* Visite: solo conteggi, nessun dato sulle persone */
const usoN=(ev,from,to)=>(S.US||[]).filter(x=>x.evento===ev&&x.day>=from&&x.day<=to).reduce((a,x)=>a+x.n,0),gg=k=>iso(new Date(Date.now()-k*864e5));
function visView(){const D=Array.from({length:30},(_,i)=>gg(29-i)),N=D.map(d=>usoN("visita",d,d)),mx=Math.max(1,...N),w=usoN("visita",gg(6),gg(0)),p=usoN("visita",gg(13),gg(7)),m=N.reduce((a,b)=>a+b,0),rq=usoN("richiesta",gg(29),gg(0));
 const F=[["Visite",m],["Casa in 3D",usoN("stanze",gg(29),gg(0))],["Dintorni",usoN("mappa",gg(29),gg(0))],["Prenotazione",usoN("prenota",gg(29),gg(0))],["Richieste",rq]];
 return `<div class="top"><h1>Visite</h1><a class="btn bp" href="../stanze-di-eolo/" target="_blank" rel="noopener">Apri il sito</a><div class="sub">Contiamo le visite, non le persone: nessun dato personale.</div></div>
 <div class="kpi"><div class="card"><small>Oggi</small><b>${N[29]}</b><em>visite</em></div><div class="card"><small>Ultimi 7 giorni</small><b>${w}</b><em>${p?(w>=p?"+":"")+Math.round((w-p)/p*100)+"% sui 7 prima":"nessun confronto"}</em></div><div class="card"><small>Ultimi 30 giorni</small><b>${m}</b><em>visite</em></div><div class="card"><small>Richieste dal sito</small><b>${rq}</b><em>${m?"ogni 100 visite: "+Math.round(rq/m*100):"in 30 giorni"}</em></div></div>
 <div class="g2"><div class="card pad"><div class="hd3">Visite, ultimi 30 giorni</div>${m?`<div class="vis" role="img" aria-label="Visite al giorno">${N.map((n,i)=>`<i class="${i===29?"og":""}" style="height:${Math.round(n/mx*100)}%" title="${fd(D[i])}: ${n}"></i>`).join("")}</div><div class="vax"><span>${fd(D[0])}</span><span>oggi</span></div>`:`<p class="mut">Il contatore parte adesso: le prime visite compaiono qui.</p>`}</div>
 <div class="card pad"><div class="hd3">Fin dove arrivano</div><div class="imb">${F.map(f=>`<div><span>${f[0]}</span><i style="width:${m?Math.max(2,Math.min(100,f[1]/m*100)):2}%"></i><b>${f[1]}</b></div>`).join("")}</div></div></div>`}
BIND.vis=()=>{};
/* Il sito: stagione, avviso e social */
const pivOk=v=>{if(!/^\d{11}$/.test(v))return false;let s=0;for(let i=0;i<11;i++){let n=+v[i];if(i%2){n*=2;if(n>9)n-=9}s+=n}return s%10===0};
function impView(){const c=S.CF||{},g=c.stagione||{},a=c.avviso||{},x=c.social||{};return `<div class="top"><h1>Il sito</h1><a class="btn bp" href="../stanze-di-eolo/" target="_blank" rel="noopener">Apri il sito</a><div class="sub">Quello che salvi qui si vede subito sul sito della casa vacanze.</div></div>
 <div class="card pad" style="margin-bottom:12px"><div class="hd3">Quando si può chiedere</div><p class="mut">Fuori da queste date il calendario non accetta richieste. Per l'anno dopo scrive «prossimamente».</p><div class="row"><div><label class="f" for="i1">Dal</label><input class="in" type="date" id="i1" value="${esc(g.da)}"></div><div><label class="f" for="i2">Al</label><input class="in" type="date" id="i2" value="${esc(g.a)}"></div></div><label class="f" for="i3">Ore per rispondere, scritte sullo scontrino</label><input class="in" id="i3" type="number" min="1" max="48" inputmode="numeric" value="${+c.ore||3}"></div>
 <div class="card pad" style="margin-bottom:12px"><div class="hd3">Avviso in apertura</div><label class="f" for="i4">Testo</label><input class="in" id="i4" maxlength="110" placeholder="Vuoto: nessun avviso" value="${esc(a.t)}"><label class="f" for="i5">Ultimo giorno in cui si vede</label><input class="in" type="date" id="i5" value="${esc(a.fino)}"></div>
 <div class="card pad" style="margin-bottom:12px"><div class="hd3">Social e vecchio sito</div><p class="mut">Incolla il link. Se è vuoto, sul sito non compare.</p>${[["instagram","Instagram"],["facebook","Facebook"],["sito","Sito Webnode"]].map(([k,n])=>`<label class="f" for="i-${k}">${n}</label><input class="in" type="url" inputmode="url" id="i-${k}" placeholder="https://…" value="${esc(x[k])}">`).join("")}</div>
 <div class="card pad" style="margin-bottom:12px"><div class="hd3">Dati obbligatori</div><p class="mut">Se l'attività ha la partita IVA, la legge la vuole nella prima pagina del sito. Falla inserire al titolare.</p><label class="f" for="i6">Ragione sociale</label><input class="in" id="i6" maxlength="80" value="${esc((c.legale||{}).nome)}"><label class="f" for="i7">Partita IVA</label><input class="in" id="i7" inputmode="numeric" maxlength="13" placeholder="11 numeri" value="${esc((c.legale||{}).piva)}"></div>
 <div class="err" id="ie" role="alert"></div><button class="btn bp" id="igo" style="width:100%;min-height:56px">Salva sul sito</button>`}
BIND.imp=()=>{$("#igo").onclick=async()=>{const v=i=>$("#"+i).value.trim(),e=t=>$("#ie").textContent=t,so={};for(const k of ["instagram","facebook","sito"]){let x=v("i-"+k);if(x&&!/^https?:/i.test(x))x="https://"+x;if(x&&!/^https:\/\/[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(x))return e("Il link di "+k+" non è giusto.");so[k]=x}
  if(!v("i1")||!v("i2")||v("i2")<=v("i1"))return e("Controlla le date della stagione.");const o=parseInt(v("i3"));if(!(o>=1&&o<=48))return e("Le ore vanno da 1 a 48.");e("");
  const piv=v("i7").replace(/\D/g,"");if(piv&&!pivOk(piv))return e("La partita IVA non è giusta: controlla i numeri.");const d={...(S.CF||{}),legale:{nome:v("i6"),piva:piv},stagione:{da:v("i1"),a:v("i2")},ore:o,avviso:{t:v("i4"),fino:v("i5")},social:so};try{if(!DEMO){const b=$("#igo");b.disabled=true;b.textContent="Salvo…";try{const j=await rest("sito_config?sito=eq.eolo",{method:"PATCH",prefer:"return=representation",body:JSON.stringify({dati:d,updated_at:new Date().toISOString()})});if(!j||!j.length)throw new Error("Non salvato: esci, rientra e riprova.");const p=await rpc("sito_config_public",{p_sito:"eolo"});if(!p||JSON.stringify(p.stagione)!==JSON.stringify(d.stagione))throw new Error("Salvato, ma il sito non risponde ancora: riprova tra un minuto.")}finally{b.disabled=false;b.textContent="Salva sul sito"}}S.CF=d;toast("Salvato: il sito è aggiornato")}catch(x){e(x.message)}}};
/* Foto dei due siti */
const SITI=[["eolo","Le Stanze di Eolo","Compaiono in «Dentro la casa».","../stanze-di-eolo/#casa"],["autoscuola","Autoscuola Valenti","Compaiono in «Ecco dove ti aspettiamo».","../autoscuola/#sede"]];
function fotView(){return `<div class="top"><h1>Foto dei siti</h1><div class="sub">Quello che carichi qui compare subito sul sito. Se si riconosce una persona serve il suo permesso; per i minorenni, quello dei genitori.</div></div>
 ${SITI.map(([k,n,d,u])=>{const P=(S.FT||[]).filter(f=>f.sito===k);return `<div class="card pad" style="margin-bottom:12px;padding:24px"><div class="hsi"><span><b>${n}</b><small style="display:block;color:var(--mute)">${d}</small></span><span style="display:flex;gap:8px"><a class="btn bo" href="${u}" target="_blank" rel="noopener">Guarda</a><label class="btn bs">Aggiungi foto<input type="file" accept="image/*" multiple hidden data-su="${k}"></label></span></div>
 ${P.length?`<div class="fot">${P.map(f=>`<figure class="${f.visibile?"":"off"}"><img src="${esc(f.url)}" alt=""><input class="in" data-ft="${f.id}" maxlength="80" placeholder="Cosa si vede?" value="${esc(f.titolo)}"><div class="az"><button data-fv="${f.id}">${f.visibile?"Nascondi":"Mostra"}</button><button data-fx="${f.id}">Togli</button></div></figure>`).join("")}</div>`:`<p class="mut" style="margin-top:14px">Nessuna foto aggiunta: per ora si vedono quelle già montate nel sito.</p>`}</div>`}).join("")}`}
BIND.fot=()=>{const T=id=>S.FT.find(x=>x.id===id);
 $$("[data-su]").forEach(i=>i.onchange=async()=>{const k=i.dataset.su;toast("Carico le foto…");let n=0;for(const f of [...i.files].slice(0,10)){try{const b=await shrink(f),path=`sito/${k}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.jpg`,up=await fetch(`${SB}/storage/v1/object/eolo/${path}`,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+SES.access_token,"Content-Type":"image/jpeg"},body:b});if(!up.ok)throw 0;await DB.add("sito_foto",{sito:k,url:`${SB}/storage/v1/object/public/eolo/${path}`,path,ordine:(S.FT.filter(x=>x.sito===k).length+n)});n++}catch(e){}}await loadAll();render();toast(n?n+(n===1?" foto caricata":" foto caricate"):"Foto non caricate, riprova")});
 $$("[data-ft]").forEach(i=>i.onchange=async()=>{try{await DB.upd("sito_foto",i.dataset.ft,{titolo:i.value.trim()});T(i.dataset.ft).titolo=i.value.trim();toast("Salvato")}catch(e){toast(e.message)}});
 $$("[data-fv]").forEach(b=>b.onclick=async()=>{const f=T(b.dataset.fv);await DB.upd("sito_foto",f.id,{visibile:!f.visibile});await loadAll();render()});
 $$("[data-fx]").forEach(b=>b.onclick=()=>sheet("Togliere la foto?",`<p class="mut" style="margin-bottom:12px">Sparisce dal sito e viene cancellata.</p><button class="btn bd" id="fxg" style="width:100%">Togli</button>`,o=>o.querySelector("#fxg").onclick=async()=>{const f=T(b.dataset.fx);await DB.del("sito_foto",f.id);if(f.path)fetch(`${SB}/storage/v1/object/eolo/${f.path}`,{method:"DELETE",headers:{apikey:KEY,Authorization:"Bearer "+SES.access_token}}).catch(()=>{});await loadAll();o.remove();render()}))};
/* Oggi */
/* C'e posto? La risposta arriva mentre scegli le date */
function cercaDate(){if(!S.sf||S.sf<today()){const g=(S.CF&&S.CF.stagione||{}).da;S.sf=g&&g>today()?g:today();S.st=piu(S.sf,1)}if(!S.st||S.st<=S.sf)S.st=piu(S.sf,1)}
function esitoCerca(){const f=S.sf,t=S.st,n=nights(f,t),L=libere(f,t),k=L.length,V=k?[]:vicine(f,n);
  return `<div class="esi ${k?"si":"no"}" role="status"><b>${k===5?"Sì, tutte e 5":k>1?`Sì, ${k} stanze`:k===1?`Sì, solo la ${num(L[0])}`:"No, tutto pieno"}</b><span>${n} ${n===1?"notte":"notti"}, ${esc(fd(f,{weekday:"short",day:"numeric",month:"short"}))} – ${esc(fd(t,{weekday:"short",day:"numeric",month:"short"}))}</span></div>
  <div class="porte">${ROOMS.map(r=>{const o=occup(r,f,t)[0],p=o?null:priceFor(r,f,t);return `<button class="pt ${o?"ch":"ap"}" ${o?`data-ved="${o.k}:${esc(o.id)}"`:`data-pren="${r}"`} aria-label="${r}: ${o?"occupata da "+esc(o.l):"libera, tocca per prenotare"}"><i class="anta"><u></u><s></s></i><b>${num(r)}</b><em>${o?esc(o.l.split(" ")[0]):"Libera"}</em><small>${o?"fino al "+pd(o.t).getDate()+"/"+(pd(o.t).getMonth()+1):p!=null?eur(p):"Prenota"}</small></button>`}).join("")}</div>
  ${V.length?`<div class="vic"><span>C'è posto per ${n} ${n===1?"notte":"notti"}:</span>${V.map(v=>`<button data-vai="${v.a}|${piu(v.a,n)}">dal ${esc(fd(v.a))}</button>`).join("")}</div>`:""}`}
const cercaBox=()=>{cercaDate();return `<section class="cerca"><h2>C'è posto?</h2><div class="dd"><label><span>Arrivo</span><input type="date" id="sf" value="${S.sf}"></label><label><span>Partenza</span><input type="date" id="st" value="${S.st}"></label></div><div class="ra"><button data-ra="1">Stanotte</button><button data-ra="w">Fine settimana</button><button data-ra="7">7 notti</button></div><div id="esi">${esitoCerca()}</div></section>`};
function legaCerca(){const a=$("#sf"),b=$("#st");if(!a)return;const agg=()=>{a.value=S.sf;b.value=S.st;b.min=piu(S.sf,1);$("#esi").innerHTML=esitoCerca();lega()};
  const lega=()=>{$$("#esi [data-pren]").forEach(x=>x.onclick=()=>prenSheet(x.dataset.pren,S.sf,S.st));$$("#esi [data-ved]").forEach(x=>x.onclick=()=>vedi(x.dataset.ved));$$("#esi [data-vai]").forEach(x=>x.onclick=()=>{[S.sf,S.st]=x.dataset.vai.split("|");agg()})};
  a.onchange=()=>{if(!a.value)return;const n=Math.max(1,nights(S.sf,S.st));S.sf=a.value;if(S.st<=S.sf)S.st=piu(S.sf,n);agg()};b.onchange=()=>{if(!b.value)return;S.st=b.value;if(S.st<=S.sf)S.sf=piu(S.st,-1);agg()};
  $$("[data-ra]").forEach(x=>x.onclick=()=>{const k=x.dataset.ra;if(k==="1"){S.sf=today();S.st=piu(S.sf,1)}else if(k==="w"){const g=pd(today()).getDay(),d=g===6||g===0?0:5-g;S.sf=piu(today(),d);S.st=piu(today(),g===0?1:g===6?1:d+2)}else S.st=piu(S.sf,+k);agg()});b.min=piu(S.sf,1);lega()}
/* prenotazione presa a voce, da Booking o da Airbnb */
function prenSheet(room,f,t){let rm=room,da="Telefono",tocc=0;
  sheet("Nuova prenotazione",`<div class="row"><div><label class="f" for="nf">Arrivo</label><input class="in" type="date" id="nf" value="${f}"></div><div><label class="f" for="nt">Partenza</label><input class="in" type="date" id="nt" value="${t}"></div></div><div id="nr"></div>
   <label class="f" for="nn">Nome dell'ospite</label><input class="in" id="nn" maxlength="60" autocomplete="off"><div class="row"><div><label class="f" for="nh">Telefono</label><input class="in" id="nh" type="tel" maxlength="20" placeholder="Facoltativo"></div><div><label class="f" for="ng">Ospiti</label><input class="in" id="ng" type="number" min="1" max="20" inputmode="numeric" value="2"></div></div>
   <label class="f">Da dove arriva</label><div class="chips">${["Telefono","Booking","Airbnb","Di persona"].map((x,i)=>`<button class="chip ${i?"":"on"}" data-l="${x}">${x}</button>`).join("")}</div>
   <label class="f" for="np">Prezzo totale (€)</label><input class="in" id="np" inputmode="decimal" placeholder="Facoltativo"><label class="f ck"><input type="checkbox" id="nc" checked> Segna l'incasso nei conti</label>
   <div class="err" id="ne" role="alert"></div><button class="btn bp" id="ngo" style="width:100%">Salva la prenotazione</button><button class="btn bo" id="nch" style="width:100%;margin-top:8px">Devo solo chiudere la stanza</button>`,o=>{const q=x=>o.querySelector(x);
   const dis=()=>{const a=q("#nf").value,b=q("#nt").value,ok=a&&b&&b>a,L=ok?libere(a,b):[];if(!L.includes(rm))rm=L.length===1?L[0]:null;q("#nr").innerHTML=`<label class="f">Stanza${ok?`, ${L.length} ${L.length===1?"libera":"libere"} su 5`:""}</label><div class="chips">${ROOMS.map(r=>`<button class="chip ${r===rm?"on":""}" data-r="${r}" ${L.includes(r)?"":"disabled"}>${r}</button>`).join("")}</div>`;
    o.querySelectorAll("[data-r]").forEach(c=>c.onclick=()=>{rm=c.dataset.r;dis()});if(!tocc){const p=ok&&rm?priceFor(rm,a,b):null;q("#np").value=p!=null?p:""}};dis();
   q("#nf").onchange=()=>{if(q("#nt").value<=q("#nf").value)q("#nt").value=piu(q("#nf").value,1);dis()};q("#nt").onchange=dis;q("#np").oninput=()=>tocc=1;
   o.querySelectorAll("[data-l]").forEach(c=>c.onclick=()=>{da=c.dataset.l;o.querySelectorAll("[data-l]").forEach(x=>x.classList.toggle("on",x===c))});
   q("#nch").onclick=()=>{const a=q("#nf").value;o.remove();blockSheet(rm||room,a,q("#nt").value)};
   q("#ngo").onclick=async()=>{const a=q("#nf").value,b=q("#nt").value,n=q("#nn").value.trim(),e=x=>q("#ne").textContent=x,g=parseInt(q("#ng").value),pr=parseFloat(String(q("#np").value).replace(",","."))||null;
    if(!a||!b||b<=a)return e("Controlla le date.");if(!rm)return e("Scegli una stanza libera.");if(n.length<2)return e("Scrivi il nome dell'ospite.");if(!(g>=1&&g<=20))return e("Controlla il numero di ospiti.");
    const bt=q("#ngo");bt.disabled=true;bt.textContent="Salvo…";try{const code="T-"+caso(3).toUpperCase().slice(0,5),x=await DB.add("eolo_requests",{room:rm,d_from:a,d_to:b,guests:g,name:n,phone:q("#nh").value.trim(),email:"",note:"Da: "+da,status:"accettata",code,price:pr,done_at:new Date().toISOString()});let gc="";try{gc=await guestCode(x.id)}catch(z){}
     if(pr&&q("#nc").checked)await DB.add("eolo_conti",{d:a,kind:"in",amount:pr,cat:"Soggiorno",note:(gc?"Ospite "+gc+" · ":"")+n+" · "+code,room:rm});await loadAll();o.remove();render();toast(rm+" prenotata")}catch(x){e(x.message);bt.disabled=false;bt.textContent="Salva la prenotazione"}}})}
/* apri una prenotazione o un blocco */
function vedi(c){const[k,id]=c.split(":");if(k==="p"){S.tab="req";S.reqF="nuova";render();return}
  if(k==="b"){const b=S.B.find(x=>x.id===id);if(!b)return;return sheet(esc(b.room),`<div class="riga"><span>Motivo</span><b>${esc(b.label||"Chiusa")}</b></div><div class="riga"><span>Dal</span><b>${fd(b.d_from,{weekday:"long",day:"numeric",month:"long"})}</b></div><div class="riga"><span>Al</span><b>${fd(b.d_to,{weekday:"long",day:"numeric",month:"long"})}</b></div><div class="err" id="be" role="alert"></div><button class="btn bd" id="bdel" style="width:100%">Libera la stanza</button>`,o=>o.querySelector("#bdel").onclick=async()=>{try{await DB.del("eolo_blocks",id);await loadAll();o.remove();render();toast("Stanza libera")}catch(e){o.querySelector("#be").textContent=e.message}})}
  const r=S.R.find(x=>x.id===id);if(!r)return;const tel=String(r.phone||"").replace(/\D/g,"");
  sheet(esc(r.name),`<div class="riga"><span>Stanza</span><b>${esc(r.room)}</b></div><div class="riga"><span>Arrivo</span><b>${fd(r.d_from,{weekday:"long",day:"numeric",month:"long"})}</b></div><div class="riga"><span>Partenza</span><b>${fd(r.d_to,{weekday:"long",day:"numeric",month:"long"})}</b></div><div class="riga"><span>Notti e ospiti</span><b>${nights(r.d_from,r.d_to)} notti, ${r.guests} ospiti</b></div>${r.price?`<div class="riga"><span>Prezzo</span><b>${eur(r.price)}</b></div>`:""}<div class="riga"><span>Codice</span><b>${esc([r.guest_code,r.code].filter(Boolean).join(", "))}</b></div>${r.note?`<div class="riga"><span>Nota</span><b>${esc(r.note)}</b></div>`:""}
   ${tel.length>7?`<div class="due2"><a class="btn bg" href="https://wa.me/${tel}" target="_blank" rel="noopener">WhatsApp</a><a class="btn bo" href="tel:${esc(r.phone.replace(/[^\d+]/g,""))}">Chiama</a></div>`:""}<div class="err" id="be" role="alert"></div><button class="btn bd" id="ann" style="width:100%">Annulla la prenotazione</button>`,o=>{const b=o.querySelector("#ann");b.onclick=async()=>{if(!o.dataset.c){o.dataset.c=1;b.textContent="Tocca ancora per annullare";o.querySelector("#be").textContent="La stanza torna libera e l'incasso previsto esce dai conti.";return}
    b.disabled=true;try{await DB.upd("eolo_requests",id,{status:"annullata",done_at:new Date().toISOString()});for(const c of S.C.filter(c=>c.kind==="in"&&r.code&&String(c.note||"").endsWith(r.code)))await DB.del("eolo_conti",c.id);await loadAll();o.remove();render();toast("Prenotazione annullata")}catch(e){b.disabled=false;o.querySelector("#be").textContent=e.message}}})}
const STL={pulita:["Pulita","ok"],sporca:["Da pulire","no"],in_corso:["In pulizia","mid"]};
function oggiView(){const d=today(),tm=iso(new Date(Date.now()+864e5)),A=S.R.filter(r=>r.status==="accettata");
  const arr=A.filter(r=>r.d_from===d),dep=A.filter(r=>r.d_to===d),inn=ROOMS.filter(r=>occup(r,d,tm).length),arT=A.filter(r=>r.d_from===tm);
  const nx=A.filter(r=>r.d_from>d).sort((a,b)=>a.d_from.localeCompare(b.d_from))[0];
  const st=ROOMS.map(r=>[r,roomState(r,d)]),dirty=st.filter(x=>x[1].status!=="pulita").length;
  const h=new Date().getHours(),sal=h<13?"Buongiorno":h<18?"Buon pomeriggio":"Buonasera";
  const who=r=>`<div class="who"><span class="gc">${esc(r.guest_code||"—")}</span><div><b>${esc(r.name)}</b><small>${esc(r.room)} · ${r.guests} ospiti · ${nights(r.d_from,r.d_to)} notti</small></div>${r.phone?`<a class="btn bo sm" href="https://wa.me/${esc(r.phone.replace(/\D/g,""))}" target="_blank" rel="noopener">WhatsApp</a>`:""}</div>`;
  const U=S.R.filter(r=>r.status==="nuova").sort((a,b)=>manca(a)-manca(b)),u=U[0],l=u?manca(u):0,c=S.CF||{},g=c.stagione||{},GI=Array.from({length:7},(_,i)=>iso(new Date(pd(d).getTime()+i*864e5))),oc=(r,x)=>A.some(q=>q.room===r&&x>=q.d_from&&x<q.d_to)?"a":S.B.some(q=>q.room===r&&x>=q.d_from&&x<q.d_to)?"b":"";
  const v7=usoN("visita",gg(6),gg(0)),chiuso=g.da&&d<g.da;
  return `<div class="top og"><div class="sub">${sal}</div><h1>${esc(new Date().toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"}))}</h1></div>
   ${cercaBox()}
   ${u?`<button class="card fare ${l<0?"late":""}" data-t="req"><span><b>${esc(u.name)} aspetta una risposta</b><small>${esc(fd(u.d_from))} – ${esc(fd(u.d_to))}, ${u.guests} ospiti${U.length>1?`. Altre ${U.length-1} in attesa`:""}</small></span><strong>${l>0?Math.floor(l/3600e3)+" h "+pad(Math.floor(l%3600e3/60e3)):"Scaduta"}</strong></button>`:`<div class="card fatto"><b>Nessuna richiesta da rispondere</b><small>${chiuso?`Il sito accetta richieste per soggiorni dal ${esc(fd(g.da,{day:"numeric",month:"long",year:"numeric"}))}.`:"Quando qualcuno chiede una stanza, compare qui."}</small></div>`}
   <div class="card fascia"><div><small>Arrivi</small><b>${arr.length}</b></div><div><small>Partenze</small><b>${dep.length}</b></div><div><small>Occupate</small><b>${inn.length}<i>/5</i></b></div><div class="${dirty?"warnc":""}"><small>Da pulire</small><b>${dirty}</b></div></div>
   <div class="card sett"><div class="tst"><b>Le stanze, prossimi 7 giorni</b><button data-t="cal">Calendario</button></div><div class="gri"><span></span>${GI.map((x,i)=>`<em class="${i?"":"o"}">${GG[pd(x).getDay()]}<b>${pd(x).getDate()}</b></em>`).join("")}<span></span>${st.map(([r,x])=>`<button class="sn" data-rm="${esc(r)}">${esc(r)}</button>${GI.map(y=>{const o=occup(r,y,piu(y,1))[0];return `<button class="qd ${oc(r,y)}" ${o?`data-ved="${o.k}:${esc(o.id)}"`:`data-pg="${r}|${y}"`} aria-label="${r}, ${fd(y)}: ${o?"occupata":"libera"}"></button>`}).join("")}<button class="pu ${STL[x.status][1]}" data-rm="${esc(r)}" aria-label="${esc(r)}: ${STL[x.status][0]}">${STL[x.status][0]}</button>`).join("")}</div></div>
   ${arr.length||dep.length?`<div class="g2">${arr.length?`<div class="card pad"><div class="hd3">Arrivano oggi</div>${arr.map(who).join("")}</div>`:""}${dep.length?`<div class="card pad"><div class="hd3">Partono oggi</div>${dep.map(who).join("")}</div>`:""}</div>`:`<div class="card riga"><span>Prossimo arrivo</span><b>${nx?esc(fd(nx.d_from,{day:"numeric",month:"long"}))+", "+esc(nx.name):"nessuno in programma"}</b></div>`}
   <div class="card lista"><div class="tst"><b>Il sito adesso</b><button data-go="imp">Modifica</button></div>
    <div class="riga"><span>Visite, ultimi 7 giorni</span><b>${v7}</b></div><div class="riga"><span>Prenotabile</span><b>${g.da?esc(fd(g.da))+" – "+esc(fd(g.a,{day:"numeric",month:"short",year:"numeric"})):"—"}</b></div><div class="riga"><span>Avviso</span><b>${c.avviso&&c.avviso.t&&(!c.avviso.fino||c.avviso.fino>=d)?esc(c.avviso.t):"nessuno"}</b></div><div class="riga"><span>Foto aggiunte</span><b>${(S.FT||[]).filter(f=>f.sito==="eolo"&&f.visibile).length}</b></div></div>`}
BIND.oggi=()=>{legaCerca();$$("[data-rm]").forEach(b=>b.onclick=()=>{const r=b.dataset.rm,x=roomState(r);
  sheet(esc(r),`<p class="mut" style="margin:0 0 12px">Ultimo aggiornamento: ${esc(new Date(x.updated_at).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}${x.auto?". Un ospite è partito dopo l'ultima pulizia.":""}</p>
   <div class="cl3">${Object.entries(STL).map(([k,v])=>`<button class="rm ${v[1]} ${x.status===k?"sel":""}" data-cs="${k}"><b>${v[0]}</b></button>`).join("")}</div>`,o=>o.querySelectorAll("[data-cs]").forEach(c=>c.onclick=async()=>{try{await setClean(r,c.dataset.cs);o.remove();render();toast(r+": "+STL[c.dataset.cs][0].toLowerCase())}catch(e){toast(e.message)}}))})};


/* tempo per rispondere: lo stesso scritto sullo scontrino dell'ospite */
const ORE=()=>(S.CF&&S.CF.ore)||3,diNotte=r=>{const h=+new Date(r.created_at).toLocaleString("en-GB",{hour:"2-digit",hour12:false,timeZone:"Europe/Rome"})%24;return h>=23||h<5},oreR=r=>diNotte(r)?Math.max(6,ORE()):ORE(),manca=r=>new Date(r.created_at).getTime()+oreR(r)*3600e3-Date.now();
/* Richieste */
function timer(r){const lim=new Date(r.created_at).getTime()+oreR(r)*3600e3,l=lim-Date.now();
  if(r.status!=="nuova")return `<div class="timer"><small>${r.status==="accettata"?"Accettata":r.status==="rifiutata"?"Rifiutata":"Annullata"}</small></div>`;
  if(l<=0)return `<div class="timer late"><b>Scaduta</b><small>da ${-l<864e5*2?Math.round(-l/3600e3)+" ore":Math.round(-l/864e5)+" giorni"}</small></div>`;
  const h=Math.floor(l/3600e3),m=Math.floor(l%3600e3/60e3);return `<div class="timer ${l<3600e3?"late":l<oreR(r)*1800e3?"soon":"okk"}"><b>${h} h ${pad(m)}</b><small>${diNotte(r)?"di notte: 6 ore":"per rispondere"}</small></div>`}
function reqView(){const k=(S.reqQ||"").toLowerCase().trim();const L=S.R.filter(r=>S.reqF==="tutte"||r.status===S.reqF).filter(r=>!k||[r.name,r.phone,r.code,r.guest_code,r.email].some(x=>String(x||"").toLowerCase().includes(k)));if(S.reqF==="nuova")L.sort((a,b)=>manca(a)-manca(b));else if(S.reqF==="accettata")L.sort((a,b)=>a.d_from<b.d_from?-1:1);
  const nw=S.R.filter(r=>r.status==="nuova").length,acc=S.R.filter(r=>r.status==="accettata"),inc=acc.reduce((a,r)=>a+(+r.price||0),0);
  return `<div class="top"><h1>Richieste</h1><div class="seg"><button data-f="nuova" class="${S.reqF==="nuova"?"on":""}">Nuove</button><button data-f="accettata" class="${S.reqF==="accettata"?"on":""}">Accettate</button><button data-f="tutte" class="${S.reqF==="tutte"?"on":""}">Tutte</button></div><div class="sub">Quelle inviate dal sito arrivano qui, la più urgente in alto. L'ospite ha uno scontrino con lo stesso numero e sa che rispondi entro ${ORE()} ore.</div></div><input class="in" id="rq" type="search" placeholder="Cerca per nome, telefono o numero (E-…)" value="${esc(S.reqQ||"")}" style="margin-bottom:14px">
   ${L.length?L.map(r=>{const n=nights(r.d_from,r.d_to),ov=r.room!=="Qualsiasi"&&r.status==="nuova"?overlap(r.room,r.d_from,r.d_to,r.id):[];const est=r.room!=="Qualsiasi"?priceFor(r.room,r.d_from,r.d_to):null;
    return `<div class="card rq"><div><h3>${esc(r.name)}</h3><div class="meta">${esc(fd(r.d_from,{weekday:"short",day:"numeric",month:"short"}))} → ${esc(fd(r.d_to,{weekday:"short",day:"numeric",month:"short",year:"numeric"}))} · ${n} ${n===1?"notte":"notti"} · ${r.guests} ospiti</div>
     <div class="tags"><span class="tag room">${esc(r.room==="Qualsiasi"?"Stanza qualsiasi":r.room)}</span><span class="tag ${r.status==="nuova"?"new":r.status==="accettata"?"acc":"rif"}">${r.status==="nuova"?"Nuova":r.status==="accettata"?"Accettata"+(r.price?" · "+eur(r.price):""):r.status==="rifiutata"?"Rifiutata":"Annullata"}</span>${r.guest_code?`<span class="tag gc">Ospite ${esc(r.guest_code)}</span>`:""}<span class="tag">${esc(r.code)}</span>${ov.length?`<span class="tag warn">Occupata: ${esc(ov.join(", "))}</span>`:""}${r.status==="nuova"?(l=>`<span class="tag ${l.length?"acc":"warn"}">${l.length?`${l.length} ${l.length===1?"stanza libera":"stanze libere"}`:"Nessuna stanza libera"}</span>`)(libere(r.d_from,r.d_to)):""}${est!=null&&r.status==="nuova"?`<span class="tag">Listino: ${eur(est)}</span>`:""}</div></div>${timer(r)}
     ${r.note?`<div class="note">“${esc(r.note)}”</div>`:""}
     <div class="acts">${r.status==="nuova"?`<button class="btn bs" data-acc="${r.id}">Accetta</button><button class="btn bd" data-rif="${r.id}">Rifiuta</button>`:""}${r.phone?`<a class="btn bg" href="https://wa.me/${esc(r.phone.replace(/\D/g,""))}" target="_blank" rel="noopener">WhatsApp</a><a class="btn bo" href="tel:${esc(r.phone.replace(/[^\d+]/g,""))}">Chiama</a>`:""}${r.email?`<a class="btn bo" href="mailto:${esc(r.email)}">Email</a>`:""}${r.status==="accettata"?`<button class="btn bo" data-ved="r:${esc(r.id)}">Apri</button>`:""}</div></div>`}).join("")
   :`<div class="card empty">${S.reqF==="nuova"?"Nessuna richiesta da rispondere. Quando qualcuno chiede una stanza dal sito, compare qui.":"Niente da mostrare."}</div>`}
<div class="kpi" style="margin-top:18px"><div class="card"><small>Da rispondere</small><b>${nw}</b></div><div class="card"><small>Accettate</small><b>${acc.length}</b></div><div class="card"><small>Ospiti in stagione</small><b>${acc.reduce((a,r)=>a+(+r.guests||0),0)}</b></div><div class="card"><small>Fatturato stagione</small><b class="pos">${eur(inc)}</b></div></div>`}
function msgFor(r,ok){const n=nights(r.d_from,r.d_to);const fdl=s=>fd(s,{weekday:"long",day:"numeric",month:"long"});
  return ok?`Ciao ${r.name.split(" ")[0]}, siamo Le Stanze di Eolo! La tua richiesta ${r.code} è confermata: stanza ${r.room}, da ${fdl(r.d_from)} a ${fdl(r.d_to)} (${n} notti, ${r.guests} ospiti)${r.price?`, totale ${eur(r.price)}`:""}. Ti aspettiamo a Marsala, a 500 metri dal mare!`
   :`Ciao ${r.name.split(" ")[0]}, siamo Le Stanze di Eolo. Grazie per la richiesta ${r.code}: purtroppo per le date da ${fdl(r.d_from)} a ${fdl(r.d_to)} non abbiamo disponibilità. Se puoi spostare le date, scrivici e ti troviamo una soluzione.`}
BIND.req=()=>{const Q=$("#rq");Q.oninput=()=>{S.reqQ=Q.value;clearTimeout(S.tq);S.tq=setTimeout(()=>{render();const n=$("#rq");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},350)};
  $$("[data-f]").forEach(b=>b.onclick=()=>{S.reqF=b.dataset.f;render()});
  $$("[data-acc]").forEach(b=>b.onclick=()=>{const r=S.R.find(x=>x.id===b.dataset.acc);const lib=ROOMS.filter(x=>!overlap(x,r.d_from,r.d_to,r.id).length);let room=lib.includes(r.room)?r.room:lib.length===1?lib[0]:"";
    const est=()=>room?priceFor(room,r.d_from,r.d_to):null;
    sheet("Accetta la richiesta",`<p style="margin:0 0 6px;color:var(--mute)">${esc(r.name)} · ${nights(r.d_from,r.d_to)} notti · ${r.guests} ospiti</p>
     <label class="f">Stanza · ${lib.length?lib.length+(lib.length===1?" libera":" libere"):"nessuna libera"} in quelle date</label><div class="chips" id="arm">${ROOMS.map(x=>`<button class="chip ${x===room?"on":""}" data-r="${x}" ${lib.includes(x)?"":"disabled"}>${x}</button>`).join("")}</div><div class="err" id="aov"></div>
     <label class="f">Prezzo totale (€)</label><input class="in" id="apr" inputmode="decimal" placeholder="Es. 280" value="${est()!=null?est():""}">
     <label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="acn" checked> Segna l'incasso nei conti (alla data di arrivo)</label>
     <button class="btn bs" id="ago" style="width:100%;margin-top:14px">Conferma</button>`,o=>{
      const chk=()=>{const ov=room?overlap(room,r.d_from,r.d_to,r.id):[];o.querySelector("#aov").textContent=ov.length?"In quelle date è già occupata: "+ov.join(", "):lib.length?"":"Nessuna stanza libera in quelle date: proponi altre date all'ospite."};chk();
      o.querySelectorAll("[data-r]").forEach(c=>c.onclick=()=>{room=c.dataset.r;o.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("on",x===c));const e=est();if(e!=null)o.querySelector("#apr").value=e;chk()});
      o.querySelector("#ago").onclick=async()=>{if(!room){o.querySelector("#aov").textContent="Scegli la stanza";return}
        const pr=parseFloat(String(o.querySelector("#apr").value).replace(",","."))||null;
        try{await DB.upd("eolo_requests",r.id,{status:"accettata",room,price:pr,done_at:new Date().toISOString()});
         let gc="";try{gc=await guestCode(r.id)}catch(e){}r.guest_code=gc;
         if(pr&&o.querySelector("#acn").checked)await DB.add("eolo_conti",{d:r.d_from,kind:"in",amount:pr,cat:"Soggiorno",note:(gc?"Ospite "+gc+" · ":"")+r.name+" · "+r.code,room});
         Object.assign(r,{status:"accettata",room,price:pr});await loadAll();o.remove();render();
         const m=encodeURIComponent(msgFor(r,true));
         sheet("Fatto! Ora avvisa l'ospite",`${r.guest_code?`<div class="gcode"><small>Codice ospite</small><b>${esc(r.guest_code)}</b></div>`:""}<p style="color:var(--mute);margin:0 0 12px">${pr&&o.querySelector("#acn").checked?"Il prezzo è già nel fatturato della stagione. ":""}Il messaggio è già scritto: tocca e invia.</p><div style="display:grid;gap:8px"><a class="btn bg" target="_blank" rel="noopener" href="https://wa.me/${r.phone.replace(/\D/g,"")}?text=${m}">Conferma su WhatsApp</a><a class="btn bo" href="mailto:${esc(r.email)}?subject=${encodeURIComponent("Conferma Le Stanze di Eolo "+r.code)}&body=${m}">Conferma per email</a></div>`)}
        catch(e){o.querySelector("#aov").textContent=e.message}}})});
  $$("[data-rif]").forEach(b=>b.onclick=()=>{const r=S.R.find(x=>x.id===b.dataset.rif);
    sheet("Rifiutare la richiesta?",`<p style="color:var(--mute);margin:0 0 12px">${esc(r.name)} · ${esc(r.room)}. Dopo ti preparo il messaggio per l'ospite.</p><button class="btn bd" id="rgo" style="width:100%">Rifiuta</button>`,o=>{
      o.querySelector("#rgo").onclick=async()=>{await DB.upd("eolo_requests",r.id,{status:"rifiutata",done_at:new Date().toISOString()});await loadAll();o.remove();render();
        const m=encodeURIComponent(msgFor(r,false));sheet("Avvisa l'ospite",`<div style="display:grid;gap:8px"><a class="btn bg" target="_blank" rel="noopener" href="https://wa.me/${r.phone.replace(/\D/g,"")}?text=${m}">Scrivi su WhatsApp</a><a class="btn bo" href="mailto:${esc(r.email)}?subject=${encodeURIComponent("Le Stanze di Eolo "+r.code)}&body=${m}">Scrivi per email</a></div>`)}})});
};
/* Calendario */
function calView(){cercaDate();const m=S.cal,y=m.getFullYear(),mo=m.getMonth(),nd=new Date(y,mo+1,0).getDate(),td=today(),days=Array.from({length:nd},(_,i)=>iso(new Date(y,mo,i+1))),per=S.calV==="st";
  const LB=days.map(d=>libere(d,piu(d,1)).length),rate=Math.round(LB.reduce((a,b)=>a+5-b,0)/(nd*5)*100),off=(new Date(y,mo,1).getDay()+6)%7;
  const mese=`<div class="card mesi"><div class="sg" aria-hidden="true">${["lun","mar","mer","gio","ven","sab","dom"].map(x=>`<span>${x}</span>`).join("")}</div><div class="gio">${"<span></span>".repeat(off)}${days.map((d,i)=>{const l=LB[i],q=d===S.sf?"da":d===S.st?"al":d>S.sf&&d<S.st?"tra":"";return `<button data-g="${d}" class="${q} ${d===td?"og":""} ${d<td?"pas":""}" aria-label="${fd(d,{day:"numeric",month:"long"})}, ${l} libere"><b>${i+1}</b><i class="l${l}">${ROOMS.map((_,j)=>`<u class="${j<l?"":"x"}"></u>`).join("")}</i></button>`}).join("")}</div><p class="mut pic2">${S.pick?"Ora tocca il giorno di partenza.":"Tocca il giorno di arrivo, poi quello di partenza. Le barre piene sono le stanze libere."}</p></div><section class="cerca giu"><div id="esi">${esitoCerca()}</div></section>`;
  const occ=(room,d)=>{const a=occup(room,d,piu(d,1))[0];if(a)return{k:a.k==="r"?"acc":"blk",l:a.l.split(" ")[0],f:a.f,t:a.t,id:a.k+":"+a.id};const p=S.R.find(r=>r.status==="nuova"&&r.room===room&&d>=r.d_from&&d<r.d_to);return p?{k:"pen",l:"Richiesta",f:p.d_from,t:p.d_to,id:"p:"+p.id}:null};
  const tab=()=>`<div class="card calw"><table class="cal"><thead><tr><th class="rn">Stanza</th>${days.map(d=>{const x=pd(d);return `<th class="${[0,6].includes(x.getDay())?"we":""} ${d===td?"tod":""}"><small>${GG[x.getDay()]}</small>${x.getDate()}</th>`}).join("")}</tr></thead><tbody>${ROOMS.map(r=>`<tr><th class="rn">${num(r)}</th>${days.map(d=>{const o=occ(r,d);if(!o)return `<td data-free="${r}|${d}"></td>`;const s=d===o.f||d===days[0],e=piu(d,1)===o.t;return `<td data-occ="${esc(o.id)}"><div class="bar ${o.k} ${d===o.f?"s":""} ${e?"e":""}">${s?`<span>${esc(o.l)}</span>`:""}</div></td>`}).join("")}</tr>`).join("")}</tbody></table></div><div class="lg"><span><i style="background:var(--b)"></i>Prenotata</span><span><i class="lb"></i>Chiusa</span><span><i style="background:var(--sun)"></i>Richiesta in attesa</span></div>`;
  return `<div class="top cl"><h1>${m.toLocaleDateString("it-IT",{month:"long"})} <em>${y}</em></h1><div class="fre"><button id="cp" aria-label="Mese prima">‹</button><button id="cn" aria-label="Mese dopo">›</button></div></div><div class="cstr"><div class="seg"><button data-cv="me" class="${per?"":"on"}">Mese</button><button data-cv="st" class="${per?"on":""}">Stanze</button></div><span>${rate}% occupato</span><button class="btn bp" id="cadd">Prenota</button></div>${per?tab():mese}`}
function blockSheet(room,d,al){let rm=room||ROOMS[0],lb="Chiusa";
  sheet("Chiudi una stanza",`<label class="f">Stanza</label><div class="chips">${ROOMS.map(x=>`<button class="chip ${x===rm?"on":""}" data-r="${x}">${x}</button>`).join("")}</div>
   <div class="row"><div><label class="f" for="bf">Dal</label><input class="in" type="date" id="bf" value="${d||""}"></div><div><label class="f" for="bt">Riapre il</label><input class="in" type="date" id="bt" value="${al||(d?piu(d,1):"")}"></div></div>
   <label class="f">Motivo</label><div class="chips">${["Chiusa","Lavori","Uso famiglia"].map((x,i)=>`<button class="chip ${i?"":"on"}" data-l="${x}">${x}</button>`).join("")}</div>
   <div class="err" id="be" role="alert"></div><button class="btn bp" id="bgo" style="width:100%">Chiudi la stanza</button>`,o=>{
   o.querySelectorAll("[data-r]").forEach(c=>c.onclick=()=>{rm=c.dataset.r;o.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("on",x===c))});
   o.querySelectorAll("[data-l]").forEach(c=>c.onclick=()=>{lb=c.dataset.l;o.querySelectorAll("[data-l]").forEach(x=>x.classList.toggle("on",x===c))});
   o.querySelector("#bgo").onclick=async()=>{const f=o.querySelector("#bf").value,t=o.querySelector("#bt").value,e=x=>o.querySelector("#be").textContent=x;if(!f||!t||t<=f)return e("Controlla le date.");
     const ov=occup(rm,f,t)[0];if(ov)return e(`${rm} è già occupata: ${ov.l}, ${fd(ov.f)} – ${fd(ov.t)}.`);
     try{await DB.add("eolo_blocks",{room:rm,d_from:f,d_to:t,label:lb});await loadAll();o.remove();render();toast(rm+" chiusa")}catch(x){e(x.message)}}})}
BIND.cal=()=>{const mv=k=>{S.cal=new Date(S.cal.getFullYear(),S.cal.getMonth()+k,1);render()};$("#cp").onclick=()=>mv(-1);$("#cn").onclick=()=>mv(1);$$("[data-cv]").forEach(b=>b.onclick=()=>{S.calV=b.dataset.cv;render()});
  $("#cadd").onclick=()=>prenSheet(libere(S.sf,S.st)[0],S.sf,S.st);
  $$("[data-g]").forEach(b=>b.onclick=()=>{const d=b.dataset.g;if(S.pick&&d>S.sf){S.st=d;S.pick=0}else{S.sf=d;S.st=piu(d,1);S.pick=1}render()});
  $$("#esi [data-pren]").forEach(x=>x.onclick=()=>prenSheet(x.dataset.pren,S.sf,S.st));$$("#esi [data-vai]").forEach(x=>x.onclick=()=>{[S.sf,S.st]=x.dataset.vai.split("|");S.cal=pd(S.sf);render()});
  $$("[data-free]").forEach(c=>c.onclick=()=>{const[r,d]=c.dataset.free.split("|");prenSheet(r,d,piu(d,1))});$$("[data-occ]").forEach(c=>c.onclick=()=>vedi(c.dataset.occ));const o=$(".cal .tod");if(o)$(".calw").scrollLeft=o.offsetLeft-90};
/* Prezzi */
function przView(){const by=r=>S.P.filter(p=>p.room===r);
  return `<div class="top"><h1>Prezzi</h1><button class="btn bp" id="padd">+ Nuovo periodo</button><div class="sub">Prezzo a notte per stanza e periodo. Servono per calcolare il totale quando accetti una richiesta, e sul sito compare "da € … a notte".</div></div>
   ${ROOMS.map(r=>{const L=by(r);return `<div class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px 4px"><b style="font-size:17px">${r}</b><span class="tag">${L.length?"da "+eur(Math.min(...L.map(p=>+p.night)))+" a notte":"nessun prezzo"}</span></div>
    ${L.length?`<table class="t"><thead><tr><th>Periodo</th><th class="r">A notte</th><th class="r">Minimo</th><th></th></tr></thead><tbody>${L.map(p=>`<tr><td>${fd(p.d_from,{day:"numeric",month:"short",year:"numeric"})} → ${fd(p.d_to,{day:"numeric",month:"short",year:"numeric"})}</td><td class="r"><b>${eur(p.night)}</b></td><td class="r">${p.min_nights} ${p.min_nights==1?"notte":"notti"}</td><td class="r"><button class="x" data-pdel="${p.id}" aria-label="Cancella">×</button></td></tr>`).join("")}</tbody></table>`:`<p style="color:var(--mute);padding:0 16px 14px;margin:6px 0 0">Aggiungi il primo periodo.</p>`}</div>`}).join("")}`}
BIND.prz=()=>{$("#padd").onclick=()=>{let sel=new Set([ROOMS[0]]);
  sheet("Nuovo periodo di prezzo",`<label class="f">Stanze</label><div class="chips">${ROOMS.map((x,i)=>`<button class="chip ${i?"":"on"}" data-r="${x}">${x}</button>`).join("")}<button class="chip" data-all>Tutte</button></div>
   <div class="row"><div><label class="f">Dal</label><input class="in" type="date" id="pf"></div><div><label class="f">Al</label><input class="in" type="date" id="pt"></div></div>
   <div class="row"><div><label class="f">Prezzo a notte (€)</label><input class="in" id="pn" inputmode="decimal" placeholder="Es. 70"></div><div><label class="f">Notti minime</label><input class="in" id="pm" inputmode="numeric" value="1"></div></div>
   <div class="err" id="pe"></div><button class="btn bp" id="pgo" style="width:100%;margin-top:10px">Salva</button>`,o=>{
   const sync=()=>o.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("on",sel.has(x.dataset.r)));
   o.querySelectorAll("[data-r]").forEach(c=>c.onclick=()=>{sel.has(c.dataset.r)?sel.delete(c.dataset.r):sel.add(c.dataset.r);sync()});
   o.querySelector("[data-all]").onclick=()=>{sel=new Set(ROOMS);sync()};
   o.querySelector("#pgo").onclick=async()=>{const f=o.querySelector("#pf").value,t=o.querySelector("#pt").value,n=parseFloat(String(o.querySelector("#pn").value).replace(",",".")),mn=parseInt(o.querySelector("#pm").value)||1;
     if(!sel.size||!f||!t||t<f||!(n>0)){o.querySelector("#pe").textContent="Controlla stanze, date e prezzo";return}
     for(const r of sel)await DB.add("eolo_prices",{room:r,d_from:f,d_to:t,night:n,min_nights:mn});await loadAll();o.remove();render();toast("Prezzo salvato")}})};
  $$("[data-pdel]").forEach(b=>b.onclick=async()=>{await DB.del("eolo_prices",b.dataset.pdel);await loadAll();render()})};
/* Conti */
const sum=(R,k)=>R.filter(r=>r.kind===k).reduce((a,r)=>a+ +r.amount,0);
function rangeOf(ref,per){return per==="mese"?[iso(new Date(ref.getFullYear(),ref.getMonth(),1)),iso(new Date(ref.getFullYear(),ref.getMonth()+1,0))]:[ref.getFullYear()+"-01-01",ref.getFullYear()+"-12-31"]}
function cntView(){const [f,t]=rangeOf(S.ref,S.per);const R=S.C.filter(c=>c.d>=f&&c.d<=t);
  const pr=S.per==="mese"?new Date(S.ref.getFullYear(),S.ref.getMonth()-1,1):new Date(S.ref.getFullYear()-1,0,1);const [pf,pt]=rangeOf(pr,S.per);const P=S.C.filter(c=>c.d>=pf&&c.d<=pt);
  const inn=sum(R,"in"),out=sum(R,"out"),net=inn-out;
  const dl=(a,b,inv)=>{if(!b)return `<small>nessun confronto</small>`;const p=Math.round((a-b)/Math.abs(b)*100),up=p>=0;return `<small class="${(inv?!up:up)?"pos":"neg"}" style="font-weight:800">${up?"▲":"▼"} ${Math.abs(p)}% vs ${S.per==="mese"?"mese prima":"anno prima"}</small>`};
  // grafico
  let ch="";if(S.per==="anno"){const I=Array(12).fill(0),O=Array(12).fill(0);R.forEach(r=>{const m=+r.d.slice(5,7)-1;(r.kind==="in"?I:O)[m]+= +r.amount});const mx=Math.max(1,...I,...O),W=640,Hh=220,pl=44,pb=26,bw=(W-pl-10)/12;
    ch=`<svg viewBox="0 0 ${W} ${Hh}" class="chs">`;for(let i=0;i<=4;i++){const y=10+(Hh-pb-10)*i/4;ch+=`<line x1="${pl}" x2="${W-6}" y1="${y}" y2="${y}" stroke="#E8EDF5"/><text x="${pl-6}" y="${y+4}" text-anchor="end">${Math.round(mx*(1-i/4))}</text>`}
    I.forEach((v,i)=>{const x=pl+i*bw+bw*.15,w=bw*.33,hi=(Hh-pb-10)*v/mx,ho=(Hh-pb-10)*O[i]/mx;ch+=`<rect x="${x}" y="${Hh-pb-hi}" width="${w}" height="${hi}" rx="3" fill="#16A34A"/><rect x="${x+w+2}" y="${Hh-pb-ho}" width="${w}" height="${ho}" rx="3" fill="#E5484D"/><text x="${pl+i*bw+bw/2}" y="${Hh-8}" text-anchor="middle">${MESI[i]}</text>`});ch+="</svg>"}
  else{const nd=new Date(S.ref.getFullYear(),S.ref.getMonth()+1,0).getDate(),day=Array(nd).fill(0);R.forEach(x=>day[+x.d.slice(8,10)-1]+=(x.kind==="in"?1:-1)*x.amount);let c=0;const cum=day.map(v=>c+=v),mn=Math.min(0,...cum),mx=Math.max(1,...cum),W=640,Hh=200,pl=44,pb=24,sy=v=>10+(Hh-pb-10)*(mx-v)/(mx-mn||1),sx=i=>pl+(W-pl-10)*i/(nd-1);
    const pts=cum.map((v,i)=>sx(i)+","+sy(v)).join(" ");ch=`<svg viewBox="0 0 ${W} ${Hh}" class="chs"><line x1="${pl}" x2="${W-6}" y1="${sy(0)}" y2="${sy(0)}" stroke="#C9D3E3" stroke-dasharray="4 4"/><text x="${pl-6}" y="${sy(mx)+4}" text-anchor="end">${Math.round(mx)}</text><text x="${pl-6}" y="${sy(mn)+4}" text-anchor="end">${Math.round(mn)}</text><polygon points="${sx(0)},${sy(0)} ${pts} ${sx(nd-1)},${sy(0)}" fill="${c>=0?"rgba(22,163,74,.12)":"rgba(229,72,77,.12)"}"/><polyline points="${pts}" fill="none" stroke="${c>=0?"#16A34A":"#E5484D"}" stroke-width="3"/>${[1,8,15,22,nd].map(d=>`<text x="${sx(d-1)}" y="${Hh-6}" text-anchor="middle">${d}</text>`).join("")}</svg>`}
  const cat=k=>{const by={};R.filter(r=>r.kind===k).forEach(r=>by[r.cat]=(by[r.cat]||0)+ +r.amount);const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]),tot=k==="in"?inn:out;
    return rows.length?`<div class="card" style="padding:14px 16px"><div style="display:flex;justify-content:space-between"><b>${k==="in"?"Da dove entrano i soldi":"Dove si spende"}</b><span style="color:var(--mute);font-weight:800">${eur(tot)}</span></div><table class="t cat">${rows.map(([c,v])=>`<tr><td>${esc(c)}</td><td class="bw"><i style="width:${Math.max(3,v/rows[0][1]*100)}%;background:${k==="in"?"#16A34A":"#E5484D"}"></i></td><td class="r">${Math.round(v/tot*100)}%</td><td class="r"><b>${eur(v)}</b></td></tr>`).join("")}</table></div>`:""};
  const byRoom={};R.filter(r=>r.kind==="in"&&r.room).forEach(r=>byRoom[r.room]=(byRoom[r.room]||0)+ +r.amount);const best=Object.entries(byRoom).sort((a,b)=>b[1]-a[1])[0];
  const by={};R.filter(r=>r.kind==="out").forEach(r=>by[r.cat]=(by[r.cat]||0)+ +r.amount);const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  const ins=[];if(top)ins.push(`La spesa più grande è <b>${esc(top[0])}</b>: ${eur(top[1])} (${Math.round(top[1]/out*100)}% delle uscite).`);if(best)ins.push(`La stanza che rende di più è <b>${esc(best[0])}</b>: ${eur(best[1])}.`);
  if(inn)ins.push(`Su 100 € incassati ne restano <b>${Math.round(net/inn*100)}</b>.`);if(net<0)ins.push(`<b>Attenzione:</b> le uscite superano le entrate di ${eur(-net)}.`);if(!ins.length)ins.push("Segna entrate e uscite: qui compare l'analisi.");
  return `<div class="top"><h1>Conti</h1><div class="seg"><button data-per="mese" class="${S.per==="mese"?"on":""}">Mese</button><button data-per="anno" class="${S.per==="anno"?"on":""}">Anno</button></div><div class="seg"><button id="kp">‹</button><button class="on" style="min-width:130px;text-transform:capitalize">${S.per==="mese"?S.ref.toLocaleDateString("it-IT",{month:"long",year:"numeric"}):"Anno "+S.ref.getFullYear()}</button><button id="kn">›</button></div><button class="btn bo" id="kcsv">Excel</button></div>
   <div class="kpi"><div class="card"><small>Entrate (lordo)</small><b class="pos">${eur(inn)}</b>${dl(inn,sum(P,"in"))}</div><div class="card"><small>Uscite</small><b class="neg">${eur(out)}</b>${dl(out,sum(P,"out"),true)}</div><div class="card"><small>Netto</small><b class="${net<0?"neg":"pos"}">${seur(net)}</b>${dl(net,sum(P,"in")-sum(P,"out"))}</div><div class="card"><small>Margine</small><b>${inn?Math.round(net/inn*100)+"%":"—"}</b><small>di ogni euro incassato</small></div></div>
   <div class="g2"><div class="card" style="padding:14px 16px"><b>${S.per==="anno"?"Entrate e uscite mese per mese":"Andamento del mese"}</b>${ch}</div><div class="card ins" style="padding:14px 16px"><b>Analisi automatica</b><ul>${ins.map(x=>`<li>${x}</li>`).join("")}</ul></div></div>
   <div class="g2" style="margin-top:12px">${cat("in")}${cat("out")}</div>${seasonBox()}
   <div class="card" style="margin-top:12px"><div style="display:flex;gap:8px;padding:14px 16px;align-items:center"><b style="flex:1">Movimenti</b><button class="btn bo" id="kin" style="color:#0F7A3A">+ Entrata</button><button class="btn bo" id="kout" style="color:#B42318">− Uscita</button></div>
   ${R.length?`<table class="t"><thead><tr><th>Data</th><th>Voce</th><th class="r">Importo</th><th></th></tr></thead><tbody>${R.sort((a,b)=>a.d<b.d?1:-1).map(r=>`<tr><td>${fd(r.d)}</td><td><b>${esc(r.cat)}</b><small>${esc([r.room,r.note].filter(Boolean).join(" · "))}</small></td><td class="r ${r.kind==="in"?"pos":"neg"}"><b>${r.kind==="in"?"+":"−"} ${eur(r.amount)}</b></td><td class="r"><button class="x" data-kdel="${r.id}" aria-label="Cancella">×</button></td></tr>`).join("")}</tbody></table>`:`<p style="color:var(--mute);padding:0 16px 16px">Nessun movimento.</p>`}</div>`}
function seasonBox(){const A=S.R.filter(r=>r.status==="accettata"),C=S.C,codes=A.map(r=>r.guest_code).filter(Boolean).sort((a,b)=>(+a.slice(1)-+b.slice(1))||a.localeCompare(b));
  const g=sum(C,"in"),k=sum(C,"out"),gu=A.reduce((a,r)=>a+(+r.guests||0),0);
  return `<div class="card season"><div class="shd"><div><b>Stagione in corso</b><small>${codes.length?`Ospiti da A1 a ${esc(codes[codes.length-1])}`:"Nessun ospite ancora"} · il prossimo sarà ${codeAt(codes.length)}</small></div><button class="btn bd" id="kclose">Chiudi stagione</button></div>
   <div class="sgrid"><div><small>Lordo</small><b class="pos">${eur(g)}</b></div><div><small>Spese</small><b class="neg">${eur(k)}</b></div><div><small>Ospiti</small><b>${gu}</b></div><div><small>Prenotazioni</small><b>${A.length}</b></div></div></div>
   <div class="card" style="margin-top:12px"><div style="padding:14px 16px 4px"><b>Archivio stagioni</b><small style="display:block;color:var(--mute)">Ogni stagione chiusa resta qui con lordo e ospiti.</small></div>
   ${(S.Z||[]).length?`<table class="t"><thead><tr><th>Stagione</th><th class="r">Lordo</th><th class="r">Ospiti</th><th class="r">Notti</th></tr></thead><tbody>${S.Z.map(z=>`<tr><td><b>${esc(z.name)}</b><small>chiusa il ${esc(new Date(z.closed_at).toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"}))}${z.last_code?` · codici A1–${esc(z.last_code)}`:""} · netto ${seur((+z.gross)-(+z.costs))}</small></td><td class="r pos"><b>${eur(z.gross)}</b></td><td class="r"><b>${z.guests}</b><small>${z.bookings} pren.</small></td><td class="r">${z.nights}</td></tr>`).join("")}</tbody></table>`:`<div class="empty" style="padding:16px">Ancora nessuna stagione archiviata.</div>`}</div>`}
BIND.cnt=()=>{
  $("#kclose").onclick=()=>{const y=new Date().getFullYear(),def=(new Date().getMonth()<2?"Stagione "+(y-1):"Stagione "+y);
   sheet("Chiudere la stagione?",`<p style="color:var(--mute);margin:0 0 10px">Lordo, spese, ospiti e notti finiscono nell'archivio. Conti e prenotazioni ripartono da zero, i codici ospite ripartono da A1. Le richieste ancora da rispondere restano.</p>
    <label class="f">Nome della stagione</label><input class="in" id="szn" value="${esc(def)}"><label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="szk"> Ho capito: la stagione si azzera</label><div class="err" id="sze"></div>
    <button class="btn bd" id="szgo" style="width:100%;margin-top:10px">Archivia e riparti da zero</button>`,o=>o.querySelector("#szgo").onclick=async()=>{
     if(!o.querySelector("#szk").checked){o.querySelector("#sze").textContent="Spunta la casella per confermare";return}
     try{const j=await closeSeason(o.querySelector("#szn").value.trim());if(j&&j.ok===false){o.querySelector("#sze").textContent=j.err;return}await loadAll();o.remove();render();toast("Stagione archiviata")}catch(e){o.querySelector("#sze").textContent=e.message}})};$$("[data-per]").forEach(b=>b.onclick=()=>{S.per=b.dataset.per;S.ref=new Date();render()});
  const mv=k=>{S.ref=S.per==="mese"?new Date(S.ref.getFullYear(),S.ref.getMonth()+k,1):new Date(S.ref.getFullYear()+k,0,1);render()};$("#kp").onclick=()=>mv(-1);$("#kn").onclick=()=>mv(1);
  $("#kcsv").onclick=()=>{const [f,t]=rangeOf(S.ref,S.per);const R=S.C.filter(c=>c.d>=f&&c.d<=t);const s="Data;Tipo;Categoria;Stanza;Nota;Importo\n"+R.map(r=>[r.d,r.kind==="in"?"Entrata":"Uscita",r.cat,r.room||"",(r.note||"").replace(/;/g,","),String(r.kind==="in"?r.amount:-r.amount).replace(".",",")].join(";")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+s],{type:"text/csv"}));a.download=`conti-eolo-${f}.csv`;a.click()};
  const add=k=>{const cats=k==="in"?CATI:CATO;let c=cats[0],rm="";
   sheet(k==="in"?"Nuova entrata":"Nuova uscita",`<label class="f">Importo (€)</label><input class="in" id="ka" inputmode="decimal" style="font-size:24px" placeholder="0">
    <label class="f">Voce</label><div class="chips" id="kc">${cats.map((x,i)=>`<button class="chip ${i?"":"on"}" data-c="${x}">${x}</button>`).join("")}</div>
    <label class="f">Stanza (facoltativo)</label><div class="chips" id="kr"><button class="chip on" data-r="">Nessuna</button>${ROOMS.map(x=>`<button class="chip" data-r="${x}">${x}</button>`).join("")}</div>
    <div class="row"><div><label class="f">Giorno</label><input class="in" type="date" id="kd" value="${iso(new Date())}"></div><div><label class="f">Nota</label><input class="in" id="kno"></div></div>
    <div class="err" id="ke"></div><button class="btn bp" id="kgo" style="width:100%;margin-top:10px">Salva</button>`,o=>{
    o.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{c=b.dataset.c;o.querySelectorAll("[data-c]").forEach(x=>x.classList.toggle("on",x===b))});
    o.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{rm=b.dataset.r;o.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("on",x===b))});
    setTimeout(()=>o.querySelector("#ka").focus(),100);
    o.querySelector("#kgo").onclick=async()=>{const v=parseFloat(String(o.querySelector("#ka").value).replace(/[€\s.]/g,"").replace(",","."));if(!(v>0)){o.querySelector("#ke").textContent="Scrivi l'importo";return}
      await DB.add("eolo_conti",{d:o.querySelector("#kd").value||iso(new Date()),kind:k,amount:Math.round(v*100)/100,cat:c,note:o.querySelector("#kno").value.trim(),room:rm});await loadAll();o.remove();render();toast("Salvato")}})};
  $("#kin").onclick=()=>add("in");$("#kout").onclick=()=>add("out");
  $$("[data-kdel]").forEach(b=>b.onclick=()=>sheet("Cancellare il movimento?",`<button class="btn bd" id="kd2" style="width:100%">Cancella</button>`,o=>o.querySelector("#kd2").onclick=async()=>{await DB.del("eolo_conti",b.dataset.kdel);await loadAll();o.remove();render()}))};
/* Sito: foto stanze e recensioni */
function webView(){const ph=r=>{const m=S.M.find(x=>x.room===r);return m&&Array.isArray(m.photos)?m.photos:[]};
  return `<div class="top"><h1>Recensioni</h1><div class="sub">Quelle che aggiungi qui compaiono subito sul sito, dopo le quattro che ci sono già.</div></div>
   <div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px"><b style="font-size:17px">Recensioni sul sito</b><button class="btn bp" id="radd">+ Aggiungi</button></div>
   ${S.V.length?S.V.map(v=>`<div class="rv" style="display:flex;gap:10px"><div style="flex:1"><span class="stars">${"★".repeat(v.stars)}${"☆".repeat(5-v.stars)}</span> <b>${esc(v.name)}</b> <small style="color:var(--mute)">${esc(v.src||"")}</small><div>${esc(v.text)}</div></div><button class="x" data-vdel="${v.id}" aria-label="Togli">×</button></div>`).join("")
   :`<p style="color:var(--mute);padding:0 16px 16px;margin:0">Copia qui le recensioni vere dei vostri ospiti (da Booking o scritte da loro): sul sito compaiono con nome e stelle. Solo recensioni vere.</p>`}</div>`}
async function shrink(file){const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=URL.createObjectURL(file)});
  const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  return new Promise(ok=>c.toBlob(b=>ok(b),"image/jpeg",.85))}
BIND.web=()=>{
  $$("[data-up]").forEach(inp=>inp.onchange=async()=>{const r=inp.dataset.up,m=S.M.find(x=>x.room===r),P=m&&Array.isArray(m.photos)?m.photos.slice():[];
    toast("Carico le foto…");
    for(const f of [...inp.files].slice(0,8)){const b=await shrink(f);
      if(DEMO){P.push(await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)}))}
      else{const path=`${r.toLowerCase()}/${Date.now()}-${Math.random().toString(36).slice(2,6)}.jpg`;
        const up=await fetch(`${SB}/storage/v1/object/eolo/${path}`,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+SES.access_token,"Content-Type":"image/jpeg"},body:b});
        if(!up.ok){toast("Foto non caricata");continue}P.push(`${SB}/storage/v1/object/public/eolo/${path}`)}}
    await DB.upd("eolo_rooms",r,{photos:P.slice(0,12),updated_at:new Date().toISOString()},"room");await loadAll();render();toast("Foto caricate")});
  $$("[data-pd]").forEach(b=>b.onclick=async()=>{const [r,i]=b.dataset.pd.split("|");const m=S.M.find(x=>x.room===r);const P=m.photos.slice();P.splice(+i,1);await DB.upd("eolo_rooms",r,{photos:P},"room");await loadAll();render()});
  $("#radd").onclick=()=>{let st=5;sheet("Nuova recensione",`<label class="f">Nome dell'ospite</label><input class="in" id="vn" placeholder="Es. Anna, Milano">
    <label class="f">Stelle</label><div class="chips">${[5,4,3].map(n=>`<button class="chip ${n===5?"on":""}" data-s="${n}">${"★".repeat(n)}</button>`).join("")}</div>
    <label class="f">Testo</label><textarea class="in" id="vt" rows="4" placeholder="Le parole dell'ospite"></textarea>
    <label class="f">Da dove viene</label><div class="chips">${["Booking","Google","Ospite"].map((x,i)=>`<button class="chip ${i?"":"on"}" data-o="${x}">${x}</button>`).join("")}</div>
    <div class="err" id="ve"></div><button class="btn bp" id="vgo" style="width:100%;margin-top:10px">Pubblica sul sito</button>`,o=>{let src="Booking";
    o.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{st=+b.dataset.s;o.querySelectorAll("[data-s]").forEach(x=>x.classList.toggle("on",x===b))});
    o.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{src=b.dataset.o;o.querySelectorAll("[data-o]").forEach(x=>x.classList.toggle("on",x===b))});
    o.querySelector("#vgo").onclick=async()=>{const n=o.querySelector("#vn").value.trim(),t=o.querySelector("#vt").value.trim();if(n.length<2||t.length<5){o.querySelector("#ve").textContent="Scrivi nome e testo";return}
      await DB.add("eolo_reviews",{name:n,text:t,stars:st,src,d:iso(new Date())});await loadAll();o.remove();render();toast("Pubblicata")}})};
  $$("[data-vdel]").forEach(b=>b.onclick=async()=>{await DB.del("eolo_reviews",b.dataset.vdel);await loadAll();render()})};

/* ---------- avvio ---------- */
function loginView(msg){$("#root").innerHTML=`<div class="login"><div class="lcard"><img class="eti" src="../stanze-di-eolo/img/gest-512.png" alt="Le Stanze di Eolo"><h1>Le Stanze di Eolo</h1><p>Gestione della casa vacanze</p>
  <input class="in" id="ep" type="password" placeholder="Password" autocomplete="current-password" autofocus>
  <div class="err" id="eer">${esc(msg||"")}</div><button class="btn bk" id="ego" style="width:100%">Entra</button>
  <details><summary>Entra con l'accesso dell'autoscuola</summary><div style="margin-top:10px">
  <input class="in" id="gp" type="password" placeholder="Password dell'autoscuola" autocomplete="off" style="margin-bottom:8px"><input class="in" id="gm" placeholder="Mese e anno di apertura">
  <div class="err" id="ger"></div><button class="btn bo" id="ggo" style="width:100%">Entra</button></div></details></div></div>`;
  const eg=async()=>{const b=$("#ego"),pw=$("#ep").value;if(!pw){$("#eer").textContent="Scrivi la password";return}b.disabled=true;b.textContent="Entro…";
   const tries=pw.endsWith(".")?[pw]:[pw,pw+"."];let ok=false,net=false;
   for(const p of tries){try{SES=await login("eolo-gestione@drivedar.app",p);ok=true;break}catch(e){if(/fetch|network|Failed/i.test(e.message))net=true}}
   if(ok)return boot();$("#eer").textContent=net?"Connessione assente":"Password sbagliata";b.disabled=false;b.textContent="Entra"};
  $("#ego").onclick=eg;$("#ep").onkeydown=e=>{if(e.key==="Enter")eg()};
  const MS=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
  const ym=v=>{v=(v||"").toLowerCase().trim();let m=v.match(/(\d{1,2})\s*[\/\-.\s]\s*(\d{4})/);if(m)return m[2]+"-"+pad(+m[1]);const i=MS.findIndex(x=>v.includes(x)||v.includes(x.slice(0,3)));const y=(v.match(/\d{4}/)||[])[0];return i>=0&&y?y+"-"+pad(i+1):null};
  const gg=async()=>{const b=$("#ggo"),y=ym($("#gm").value),pw=$("#gp").value;if(!pw||!y){$("#ger").textContent="Scrivi password, mese e anno";return}b.disabled=true;b.textContent="Entro…";
   try{SES=await login("gestione-valenti@drivedar.app",pw+"#"+y);await boot()}catch(e){$("#ger").textContent=/fetch|network|Failed/i.test(e.message)?"Connessione assente":"Password o data sbagliate";b.disabled=false;b.textContent="Entra"}};
  $("#ggo").onclick=gg;$("#gm").onkeydown=e=>{if(e.key==="Enter")gg()}}
async function boot(){
  SES=await refresh();if(!SES){loginView();return}
  S.att=1;if(fromCache())render();else $("#root").innerHTML=`<div class="empty">Carico…</div>`;
  try{try{await loadAll();porta().catch(()=>{})}catch(e){if(!e.porta)throw e;const j=await porta();if(!j.ok&&!(await portaView(j))){esci();return}await loadAll()}S.att=S.err=0;if(ferma())syncDot();else render()}
  catch(e){S.att=0;if(e.porta){localStorage.removeItem(CK);localStorage.removeItem(AK);loginView("Questo account non può gestire Le Stanze di Eolo.")}else if(e.fuori){localStorage.removeItem(AK);loginView("Accesso scaduto: rientra.")}else if(S.loaded){S.err=1;syncDot()}else loginView("Connessione assente, riprova.")}
}
const esci=()=>{try{sessionStorage.setItem("eg_out",1)}catch(e){}localStorage.removeItem(AK);localStorage.removeItem(CK);location.reload()};
/* sincronizzazione: ogni 20 secondi e quando torni sull'app */
const ferma=()=>document.querySelector(".ov")||document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);let SY=null;const sync=()=>SY||(SY=sync1().finally(()=>SY=null));
async function sync1(){if(!S.loaded||document.hidden)return;const before=sig();try{SES=await refresh()||SES;await loadAll();S.err=0}catch(e){S.err=1;if(e.porta||e.fuori){S.loaded=false;boot();return}}
  if(document.querySelector(".ov")||document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){syncDot();return}
  if(sig()!==before)render();else syncDot()}
setInterval(sync,45e3);
/* aggiornamento lampo: il database avvisa subito quando cambia qualcosa */
(function rt(){let ws,hb,ref=0,t=null;const open=()=>{try{ws=new WebSocket(SB.replace("https","wss")+"/realtime/v1/websocket?apikey="+KEY+"&vsn=1.0.0")}catch(e){return}
  ws.onopen=()=>{ws.send(JSON.stringify({topic:"realtime:eolo-sync",event:"phx_join",payload:{config:{broadcast:{self:false},presence:{key:""},private:false}},ref:String(++ref)}));
   clearInterval(hb);hb=setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:"phoenix",event:"heartbeat",payload:{},ref:String(++ref)}))},25e3)};
  ws.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.event==="broadcast"){clearTimeout(t);t=setTimeout(sync,250)}}catch(x){}};
  ws.onclose=()=>{clearInterval(hb);setTimeout(open,3000)}};open()})();setInterval(syncDot,30e3);setInterval(()=>{if(S.loaded&&(S.tab==="req"||S.tab==="oggi")&&!document.hidden&&!document.querySelector(".ov")&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||""))render()},60e3);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});addEventListener("online",sync);
boot();
if("serviceWorker" in navigator){let T0=Date.now();navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.serviceWorker.addEventListener("message",e=>{if(e.data==="nuova"&&!ferma()&&Date.now()-T0<15e3&&!sessionStorage.getItem("eg_ric")){sessionStorage.setItem("eg_ric",1);location.reload()}})};
})();
