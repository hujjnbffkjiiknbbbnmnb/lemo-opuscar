/* ================= V4 ================= */
LIC.splice(0,LIC.length,"AM","A1","A2","A","B","BE","C","D","CQC");
const _fix3=fixDb;
fixDb=function(){_fix3();if(!Array.isArray(db.reports))db.reports=[];db.schools.forEach(s=>{if(!s.regime)s.regime="8"})};
fixDb();
const T0=Date.now();

/* ---------- tema chiaro / scuro / automatico ---------- */
const TM_KEY="dd_theme",mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
function themePref(){try{return localStorage.getItem(TM_KEY)||"auto"}catch(e){return "auto"}}
function applyTheme(){const p=themePref();const d=p==="dark"||(p==="auto"&&mq&&mq.matches);document.documentElement.dataset.theme=d?"dark":"light";const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?"#0F1114":"#FFD60A"}
try{mq&&mq.addEventListener("change",()=>{applyTheme()})}catch(e){}
applyTheme();
function setTheme(p){try{localStorage.setItem(TM_KEY,p)}catch(e){}applyTheme();render()}

/* ---------- logo: la strada a forma di D ---------- */
const DROAD="M31 23H47A27 27 0 0 1 47 77H31Z";
logo=function(s=40,theme){
  const t=THEMES[theme||curTheme()]||THEMES.classico;const id="lg"+(++_lg);const sm=s<34;
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-label="DriveDar" style="flex:none;display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset="1" stop-color="${t.bg[1]}"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#${id})"/>${t.snow?'<g fill="#fff" opacity=".85"><circle cx="82" cy="14" r="2.4"/><circle cx="90" cy="28" r="1.6"/><circle cx="80" cy="88" r="2"/><circle cx="12" cy="12" r="1.5"/></g>':""}<path d="${DROAD}" fill="none" stroke="${t.d}" stroke-width="${sm?17:15}" stroke-linejoin="round"/><path d="${DROAD}" fill="none" stroke="${t.dash||"#fff"}" stroke-width="${sm?3.4:2.4}" stroke-dasharray="${sm?"8 6":"5.5 4.5"}"/></svg>`;
};

/* ---------- IA dentro l'app (moderazione) e app per computer ---------- */
let AI=null,DESK=null,INST="unavailable";
(async()=>{
  if(typeof claude==="undefined"||!claude.use)return;
  try{AI=await claude.use("sample")}catch(e){AI=null}
  try{DESK=await claude.use("desktop")}catch(e){DESK=null}
  try{INST=DESK&&DESK.install?await DESK.install.state():"unavailable"}catch(e){}
  if(DESK&&DESK.app){try{await DESK.app.dock.setIcon(await iconPng())}catch(e){}}
  if(!$("#ov").classList.contains("open"))render();
})();
async function iconPng(){
  const svg=logo(256).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ');
  const img=new Image();img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);await img.decode();
  const c=document.createElement("canvas");c.width=c.height=256;c.getContext("2d").drawImage(img,0,0,256,256);return c.toDataURL("image/png");
}
function deskBadge(){try{const u=me();if(DESK&&DESK.app&&u){const n=unreadCount(u);DESK.app.dock.setBadge(n?String(n):"").catch(()=>{})}}catch(e){}}
const _sa4=showAlert;
showAlert=function(title,text,kind,go2){
  _sa4(title,text,kind,go2);
  try{if(DESK&&DESK.notification&&!document.hasFocus())DESK.notification.show({body:(title+" · "+text).slice(0,300)}).catch(()=>{})}catch(e){}
};
async function aiJudge(text,ctx){
  if(!AI)return null;
  const prompt=`Sei il moderatore di DriveDar, social italiano delle autoscuole usato anche da ragazzi dai 13 anni.
Classifica il COMMENTO. Rispondi solo con JSON: {"esito":"ok"|"revisione"|"rimuovi","motivo":"massimo 8 parole in italiano"}
- "rimuovi": insulti, minacce, volgarità, contenuti sessuali, odio o discriminazione, dati personali di altri (telefoni, indirizzi, targhe), spam o truffe.
- "revisione": commento negativo, critica o lamentela verso persone o autoscuole anche se educata, accuse, contenuti dubbi.
- "ok": tutto il resto.
Il post è di: ${ctx}
COMMENTO: """${text.slice(0,500)}"""`;
  try{
    let r;
    if(typeof AI.json==="function")r=await AI.json(prompt,{modelTier:"quick"});
    else{const t=(await AI(prompt,{modelTier:"quick"})).text;r=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1))}
    if(!r||!["ok","revisione","rimuovi"].includes(r.esito))return null;return r;
  }catch(e){return null}
}

/* ---------- commenti: chi può commentare e controllo ---------- */
const BAD=/\b(stronz|cazz|vaffanc|merd|coglion|idiot|imbecill|deficient|puttan|troi[ae]|bastard|fanculo|cretin|ritardat|frocio|negr)\w*/i;
function canComment(u,p){if(!u||u.blocked)return false;if(isGuest(u))return true;const s=mySchool(u);return !!(s&&s.id===p.school)}
const okC=c=>!c.st||c.st==="ok";
function addComment(p,u,text){
  const c={id:uid(),by:u.id,text,ts:Date.now(),st:"ok"};
  if(BAD.test(text)){c.st="no";c.why="Linguaggio offensivo";c.auto="filtro"}
  else if(/(\+?\d[\s.-]?){9,}/.test(text)){c.st="rev";c.why="Contiene un numero di telefono";c.auto="filtro"}
  else if(AI)c.st="chk";
  p.comments.push(c);save();
  if(c.st==="chk"){const s=school(p.school);aiJudge(text,s?s.name:"un'autoscuola").then(r=>{
    const P=db.posts.find(x=>x.id===p.id);const C=P&&P.comments.find(x=>x.id===c.id);if(!C)return;
    if(!r)C.st="ok";else{C.st=r.esito==="rimuovi"?"no":r.esito==="revisione"?"rev":"ok";C.why=r.motivo||"";C.auto="ia"}
    save();if($("#ov").classList.contains("open")&&$("#cl"))commentsSheet(p.id);else render();
  })}
  return c;
}
commentsSheet=function(id){
  const p=db.posts.find(x=>x.id===id);if(!p)return;const u=me();const can=canComment(u,p);const s=school(p.school);
  const L=p.comments.filter(c=>okC(c)||c.by===u.id);
  const st=c=>{const k=c.st||"ok";if(c.by!==u.id)return "";
    if(k==="chk")return `<div class="mod">⏳ Controllo automatico in corso…</div>`;
    if(k==="rev")return `<div class="mod">🕵️ In revisione${c.why?" · "+esc(c.why):""}: gli altri lo vedono quando viene approvato</div>`;
    if(k==="no")return `<div class="mod">⛔ Non pubblicato${c.why?": "+esc(c.why):""} ${c.appeal?"· revisione chiesta":`<button data-ap="${c.id}">Chiedi una revisione</button>`}</div>`;return ""};
  sheet("Commenti",`<div id="cl">${L.length?L.map(c=>{const a=user(c.by);return `<div class="cmt ${okC(c)?"":"rev"}">${av(a,34)}<div class="bb"><b>${esc(a?fullname(a):"Utente eliminato")}</b> <span class="note">${ago(c.ts)}</span><p>${esc(c.text)}</p>${st(c)}${okC(c)&&c.by!==u.id?`<div class="mod" style="color:var(--muted)"><button data-rpc="${c.id}">Segnala</button></div>`:""}</div></div>`}).join(""):`<div class="empty" style="padding:20px">Nessun commento.${can?" Scrivi il primo.":""}</div>`}</div>
    ${can?`<div class="row" style="margin-top:10px">${av(u,36)}<input class="inp" id="ci" placeholder="Aggiungi un commento" maxlength="500"><button class="btn y sm" id="cs">Invia</button></div><p class="note" style="margin-top:8px">${AI?'<span class="ai-chip">IA</span> ':""}Ogni commento viene controllato in automatico: quelli offensivi non escono, quelli negativi passano in revisione.</p>`
      :`<div class="nocmt">Puoi mettere Bip. Commentano gli allievi di ${esc(s?s.name:"questa autoscuola")} e chi sta solo guardando.</div>`}`,()=>{
    const send=()=>{const t=$("#ci").value.trim();if(!t)return;const c=addComment(p,u,t);commentsSheet(id);render();if(c.st==="no")toast("Commento non pubblicato");else if(c.st==="rev")toast("Commento in revisione")};
    if(can){$("#cs").onclick=send;$("#ci").onkeydown=e=>{if(e.key==="Enter")send()}}
    $$("[data-ap]").forEach(b=>b.onclick=()=>{const c=p.comments.find(x=>x.id===b.dataset.ap);c.appeal=Date.now();c.st="rev";save();commentsSheet(id);toast("Revisione chiesta")});
    $$("[data-rpc]").forEach(b=>b.onclick=()=>reportSheet({kind:"comment",post:p.id,comment:b.dataset.rpc}));
  });
};
function reportSheet(t){
  let why="";const R5=["Offensivo","Falso o truffa","Spam","Dati personali di altri","Altro"];
  sheet("Segnala",`<p class="note" style="margin-bottom:12px">La segnalazione è anonima per chi l'ha scritto. La controlliamo e decidiamo se togliere il contenuto.</p><div class="chips" id="rw">${R5.map(r=>`<button class="chip" data-w="${r}">${r}</button>`).join("")}</div><button class="btn y full" style="margin-top:16px" id="rok" disabled>Invia la segnalazione</button>`,()=>{
    $$("#rw .chip").forEach(b=>b.onclick=()=>{why=b.dataset.w;$$("#rw .chip").forEach(x=>x.classList.toggle("on",x===b));$("#rok").disabled=false});
    $("#rok").onclick=()=>{db.reports.push(Object.assign({id:uid(),by:me().id,why,ts:Date.now(),status:"open"},t));save();closeSheet();toast("Segnalazione inviata, grazie")};
  });
}
const _pc4=postCard;
postCard=function(p,why){
  const u=me();let h=_pc4(Object.assign({},p,{comments:p.comments.filter(okC)}));
  if(why)h=h.replace('<div class="ph">',`<div class="why">${esc(why)} · <a data-algo="1" style="text-decoration:underline;cursor:pointer">perché?</a></div><div class="ph">`);
  if(p.by!==u.id)h=h.replace(/(<div class="acts">[\s\S]*?)(<\/div>\s*<div class="body">)/,`$1<button class="act rep" data-rep="${p.id}" title="Segnala" aria-label="Segnala">${SV('<path d="M5 21V4h11l-1.5 4L16 12H5"/>',18)}</button>$2`);
  return h;
};
const _bp4=bindPosts;
bindPosts=function(){_bp4();$$("[data-rep]").forEach(b=>b.onclick=()=>reportSheet({kind:"post",post:b.dataset.rep}));$$("[data-algo]").forEach(b=>b.onclick=algoSheet)};

/* ---------- l'algoritmo del feed ---------- */
const FEEDK="dd_feed";
function feedMode(){try{return localStorage.getItem(FEEDK)||"pertu"}catch(e){return "pertu"}}
function scorePost(p,u){
  const s=school(p.school);if(!s||s.hidden||s.suspended)return null;
  const mine=mySchool(u);const own=!!(mine&&mine.id===p.school);
  if(p.kind==="avviso"&&!own)return null;
  if(p.kind==="promo"&&p.until&&p.until<today())return null;
  const h=(Date.now()-p.ts)/36e5;let sc=100*Math.exp(-h/48),why="";
  const fr=friendsOf(u.id);
  if(own){sc+=45;why="Dalla tua autoscuola";if(p.kind==="avviso"){sc+=70;why="Avviso della tua autoscuola"}if(p.kind==="patentato")sc+=25}
  const fb=p.bips.filter(x=>fr.includes(x)&&user(x));
  if(fb.length){sc+=12*Math.min(3,fb.length);if(!why)why="Piace a "+user(fb[0]).first+(fb.length>1?" e altri "+(fb.length-1):"")}
  const mf=mutualIn(p.school,u.id).length;
  if(mf&&!own){sc+=10*Math.min(3,mf);if(!why)why=mf===1?"Un tuo amico è iscritto qui":mf+" tuoi amici sono iscritti qui"}
  if(p.kind==="promo"){const t=((p.title||"")+" "+(p.text||"")).toLowerCase();
    if(u.role==="allievo"&&mine&&!own)sc-=45;
    if(isGuest(u)){sc+=18;if(u.age==="18+"&&/rinnov/.test(t)){sc+=20;why=why||"Offerta sul rinnovo"}}
    if(u.lic&&t.includes(("patente "+u.lic).toLowerCase())){sc+=15;why=why||"Offerta per la patente "+u.lic}
    why=why||"Offerta di un'autoscuola"}
  const eng=p.bips.length*3+p.comments.filter(okC).length*5;sc+=Math.min(40,eng);
  if(!why&&eng>=12)why="Popolare su DriveDar";
  const seen=db.seen["f|"+u.id+"|"+p.id];if(seen&&seen<T0)sc-=30;
  return{p,sc,why:why||"Nuovo su DriveDar"};
}
function rankFeed(u,posts){
  if(feedMode()==="recenti")return posts.filter(p=>scorePost(p,u)).sort((a,b)=>b.ts-a.ts).map(p=>({p,why:""}));
  const L=posts.map(p=>scorePost(p,u)).filter(Boolean).sort((a,b)=>b.sc-a.sc);const out=[];
  while(L.length){let i=0;const n=out.length;if(n>=2&&out[n-1].p.school===out[n-2].p.school){const j=L.findIndex(x=>x.p.school!==out[n-1].p.school);if(j>0)i=j}out.push(L.splice(i,1)[0])}
  return out;
}
function feedSection(u,posts,title,empty){
  const items=rankFeed(u,posts).slice(0,40);
  setTimeout(()=>{let ch=0;items.forEach(x=>{const k="f|"+u.id+"|"+x.p.id;if(!db.seen[k]){db.seen[k]=Date.now();ch=1}});if(ch)save()},1500);
  then(()=>{bindPosts();$$("[data-fm]").forEach(b=>b.onclick=()=>{try{localStorage.setItem(FEEDK,b.dataset.fm)}catch(e){}render()})});
  return `<div class="feedhead"><div class="sec">${title}</div><div class="mini-seg"><button class="${feedMode()==="pertu"?"on":""}" data-fm="pertu">Per te</button><button class="${feedMode()==="recenti"?"on":""}" data-fm="recenti">Recenti</button></div></div>
  ${items.length?items.map(x=>postCard(x.p,x.why)).join(""):`<div class="glass card note">${empty}</div>`}`;
}
function algoSheet(){
  sheet("Come funziona il feed",`<div class="legal"><p>Con <b>Per te</b> DriveDar mette in alto quello che probabilmente ti interessa di più. Conta queste cose, in quest'ordine:</p><ol>
  <li>Gli <b>avvisi della tua autoscuola</b>: sempre in cima.</li><li>I post della <b>tua autoscuola</b>.</li><li>I post a cui hanno messo <b>Bip i tuoi amici</b>, e le autoscuole dove sono iscritti.</li>
  <li>Le <b>offerte</b> adatte a te: patente che stai prendendo, rinnovo se hai più di 18 anni. Se sei già iscritto a un'autoscuola, le offerte delle altre scendono.</li>
  <li>Quanto è <b>recente</b> e quanti Bip e commenti ha.</li><li>Quello che hai <b>già visto</b> scende.</li></ol>
  <p>Non usiamo la tua posizione e non vendiamo dati per la pubblicità. Puoi passare a <b>Recenti</b> quando vuoi: vedi tutto in ordine di tempo.</p></div><button class="btn d full" id="aok">Ho capito</button>`,()=>$("#aok").onclick=closeSheet);
}
const _sh4=studentHome;
studentHome=function(){
  const u=me(),s=mySchool(u);let h=_sh4();const k='<div class="sec">Dalla tua autoscuola</div>';const i=h.indexOf(k);
  const posts=db.posts.filter(p=>p.school===s.id||(p.kind!=="avviso"));
  if(i>=0)h=h.slice(0,i)+feedSection(u,posts,"Per te","Qui trovi i post della tua autoscuola, degli amici e le offerte.")+"</div>";
  return h.replace('<div class="two" style="margin-top:12px;grid-template-columns:1fr">',frCard(u)+obblCard(u)+'<div class="two" style="margin-top:12px;grid-template-columns:1fr">');
};
const _sv4=scopriView;
scopriView=function(){
  const u=me();let h=_sv4();const posts=db.posts.filter(p=>p.kind!=="avviso");
  const tail=feedSection(u,posts,"Bacheca di DriveDar","Quando le autoscuole pubblicano, i post compaiono qui.");
  const j=h.lastIndexOf("</div>");return h.slice(0,j)+tail+h.slice(j);
};

/* ---------- regole italiane: guide obbligatorie e foglio rosa ---------- */
const MODS={"8":[["veicolo","Conoscenza del veicolo"],["urbana","Urbana"],["extra","Extraurbana / autostrada"],["notte","Notturna"]],"6":[["extra","Extraurbana"],["autostrada","Autostrada"],["notte","Notturna"]]};
const REG={"8":"8 ore · DM 294/2025","6":"6 ore · DM 20/04/2012"};
function obblHours(u){const L=db.lessons.filter(l=>l.student===u.id&&l.type==="guida"&&l.status==="fatta"&&l.mod);const m={};L.forEach(l=>m[l.mod]=(m[l.mod]||0)+(+l.dur)/60);return m}
function obblCard(u){
  if(!u||u.lic!=="B")return "";const s=mySchool(u);if(!s)return "";const rg=s.regime||"8";const tot=+rg;const m=obblHours(u);
  const done=Math.min(tot,Object.values(m).reduce((a,b)=>a+b,0));const fmt=x=>(Math.round(x*10)/10).toString().replace(".",",");
  return `<div class="obbl glass"><div class="row" style="justify-content:space-between"><div><small style="font-size:11.5px;font-weight:800;letter-spacing:.6px;color:var(--muted)">GUIDE OBBLIGATORIE IN AUTOSCUOLA</small><b style="display:block;font-size:18px">${fmt(done)} su ${tot} ore</b></div>${done>=tot?'<span class="tag g">Completate</span>':""}</div>
    <div class="bar2"><i style="width:${Math.round(done/tot*100)}%"></i></div>
    <div class="mods">${MODS[rg].map(([k,t])=>`<span class="${m[k]?"ok":""}">${t}${m[k]?" · "+fmt(m[k])+" h":""}</span>`).join("")}</div>
    <div class="note" style="margin-top:8px">Regole: ${REG[rg]}. Le ore valide le certifica l'autoscuola.${rg==="8"?" Le guide private con il foglio rosa si fanno dopo queste ore.":""}</div></div>`;
}
const addMonths=(d,n)=>{const x=parse(d);x.setMonth(x.getMonth()+n);return iso(x)};
function frCard(u){
  if(!u.frIss&&u.frExp)u.frIss=addMonths(u.frExp,-12);if(!u.frIss)return "";const exp=addMonths(u.frIss,12),from=addMonths(u.frIss,1);const left=Math.round((parse(exp)-parse(today()))/864e5);const tries=u.frTries||0;
  return `<div class="glass card" style="margin-top:12px"><div class="row"><div style="font-size:26px">📄</div><div class="grow"><b>Foglio rosa ${left<0?"scaduto":"valido fino al "+esc(longDate(exp))}</b><div class="note">Esami pratici: ${tries} su 3${today()<from?" · il primo dal "+esc(shortDate(from)):""}</div></div>${left>=0&&left<=60?`<span class="tag ${left<15?"r":"y"}">${left} giorni</span>`:""}</div></div>`;
}
const _fb4=feedbackSheet;
feedbackSheet=function(l){
  _fb4(l);if(l.lic!=="B")return;const s=school(l.school);const rg=(s&&s.regime)||"8";let mod=l.mod||"";
  $("#fbok").insertAdjacentHTML("beforebegin",`<div class="field"><label>Vale come guida obbligatoria (${l.dur} min)?</label><div class="chips" id="md">${[["","No"],...MODS[rg]].map(([k,t])=>`<button class="chip ${mod===k?"on":""}" data-m="${k}">${t}</button>`).join("")}</div></div>`);
  $$("#md .chip").forEach(b=>b.onclick=()=>{mod=b.dataset.m;$$("#md .chip").forEach(x=>x.classList.toggle("on",x===b))});
  const ok=$("#fbok").onclick;$("#fbok").onclick=()=>{l.mod=mod;ok()};
};
const _sc4=studentCard;
studentCard=function(){const x=user(V.id);let h=_sc4();if(!x)return h;then(()=>{const b=$("#frx");if(b)b.onclick=()=>frSheet(x)});return h.replace('<div class="sec">Semaforo per l\'esame</div>',obblCard(x)+'<div class="sec">Semaforo per l\'esame</div>')};
function frSheet(x){
  let tries=x.frTries||0;
  sheet("Foglio rosa di "+esc(x.first),`<div class="field"><label>Rilasciato il</label><input type="date" id="fri" value="${esc(x.frIss||"")}"></div>
    <div class="field"><label>Esami pratici già fatti</label><div class="chips" id="frt">${[0,1,2,3].map(n=>`<button class="chip ${tries===n?"on":""}" data-n="${n}">${n}</button>`).join("")}</div></div>
    <p class="note" style="margin-bottom:14px">Il foglio rosa vale 12 mesi e permette fino a 3 esami pratici. Il primo esame si fa almeno un mese dopo il rilascio.</p><button class="btn y full" id="frs">Salva</button>`,()=>{
    $$("#frt .chip").forEach(b=>b.onclick=()=>{tries=+b.dataset.n;$$("#frt .chip").forEach(y=>y.classList.toggle("on",y===b))});
    $("#frs").onclick=()=>{const d=$("#fri").value;x.frIss=d;x.frTries=tries;x.frExp=d?addMonths(d,12):"";save();closeSheet();render();toast("Salvato")};
  });
}

/* ---------- mappa: apri in Google Maps ---------- */
function mapsUrl(s){return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent([s.name,s.addr,s.city].filter(Boolean).join(", "))}
const MAPSVG=`<svg class="mp" viewBox="0 0 110 86" preserveAspectRatio="xMidYMid slice"><rect width="110" height="86" fill="#E9E5DA"/><path d="M-5 60 C30 50 60 70 115 40" stroke="#fff" stroke-width="9" fill="none"/><path d="M40 -5 L52 95" stroke="#fff" stroke-width="7"/><path d="M-5 20 H115" stroke="#fff" stroke-width="4"/><path d="M80 -5 L72 95" stroke="#F7D774" stroke-width="5"/><rect x="8" y="28" width="22" height="18" rx="3" fill="#CFE3C4"/><rect x="58" y="64" width="12" height="16" rx="2" fill="#D9D3C4"/><path d="M55 22c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z" fill="#E5484D"/><circle cx="55" cy="33" r="4.5" fill="#fff"/></svg>`;
function mapCard(s){return `<a class="glass maplink" href="${mapsUrl(s)}" target="_blank" rel="noopener">${MAPSVG}<div class="grow" style="min-width:0;padding-right:6px"><b>Apri in Google Maps</b><span class="ell" style="display:block">${esc([s.addr,s.city].filter(Boolean).join(", "))}</span></div><span style="padding-right:12px;display:flex">${IC.right}</span></a>`}
const _sp4=schoolProfile;
schoolProfile=function(sid){
  const s=school(sid);let h=_sp4(sid);if(!s)return h;
  h=h.replace('<div class="ptabs">',mapCard(s)+'<div class="ptabs">');
  return h;
};

/* ---------- testi legali ---------- */
TXT.reg=`<h4>Regolamento di DriveDar</h4><p>DriveDar è il social delle autoscuole: allievi, staff e chi guarda le offerte.</p><ol>
<li><b>Età.</b> Serve avere almeno 13 anni. Sotto i 14 anni serve il consenso di un genitore.</li>
<li><b>Persone vere.</b> Nome e cognome veri, un account a testa. Lo staff dichiara il ruolo che ha davvero.</li>
<li><b>Rispetto.</b> Niente insulti, minacce, prese in giro, odio o contenuti volgari: nei post, nei commenti e in chat.</li>
<li><b>Commenti.</b> Commentano gli allievi e lo staff di quell'autoscuola e chi sta solo guardando. Tutti possono mettere Bip.</li>
<li><b>Controllo automatico.</b> Un sistema automatico, anche con intelligenza artificiale, controlla i commenti: quelli offensivi non vengono pubblicati, quelli negativi passano in revisione da una persona. Puoi chiedere una nuova revisione.</li>
<li><b>Foto.</b> Pubblichi solo foto tue o di persone d'accordo. Niente targhe, documenti o dati di altri.</li>
<li><b>Autoscuole e offerte.</b> Le offerte devono essere vere e con il prezzo chiaro. La spunta blu va solo alle autoscuole che esistono davvero.</li>
<li><b>Disdette e pagamenti.</b> Le regole le decide ogni autoscuola e le vedi prima di disdire.</li>
<li><b>Segnalazioni.</b> Puoi segnalare post e commenti. Chi non rispetta le regole può essere sospeso, e gli spieghiamo il perché.</li></ol>`;
Object.defineProperty(TXT,"priv",{configurable:true,enumerable:true,get(){return `<h4>Informativa privacy</h4>
<p><b>Titolare del trattamento:</b> ${typeof SINGLE!=="undefined"&&SINGLE?`${SINGLE.name}, ${SINGLE.city}, tel. ${SINGLE.phone}. Ragione sociale, Partita IVA ed email per la privacy: da completare prima di aprire l'app ad altri.`:"da completare prima del lancio (nome dell'azienda, sede, Partita IVA, email per la privacy)."}</p>
<p><b>Dati che usiamo:</b> nome, email o telefono, ruolo, fascia d'età, foto se la metti, autoscuola, guide e pagamenti segnati dall'autoscuola, messaggi, post, commenti, amicizie.</p>
<p><b>Perché:</b> per farti usare l'app (agenda, chat, bacheca, amici) e per tenerla sicura (controllo dei commenti, segnalazioni). Le statistiche anonime solo se le accetti.</p>
<p><b>Schede guida da foto:</b> se la segreteria fotografa la scheda cartacea delle guide, la foto viene mandata a un servizio di intelligenza artificiale (Google Gemini) soltanto per leggere date e orari; l'app non la salva.</p>
<p><b>Minori:</b> sotto i 14 anni serve il consenso di chi esercita la responsabilità genitoriale.</p>
<p><b>Decisioni automatiche:</b> i commenti sono controllati in automatico; se uno viene bloccato puoi chiedere che lo riveda una persona.</p>
<p><b>Feed:</b> l'ordine dei post dipende dall'autoscuola, dagli amici e da cosa è recente. Puoi scegliere l'ordine Recenti. Non usiamo la tua posizione.</p>
<p><b>I tuoi diritti:</b> vedere, correggere, scaricare ed eliminare i tuoi dati (dal Profilo), opporti, e fare reclamo al Garante per la protezione dei dati personali.</p>
<p><b>Quanto li teniamo:</b> finché hai l'account. Se lo elimini cancelliamo profilo, messaggi, commenti e amicizie; l'autoscuola può tenere i registri delle guide che la legge le chiede.</p>`}});

/* ---------- profilo: aspetto, dati, eliminazione, app per computer ---------- */
const _pv4=profileView;
profileView=function(){
  const u=me();let h=_pv4();
  const tp=themePref();
  const look=`<div class="sec">Aspetto</div><div class="glass card"><div class="themepick">${[["light","Chiaro",["#F3F1EA","#FFD60A"]],["dark","Scuro",["#0F1114","#2E333B"]],["auto","Automatico",["#F3F1EA","#0F1114"]]].map(([k,t,c])=>`<button class="${tp===k?"on":""}" data-tm="${k}"><span class="sw2"><i style="background:${c[0]}"></i><i style="background:${c[1]}"></i></span>${t}</button>`).join("")}</div><div class="note" style="margin-top:8px">Automatico segue il tema del telefono o del computer.</div></div>`;
  const inst=INST==="available"?`<div class="installcard">${logo(52)}<div class="grow"><b>DriveDar sul computer</b><span>Installala come app, con la sua icona e le notifiche.</span></div><button class="btn y sm" id="inst">Installa</button></div>`:"";
  const dn=DESK&&DESK.notification?`<button class="btn g full" id="dnt" style="margin-top:10px">${IC.bell} Attiva le notifiche del computer</button>`:"";
  h=h.replace('<div class="sec">Notifiche</div>',inst+look+'<div class="sec">Notifiche</div>');
  h=h.replace(`${IC.bell} Attiva le notifiche del telefono</button>`,`${IC.bell} Attiva le notifiche del telefono</button>${dn}`);
  h=h.replace(`<div class="li click" id="lo">`,`<div class="li click" id="ck">${SV('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="14.5" cy="14" r="1"/>',22)}<b class="grow">Gestisci i cookie</b></div><div class="li click" id="alg">${IC.info}<b class="grow">Come funziona il feed</b></div><div class="li click" id="dat">${SV('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',22)}<b class="grow">Copia i miei dati</b></div><div class="li click" id="lo">`);
  h=h.replace(/<p class="note" style="text-align:center;margin-top:18px" data-l5="1">/,`<button class="btn g full" style="margin-top:12px;color:var(--red)" id="del">Elimina il mio account</button><p class="note" style="text-align:center;margin-top:18px" data-l5="1">`);
  then(()=>{
    $$("[data-tm]").forEach(b=>b.onclick=()=>setTheme(b.dataset.tm));
    const i=$("#inst");if(i)i.onclick=()=>DESK.install.request().then(r=>{if(r==="installed")toast("DriveDar installata sul computer")}).catch(()=>toast("Installazione non riuscita"));
    const d=$("#dnt");if(d)d.onclick=()=>DESK.permissions.request(["notifications"]).then(r=>toast(r.notifications==="granted"?"Notifiche del computer attive":"Notifiche non concesse")).catch(()=>toast("Notifiche non disponibili"));
    $("#ck").onclick=cookieSheet;$("#alg").onclick=algoSheet;$("#dat").onclick=()=>copyData(u);
    const x=$("#del");x.onclick=()=>{
      if(u.role==="titolare"&&db.schools.some(s=>s.owner===u.id))return toast("Prima chiudi o passa ad altri la tua autoscuola");
      if(!x.dataset.c){x.dataset.c=1;x.textContent="Tocca di nuovo: cancella tutto per sempre";return}deleteAccount(u)};
  });
  return h;
};
function cookieSheet(){
  let st=!!(db.consent&&db.consent.stats);
  sheet("Cookie",`<div class="glass card"><div class="row" style="justify-content:space-between"><div><b>Necessari</b><div class="note">Accesso e dati dell'app. Sempre attivi.</div></div><button class="sw on" disabled></button></div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><div><b>Statistiche</b><div class="note">Anonime, per migliorare l'app</div></div><button class="sw ${st?"on":""}" id="cst"></button></div></div><button class="btn y full" style="margin-top:14px" id="cok2">Salva</button>`,()=>{
    $("#cst").onclick=()=>{st=!st;$("#cst").classList.toggle("on",st)};
    $("#cok2").onclick=()=>{db.consent=Object.assign({},db.consent,{stats:st,ts:Date.now()});save();closeSheet();toast("Scelta salvata")};
  });
}
function myData(u){
  const id=u.id;const s=mySchool(u);
  return{account:{nome:u.first,cognome:u.last,contatto:u.login,ruolo:ROLE[u.role],eta:u.age,patente:u.lic,stato:STEPS[u.step],creato:new Date(u.created).toISOString()},autoscuola:s?s.name:null,
    amici:friendsOf(id).map(x=>fullname(user(x))),guide:db.lessons.filter(l=>l.student===id).map(l=>({data:l.date,ora:l.time,durata:l.dur,stato:l.status,pagata:!!l.paid})),
    messaggi:db.msgs.filter(m=>m.from===id||m.to===id).map(m=>({da:fullname(user(m.from)),a:fullname(user(m.to)),tipo:m.kind,testo:m.text||"",quando:new Date(m.ts).toISOString()})),
    commenti:db.posts.flatMap(p=>p.comments.filter(c=>c.by===id).map(c=>({testo:c.text,quando:new Date(c.ts).toISOString()})))};
}
function copyData(u){
  const t=JSON.stringify(myData(u),null,2);
  const show=()=>sheet("I tuoi dati",`<p class="note" style="margin-bottom:10px">Tutti i dati del tuo account. Selezionali e copiali.</p><textarea class="inp" style="min-height:260px;font-family:monospace;font-size:12px" readonly>${esc(t)}</textarea>`);
  try{navigator.clipboard.writeText(t).then(()=>toast("Dati copiati negli appunti"),show)}catch(e){show()}
}
function deleteAccount(u){
  const id=u.id;
  db.users=db.users.filter(x=>x.id!==id);db.members=db.members.filter(m=>m.user!==id);db.friends=db.friends.filter(f=>f.a!==id&&f.b!==id);
  db.msgs=db.msgs.filter(m=>m.from!==id&&m.to!==id);db.calls=db.calls.filter(c=>c.from!==id&&c.to!==id);db.reports=db.reports.filter(r=>r.by!==id);
  db.posts.forEach(p=>{p.comments=p.comments.filter(c=>c.by!==id);p.bips=p.bips.filter(x=>x!==id)});
  db.accounts=db.accounts.filter(x=>x!==id);delete db.usage[id];resetAlerts();db.session=null;save();R={};V={tab:"home"};render();toast("Account eliminato");
}

/* ---------- console: revisione ---------- */
const _cv4=consoleView;
consoleView=function(){
  if(!(db.admin&&CS.in&&CS.tab==="rev"))return _cv4();
  const rows=[];
  db.posts.forEach(p=>p.comments.forEach(c=>{if(c.st==="rev"||(c.st==="no"&&c.appeal&&!c.done))rows.push({p,c})}));
  const reps=db.reports.filter(r=>r.status==="open");
  const cRow=({p,c})=>{const a=user(c.by),s=school(p.school);return `<div class="crow">${av(a,40)}<div class="grow"><b>${esc(a?fullname(a):"—")}</b> <span class="note">su ${esc(s?s.name:"—")} · ${ago(c.ts)}</span><div style="margin:4px 0">“${esc(c.text)}”</div><div class="note">${c.auto==="ia"?'<span class="ai-chip">IA</span> ':""}${esc(c.why||"")}${c.appeal?" · revisione chiesta dall'autore":""}</div></div><button class="btn y sm" data-cok="${p.id}|${c.id}">Pubblica</button><button class="btn r sm" data-cno="${p.id}|${c.id}">Togli</button></div>`};
  const rRow=r=>{const p=db.posts.find(x=>x.id===r.post);const c=r.comment&&p?p.comments.find(x=>x.id===r.comment):null;const txt=c?c.text:p?(p.title||p.text||"(foto)"):"(eliminato)";return `<div class="crow"><div class="grow"><b>Segnalazione: ${esc(r.why)}</b> <span class="note">${ago(r.ts)} · ${r.kind==="post"?"post":"commento"}</span><div style="margin:4px 0">“${esc(String(txt).slice(0,160))}”</div></div><button class="btn r sm" data-rno="${r.id}">Togli il contenuto</button><button class="btn g sm" data-rig="${r.id}">Ignora</button></div>`};
  conFrame(`${rows.length?`<h3 style="margin:6px 0 10px">Commenti in revisione · ${rows.length}</h3>${rows.map(cRow).join("")}`:`<div class="cbox note">Nessun commento in revisione.</div>`}
    ${reps.length?`<h3 style="margin:18px 0 10px">Segnalazioni · ${reps.length}</h3>${reps.map(rRow).join("")}`:`<div class="cbox note">Nessuna segnalazione aperta.</div>`}
    <p class="note" style="margin-top:14px">${AI?"Il controllo con l'IA è attivo.":"Il controllo con l'IA funziona quando l'app è aperta in Claude; altrimenti resta il filtro delle parole."} Le decisioni finali le prendi tu qui.</p>`);
  const pc=v=>{const[a,b]=v.split("|");const p=db.posts.find(x=>x.id===a);return p&&p.comments.find(x=>x.id===b)};
  $$("[data-cok]").forEach(b=>b.onclick=()=>{const c=pc(b.dataset.cok);if(c){c.st="ok";c.done=1}save();consoleView()});
  $$("[data-cno]").forEach(b=>b.onclick=()=>{const c=pc(b.dataset.cno);if(c){c.st="no";c.done=1;c.why="Tolto dopo la revisione"}save();consoleView()});
  $$("[data-rig]").forEach(b=>b.onclick=()=>{db.reports.find(r=>r.id===b.dataset.rig).status="ignored";save();consoleView()});
  $$("[data-rno]").forEach(b=>b.onclick=()=>{const r=db.reports.find(x=>x.id===b.dataset.rno);r.status="done";const p=db.posts.find(x=>x.id===r.post);
    if(p){if(r.comment){const c=p.comments.find(x=>x.id===r.comment);if(c){c.st="no";c.done=1;c.why="Tolto dopo una segnalazione"}}else db.posts=db.posts.filter(x=>x!==p)}save();consoleView()});
};

const _r4=render;
render=function(){_r4();deskBadge()};
