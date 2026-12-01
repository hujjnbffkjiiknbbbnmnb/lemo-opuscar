/* ================= V9: SERVER (Supabase) ================= */
/* Tutto passa dal server: account veri, messaggi, guide, post, amici, chiamate.
   Il server decide chi vede cosa (Row Level Security): qui l'app chiede e mostra. */
const CLOUD=(typeof DD_SB!=="undefined")&&!!window.supabase;
const SBX={rej:new Set(),miss:new Set(),ready:false,syncing:null,since:null,full:0,off:0,base:null,raw:null,views:{},busy:false,again:false,err:0,ch:null,user:null,conn:"",admin:null};
let SB=null;
if(CLOUD){
/* ---------- client ---------- */
const MEM={};
const vaultStore={getItem:k=>(db&&db._sb&&db._sb[k])||null,setItem:(k,v)=>{db._sb=db._sb||{};db._sb[k]=v;save()},removeItem:k=>{if(db&&db._sb){delete db._sb[k];save()}}};
SB=supabase.createClient(DD_SB.url,DD_SB.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:!MGMT,flowType:"implicit",storageKey:MGMT?"dd_sb_mgmt":"dd_sb",storage:MGMT?vaultStore:undefined},realtime:{params:{eventsPerSecond:4}}});
try{localStorage.removeItem("drivedar_v3");localStorage.removeItem("drivedar_v3_last")}catch(e){}
const REC0=!MGMT&&/[#&?]type=recovery/.test(location.hash+location.search);
const LNKERR=!MGMT&&/error_code=otp_expired|error=access_denied/.test(location.hash+location.search);

/* ---------- utilità ---------- */
const stable=v=>v===null||typeof v!=="object"?JSON.stringify(v===undefined?null:v):Array.isArray(v)?"["+v.map(stable).join(",")+"]":"{"+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+stable(v[k])).join(",")+"}";
const sigR=R=>ORDER.map(t=>t+":"+[...R[t].keys()].sort().map(k=>stable(R[t].get(k))).join("|")).join("#");
const omit=(o,ks)=>{const r={};for(const k in o)if(!ks.includes(k)&&o[k]!==undefined)r[k]=o[k];return r};
const PRIV=["login","phone","age","parent","email"];
const ORDER=["dd_profiles","dd_private","dd_schools","dd_members","dd_lessons","dd_posts","dd_comments","dd_bips","dd_friends","dd_calls","dd_msgs","dd_reports","dd_app"];
const srvTs=s=>s?Date.parse(s)-SBX.off:Date.now();

/* oggetti dell'app -> righe del server */
function toRows(d){
  const R={};ORDER.forEach(t=>R[t]=new Map());const put=(t,r)=>R[t].set(String(r.id),r);
  d.users.forEach(u=>{if(u._stub)return;put("dd_profiles",{id:u.id,role:u.role,blocked:!!u.blocked,data:omit(u,["id","role","blocked","pw","_stub",...PRIV])});
    const p={};PRIV.forEach(k=>{if(u[k]!==undefined&&u[k]!=="")p[k]=u[k]});if(Object.keys(p).length)put("dd_private",{id:u.id,data:p})});
  d.schools.forEach(s=>put("dd_schools",{id:s.id,owner:s.owner,verified:!!s.verified,hidden:!!s.hidden,suspended:!!s.suspended,data:omit(s,["id","owner","verified","hidden","suspended"])}));
  d.members.forEach(m=>put("dd_members",{id:m.id,user_id:m.user,school_id:m.school,status:m.status,data:omit(m,["id","user","school","status","role"])}));
  d.lessons.forEach(l=>put("dd_lessons",{id:l.id,school_id:l.school,student:l.student||null,instructor:l.instructor||null,type:l.type||"guida",data:omit(l,["id","school","student","instructor","type"])}));
  d.posts.forEach(p=>{put("dd_posts",{id:p.id,school_id:p.school,author:p.by,kind:p.kind||"foto",data:omit(p,["id","school","by","kind","bips","comments"])});
    (p.comments||[]).forEach(c=>put("dd_comments",{id:c.id,post_id:p.id,author:c.by,st:c.st||"ok",data:omit(c,["id","by","st"])}));
    (p.bips||[]).forEach(b=>put("dd_bips",{id:p.id+":"+b,post_id:p.id,user_id:b}))});
  d.friends.forEach(f=>put("dd_friends",{id:f.id,a:f.a,b:f.b,status:f.status,data:omit(f,["id","a","b","status"])}));
  d.calls.forEach(c=>put("dd_calls",{id:c.id,caller:c.from,callee:c.to,status:c.status,data:omit(c,["id","from","to","status","ts"])}));
  d.msgs.forEach(m=>put("dd_msgs",{id:m.id,sender:m.from,recipient:m.to,kind:m.kind||"text",read:!!m.read,data:omit(m,["id","from","to","kind","read"])}));
  (d.reports||[]).forEach(r=>put("dd_reports",{id:r.id,author:r.by,status:r.status||"open",data:omit(r,["id","by","status"])}));
  put("dd_app",{id:"app",data:d.app||{}});
  return R;
}
/* righe del server -> oggetti dell'app (riusa gli oggetti già aperti, così niente modifiche perse) */
function fromRows(R,prev){
  const reuse=(list,id,obj)=>{const o=list&&list.find(x=>x.id===id);if(!o)return obj;if(stable(o)!==stable(obj)){Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,obj)}return o};
  const P=prev||{users:[],schools:[],members:[],lessons:[],msgs:[],posts:[],friends:[],calls:[],reports:[]};
  const v=t=>[...(R[t]?R[t].values():[])];
  const priv={};v("dd_private").forEach(r=>priv[r.id]=r.data||{});
  const users=v("dd_profiles").map(r=>reuse(P.users,r.id,Object.assign({priv:{showStep:true,showSchool:true},lic:"B",step:0,light:null,photo:""},r.data,priv[r.id]||{},{id:r.id,role:r.role,blocked:!!r.blocked,created:(r.data&&r.data.created)||srvTs(r.created_at)})));
  const schools=v("dd_schools").map(r=>reuse(P.schools,r.id,Object.assign({lic:["B"],name:"",city:""},r.data,{id:r.id,owner:r.owner,verified:!!r.verified,hidden:!!r.hidden,suspended:!!r.suspended})));
  const members=v("dd_members").map(r=>reuse(P.members,r.id,Object.assign({},r.data,{id:r.id,user:r.user_id,school:r.school_id,status:r.status,role:r.role})));
  const lessons=v("dd_lessons").map(r=>{const o=Object.assign({},r.data,{id:r.id,school:r.school_id,type:r.type});if(r.student)o.student=r.student;if(r.instructor)o.instructor=r.instructor;return reuse(P.lessons,r.id,o)});
  const cm={},bp={};v("dd_comments").forEach(r=>{(cm[r.post_id]=cm[r.post_id]||[]).push(Object.assign({},r.data,{id:r.id,by:r.author,st:r.st}))});
  v("dd_bips").forEach(r=>{(bp[r.post_id]=bp[r.post_id]||[]).push(r.user_id)});
  const posts=v("dd_posts").map(r=>reuse(P.posts,r.id,Object.assign({},r.data,{id:r.id,school:r.school_id,by:r.author,kind:r.kind,bips:(bp[r.id]||[]).sort(),comments:(cm[r.id]||[]).sort((a,b)=>(a.ts||0)-(b.ts||0))})));
  const friends=v("dd_friends").map(r=>reuse(P.friends,r.id,Object.assign({},r.data,{id:r.id,a:r.a,b:r.b,status:r.status})));
  const calls=v("dd_calls").map(r=>reuse(P.calls,r.id,Object.assign({},r.data,{id:r.id,from:r.caller,to:r.callee,status:r.status,ts:srvTs(r.created_at)})));
  const msgs=v("dd_msgs").map(r=>reuse(P.msgs,r.id,Object.assign({ts:srvTs(r.created_at)},r.data,{id:r.id,from:r.sender,to:r.recipient,kind:r.kind,read:!!r.read}))).sort((a,b)=>a.ts-b.ts);
  const reports=v("dd_reports").map(r=>reuse(P.reports,r.id,Object.assign({},r.data,{id:r.id,by:r.author,status:r.status})));
  const app=(R.dd_app&&R.dd_app.get("app")||{}).data||{};
  return{users,schools,members,lessons,msgs,posts,friends,calls,reports,app};
}
const LOCAL_KEYS=["session","seen","fired","notified","usage","consent","accounts","sig","seenAt","days","admin","secLog","logo","_sb","views"];
/* applica uno stato server (+ modifiche locali non ancora inviate) a db, e calcola la base */
function rebuild(pending){
  const keepDb=db;
  const tmp=Object.assign(structuredClone(BLANK),fromRows(SBX.raw,null));LOCAL_KEYS.forEach(k=>{if(keepDb[k]!==undefined)tmp[k]=structuredClone(keepDb[k])});
  db=tmp;try{fixDb()}catch(e){}const base=toRows(db);db=keepDb;
  const rows={};ORDER.forEach(t=>rows[t]=new Map(base[t]));
  if(pending)pending.forEach(p=>{if(p.op==="del")rows[p.t].delete(String(p.row.id));else rows[p.t].set(String(p.row.id),p.row)});
  const nv=fromRows(rows,db);Object.assign(db,nv);db.views=Object.assign({},SBX.views);
  try{fixDb()}catch(e){}
  SBX.base=base;
}
function diff(){
  if(!SBX.base)return[];const L=toRows(db),out=[];
  ORDER.forEach(t=>{const B=SBX.base[t],C=L[t];
    C.forEach((r,id)=>{const b=B.get(id);if(!b||stable(b)!==stable(r))out.push({t,op:"up",row:r,old:b})});
    B.forEach((r,id)=>{if(!C.has(id))out.push({t,op:"del",row:{id:r.id}})})});
  const dels=out.filter(x=>x.op==="del").reverse();return out.filter(x=>x.op==="up").concat(dels);
}

/* ---------- foto: compressione e caricamento nella cartella privata ---------- */
const isData=s=>typeof s==="string"&&s.startsWith("data:image/");
function squeeze(dataUrl,max,limit=420000){
  return new Promise((ok,ko)=>{const im=new Image();im.onload=async()=>{
    let w=im.width,h=im.height,q=.8,k=Math.min(1,max/Math.max(w,h)),blob=null;
    for(let i=0;i<7;i++){const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
      const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q));if(blob&&blob.size<=limit)break;q=Math.max(.5,q-.1);k*=.82}
    blob?ok(blob):ko(new Error("foto"))};im.onerror=()=>ko(new Error("foto"));im.src=dataUrl})}
const TRY=new Map();const tkey=d=>d.length+":"+d.slice(-48);
const rnd8=()=>Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(36).padStart(2,"0")).join("").slice(0,14);
async function uploadPhotos(){
  const u=me();if(!u)return 0;let late=0;const jobs=[];
  const add=(obj,key,folder,max)=>{if(isData(obj[key]))jobs.push({obj,key,folder,max})};
  add(u,"photo","u/"+u.id,640);
  db.schools.forEach(s=>{if(s.owner===u.id||mySchool()&&mySchool().id===s.id){add(s,"logo","s/"+s.id,640);add(s,"cover","s/"+s.id,1280)}});
  db.posts.forEach(p=>{if(p.by===u.id)add(p,"img","s/"+p.school,1280)});
  db.msgs.forEach(m=>{if(m.from===u.id)add(m,"img","m/"+[m.from,m.to].sort().join("_"),1280)});
  for(const j of jobs){try{
    const blob=await squeeze(j.obj[j.key],j.max);const path=j.folder+"/"+rnd8()+".jpg";
    const {error}=await SB.storage.from("drivedar").upload(path,await blob.arrayBuffer(),{contentType:"image/jpeg",upsert:false,cacheControl:"31536000"});
    if(error)throw error;const was=j.obj[j.key];j.obj[j.key]="sb:"+path;IMG.cache.set(path,{url:was,exp:Date.now()+3e5})}
    catch(e){const k=tkey(j.obj[j.key]);const n=(TRY.get(k)||0)+1;TRY.set(k,n);
      if(n>=4){j.obj[j.key]="";toast("Una foto non si è caricata: riprova a sceglierla")}else late++}}
  return late;
}
/* le foto in attesa non partono come testo enorme: vanno dopo, appena possibile */
const stripImgs=row=>{if(!row.data)return row;let ch=false;const d=Object.assign({},row.data);["photo","logo","cover","img"].forEach(k=>{if(isData(d[k])){d[k]="";ch=true}});return ch?Object.assign({},row,{data:d}):row};

/* ---------- invio ---------- */
let _pt=null;
function schedulePush(ms=120){clearTimeout(_pt);_pt=setTimeout(pushNow,ms)}
async function pushNow(){
  if(!SBX.ready||!SBX.base)return;if(SBX.busy){SBX.again=true;return}SBX.busy=true;
  try{
    let late=await uploadPhotos();
    const items=diff().map(x=>x.op==="up"?Object.assign({},x,{row:stripImgs(x.row)}):x);
    /* visite ai profili delle autoscuole */
    for(const sid in db.views)if((db.views[sid]||0)>(SBX.views[sid]||0)){SBX.views[sid]=db.views[sid];SB.rpc("dd_view",{sid}).then(()=>{},()=>{})}
    if(items.length){
      const send=items.map(x=>({t:x.t,op:x.op,row:x.row}));
      for(let i=0;i<send.length;i+=250){
        const part=send.slice(i,i+250);const {data,error}=await SB.rpc("dd_push",{p:part});
        if(error)throw error;
        const bad=new Set((data.err||[]).map(e=>e.t+"|"+e.id));
        part.forEach(x=>{if(bad.has(x.t+"|"+x.row.id))return;if(x.op==="del")SBX.base[x.t].delete(String(x.row.id));else SBX.base[x.t].set(String(x.row.id),x.row)});
        (data.err||[]).forEach(e=>SBX.rej.add(e.t+"|"+e.id));
        if(data.err&&data.err.length){console.warn("Drivedar: modifiche rifiutate dal server",data.err);SBX.full=0;
          toast(data.err.length===1?"Questa modifica non è permessa":"Alcune modifiche non sono permesse");setTimeout(()=>pull(true),300)}
      }
    }
    SBX.err=0;setConn("");
    if(late)setTimeout(()=>schedulePush(0),2500);
  }catch(e){SBX.err++;setConn("off");setTimeout(()=>schedulePush(0),Math.min(30000,2000*SBX.err))}
  finally{SBX.busy=false;if(SBX.again){SBX.again=false;schedulePush(0)}}
}
async function flush(){for(let i=0;i<40&&(SBX.busy||_pt);i++){if(!SBX.busy&&_pt){clearTimeout(_pt);_pt=null;await pushNow()}else await new Promise(r=>setTimeout(r,100))}}

/* ---------- ricezione ---------- */
async function pull(full){
  if(!SBX.user)return;if(SBX.syncing)return SBX.syncing;
  SBX.syncing=(async()=>{
    try{
      await flush();
      const fullNow=full||!SBX.raw||!SBX.since||Date.now()-SBX.full>300000;
      const t0=Date.now();const {data,error}=await SB.rpc("dd_sync",fullNow?{}:{p_since:new Date(Date.parse(SBX.since)-15000).toISOString()});
      if(error)throw error;
      SBX.off=Date.parse(data.now)-Math.round((t0+Date.now())/2);
      const pending=SBX.base?diff().filter(x=>!SBX.rej.has(x.t+"|"+x.row.id)).map(x=>({t:x.t,op:x.op,row:x.row})):null;SBX.rej.clear();
      if(fullNow){SBX.raw={};ORDER.forEach(t=>SBX.raw[t]=new Map());SBX.full=Date.now()}
      ORDER.forEach(t=>(data[t]||[]).forEach(r=>SBX.raw[t].set(String(r.id),r)));
      (data.deleted||[]).forEach(d=>{if(SBX.raw[d.t])SBX.raw[d.t].delete(String(d.id))});
      (data.dd_views||[]).forEach(r=>{SBX.views[r.school_id]=r.n});
      SBX.since=data.now;
      const before=sigR(toRows(db));rebuild(pending);
      /* qualcuno è appena diventato visibile (es. nuova richiesta d'iscrizione): ricarico tutto */
      const miss=missing();if(fullNow)SBX.miss=miss;else if([...miss].some(x=>!SBX.miss.has(x))){SBX.syncing=null;SBX.full=0;return await pull(true)||true}
      if(!SBX.ready){SBX.ready=true}
      cacheSave();setConn("");
      return before!==sigR(toRows(db));
    }catch(e){console.warn("Drivedar sync",e);setConn("off");return false}
    finally{SBX.syncing=null}
  })();
  return SBX.syncing;
}
function missing(){const U=new Set(db.users.map(u=>u.id)),S=new Set(db.schools.map(x=>x.id)),m=new Set();
  const need=id=>{if(id&&!U.has(id))m.add(id)};
  db.members.forEach(x=>{need(x.user);if(!S.has(x.school))m.add("s"+x.school)});db.msgs.forEach(x=>{need(x.from);need(x.to)});
  db.friends.forEach(x=>{need(x.a);need(x.b)});db.calls.forEach(x=>{need(x.from);need(x.to)});db.lessons.forEach(x=>{need(x.student);need(x.instructor)});
  db.posts.forEach(p=>{need(p.by);p.comments.forEach(c=>need(c.by))});return m}
function refreshUI(changed){
  try{callTick();notifyTick()}catch(e){}
  if(!changed)return;
  const typing=document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&V.tab!=="thread";
  if(MGMT){if(V.tab==="console"&&!$("#ov").classList.contains("open")&&!typing)consoleView();return}
  if(!$("#ov").classList.contains("open")&&!typing)render();
}
async function tick(full){const ch=await pull(full);refreshUI(ch)}
if(/localhost/.test(DD_SB.url))window.__dd={pull,tick,refreshUI,diff,toRows,missing};
onRemote=function(){tick(false)};

/* ---------- cache sul telefono (solo per aprire subito l'app) ---------- */
function cacheSave(){if(MGMT)return save();try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
const _save9=save;
save=function(){
  if(MGMT){const r=_save9();if(SBX.ready)schedulePush();return r}
  try{sessionStorage.setItem("dd_s",db.session||"")}catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}
  if(SBX.ready)schedulePush();return true;
};
function wipe(){
  const keep={consent:db.consent,app:db.app};db=Object.assign(structuredClone(BLANK),keep);fixDb();
  SBX.ready=false;SBX.base=null;SBX.raw=null;SBX.since=null;SBX.user=null;SBX.views={};
  try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+"_last");sessionStorage.removeItem("dd_s")}catch(e){}
  if(!MGMT)cacheSave();
}

/* ---------- stato della connessione ---------- */
function setConn(s){if(SBX.conn===s)return;SBX.conn=s;let b=$("#ddnet");
  if(!s){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="ddnet";b.className="ddnet";document.body.appendChild(b)}
  b.textContent="Sei offline: riprovo a collegarmi…"}

/* ---------- tempo reale + controllo periodico ---------- */
function live(on){
  if(SBX.ch){try{SB.removeChannel(SBX.ch)}catch(e){}SBX.ch=null}
  if(!on)return;
  let t=null;const kick=()=>{clearTimeout(t);t=setTimeout(()=>tick(false),250)};
  try{SBX.ch=SB.channel("dd-live");["dd_msgs","dd_calls","dd_lessons","dd_friends","dd_members"].forEach(tb=>SBX.ch.on("postgres_changes",{event:"*",schema:"public",table:tb},kick));SBX.ch.subscribe()}catch(e){}
}
let _lastPoll=0;
setInterval(()=>{if(!SBX.user||document.visibilityState!=="visible")return;
  const ringing=(typeof CALL!=="undefined"&&CALL.id)||db.calls.some(c=>c.status==="ringing"&&Date.now()-c.ts<35000);
  const every=ringing?2500:(SBX.ch&&SBX.ch.state==="joined"?30000:12000);
  if(Date.now()-_lastPoll>=every){_lastPoll=Date.now();tick(false)}},1000);
setInterval(()=>{if(SBX.user&&document.visibilityState==="visible")SB.rpc("dd_beat").then(()=>{},()=>{})},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&SBX.user){_lastPoll=Date.now();tick(false)}});
addEventListener("online",()=>{if(SBX.user)tick(false)});

/* ---------- foto dal server: link temporanei firmati ---------- */
const IMG={cache:new Map(),want:new Set(),t:null};
const PIX="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
function fixImg(el){const s=el.getAttribute("src");if(!s||!s.startsWith("sb:"))return;const p=s.slice(3);el.dataset.sb=p;
  const c=IMG.cache.get(p);if(c&&c.exp>Date.now()){el.src=c.url;return}el.src=PIX;el.classList.add("sbwait");IMG.want.add(p);clearTimeout(IMG.t);IMG.t=setTimeout(signNow,30)}
async function signNow(){const ps=[...IMG.want];IMG.want.clear();if(!ps.length||!SBX.user)return;
  for(let i=0;i<ps.length;i+=100){const part=ps.slice(i,i+100);
    try{const {data}=await SB.storage.from("drivedar").createSignedUrls(part,21600);
      (data||[]).forEach(x=>{if(x.signedUrl)IMG.cache.set(x.path,{url:x.signedUrl,exp:Date.now()+20000e3})})}catch(e){}}
  $$("img[data-sb]").forEach(el=>{const c=IMG.cache.get(el.dataset.sb);if(c&&el.src!==c.url){el.src=c.url;el.classList.remove("sbwait")}})}
new MutationObserver(ms=>{for(const m of ms){if(m.type==="attributes"){fixImg(m.target);continue}
  m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==="IMG")fixImg(n);else if(n.querySelectorAll)n.querySelectorAll('img[src^="sb:"]').forEach(fixImg)})}})
  .observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
/* foto scelte dal telefono: già piccole prima ancora dell'invio */
const _pick9=pickImage;
pickImage=function(cb,max=1280){_pick9(d=>{squeeze(d,Math.min(max,1280),380000).then(b=>{const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(b)}).catch(()=>cb(d))},Math.min(max,1600))};

/* ---------- accesso ---------- */
async function afterLogin(user){
  SBX.user=user;db.session=user.id;
  await pull(true);
  let u=me();
  if(!u&&!MGMT){/* primo accesso: creo il profilo con i dati scritti alla registrazione */
    const md=user.user_metadata||{};const role=["allievo","ospite","titolare","istruttore","insegnante","segreteria"].includes(md.role)?md.role:"ospite";
    u={id:user.id,role,first:md.first||"",last:md.last||"",login:(user.email||"").toLowerCase(),phone:md.phone||"",lic:md.lic||"B",age:md.age||"18+",parent:!!md.parent,step:0,light:null,photo:"",priv:{showStep:true,showSchool:true},created:Date.now()};
    db.users.push(u);await pushNow();await pull(true);u=me();
  }
  if(u&&!MGMT){if(!db.accounts.includes(u.id))db.accounts.push(u.id);known(u)}
  live(true);SB.rpc("dd_beat").then(()=>{},()=>{});
  return u;
}
function known(u){try{const L=JSON.parse(localStorage.getItem("dd_known")||"[]").filter(x=>x.id!==u.id);L.unshift({id:u.id,first:u.first,last:u.last,role:u.role,email:u.login});localStorage.setItem("dd_known",JSON.stringify(L.slice(0,5)))}catch(e){}}
const knownList=()=>{try{return JSON.parse(localStorage.getItem("dd_known")||"[]")}catch(e){return[]}};
const errIt=e=>{const m=(e&&(e.code||e.message)||"")+"";
  if(/invalid_credentials|Invalid login/i.test(m))return"Email o password sbagliate. Tocca l'occhio 👁 per vedere cosa scrivi; se non la ricordi usa «Password dimenticata?».";
  if(/email_not_confirmed|not confirmed/i.test(m))return"Prima conferma l'email: apri il link che ti abbiamo mandato.";
  if(/weak_password|at least/i.test(m))return"Password troppo debole: almeno 8 caratteri, con lettere e numeri.";
  if(/rate|too many|429|over_email_send/i.test(m))return"Troppi tentativi: riprova tra qualche minuto.";
  if(/not authorized|address/i.test(m))return"Il server non può ancora mandare email a questo indirizzo: va attivato l'invio email (SMTP).";
  if(/fetch|network|Failed/i.test(m))return"Nessuna connessione. Controlla internet e riprova.";
  if(/sending|smtp|confirmation email/i.test(m))return"Il server non riesce a mandare l'email di conferma (invio email da configurare in Supabase).";
  if(/signups? not allowed|disabled/i.test(m))return"Le registrazioni sono disattivate in Supabase (Authentication → Sign In / Providers → Allow new users to sign up).";
  if(/captcha/i.test(m))return"Supabase chiede il captcha: disattivalo in Authentication → Attack Protection.";
  if(/is invalid|invalid format|validate email/i.test(m))return"Supabase non accetta questa email: usane una vera.";
  if(/already registered|exists/i.test(m))return"Esiste già un account con questa email: premi Accedi.";
  return"Qualcosa non ha funzionato. Dettaglio dal server: "+(((e&&e.message)||m)+"").slice(0,160)+((e&&e.status)?" ("+e.status+")":"");};
const busyBtn=(b,t)=>{if(!b)return()=>{};const o=b.innerHTML;b.disabled=true;b.innerHTML=`<span class="lk-spin"></span> ${t}`;return()=>{b.disabled=false;b.innerHTML=o}};
const goodPw=p=>p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p);

if(!MGMT){
const _authV9=authView;
authView=function(){
  const step=R.step||"welcome";
  if(SBX.connecting){authFrame(`<div class="hero">${logo(96)}<h1>Drivedar</h1><p><span class="lk-spin dark"></span> Collegamento in corso…</p></div>`);return}
  if(step==="welcome"){
    const kn=knownList();
    authFrame(`<div class="hero w3"><div data-l5="1" class="pop">${logo(108)}</div><h1>Drivedar</h1><p>${esc(db.app.slogan)}</p>
      <div class="feat"><span>🚗 Guide e promemoria</span><span>👥 Amici e bacheca</span><span>🏷️ Offerte delle autoscuole</span></div></div>
      ${kn.length?`<div class="sec" style="margin-top:0">Account usati su questo telefono</div><div class="glass list" style="margin-bottom:14px">${kn.map(x=>`<div class="li click" data-ke="${esc(x.email)}">${av(x,40)}<div class="grow"><b class="ell">${esc(x.first+" "+x.last)}</b><div class="s ell">${esc(x.email)}</div></div>${IC.right}</div>`).join("")}</div>`:""}
      <div style="display:flex;flex-direction:column;gap:10px"><button class="btn y full" id="reg">Crea un account</button><button class="btn g full" id="log">Accedi</button></div>
      <p class="note" style="text-align:center;margin-top:14px;opacity:.7">Versione 2 · collegata al server</p>`);
    $("#reg").onclick=()=>{R={step:"role"};authView()};$("#log").onclick=()=>{R={step:"login"};authView()};
    $$("[data-ke]").forEach(b=>b.onclick=()=>{R={step:"login",pre:b.dataset.ke};authView()});return;
  }
  if(step==="login"){
    authFrame(`<button class="back" id="bk">${IC.back} Indietro</button><div class="h">Bentornato</div><p class="hs">Accedi con la tua email.</p>
      <div class="field"><label>Email</label><input id="li" type="email" inputmode="email" autocomplete="username" autocapitalize="off" value="${esc(R.pre||"")}"></div>
      <div class="field"><label>Password</label><input id="pw" type="password" autocomplete="current-password"></div>
      <div class="err" id="er">${esc(R.msg||"")}</div><button class="btn d full" id="go">Accedi</button>
      <div class="two" style="margin-top:12px"><button class="btn g sm" id="fg">Password dimenticata?</button><button class="btn g sm" id="rs">Rimanda l'email di conferma</button></div>`);
    $("#bk").onclick=()=>{R={};authView()};if(R.pre)$("#pw").focus();
    const em=()=>$("#li").value.trim().toLowerCase();
    const t=async()=>{const email=em(),password=$("#pw").value;if(!/^\S+@\S+\.\S+$/.test(email))return $("#er").textContent="Scrivi la tua email.";if(!password)return;
      const done=busyBtn($("#go"),"Accedo…");const {data,error}=await SB.auth.signInWithPassword({email,password});
      if(error){done();return $("#er").textContent=errIt(error)}
      SBX.connecting=true;authView();const u=await afterLogin(data.user);SBX.connecting=false;
      if(!u){R={step:"login",pre:email,msg:"Non riesco a caricare il profilo. Riprova."};await SB.auth.signOut();wipe();return render()}
      if(u.blocked){}
      resetAlerts();V={tab:"home"};R={};_enter=true;go(isGuest(u)?"scopri":"home")};
    $("#go").onclick=t;$("#pw").onkeydown=e=>{if(e.key==="Enter")t()};
    $("#fg").onclick=async()=>{const email=em();if(!/^\S+@\S+\.\S+$/.test(email))return $("#er").textContent="Scrivi prima la tua email qui sopra.";
      const done=busyBtn($("#fg"),"Invio…");const {error}=await SB.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});done();
      $("#er").textContent=error?errIt(error):"Se l'email è giusta, ti è arrivato un link per scegliere una nuova password."};
    $("#rs").onclick=async()=>{const email=em();if(!/^\S+@\S+\.\S+$/.test(email))return $("#er").textContent="Scrivi prima la tua email qui sopra.";
      const done=busyBtn($("#rs"),"Invio…");const {error}=await SB.auth.resend({type:"signup",email,options:{emailRedirectTo:location.origin+location.pathname}});done();
      $("#er").textContent=error?errIt(error):"Fatto: controlla la posta (anche lo spam)."};return;
  }
  if(step==="newpw"){
    authFrame(`<div class="h">Nuova password</div><p class="hs">Scegli la nuova password del tuo account.</p>
      <div class="field"><label>Nuova password</label><input id="p1" type="password" autocomplete="new-password" placeholder="Almeno 8 caratteri, lettere e numeri"></div>
      <div class="err" id="er"></div><button class="btn d full" id="go">Salva</button>`);
    $("#go").onclick=async()=>{const p=$("#p1").value;if(!goodPw(p))return $("#er").textContent="Almeno 8 caratteri, con lettere e numeri.";
      const done=busyBtn($("#go"),"Salvo…");const {error}=await SB.auth.updateUser({password:p});done();if(error)return $("#er").textContent=errIt(error);
      toast("Password cambiata");const {data}=await SB.auth.getUser();R={};SBX.connecting=true;authView();await afterLogin(data.user);SBX.connecting=false;go("home")};return;
  }
  if(step==="sent"){
    authFrame(`<div class="hero"><div class="lockic">✉️</div><div class="h" style="margin:0">Controlla la tua email</div>
      <p>Ti abbiamo mandato un link a <b>${esc(R.email)}</b>. Aprilo per confermare l'account (guarda anche nello spam), poi torna qui e accedi.</p></div>
      <div style="display:flex;flex-direction:column;gap:10px"><button class="btn y full" id="lg2">Ho confermato: accedi</button><button class="btn g full" id="bk">Indietro</button></div>`);
    $("#lg2").onclick=()=>{R={step:"login",pre:R.email};authView()};$("#bk").onclick=()=>{R={};authView()};return;
  }
  if(step==="account"){
    _authV9();
    const st=R.role==="allievo",staff=!["allievo","ospite"].includes(R.role);
    const f=$("#li");if(f){f.type="email";f.inputMode="email";f.autocapitalize="off";f.placeholder="nome@email.it";const lb=f.closest(".field").querySelector("label");if(lb)lb.textContent="Email";
      f.closest(".field").insertAdjacentHTML("afterend",`<div class="field"><label>Telefono ${staff?"":"(facoltativo: lo vede solo la tua autoscuola)"}</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" value="${esc(R.ph||"")}" placeholder="333 123 4567"></div>`)}
    const pw=$("#pw");if(pw)pw.placeholder="Almeno 8 caratteri, lettere e numeri";
    const note=$(".panel .note:last-child");if(note&&/facoltativa/.test(note.textContent))note.innerHTML="La foto profilo è facoltativa. I tuoi dati restano sul server di Drivedar: li vedono solo le persone giuste.";
    const keep=()=>{R.fn=$("#fn").value;R.ln=$("#ln").value;R.li=$("#li").value;R.ph=$("#ph").value};
    $$("#lc .chip").forEach(b=>b.onclick=()=>{keep();R.lic=b.dataset.l;authView()});
    $$("#ag2 .chip").forEach(b=>b.onclick=()=>{keep();R.age=b.dataset.a;authView()});
    $("#nx").onclick=async()=>{
      const fn=$("#fn").value.trim(),ln=$("#ln").value.trim(),email=$("#li").value.trim().toLowerCase(),ph=$("#ph").value.replace(/[^\d+]/g,""),pwv=$("#pw").value;Object.assign(R,{fn,ln,li:email,ph});const er=$("#er");
      if(!fn||!ln)return er.textContent="Scrivi nome e cognome.";
      if(!/^\S+@\S+\.\S+$/.test(email))return er.textContent="Scrivi un'email valida: serve per confermare l'account.";
      if(ph&&!/^\+?\d{8,13}$/.test(ph))return er.textContent="Il numero di telefono non sembra giusto.";
      if(!goodPw(pwv))return er.textContent="La password deve avere almeno 8 caratteri, con lettere e numeri.";
      if(!staff&&!R.age)return er.textContent="Scegli la tua età.";
      if(!$("#ag").checked)return er.textContent="Conferma la casella per continuare.";
      if(R.age==="13"&&!($("#par")&&$("#par").checked))return er.textContent="Sotto i 14 anni serve il consenso di un genitore.";
      const done=busyBtn($("#nx"),"Creo l'account…");
      const {data,error}=await SB.auth.signUp({email,password:pwv,options:{emailRedirectTo:location.origin+location.pathname,data:{first:fn,last:ln,role:R.role,lic:R.lic||"B",age:staff?"18+":R.age,parent:R.age==="13",phone:ph}}});
      if(error){done();return er.textContent=errIt(error)}
      if(data.session){SBX.connecting=true;authView();const u=await afterLogin(data.user);SBX.connecting=false;R={};_enter=true;go(u&&isGuest(u)?"scopri":"home");return}
      R={step:"sent",email};authView();
    };
  }
  if(step==="role")return _authV9();
};
switcher=function(){
  const cur=me();const kn=knownList().filter(x=>!cur||x.id!==cur.id);
  sheet("Cambia account",`<div class="glass list">${cur?`<div class="li">${av(cur,42)}<div class="grow"><b class="ell">${esc(fullname(cur))}</b><div class="s ell">${esc(cur.login||"")}</div></div><span class="tag n">attuale</span></div>`:""}
    ${kn.map(x=>`<div class="li click" data-ke="${esc(x.email)}">${av(x,42)}<div class="grow"><b class="ell">${esc(x.first+" "+x.last)}</b><div class="s ell">${esc(x.email)}</div></div>${IC.right}</div>`).join("")}</div>
    <p class="note" style="margin:10px 2px">Per cambiare account esci da questo e accedi con l'altro: ogni account ha la sua password.</p>
    <button class="btn g full" id="swadd">${IC.plus} Accedi con un altro account</button>`,()=>{
    $$("[data-ke]").forEach(r=>r.onclick=async()=>{closeSheet();await doLogout();R={step:"login",pre:r.dataset.ke};render()});
    $("#swadd").onclick=async()=>{closeSheet();await doLogout();R={step:"login"};render()};
  });
};
async function doLogout(){resetAlerts();live(false);try{await flush()}catch(e){}try{await SB.auth.signOut({scope:"local"})}catch(e){}wipe();V={tab:"home"}}
logout=function(){$("#toast").classList.remove("show");doLogout().then(()=>{R={};render()})};
deleteAccount=function(u){
  const go2=async()=>{const {error}=await SB.rpc("dd_delete_me");if(error){toast(/autoscuola/.test(error.message)?"Prima chiudi la tua autoscuola":"Non riesco a cancellare l'account: riprova");return}
    try{localStorage.setItem("dd_known",JSON.stringify(knownList().filter(x=>x.id!==u.id)))}catch(e){}
    await doLogout();R={};render();toast("Account eliminato per sempre")};go2()};
const _pend9=pendingView;
pendingView=function(u,m){_pend9(u,m);if(m&&m.status==="pending"){const p=$(".panel .hero p");if(p&&!$("#ddwait"))p.insertAdjacentHTML("afterend",`<p class="note" id="ddwait" style="margin-top:8px">Si aggiorna da solo appena ti confermano.</p>`)}};

/* avvio dell'app ufficiale */
(async()=>{
  SB.auth.onAuthStateChange((ev,s)=>{
    if(ev==="PASSWORD_RECOVERY"){R={step:"newpw"};db.session=null;SBX.connecting=false;setTimeout(render,0)}
    if(ev==="SIGNED_OUT"&&SBX.user){live(false);wipe();if(R.step!=="newpw")R={};setTimeout(render,0)}
  });
  let sess=null;try{sess=(await SB.auth.getSession()).data.session}catch(e){}
  const hasCache=sess&&db.session===sess.user.id&&db.users.some(u=>u.id===sess.user.id);
  if(REC0&&sess){R={step:"newpw"}}
  else if(LNKERR){R={step:"login",msg:"Il link non è più valido o è scaduto. Scrivi la tua email e tocca «Password dimenticata?» per riceverne uno nuovo."}}
  if(!sess){if(db.session||db.users.length)wipe();db.session=null}
  else if(!hasCache){wipe();SBX.connecting=true}
  if(R.step==="newpw"){db.session=null;SBX.connecting=false}
  splash();render();
  if(sess&&R.step!=="newpw"){const u=await afterLogin(sess.user);SBX.connecting=false;if(!u){await SB.auth.signOut({scope:"local"});wipe()}render()}
})();
}

/* ================= MANAGEMENT collegato al server ================= */
if(MGMT){
const ST={s:null,need:"",factor:null,qr:"",msg:""};
SBX.stats=null;
async function adminStats(){const {data,error}=await SB.rpc("dd_admin_stats");if(error){SBX.stats=null;return false}
  SBX.stats=data;db.days=data.days||{};db.seenAt=data.seen||{};return true}
async function mgConnectState(){
  let s=null;try{s=(await SB.auth.getSession()).data.session}catch(e){}
  if(!s){ST.need="login";return}
  const {data:a}=await SB.auth.mfa.getAuthenticatorAssuranceLevel();
  if(a&&a.currentLevel==="aal2"){ST.need="";SBX.user=s.user;return}
  const {data:f}=await SB.auth.mfa.listFactors();const tot=(f&&f.totp||[]).find(x=>x.status==="verified");
  ST.need=tot?"code":"enroll";ST.factor=tot?tot.id:null;
}
async function mgOpen(){
  await mgConnectState();
  if(!ST.need){await pull(true);const ok=await adminStats();if(!ok){ST.msg="L'account con cui sei entrato ("+((SBX.user&&SBX.user.email)||(await SB.auth.getUser()).data.user.email)+") non è l'amministratore del server. Tocca «Cambia account» ed entra con l'email amministratore.";ST.need="noadmin"}else{live(true);ST.msg=""}}
  if(V.tab==="console")consoleView();
}
SBX.mgOpen=mgOpen;
const box=()=>{
  if(!ST.need)return `<div class="cbox ddsrv ok"><div class="row" style="justify-content:space-between;gap:10px"><div><b>Server collegato</b><div class="note">${esc((SBX.user&&SBX.user.email)||"")} · numeri veri da tutti i telefoni</div></div><button class="btn g sm" id="srvr">Aggiorna</button><button class="btn g sm" id="srvx">Scollega</button></div></div>`;
  if(ST.need==="login")return `<div class="cbox ddsrv"><h3>Collega il server</h3><p class="note">Entra con l'account Drivedar dell'amministratore (la stessa email scritta nel SQL).</p>
    <div class="field"><input id="se" type="email" autocomplete="username" placeholder="Email"></div><div class="field"><input id="sp" type="password" autocomplete="current-password" placeholder="Password"></div>
    <div class="err" id="ser">${esc(ST.msg)}</div><div class="row" style="gap:8px"><button class="btn y" id="sgo">Entra</button><button class="btn g" id="snew">Crea l'account admin</button></div></div>`;
  if(ST.need==="enroll")return `<div class="cbox ddsrv"><h3>Proteggi l'account admin</h3><p class="note">Il server vuole anche un codice di 6 cifre dall'app di autenticazione. Si imposta una volta sola.</p>
    ${ST.uri?`<a class="btn y" id="sapp" href="${esc(ST.uri)}" style="display:block;text-align:center;margin:8px 0">1 · Apri l'app di autenticazione</a>`:""}
    ${ST.secret?`<p class="note">Se non si apre da sola: copia questa chiave e incollala in Google Authenticator → + → «Inserisci chiave di configurazione» (tipo: basata sul tempo).</p><div class="lk-key" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><code id="skey" style="word-break:break-all;user-select:all">${esc(ST.secret)}</code><button class="btn g sm" id="scp" type="button">Copia chiave</button></div>`:""}
    <details class="lk-qr-d" style="margin:8px 0"><summary class="note">Hai un altro schermo? Inquadra il QR</summary><div class="lk-qr">${ST.qr||'<span class="lk-spin dark"></span>'}</div></details>
    <p class="note" style="margin-top:8px">2 · Scrivi qui le 6 cifre che ti mostra l'app (cambiano ogni 30 secondi).</p>
    <div class="field"><input id="sc" class="lk-code" inputmode="numeric" maxlength="6" placeholder="Codice di 6 cifre"></div><div class="err" id="ser">${esc(ST.msg)}</div><button class="btn y" id="sgo">Conferma</button></div>`;
  if(ST.need==="code")return `<div class="cbox ddsrv"><h3>Codice del server</h3><p class="note">Apri Google Authenticator e scrivi il codice di <b>Drivedar server</b>.</p>
    <div class="field"><input id="sc" class="lk-code" inputmode="numeric" maxlength="6" placeholder="••••••"></div><div class="err" id="ser">${esc(ST.msg)}</div><button class="btn y" id="sgo">Entra</button></div>`;
  return `<div class="cbox ddsrv"><h3>Server</h3><p class="err">${esc(ST.msg)}</p><button class="btn y" id="srvx">Cambia account</button></div>`;
};
function bindBox(){
  const g=$("#sgo"),x=$("#srvx"),r=$("#srvr"),n=$("#snew"),cp=$("#scp");
  if(cp)cp.onclick=async()=>{const k=ST.secret||"";try{await navigator.clipboard.writeText(k);cp.textContent="Copiata ✓"}catch(e){const el=$("#skey");if(el){const rg=document.createRange();rg.selectNodeContents(el);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg);cp.textContent="Tieni premuto e copia"}}};
  if(x)x.onclick=async()=>{live(false);await SB.auth.signOut({scope:"local"});SBX.user=null;SBX.ready=false;SBX.base=null;SBX.raw=null;SBX.stats=null;
    ["users","schools","members","lessons","msgs","posts","friends","calls","reports"].forEach(k=>db[k]=[]);ST.need="login";ST.msg="";save();consoleView()};
  if(r)r.onclick=async()=>{const done=busyBtn(r,"…");await pull(true);await adminStats();done();consoleView();toast("Numeri aggiornati")};
  if(n)n.onclick=async()=>{const email=$("#se").value.trim().toLowerCase(),password=$("#sp").value;
    if(!/^\S+@\S+\.\S+$/.test(email))return $("#ser").textContent="Scrivi l'email.";if(password.length<12)return $("#ser").textContent="Per l'admin almeno 12 caratteri.";
    const done=busyBtn(n,"Creo…");const {data,error}=await SB.auth.signUp({email,password,options:{data:{first:"Riccardo",last:"Management",role:"ospite"}}});done();
    if(error)return $("#ser").textContent=errIt(error);
    ST.msg=data.session?"":"Ti è arrivata un'email: conferma il link, poi torna qui e premi Entra.";if(data.session){await mgOpen()}else consoleView()};
  if(!g)return;
  if(ST.need==="login")g.onclick=async()=>{const email=$("#se").value.trim().toLowerCase(),password=$("#sp").value;
    if(!/^\S+@\S+\.\S+$/.test(email))return $("#ser").textContent="Scrivi la tua email.";if(!password)return $("#ser").textContent="Scrivi la password.";const done=busyBtn(g,"Entro…");
    const {error}=await SB.auth.signInWithPassword({email,password});done();if(error){ST.msg=errIt(error);return consoleView()}
    ST.msg="";await mgConnectState();if(ST.need==="enroll")await startEnroll();consoleView();if(!ST.need)mgOpen()};
  const code=()=>($("#sc").value||"").replace(/\D/g,"");
  if(ST.need==="enroll")g.onclick=async()=>{const c=code();if(c.length!==6)return $("#ser").textContent="Scrivi le 6 cifre.";const done=busyBtn(g,"Controllo…");
    const {error}=await SB.auth.mfa.challengeAndVerify({factorId:ST.factor,code:c});done();if(error){ST.msg="Codice sbagliato. Riprova con quello nuovo.";return consoleView()}
    ST.msg="";ST.qr="";mgOpen()};
  if(ST.need==="code")g.onclick=async()=>{const c=code();if(c.length!==6)return $("#ser").textContent="Scrivi le 6 cifre.";const done=busyBtn(g,"Controllo…");
    const {error}=await SB.auth.mfa.challengeAndVerify({factorId:ST.factor,code:c});done();if(error){ST.msg="Codice sbagliato o scaduto.";return consoleView()}
    ST.msg="";mgOpen()};
  const sc=$("#sc");if(sc)sc.oninput=()=>{if(code().length===6)g.click()};
}
async function startEnroll(){
  const {data:f}=await SB.auth.mfa.listFactors();for(const x of (f&&f.all||[]))if(x.status!=="verified")await SB.auth.mfa.unenroll({factorId:x.id});
  const {data,error}=await SB.auth.mfa.enroll({factorType:"totp",friendlyName:"Drivedar server",issuer:"Drivedar server"});
  if(error){ST.msg=errIt(error);return}ST.factor=data.id;ST.qr=data.totp.qr_code&&data.totp.qr_code.startsWith("<svg")?data.totp.qr_code:`<img src="${data.totp.qr_code}" width="196" height="196" alt="QR">`;ST.secret=data.totp.secret;ST.uri=data.totp.uri||"";
}
/* i numeri veri (conteggi dal server: i contenuti dei messaggi restano privati) */
const _cv9=consoleView;
consoleView=function(){
  const S=SBX.stats;let restore=null;
  if(S&&CS.tab==="home"){const k={msgs:db.msgs,calls:db.calls,lessons:db.lessons,friends:db.friends};restore=k;
    const fake=(n,o)=>Array.from({length:n},()=>Object.assign({},o));
    db.msgs=fake(S.msgs,{});db.calls=fake(S.calls,{});db.friends=fake(S.friends,{status:"ok"});
    db.lessons=[].concat(...Object.entries(S.lessons7||{}).map(([sid,n])=>fake(n,{school:sid,created:Date.now()})),fake(Math.max(0,S.lessons-Object.values(S.lessons7||{}).reduce((a,b)=>a+b,0)),{school:"",created:0}))}
  try{_cv9()}finally{if(restore)Object.assign(db,restore)}
  if(!UNLOCK||!CS.in)return;
  if(CS.tab==="look"||CS.tab==="set"){
    const sc=$("#app .con section")||$("#app .con");
    if(sc&&(ST.need||!SBX.user)){sc.insertAdjacentHTML("afterbegin",`<div class="cbox" style="border:2px solid var(--red,#C81E2B)"><b>⚠️ Non sei collegato al server</b><div class="note" style="margin-top:4px">Quello che cambi qui resta solo su questo telefono: gli altri non lo vedono. Collega il server dalla pagina Home del Management (email amministratore + codice a 6 cifre).</div></div>`)}
    $$("[data-th]").forEach(b=>b.addEventListener("click",()=>toast(ST.need||!SBX.user?"Salvato solo su questo telefono: collega il server":"Logo cambiato per tutti")));
  }
  const sec=$("#app .con section")||$("#app .con");if(sec&&CS.tab==="home"){sec.insertAdjacentHTML("afterbegin",box());bindBox();
    $$("#app .note").forEach(n=>{if(/Numeri di questo dispositivo|Ora conta chi usa l'app da questo dispositivo/.test(n.textContent))n.textContent=S?"Numeri veri dal server, da tutti i telefoni. I messaggi restano privati: qui vedi solo quanti sono.":"Collega il server per vedere i numeri veri."})}
};
/* dopo lo sblocco del Management: ricollega il server se la sessione è nel cassetto cifrato */
const _r9m=render;
let _wasUnlocked=false;
render=function(){_r9m();if(UNLOCK&&!_wasUnlocked){_wasUnlocked=true;ST.need="";SBX.ready=false;SBX.base=null;SBX.raw=null;mgOpen()}if(!UNLOCK&&_wasUnlocked){_wasUnlocked=false;live(false);SBX.user=null;SBX.ready=false;SBX.base=null;SBX.raw=null;SBX.stats=null}};
splash();render();
}
}

/* occhio «mostra password» su ogni campo password (accesso, registrazione, nuova password, Management) */
(function(){
  function eye(inp){
    if(inp.dataset.eye)return;inp.dataset.eye="1";
    const f=inp.closest(".field")||inp.parentElement;if(!f)return;
    if(getComputedStyle(f).position==="static")f.style.position="relative";
    inp.style.paddingRight="52px";
    const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Mostra o nascondi la password");b.textContent="👁";
    b.style.cssText="position:absolute;right:2px;bottom:0;width:46px;height:"+(inp.offsetHeight||46)+"px;background:none;border:0;box-shadow:none;font-size:18px;line-height:1;opacity:.75;padding:0;cursor:pointer";
    b.onclick=e=>{e.preventDefault();const show=inp.type==="password";inp.type=show?"text":"password";b.textContent=show?"🙈":"👁"};
    inp.insertAdjacentElement("afterend",b);
  }
  const scan=()=>document.querySelectorAll("input[type=password]:not([data-eye])").forEach(eye);
  const go=()=>{new MutationObserver(()=>{clearTimeout(scan._t);scan._t=setTimeout(scan,30)}).observe(document.body,{childList:true,subtree:true});scan()};
  if(document.body)go();else addEventListener("DOMContentLoaded",go);
})();
