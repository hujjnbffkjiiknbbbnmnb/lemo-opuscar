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
const DV_C="M26 49L44 70L73 31";
logo=function(s=40){
  const id="lv"+(++_lg),sm=s<34;
  const bg=GEST?["#1A3F7A","#0B1E40"]:["#2A6BC9","#123A7C"];
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-label="Drivedar" style="flex:none;display:block"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7CCBF2"/><stop offset="1" stop-color="#3AA6E0"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#${id}b)"/><path d="${DV_C}" fill="none" stroke="${GEST?`url(#${id}c)`:"#fff"}" stroke-width="${sm?13:12}" stroke-linecap="round" stroke-linejoin="round"/>${sm?"":`<path d="M24 83H76" stroke="${GEST?"#fff":`url(#${id}c)`}" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 7" opacity=".9"/>`}</svg>`;
};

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
const _sp=splash;
splash=function(){_sp();if(GEST){const w=$("#splash .sp-word");if(w)w.innerHTML='Drivedar <span style="opacity:.6;font-weight:600">Gestione</span>';const s=$("#splash .sp-sl");if(s)s.textContent="Autoscuola Valenti"}};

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
const _ns=newSchoolView;
newSchoolView=function(u){
  if(theSchool())return joinView(u);
  R.lics=R.lics||SINGLE.lic.slice();_ns(u);
  const set=(i,v)=>{const e=$(i);if(e&&!e.value)e.value=v};set("#sn",SINGLE.name);set("#sc",SINGLE.city);set("#sp",prettyPhone(SINGLE.phone));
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
    <div class="glass card hubhero"><div class="hubtop">${logo(54)}<div class="grow"><small>${hello(u)}</small><b>${esc(s.name)} ${s.verified?badge(16):""}</b><div class="note">${esc([s.addr,s.city].filter(Boolean).join(", ")||s.city)}</div></div></div>
      <div class="sch-s" style="margin-top:12px"><span><b>${n}</b> allievi</span><span><b>${pat}</b> patentati</span><span>da quasi <b>20</b> anni</span></div></div>
    ${ph?`<div class="hubgrid"><button class="glass hubbtn wa" id="hwa"><span>${IC.chat}</span><b>Scrivi a Rosalinda</b><small>Segreteria · WhatsApp</small></button><button class="glass hubbtn" id="hcl"><span>${IC.phone}</span><b>Chiama</b><small>${esc(prettyPhone(ph))}</small></button></div>`:""}
    <button class="glass card hubask" id="hfq"><span class="hubic">💬</span><div class="grow" style="text-align:left"><b>Chiedi alla scuola</b><div class="note">Rinnovo patente, iscrizione, prezzi, guide…</div></div>${IC.right}</button>
    <div class="sec">Cosa facciamo</div><div class="chips">${svc.map(x=>`<span class="chip on" style="pointer-events:none">${esc(x)}</span>`).join("")}</div>
    ${promos.length?`<div class="sec">Offerte del momento</div>${promos.slice(0,4).map(postCard).join("")}`:""}
    ${s.addr?mapCard(s):""}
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
#splash .sp-logo svg rect{display:block}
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
