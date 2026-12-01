/* ================= V6 ================= */
const PROVA=typeof DD_PROVA!=="undefined";
const _fix6=fixDb;
fixDb=function(){_fix6();if(!db.seenAt)db.seenAt={};if(!db.days)db.days={}};
fixDb();
/* ---------- chi entra e chi è online ---------- */
function beat(){const u=me();if(!u||document.visibilityState!=="visible")return;const d=today();db.seenAt[u.id]=Date.now();db.days[d]=db.days[d]||[];if(!db.days[d].includes(u.id))db.days[d].push(u.id);
  const ks=Object.keys(db.days).sort();while(ks.length>60)delete db.days[ks.shift()];try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
setInterval(beat,30000);setTimeout(beat,1500);
function statsHtml(){
  const now=Date.now();const real=db.users.filter(u=>!u.blocked);
  const online=real.filter(u=>now-(db.seenAt[u.id]||0)<120000);const td=(db.days[today()]||[]).filter(id=>user(id));
  const newT=real.filter(u=>u.created&&iso(new Date(u.created))===today());
  const last7=[...Array(7)].map((_,i)=>{const d=addDays(today(),i-6);return{d,n:(db.days[d]||[]).filter(id=>user(id)).length}});const mx=Math.max(1,...last7.map(x=>x.n));
  const by=r=>td.filter(id=>{const u=user(id);return r==="staff"?isStaff(u):u.role===r}).length;
  const act=visibleSchools().map(s=>({s,n:db.posts.filter(p=>p.school===s.id).reduce((a,p)=>a+p.bips.filter(b=>user(b)).length+p.comments.length,0)+db.lessons.filter(l=>l.school===s.id&&l.created>now-7*864e5).length})).sort((a,b)=>b.n-a.n).slice(0,5);
  return `<div class="cbox"><h3>Persone</h3><div class="kpis">
    <div><b>${online.length}</b><span>online ora</span></div><div><b>${td.length}</b><span>entrate oggi</span></div><div><b>${newT.length}</b><span>nuove oggi</span></div><div><b>${real.length}</b><span>account in tutto</span></div></div>
    <div class="spark">${last7.map(x=>`<div><i style="height:${Math.round(x.n/mx*100)}%"></i><span>${parse(x.d).toLocaleDateString("it-IT",{weekday:"short"}).slice(0,3)}</span></div>`).join("")}</div>
    <div class="note" style="margin-top:8px">Oggi: ${by("allievo")} allievi, ${by("staff")} staff, ${by("ospite")} ospiti.${online.length?" Online: "+online.slice(0,6).map(u=>esc(u.first)).join(", "):""}</div>
    ${act.length?`<div class="note" style="margin-top:8px"><b>Autoscuole più attive (7 giorni):</b> ${act.map(x=>esc(x.s.name)+" ("+x.n+")").join(" · ")}</div>`:""}
    <p class="note" style="margin-top:8px;opacity:.8">Ora conta chi usa l'app da questo dispositivo. Con il server conterà tutte le persone, da ogni telefono.</p></div>`;
}
const _cv6=consoleView;
consoleView=function(){_cv6();if(db.admin&&CS.in&&CS.tab==="home"){const c=$("#app .cgrid")||$("#app .cbox");if(c)c.insertAdjacentHTML("beforebegin",statsHtml())}};

/* ---------- assistente per lo staff ---------- */
let AIC=[];
const AIQ=[["oggi","Chi ho oggi alla guida?"],["domani","E domani?"],["pagare","Chi deve pagare?"],["foglio","Fogli rosa in scadenza"],["pronti","Chi è pronto per l'esame?"],["obbl","A chi mancano le guide obbligatorie?"],["attesa","Richieste in attesa"],["settimana","Com'è andata la settimana?"]];
function aiAnswer(q){
  const u=me(),s=mySchool(u);if(!s)return "Prima devi essere in un'autoscuola.";
  const t=q.toLowerCase();const mineOnly=u.role==="istruttore";
  const ls=d=>db.lessons.filter(l=>l.school===s.id&&l.date===d&&l.status==="prog"&&l.type==="guida"&&(!mineOnly||l.instructor===u.id)).sort((a,b)=>a.time.localeCompare(b.time));
  const list=L=>L.map(l=>`• <b>${l.time}</b> ${esc(lname(l)||"—")} · ${l.dur} min${mineOnly?"":" con "+esc(user(l.instructor)?.first||"")}${owed(l)?" · <span style='color:var(--red)'>da pagare</span>":""}`).join("<br>");
  const studs=membersOf(s.id,"allievo");
  if(/oggi|stamattina|stasera/.test(t)&&!/pag/.test(t)){const L=ls(today());return L.length?`Oggi ${L.length===1?"hai 1 guida":"hai "+L.length+" guide"}:<br>${list(L)}`:"Oggi non hai guide in programma."}
  if(/domani/.test(t)){const L=ls(addDays(today(),1));return L.length?`Domani ${L.length===1?"1 guida":L.length+" guide"}:<br>${list(L)}`:"Domani non ci sono guide."}
  if(/pag|soldi|debit|incass/.test(t)){const m={};db.lessons.filter(l=>l.school===s.id&&l.type==="guida"&&owed(l)).forEach(l=>{const k=l.student||("g:"+(l.guest?l.guest.n:"?"));m[k]=(m[k]||0)+1});const E=Object.entries(m).sort((a,b)=>b[1]-a[1]);
    if(!E.length)return "Nessuno deve pagare: tutte le guide fatte sono saldate.";const tot=E.reduce((a,[,n])=>a+n,0);
    return `Devono pagare ${E.length} allievi, ${tot} guide in tutto${s.price?" (circa "+euro(tot*s.price)+")":""}:<br>`+E.map(([id,n])=>`• ${esc(id.startsWith("g:")?id.slice(2):fullname(user(id)))}: ${n} ${n===1?"guida":"guide"}${s.price?" · "+euro(n*s.price):""}`).join("<br>")}
  if(/foglio|scaden/.test(t)){const L=studs.map(x=>{const iss=x.frIss||(x.frExp?addMonths(x.frExp,-12):"");if(!iss)return null;const exp=addMonths(iss,12);return{x,exp,left:Math.round((parse(exp)-parse(today()))/864e5)}}).filter(o=>o&&o.left<=60).sort((a,b)=>a.left-b.left);
    return L.length?"Fogli rosa in scadenza nei prossimi 60 giorni:<br>"+L.map(o=>`• ${esc(fullname(o.x))}: ${o.left<0?"scaduto":"scade il "+esc(shortDate(o.exp))+" ("+o.left+" giorni)"} · esami ${o.x.frTries||0}/3`).join("<br>"):"Nessun foglio rosa in scadenza nei prossimi 60 giorni."}
  if(/pront|esame|semafor/.test(t)){const g=studs.filter(x=>x.light==="g"),y=studs.filter(x=>x.light==="y");
    return (g.length?"Pronti (verde): "+g.map(x=>esc(fullname(x))).join(", "):"Nessuno ha ancora il verde.")+(y.length?"<br>Quasi pronti (giallo): "+y.map(x=>esc(fullname(x))).join(", "):"")}
  if(/obblig|ore|modul/.test(t)){const rg=s.regime||"8";const L=studs.filter(x=>x.lic==="B").map(x=>({x,h:Object.values(obblHours(x)).reduce((a,b)=>a+b,0)})).filter(o=>o.h<+rg).sort((a,b)=>a.h-b.h);
    return L.length?`Guide obbligatorie (${rg} ore) ancora da completare:<br>`+L.map(o=>`• ${esc(fullname(o.x))}: ${String(Math.round(o.h*10)/10).replace(".",",")} su ${rg} ore`).join("<br>"):"Tutti gli allievi della B hanno completato le guide obbligatorie."}
  if(/attesa|richiest|iscri|contatt/.test(t)){const p=db.members.filter(m=>m.school===s.id&&m.status==="pending").map(m=>user(m.user)).filter(Boolean);const leads=db.msgs.filter(m=>m.kind==="lead"&&!m.read&&isStaff(user(m.to)||{})&&mySchool(user(m.to))?.id===s.id);
    return `${p.length?"Da confermare in Allievi: "+p.map(x=>esc(fullname(x))).join(", "):"Nessuno da confermare."}<br>${leads.length?leads.length+" richieste di informazioni da leggere in Chat.":"Nessuna richiesta di informazioni nuova."}`}
  if(/settiman|andat|riepilog|statist/.test(t)){const from=addDays(today(),-6);const W=db.lessons.filter(l=>l.school===s.id&&l.date>=from&&l.date<=today());
    const done=W.filter(l=>l.status==="fatta").length,can=W.filter(l=>l.status==="disdetta"||l.status==="annullata").length,abs=W.filter(l=>l.status==="assente").length;
    const nw=db.members.filter(m=>m.school===s.id&&m.status==="ok"&&user(m.user)&&user(m.user).created>Date.now()-7*864e5).length;
    return `Ultimi 7 giorni: <b>${done}</b> guide fatte, ${can} disdette, ${abs} assenze, ${nw} nuovi allievi.`}
  if(/quanti|allievi/.test(t))return `Hai ${studs.length} allievi confermati.`;
  return null;
}
function aiContext(){const u=me(),s=mySchool(u);return JSON.stringify({autoscuola:s.name,oggi:today(),allievi:membersOf(s.id,"allievo").map(x=>({nome:fullname(x),patente:x.lic,stato:STEPS[x.step],semaforo:x.light||""})),
  guide:db.lessons.filter(l=>l.school===s.id&&l.date>=addDays(today(),-14)).map(l=>({allievo:lname(l),data:l.date,ora:l.time,durata:l.dur,stato:l.status,pagata:!!l.paid}))}).slice(0,12000)}
async function aiAsk(q){
  AIC.push({me:1,t:esc(q)});let a=aiAnswer(q);
  if(a===null&&AI){AIC.push({t:"…",wait:1});aiDraw();
    try{const r=await AI(`Sei l'assistente di un'autoscuola italiana dentro l'app Drivedar. Rispondi in italiano, breve e pratico, solo con i dati qui sotto. Se i dati non bastano dillo.\nDATI: ${aiContext()}\nDOMANDA: ${q}`,{modelTier:"quick"});AIC.pop();a=esc(r.text).replace(/\n/g,"<br>")}catch(e){AIC.pop();a=null}}
  AIC.push({t:a||"Questo non lo so ancora fare. Prova con una delle domande qui sotto: guide di oggi o domani, pagamenti, fogli rosa, esami, guide obbligatorie, richieste, settimana."});aiDraw();
}
function aiDraw(){const b=$("#aib");if(!b)return;b.innerHTML=AIC.map(m=>`<div class="aim ${m.me?"me":""}">${m.t}</div>`).join("");b.scrollTop=b.scrollHeight;const w=document.scrollingElement;w.scrollTop=w.scrollHeight}
function aiView(){
  const u=me();
  if(!AIC.length)AIC=[{t:`Ciao ${esc(u.first)}. Sono l'assistente di ${esc(mySchool(u)?.name||"Drivedar")}: leggo agenda, allievi e pagamenti e ti rispondo subito. Chiedimi pure.`}];
  then(()=>{aiDraw();$$("[data-aq]").forEach(b=>b.onclick=()=>aiAsk(b.textContent));const i=$("#aiq");const send=()=>{const v=i.value.trim();if(v){i.value="";aiAsk(v)}};$("#ais").onclick=send;i.onkeydown=e=>{if(e.key==="Enter")send()}});
  return `<div class="bar"><div class="word">${logo(30)} Assistente</div><h1 class="dt">Assistente</h1></div>
  <div class="wrap"><div class="aibox glass"><div id="aib" class="aib"></div>
  <div class="aichips">${AIQ.map(([k,t])=>`<button class="chip" data-aq="${k}">${t}</button>`).join("")}</div>
  <div class="row" style="margin-top:10px"><input class="inp" id="aiq" placeholder="Scrivi una domanda"><button class="btn y sm" id="ais">${IC.send}</button></div></div>
  <p class="note" style="margin-top:10px">Le risposte vengono dai dati dell'app (agenda, allievi, pagamenti).${AI?" Per le domande più libere usa anche l'IA di Claude.":""}</p></div>`;
}

/* ---------- aggiungi alla schermata Home ---------- */
let BIP=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();BIP=e});
const standalone=()=>window.matchMedia&&matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isAnd=/android/i.test(navigator.userAgent);
function a2hsSheet(){
  const share=SV('<path d="M12 3v12M8 7l4-4 4 4"/><rect x="5" y="10" width="14" height="11" rx="2.5"/>',20);
  const steps=isIOS?[`Tocca <b>Condividi</b> ${share} in basso in Safari`,`Scorri e scegli <b>Aggiungi alla schermata Home</b>`,`Tocca <b>Aggiungi</b> in alto a destra`]
    :[`Apri il menu <b>⋮</b> in alto a destra in Chrome`,`Tocca <b>Aggiungi a schermata Home</b> oppure <b>Installa app</b>`,`Conferma con <b>Aggiungi</b>`];
  sheet("",`<div class="a2hs"><div class="a2-ic">${logo(84)}<span>Drivedar</span></div><h2>Mettila sulla schermata Home</h2><p class="note">Si apre a schermo intero, come un'app, con la sua icona. Ci vogliono 5 secondi.</p>
    ${BIP?`<button class="btn y full big2" id="a2i">Aggiungi alla schermata Home</button>`:`<ol class="a2-steps">${steps.map((x,i)=>`<li><span>${i+1}</span><div>${x}</div></li>`).join("")}</ol>`}
    <button class="btn g full" style="margin-top:10px" id="a2n">Più tardi</button></div>`,()=>{
    const i=$("#a2i");if(i)i.onclick=async()=>{BIP.prompt();const r=await BIP.userChoice.catch(()=>({}));BIP=null;closeSheet();if(r.outcome==="accepted")toast("Fatto: la trovi nella schermata Home")};
    $("#a2n").onclick=closeSheet;
  });
  try{localStorage.setItem("dd_a2hs",String(Date.now()))}catch(e){}
}
setTimeout(()=>{try{if(standalone()||!(isIOS||isAnd)||!me()||localStorage.getItem("dd_a2hs")||$("#ov").classList.contains("open"))return;a2hsSheet()}catch(e){}},4000);

/* ---------- profilo: area creatore, schermata Home, prova ---------- */
const _pv6=profileView;
profileView=function(){
  let h=_pv6();
  const rows=`${!standalone()?`<div class="li click" id="a2r">${SV('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 9v6M9 12h6"/>',22)}<b class="grow">Aggiungi alla schermata Home</b></div>`:""}<div class="li click" id="crr">${IC.shield}<b class="grow">Area creatore</b><span class="note">con password</span></div>${PROVA?`<div class="li click" id="prr" style="color:var(--red)">${SV('<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10a8 8 0 00-14-4L4 10M4 14a8 8 0 0014 4l2-4"/>',22)}<b class="grow">Ricomincia la prova da capo</b></div>`:""}`;
  h=h.replace(`<div class="li click" id="lo">`,rows+`<div class="li click" id="lo">`);
  then(()=>{const a=$("#a2r");if(a)a.onclick=a2hsSheet;const cr=$("#crr");if(cr)cr.onclick=()=>{V={tab:"console"};render()};const p=$("#prr");if(p)p.onclick=()=>{if(!p.dataset.c){p.dataset.c=1;p.querySelector("b").textContent="Tocca di nuovo per ricominciare";return}provaReset()}});
  return h;
};
function provaReset(){try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+"_last");sessionStorage.removeItem("dd_s")}catch(e){}location.reload()}
if(PROVA){
  document.body.insertAdjacentHTML("beforeend",`<div class="provabadge">VERSIONE PROVA</div>`);
}
