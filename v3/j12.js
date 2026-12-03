/* ================= V10: EDIZIONE AUTOSCUOLA VALENTI =================
   Una sola scuola. Chi entra vede solo lei: pagina della scuola, WhatsApp alla segreteria,
   risposte della scuola, offerte. Tutto il resto (guide, chat, stato patente, amici) resta com'è.
   Si attiva solo se la build definisce DD_SINGLE: senza, l'app è quella per più autoscuole. */
const SINGLE=typeof DD_SINGLE!=="undefined"?DD_SINGLE:null;
if(SINGLE){
/* ---------- la scuola: la prima creata dal titolare ---------- */
const theSchool=()=>db.schools.filter(s=>!s.hidden&&!s.suspended).sort((a,b)=>(a.created||0)-(b.created||0))[0]||null;
visibleSchools=()=>{const s=theSchool();return s?[s]:[]};
const phoneOf=s=>String((s&&s.phone)||SINGLE.phone||"").replace(/[^\d+]/g,"");
const waOf=p=>{const ph=p.replace(/[^\d+]/g,"");return ph.startsWith("+")?ph.slice(1):ph.startsWith("00")?ph.slice(2):ph.startsWith("3")&&ph.length<=10?"39"+ph:ph};
const prettyPhone=p=>{const d=p.replace(/\D/g,"");return d.length===10?d.slice(0,3)+" "+d.slice(3,6)+" "+d.slice(6):p};

/* ---------- stemma: la V-spunta di Autoscuola Valenti (blu e celeste) ---------- */
const GEST=typeof DD_GEST!=="undefined";
const DV_C="M20 30L42 74L80 24";
logo=function(s=40){
  const id="lv"+(++_lg);
  const bg=GEST?["#1A3F7A","#0B1E40"]:["#FFE766","#FFC800"];
  const ck=GEST?["#FFE766","#FFC800"]:["#5CC4F5","#1F86D1"],sh=GEST?"#000":"#0B3A66";
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-label="Drivedar" style="flex:none;display:block"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ck[0]}"/><stop offset="1" stop-color="${ck[1]}"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#${id}b)"/><path d="${DV_C}" fill="none" stroke="${sh}" stroke-opacity=".16" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/><path d="${DV_C}" fill="none" stroke="url(#${id}c)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
/* scritta: la V di Valenti è la spunta, poi "alenti" in nero */
const wordmark=(extra="",box="")=>`<span class="wm ${extra}"><span class="wm-vw">${box?'<i class="vy-box"></i>':""}<svg class="wm-v" viewBox="0 0 66 54" aria-hidden="true"><path d="M8 11L29 46L60 6" fill="none" stroke="#1F86D1" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b class="wm-a">alenti</b></span>`;

/* ---------- testi di benvenuto ---------- */
const _af=authFrame;
authFrame=function(inner){_af(inner);
  const p=$(".auth .art p"),hp=$(".hero p"),f=$(".hero .feat");
  const road=$(".auth .art .road");
  if(road)road.innerHTML='<path d="M20 55L42 80L80 28" fill="none" stroke="#12294F" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity=".13"/><path d="M20 55L42 80L80 28" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="5.5 4.5" opacity=".6"/>';
  if(GEST){
    const h2=$(".auth .art h2");if(h2)h2.textContent="La gestione dell'autoscuola, in un posto solo.";
    if(p)p.textContent="Agenda, allievi e conti dell'Autoscuola Valenti. Per titolare, segreteria e istruttori.";
    if(hp)hp.textContent="Gestione · Autoscuola Valenti";
    if(f)f.innerHTML="<span>📅 Agenda e guide</span><span>👥 Allievi</span><span>💶 Conti</span>";
  }else{
    if(p)p.textContent="Guide, promemoria e chat con l'Autoscuola Valenti di Marsala. Amici, bacheca e offerte, tutto in un posto.";
    if(f&&f.children[2])f.children[2].textContent="🏷️ Le offerte della scuola";
  }
};
splash=function(){
  const el=document.createElement("div");el.id="splash";
  if(GEST){el.className="vsplash";
    el.innerHTML=`<div class="vs-glow"></div><div class="vs-logo">${logo(118)}</div><div class="vs-word">Drivedar <span>Gestione</span></div><div class="vs-road"><i></i></div><div class="vs-sl">${esc(SINGLE.name)}</div><div class="vs-foot">${esc(SINGLE.city)}</div>`;
    document.body.appendChild(el);setTimeout(()=>el.classList.add("out"),1500);setTimeout(()=>el.remove(),2100);return}
  el.className="vsplash vy-splash";
  el.innerHTML=`<div class="vy-s1">AUTOSCUOLA</div><div class="vy-s2">${wordmark("big",1)}</div><div class="vy-s3">Drivedar</div><div class="vs-foot dark">${esc(SINGLE.city)}</div>`;
  document.body.appendChild(el);setTimeout(()=>el.classList.add("out"),2250);setTimeout(()=>el.remove(),2600);
};
const MAPS_LINK=`https://www.google.com/maps/search/?api=1&query=${SINGLE.lat},${SINGLE.lng}&query_place_id=${SINGLE.pid}`;
const MAPS_EMB=`https://www.google.com/maps?q=${SINGLE.lat},${SINGLE.lng}&z=16&output=embed`;
const mapBox=s=>`<div class="glass card vmap"><iframe loading="lazy" title="Mappa" src="${MAPS_EMB}" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="vm-row"><span>${IC.school}</span><div class="grow"><b>${esc(s.name)}</b><div class="note">${esc([s.addr,s.city].filter(Boolean).join(", "))}${(s.hours||SINGLE.hours)?" · "+esc(s.hours||SINGLE.hours):""}</div></div></div><a class="btn g full" href="${MAPS_LINK}" target="_blank" rel="noopener">Indicazioni, foto e recensioni su Google Maps</a></div>`;
const SCH0={id:"",name:SINGLE.name,city:SINGLE.city,phone:SINGLE.phone,addr:SINGLE.addr,lic:SINGLE.lic,hours:SINGLE.hours,price:0};

/* ---------- schermata iniziale ---------- */
const WROAD='<svg class="vw-road" viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M-20 260C80 150 180 270 280 170S400 90 430 60" fill="none" stroke="#FFD60A" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 12" opacity=".55"/><path d="M-20 290C100 190 200 300 300 210S410 130 430 110" fill="none" stroke="#7CCBF2" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 10" opacity=".4"/></svg>';
function welcomeView(){
  let kn=[];try{kn=typeof knownList==="function"?knownList().map(x=>({k:x.email,n:x.first,t:"e"})):db.accounts.map(user).filter(Boolean).map(x=>({k:x.login,n:x.first,t:"l"}))}catch(e){}
  const knh=kn.length?`<button class="vy-kn" data-k="${esc(kn[0].k)}">Continua come <b>${esc(kn[0].n)}</b></button>`:"";
  if(GEST){
    $("#app").innerHTML=`<div class="vw">${WROAD}<div class="vw-top"><div class="vw-logo">${logo(104)}</div><h1>Drivedar <span>Gestione</span></h1><div class="vw-sch">${esc(SINGLE.name.toUpperCase())}</div><p>Agenda, allievi e conti, in un posto solo</p></div>
      <div class="vw-mid">${["📅 Agenda e guide","👥 Allievi","💶 Conti"].map(x=>`<span>${x}</span>`).join("")}</div>
      <div class="vw-bot">${kn.length?`<div class="vw-kn"><button data-k="${esc(kn[0].k)}">Continua come <b>${esc(kn[0].n)}</b></button></div>`:""}<button class="vw-b y" id="log">Accedi</button><button class="vw-b g" id="reg">Crea un account</button><div class="vw-f">${esc(SINGLE.name)} · ${esc(SINGLE.city)}</div></div></div>`;
  }else{
    $("#app").innerHTML=`<div class="vy"><div class="vy-top"><div class="vy-small">AUTOSCUOLA</div>${wordmark("big")}<div class="vy-app">Drivedar</div><p>La tua patente, prima di tutto</p>
      <div class="vy-chips">${["🚗 Guide e promemoria","💬 Chat con la segreteria","🏷️ Offerte"].map(x=>`<span>${x}</span>`).join("")}</div></div>
      <div class="vy-sheet">${knh}<button class="vy-b a" id="log">Accedi</button><button class="vy-b b" id="reg">Crea un account</button><button class="vy-l" id="look">Guarda l'autoscuola senza account</button><div class="vy-f">${esc(SINGLE.name)} · ${esc(SINGLE.city)}</div></div></div>`;
  }
  $("#reg").onclick=()=>{R={step:"role"};authView()};$("#log").onclick=()=>{R={step:"login"};authView()};
  const lk=$("#look");if(lk)lk.onclick=()=>{R={step:"lobby"};authView()};
  $$("[data-k]").forEach(b=>b.onclick=()=>{R={step:"login",pre:b.dataset.k};authView()});
}
/* ---------- l'autoscuola senza account ---------- */
function lobbyView(){
  const ph=SINGLE.phone;
  $("#app").innerHTML=`<div class="vl"><div class="vl-bar"><button class="ib g" id="lb" aria-label="Indietro">${IC.back}</button><div class="word">${logo(28)} ${esc(SINGLE.name)}</div></div><div class="wrap hub">
    <div class="glass card hubhero"><div class="hubtop">${logo(54)}<div class="grow"><small>${hello(null)}</small><b>${esc(SINGLE.name)}</b><div class="note">${esc(SINGLE.city)}${SINGLE.hours?" · "+esc(SINGLE.hours):""}</div></div></div><div class="sch-s" style="margin-top:12px"><span>da quasi <b>20</b> anni</span><span>patenti <b>AM · A · B · C · D</b></span></div></div>
    <div class="hubgrid"><button class="glass hubbtn wa" id="hwa"><span>${IC.chat}</span><b>Scrivi a Rosalinda</b><small>Segreteria · WhatsApp</small></button><button class="glass hubbtn" id="hcl"><span>${IC.phone}</span><b>Chiama</b><small>${esc(prettyPhone(ph))}</small></button></div>
    <button class="glass card hubask" id="hfq"><span class="hubic">💬</span><div class="grow" style="text-align:left"><b>Chiedi alla scuola</b><div class="note">Rinnovo patente, iscrizione, prezzi, guide…</div></div>${IC.right}</button>
    <div class="sec">Cosa facciamo</div><div class="chips">${[...SINGLE.lic.map(l=>l==="CQC"?"Corso CQC":"Patente "+l),"Rinnovo patente"].map(x=>`<span class="chip on" style="pointer-events:none">${esc(x)}</span>`).join("")}</div>
    <div class="sec">Dove siamo</div>${mapBox(SCH0)}
    <div class="glass card hubjoin"><b>Sei un nostro allievo?</b><div class="note">Entra per vedere guide, promemoria, chat e offerte.</div><button class="btn y full" id="hgo" style="margin-top:12px">Accedi o crea un account</button></div>
  </div></div>`;
  $("#lb").onclick=()=>{R={};authView()};$("#hgo").onclick=()=>{R={};authView()};
  $("#hwa").onclick=()=>window.open("https://wa.me/"+waOf(ph),"_blank","noopener");$("#hcl").onclick=()=>{location.href="tel:"+phoneOf(SCH0)};
  $("#hfq").onclick=()=>faqSheet(SCH0);window.scrollTo(0,0);
}
const _av0=authView;
authView=function(){
  const st=R.step||"welcome";
  if(st==="lobby"&&!GEST)return lobbyView();
  if(st==="welcome"&&!(typeof SBX!=="undefined"&&SBX.connecting))return welcomeView();
  return _av0();
};

/* ---------- chi entra: c'è una sola scuola ---------- */
joinView=function(u){
  const s=theSchool();
  authFrame(`<div class="dots"><i class="on"></i><i class="on"></i><i class="on"></i></div>
    <div class="h">Entra nell'${esc(SINGLE.name)}</div><p class="hs">${u.role==="allievo"?"Premi “Entra”: la segreteria conferma che sei un suo allievo e ti avvisiamo.":"Premi “Entra”: il titolare conferma che fai parte dello staff."}</p>
    <div class="glass list">${s?`<div class="li">${av(s,48)}<div class="grow"><b class="ell">${esc(s.name)} ${s.verified?badge(15):""}</b><div class="s ell">${esc(s.city)}</div></div><button class="btn y sm" data-j="${s.id}">Entra</button></div>`
      :`<div class="empty"><div class="e">🏫</div><b>La scuola non è ancora pronta</b>Appena il titolare la apre, compare qui. Riprova tra poco.</div>`}</div>
    <div class="two" style="margin-top:16px"><button class="btn g" id="sw">${IC.swap} Cambia account</button><button class="btn g" id="lo">Esci</button></div>`);
  $$("[data-j]").forEach(b=>b.onclick=()=>{db.members.push({id:uid(),user:u.id,school:b.dataset.j,status:"pending",ts:Date.now()});save();render()});
  $("#sw").onclick=switcher;$("#lo").onclick=logout;
};
/* il titolare crea la scuola una volta sola, con i dati già pronti */
newSchoolView=function(u){
  if(theSchool())return joinView(u);
  if(u.role!=="titolare")return joinView(u);
  const s={id:uid(),owner:u.id,name:SINGLE.name,city:SINGLE.city,phone:prettyPhone(SINGLE.phone),addr:SINGLE.addr||"",lic:SINGLE.lic.slice(),verified:true,bio:"",hours:SINGLE.hours||"",logo:"",cover:"",created:Date.now()};
  db.schools.push(s);db.members.push({id:uid(),user:u.id,school:s.id,status:"ok",ts:Date.now()});save();R={};
  setTimeout(()=>{go("home");toast("L'autoscuola è pronta")},0);
  authFrame(`<div class="hero">${logo(80)}<h1 style="font-size:24px">Preparo l'autoscuola…</h1></div>`);
};

/* ---------- la scheda "La scuola" al posto di Scopri ---------- */
const _tf=tabsFor;
tabsFor=function(u){return _tf(u).map(t=>t[0]==="scopri"?["scopri","La scuola",...t.slice(2)]:t)};

const FAQ_N=s=>s.replace(/[àáâ]/g,"a").replace(/[èéê]/g,"e").replace(/[ìíî]/g,"i").replace(/[òóô]/g,"o").replace(/[ùúû]/g,"u").toLowerCase();
function faqList(s){
  const ph=phoneOf(s);
  return [
   {k:/rinnov|duplicat|medic|visita|scadut/,q:"Come rinnovo la patente?",a:"Il rinnovo si fa in sede, in autoscuola: il medico viene una volta a settimana. Per prenotare la visita devi passare in sede (non si prenota online né in app). La patente nuova poi te la porta a casa il postino."},
   {k:/iscri|inizi|comincia|cosa serve|documenti|come si entra/,q:"Come mi iscrivo?",a:`Passa in sede o scrivi alla segreteria${ph?" al "+prettyPhone(ph):""}. Nell'app tocca “Entra come allievo”: la scuola ti conferma e da lì vedi guide, promemoria e messaggi.`},
   {k:/cqc|camion|autobus|autotrasport|professional/,q:"Fate il corso CQC?",a:"Sì: l'autoscuola fa il corso CQC, sia per conseguirla sia per rinnovarla. Per date e prezzi chiedi in segreteria."},
   {k:/patent|corsi|servizi|cosa fate|moto|motorin|scooter|\bam\b|\ba1\b|\ba2\b/,q:"Quali patenti fate?",a:`Patenti ${s.lic.join(", ")}. In più rinnovo patente e corso CQC.`},
   {k:/dove|indirizzo|sede|orari|aperto|apert|segreteria/,q:"Dove siete e quando siete aperti?",a:`${s.addr?"Siamo in "+s.addr+", "+s.city+". ":"Siamo a "+s.city+". "}${s.hours?"Orari: "+s.hours+". ":"Gli orari te li dà la segreteria. "}${ph?"Telefono "+prettyPhone(ph)+".":""}`},
   {k:/prezz|cost[ao]|tariff|pacchett|quanto (costa|si paga|viene|pago|pagare)/,q:"Quanto costa?",a:`${s.price?"Una guida costa "+euro(s.price)+". ":""}Ogni patente e ogni servizio ha il suo prezzo: per un preventivo preciso scrivi alla segreteria${ph?" al "+prettyPhone(ph):""}.`},
   {k:/guid|prenot|promemoria|agenda|avvis/,q:"Come funzionano le guide?",a:"Le guide le fissa la scuola con te. Nell'app le vedi in Agenda e ricevi un promemoria 2 giorni prima, il giorno prima e 30 minuti prima. Se devi spostarla, scrivi in chat alla segreteria."},
   {k:/anni|quando esist|da quanto|esperienz|chi siete|storia/,q:"Da quanto esistete?",a:"L'Autoscuola Valenti lavora a Marsala da quasi 20 anni, con personale che ha fino a 30 anni di esperienza."}
  ];
}
function faqAnswer(s,text){const t=FAQ_N(text);const hit=faqList(s).find(f=>f.k.test(t));return hit?hit.a:null}
function faqSheet(s,pre){
  const ph=phoneOf(s),L=faqList(s);
  sheet("Chiedi alla scuola",`<p class="note" style="margin-bottom:10px">Risponde con le informazioni vere dell'autoscuola. Se non lo sa, ti manda alla segreteria.</p>
    <div class="chips" id="fq" style="margin-bottom:10px">${L.map((f,i)=>`<button class="chip" data-i="${i}">${f.q}</button>`).join("")}</div>
    <div id="fa"></div>
    <div class="field" style="margin-top:12px"><label>Oppure scrivi tu</label><input id="fi" placeholder="Es. quanto dura il foglio rosa?"></div>
    <button class="btn y full" id="fgo">Chiedi</button>`,()=>{
    const out=$("#fa");
    const show=(q,a)=>{out.innerHTML=`<div class="glass card faq-a"><div class="note">${esc(q)}</div><p style="margin-top:6px">${a?esc(a):"Su questo non ho una risposta sicura. Scrivi alla segreteria: ti rispondono loro."}</p>${a?"":`<div class="two" style="margin-top:10px">${ph?`<button class="btn g" id="fwa">${IC.chat} WhatsApp</button>`:""}${ph?`<button class="btn g" id="fcl">${IC.phone} Chiama</button>`:""}</div>`}</div>`;
      const w=$("#fwa");if(w)w.onclick=()=>window.open("https://wa.me/"+waOf(ph),"_blank","noopener");const c=$("#fcl");if(c)c.onclick=()=>{location.href="tel:"+ph}};
    $$("#fq .chip").forEach(b=>b.onclick=()=>{const f=L[+b.dataset.i];$$("#fq .chip").forEach(x=>x.classList.toggle("on",x===b));show(f.q,f.a)});
    const go2=()=>{const q=$("#fi").value.trim();if(q)show(q,faqAnswer(s,q))};
    $("#fgo").onclick=go2;$("#fi").onkeydown=e=>{if(e.key==="Enter")go2()};
    if(pre){const f=L[pre];show(f.q,f.a)}
  });
}
const sec0=t=>`<div class="sec">${t}</div>`;
const hello=u=>{const h=new Date().getHours();return(h<5?"Buonanotte":h<13?"Buongiorno":h<18?"Buon pomeriggio":"Buonasera")+(u&&u.first?", "+esc(u.first):"")};
scopriView=function(){
  const u=me(),s=theSchool();
  const bar=`<div class="bar"><div class="word">${logo(30)} La scuola</div><h1 class="dt">La scuola</h1>${u.role==="allievo"?`<button class="avbtn" id="meav">${av(u,34)}</button>`:""}</div>`;
  if(!s)return bar+`<div class="wrap"><div class="glass card empty"><div class="e">🏫</div><b>L'${esc(SINGLE.name)} sta arrivando</b>Torna a trovarci tra poco.</div></div>`;
  const mine=mySchool(u),ph=phoneOf(s),promos=activePromos(s.id);
  const n=membersOf(s.id,"allievo").length,pat=db.posts.filter(p=>p.school===s.id&&p.kind==="patentato").length;
  const svc=[...s.lic.map(l=>l==="CQC"?"Corso CQC":"Patente "+l),"Rinnovo patente"];
  then(()=>{
    bindPosts();
    const w=$("#hwa");if(w)w.onclick=()=>window.open("https://wa.me/"+waOf(ph),"_blank","noopener");
    const c=$("#hcl");if(c)c.onclick=()=>{location.href="tel:"+ph};
    const i=$("#hin");if(i)i.onclick=()=>leadSheet(s.id);
    const q=$("#hfq");if(q)q.onclick=()=>faqSheet(s);
    const j=$("#hjn");if(j)j.onclick=()=>{u.role="allievo";save();render()};
    const a=$("#meav");if(a)a.onclick=()=>go("me");
    $$("[data-hq]").forEach(b=>b.onclick=()=>faqSheet(s,+b.dataset.hq));
  });
  return `${bar}<div class="wrap hub">
    <div class="glass card hubhero"><div class="hubtop">${logo(54)}<div class="grow"><small>${hello(u)}</small><b>${esc(s.name)} ${badge(16)}</b><div class="note">${esc(s.city)} · ${esc(s.hours||SINGLE.hours||"")}</div></div></div>
      <div class="sch-s" style="margin-top:12px"><span><b>${n}</b> allievi</span><span><b>${pat}</b> patentati</span><span>da quasi <b>20</b> anni</span></div></div>
    ${ph?`<div class="hubgrid"><button class="glass hubbtn wa" id="hwa"><span>${IC.chat}</span><b>Scrivi a Rosalinda</b><small>Segreteria · WhatsApp</small></button><button class="glass hubbtn" id="hcl"><span>${IC.phone}</span><b>Chiama</b><small>${esc(prettyPhone(ph))}</small></button></div>`:""}
    <button class="glass card hubask" id="hfq"><span class="hubic">💬</span><div class="grow" style="text-align:left"><b>Chiedi alla scuola</b><div class="note">Rinnovo patente, iscrizione, prezzi, guide…</div></div>${IC.right}</button>
    <div class="sec">Cosa facciamo</div><div class="chips">${svc.map(x=>`<span class="chip on" style="pointer-events:none">${esc(x)}</span>`).join("")}</div>
    ${promos.length?`<div class="sec">Offerte del momento</div>${promos.slice(0,4).map(postCard).join("")}`:""}
    ${sec0("Dove siamo")}${mapBox(s)}
    ${isGuest(u)?`<div class="glass card hubjoin"><b>Ti stai prendendo la patente?</b><div class="note">Entra come allievo: guide, promemoria e chat con la segreteria.</div><button class="btn y full" id="hjn" style="margin-top:12px">Entra come allievo</button></div>`
     :!mine?`<div class="glass card hubjoin"><b>Sei un nostro allievo?</b><div class="note">Chiedi di entrare: la segreteria ti conferma.</div></div>`:""}
    <button class="btn g full" id="hin" style="margin-top:12px">${IC.send} Scrivi alla segreteria in chat</button>
  </div>`;
};
/* ---------- chi può stare dove: app = allievi e visitatori, Gestione = staff ---------- */
const _av=authView;
authView=function(){
  if(R.step==="role")R.grp=GEST?"work":"";
  _av();
  if(R.step==="role"){
    if(GEST){const bk=$("#bk");if(bk)bk.onclick=()=>{R={};authView()}}
    else{const w=$('[data-r="_work"]');if(w)w.remove();
      const h=$(".panel .hs");if(h)h.insertAdjacentHTML("afterend",'<p class="note" style="margin:-4px 0 12px">Fai parte dello staff? L\'agenda e i conti sono nella Gestione, un\'altra app.</p>')}
  }
};
function wrongPlace(toGest){
  authFrame(`<div class="hero">${logo(96)}<h1 style="font-size:26px">${toGest?"Questa è l'app per gli allievi":"Questa è la Gestione"}</h1><p>${toGest?"Il tuo account è dello staff: agenda, allievi e conti sono nella Gestione.":"Il tuo account è da allievo: guide, chat e offerte sono nell'app Drivedar."}</p></div>
    <div style="display:flex;flex-direction:column;gap:10px"><a class="btn y full" href="${toGest?"../m-69136f9e/":"../drivedar/"}" style="text-align:center">${toGest?"Apri la Gestione":"Apri l'app Drivedar"}</a><button class="btn g full" id="lo">Esci</button></div>`);
  $("#lo").onclick=logout;
}
const _rd=render;
render=function(){
  const u=db.session&&me();
  if(u&&!u.blocked&&db.consent){
    const staff=u.role!=="allievo"&&u.role!=="ospite";
    if(GEST&&!staff)return wrongPlace(false);
    if(!GEST&&staff)return wrongPlace(true);
  }
  _rd();
  if(GEST){const b=$(".side .brand");if(b&&!b.dataset.g){b.dataset.g=1;b.innerHTML=logo(36)+" Gestione"}}
};
if(GEST){
  document.title="Gestione · Autoscuola Valenti";
  IC.euro=SV('<circle cx="12" cy="12" r="9"/><path d="M15 9.3A3.7 3.7 0 0 0 12 8c-1.8 0-3.2 1-3.2 2.4 0 3.2 6.4 1.5 6.4 4.7 0 1.4-1.4 2.5-3.2 2.5a3.8 3.8 0 0 1-3.1-1.5M7.5 12.4h6"/>');
  const _tg=tabsFor;
  tabsFor=function(u){const t=_tg(u);if(!isStaff(u)||isGuest(u))return t;const sh={Assistente:"AI",Autoscuola:"Scuola"};return [t[0],t[1],["community","Conti",IC.euro],...t.slice(2).map(x=>sh[x[1]]?[x[0],sh[x[1]],...x.slice(2)]:x)]};
  const _co=community;
  community=function(){const u=me();return u&&isStaff(u)&&!isGuest(u)?contiView():_co()};
  function contiView(){
    const u=me(),s=mySchool(u);
    const bar=`<div class="bar"><div class="word">${logo(30)} Conti</div><h1 class="dt">Conti</h1></div>`;
    if(!canManage(u))return bar+`<div class="wrap"><div class="glass card empty"><div class="e">💶</div><b>Solo titolare e segreteria</b>I conti li vedono il titolare e la segreteria.</div></div>`;
    const L=db.lessons.filter(l=>l.school===s.id&&l.type==="guida"),pr=+s.price||0;
    const m0=today().slice(0,7);
    const owe=L.filter(owed),paidM=L.filter(l=>l.paid&&l.date.slice(0,7)===m0),doneM=L.filter(l=>l.status==="fatta"&&l.date.slice(0,7)===m0);
    const by={};owe.forEach(l=>{(by[l.student]=by[l.student]||[]).push(l)});
    const rows=Object.entries(by).filter(([id])=>user(id)).sort((a,b)=>b[1].length-a[1].length);
    const eur=n=>pr?euro(n*pr):n+" guid"+(n===1?"a":"e");
    then(()=>{
      $$("[data-pay]").forEach(b=>b.onclick=e=>{e.stopPropagation();(by[b.dataset.pay]||[]).forEach(l=>l.paid=true);save();render();toast("Segnate come pagate")});
      $$("[data-st]").forEach(r=>r.onclick=()=>go({tab:"student",id:r.dataset.st}));
      const cs=$("#csv");if(cs)cs.onclick=()=>{
        const t="Allievo;Guide da pagare;Importo\n"+rows.map(([id,ls])=>fullname(user(id))+";"+ls.length+";"+(pr?ls.length*pr:"")).join("\n");
        const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+t],{type:"text/csv"}));a.download="da-incassare-"+today()+".csv";a.click()};
      const sp=$("#spr");if(sp)sp.onclick=()=>go("school");
    });
    return `${bar}<div class="wrap">
      <div class="dash"><div class="glass wide"><b style="${owe.length?"color:var(--red)":""}">${eur(owe.length)}</b><span>da incassare · ${owe.length} guide</span></div>
        <div class="glass"><b>${eur(paidM.length)}</b><span>incassato questo mese</span></div>
        <div class="glass"><b>${doneM.length}</b><span>guide fatte questo mese</span></div></div>
      ${pr?"":`<button class="glass card hubask" id="spr" style="margin-top:12px"><span class="hubic">💡</span><div class="grow" style="text-align:left"><b>Imposta il prezzo della guida</b><div class="note">Così vedi gli importi in euro. Lo trovi in Autoscuola.</div></div>${IC.right}</button>`}
      <div class="sec">Chi deve pagare</div>
      ${rows.length?`<div class="glass list">${rows.map(([id,ls])=>{const x=user(id);return `<div class="li click" data-st="${id}">${av(x,42)}<div class="grow"><b class="ell">${esc(fullname(x))}</b><div class="s">${ls.length} guid${ls.length===1?"a":"e"} · ${eur(ls.length)}</div></div><button class="btn y sm" data-pay="${id}">Pagato</button></div>`}).join("")}</div>
      <button class="btn g full" id="csv" style="margin-top:12px">Scarica l'elenco (Excel)</button>`
      :`<div class="glass card empty"><div class="e">🎉</div><b>Nessuno deve pagare</b>Tutte le guide fatte sono state pagate.</div>`}
    </div>`;
  }
}
/* ---------- piccoli dettagli ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
.wm{display:inline-flex;align-items:baseline;font-weight:900;letter-spacing:-.045em;color:#111418;line-height:1}.wm-v{height:.7em;width:.84em;overflow:visible;flex:none;display:block}.wm-a{font-weight:900}
.wm.big{font-size:74px}
.vy-splash{background:linear-gradient(165deg,#FFE766,#FFC800)!important;gap:0;transition:opacity .3s,transform .3s!important}
.vy-s1{font-size:13px;font-weight:800;letter-spacing:7px;color:#12294F;opacity:0;animation:up3 .5s .1s forwards;margin-right:-7px}
.vy-s2{position:relative;display:flex;align-items:center;margin:8px 0 6px}
.wm-vw{position:relative;display:inline-flex;flex:none;margin-right:.03em}.wm-vw .wm-v{margin-right:0;position:relative}
.vy-box{position:absolute;left:50%;top:48%;width:1.2em;height:1.2em;border-radius:.3em;background:#fff;box-shadow:0 14px 36px rgba(18,41,79,.28);animation:vyb 1.5s .1s both}
@keyframes vyb{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}22%{transform:translate(-50%,-50%) scale(1);opacity:1}62%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(1.3);opacity:0}}
.vy-s2 .wm-v path{stroke-dasharray:90;stroke-dashoffset:90;opacity:0;animation:vyd .5s .55s forwards cubic-bezier(.5,0,.2,1)}
@keyframes vyd{0%{opacity:1}to{stroke-dashoffset:0;opacity:1}}
.vy-s2 .wm-a{display:inline-block;overflow:hidden;max-width:0;opacity:0;white-space:nowrap;padding-right:.05em;animation:vya .7s 1.15s forwards cubic-bezier(.2,.8,.2,1)}
@keyframes vya{to{max-width:4em;opacity:1}}
.vy-s3{font-size:15px;font-weight:800;letter-spacing:3px;color:#12294F;opacity:0;animation:up3 .5s 1.6s forwards;text-transform:uppercase}
.vs-foot.dark{color:rgba(18,41,79,.55)}
.vy{min-height:100vh;display:flex;flex-direction:column;background:linear-gradient(165deg,#FFE766,#FFC800);color:#12294F}
.vy-top{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:calc(40px + env(safe-area-inset-top)) 22px 24px;gap:0;animation:up3 .6s both}
.vy-small{font-size:13px;font-weight:800;letter-spacing:7px;margin-right:-7px;margin-bottom:6px}
.vy-app{margin-top:10px;font-size:15px;font-weight:800;letter-spacing:3px;text-transform:uppercase;opacity:.8}
.vy-top p{margin-top:16px;font-size:17px;font-weight:600;opacity:.85}
.vy-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:20px;max-width:380px}
.vy-chips span{padding:8px 13px;border-radius:99px;background:rgba(255,255,255,.55);border:1px solid rgba(255,255,255,.7);font-size:13.5px;font-weight:700;color:#12294F}
.vy-sheet{background:#fff;border-radius:32px 32px 0 0;padding:22px 22px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(18,41,79,.14);display:flex;flex-direction:column;gap:10px;align-items:stretch;width:100%;max-width:520px;margin:0 auto;animation:up3 .6s .15s both}
.vy-b{height:56px;border-radius:18px;font-size:17px;font-weight:800;transition:transform .15s}.vy-b:active{transform:scale(.97)}
.vy-b.a{background:#12294F;color:#fff;box-shadow:0 10px 24px rgba(18,41,79,.28)}.vy-b.b{background:#E8F5FD;color:#12294F}
.vy-kn{padding:13px;border-radius:16px;background:#F4F6FA;font-size:15px;color:#12294F}
.vy-l{padding:8px;font-size:14.5px;font-weight:700;color:#1B6AAE;text-decoration:underline;text-underline-offset:4px}
.vy-f{font-size:11.5px;letter-spacing:1.4px;text-transform:uppercase;color:#8A94A6;text-align:center}
@media(min-width:700px){.vy{align-items:center;justify-content:center}.vy-top{flex:none}.vy-sheet{border-radius:32px;margin:0 auto 40px}}
#splash.vsplash{background:radial-gradient(65% 45% at 50% 40%,#2A6BC9 0,#123A7C 52%,#0A1F45 100%);gap:0;z-index:300;transition:opacity .6s,transform .6s}
#splash.vsplash.out{opacity:0;transform:scale(1.06)}
.vs-glow{position:absolute;width:340px;height:340px;border-radius:50%;background:radial-gradient(closest-side,rgba(124,203,242,.45),transparent);animation:vsg 2s ease-in-out infinite alternate;top:calc(50% - 230px)}
@keyframes vsg{from{transform:scale(.85);opacity:.6}to{transform:scale(1.1);opacity:1}}
.vs-logo{position:relative;filter:drop-shadow(0 18px 40px rgba(0,0,0,.45));animation:vspop .9s cubic-bezier(.2,.9,.2,1) both}
@keyframes vspop{from{transform:scale(.6) translateY(20px);opacity:0}to{transform:none;opacity:1}}
.vs-word{position:relative;margin-top:22px;font-size:40px;font-weight:900;letter-spacing:-1.6px;color:#fff;animation:up3 .6s .35s both}.vs-word span{font-weight:600;opacity:.65;font-size:26px;letter-spacing:-.5px}
.vs-road{position:relative;width:150px;height:6px;border-radius:3px;background:rgba(255,255,255,.15);margin:14px 0 12px;overflow:hidden;animation:up3 .6s .5s both}
.vs-road i{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#FFD60A 0 18px,transparent 18px 32px);background-size:64px 100%;animation:vsd .7s linear infinite}
@keyframes vsd{to{background-position:64px 0}}
.vs-sl{position:relative;font-size:13px;font-weight:800;letter-spacing:3.2px;text-transform:uppercase;color:#9ADAF7;animation:up3 .6s .65s both}
.vs-foot{position:absolute;bottom:calc(34px + env(safe-area-inset-bottom));font-size:12px;letter-spacing:2px;color:rgba(255,255,255,.5);text-transform:uppercase;animation:up3 .6s .9s both}
.vw{min-height:100vh;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:18px;padding:calc(54px + env(safe-area-inset-top)) 22px calc(22px + env(safe-area-inset-bottom));background:radial-gradient(80% 50% at 50% 0,#2F78D8 0,#164486 42%,#0A1F45 100%);color:#fff;text-align:center}
.vw-road{position:absolute;left:0;right:0;bottom:0;width:100%;height:34%;pointer-events:none;z-index:0;opacity:.7}
.vw>*{position:relative;z-index:1}.vw>.vw-road{position:absolute;z-index:0}
.vw-top{display:flex;flex-direction:column;align-items:center;gap:4px;animation:up3 .6s both}
.vw-logo{filter:drop-shadow(0 16px 34px rgba(0,0,0,.4));animation:vspop .8s cubic-bezier(.2,.9,.2,1) both;margin-bottom:12px}
.vw-top h1{font-size:46px;font-weight:900;letter-spacing:-2px;line-height:1}.vw-top h1 span{font-size:28px;font-weight:600;opacity:.7;letter-spacing:-.6px}
.vw-sch{font-size:12.5px;font-weight:800;letter-spacing:3.4px;color:#9ADAF7;margin-top:10px}
.vw-top p{margin-top:12px;font-size:17px;color:rgba(255,255,255,.82)}
.vw-mid{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:380px;animation:up3 .6s .15s both}
.vw-mid span{padding:8px 13px;border-radius:99px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);font-size:13.5px;font-weight:650}
.vw-bot{width:100%;max-width:420px;display:flex;flex-direction:column;gap:10px;animation:up3 .6s .3s both}
.vw-b{height:56px;border-radius:18px;font-size:17px;font-weight:800;transition:transform .15s}.vw-b:active{transform:scale(.97)}
.vw-b.y{background:linear-gradient(180deg,#FFE14D,#FFC800);color:#12294F;box-shadow:0 10px 28px rgba(255,200,0,.35)}
.vw-b.g{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);color:#fff;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.vw-l{padding:10px;font-size:14.5px;font-weight:700;color:#9ADAF7;text-decoration:underline;text-underline-offset:4px}
.vw-f{font-size:11.5px;letter-spacing:1.4px;text-transform:uppercase;color:rgba(255,255,255,.45);margin-top:2px}
.vw-kn{display:flex;flex-direction:column;gap:8px}.vw-kn button{padding:12px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff;font-size:15px}
.vl-bar{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 4px;max-width:560px;margin:0 auto}.vl-bar .word{display:flex;align-items:center;gap:9px;font-weight:850;font-size:18px}
.vmap{padding:10px;display:flex;flex-direction:column;gap:10px}.vmap iframe{width:100%;height:200px;border:0;border-radius:16px;background:#dfe7f1}.vm-row{display:flex;gap:10px;align-items:center;padding:0 4px}.vm-row>span{width:36px;height:36px;border-radius:12px;background:var(--y);display:grid;place-items:center;color:#12294F}
.hub>*{animation:hubin .5s cubic-bezier(.2,.8,.2,1) both}.hub>*:nth-child(2){animation-delay:.05s}.hub>*:nth-child(3){animation-delay:.1s}.hub>*:nth-child(4){animation-delay:.15s}.hub>*:nth-child(5){animation-delay:.2s}.hub>*:nth-child(6){animation-delay:.25s}
@keyframes hubin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.hubhero{padding:18px}.hubtop{display:flex;gap:14px;align-items:center}.hubtop small{display:block;font-size:12px;font-weight:800;letter-spacing:.5px;color:var(--muted);text-transform:uppercase}.hubtop b{font-size:20px;letter-spacing:-.3px}
.hubgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.hubbtn{border-radius:22px;padding:16px 14px;text-align:left;display:flex;flex-direction:column;gap:4px;transition:transform .15s}.hubbtn:active,.hubask:active{transform:scale(.97)}
.hubbtn span{width:38px;height:38px;border-radius:13px;background:var(--y);display:grid;place-items:center;margin-bottom:6px}.hubbtn.wa span{background:#25D366;color:#fff}.hubbtn span svg{width:20px;height:20px}
.hubbtn b{font-size:15px}.hubbtn small{color:var(--muted);font-size:12px}
.hubask{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:14px 16px;transition:transform .15s}.hubic{width:42px;height:42px;border-radius:14px;background:var(--y3);display:grid;place-items:center;font-size:20px}
.faq-a{margin-top:6px;animation:hubin .3s both}.hubjoin{margin-top:12px}
</style>`);
/* se l'app è già partita (versione locale), rifai splash e schermata col nuovo stemma */
if($("#splash")){$("#splash").remove();splash();render()}
}
