/* ================= V5 ================= */
const MOTTO="La tua patente, prima di tutto";
APP_DEF.slogan=MOTTO;
const _fix5=fixDb;
fixDb=function(){_fix5();if(!db.app.slogan||/facebook/i.test(db.app.slogan))db.app.slogan=MOTTO;if(!db.sig||typeof db.sig!=="object")db.sig={}};
fixDb();

/* ---------- icone a linea al posto delle emoji ---------- */
const LI=p=>SV(p,22);
const STEP_SV=[
  LI('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  LI('<path d="M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z"/>'),
  LI('<path d="M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z"/>'),
  LI('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'),
  LI('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
  LI('<path d="M5 16l1.5-5A2 2 0 018.4 9.5h7.2a2 2 0 011.9 1.5L19 16v3h-2.5v-1.5h-9V19H5z"/><circle cx="8" cy="15" r=".8"/><circle cx="16" cy="15" r=".8"/>'),
  LI('<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>'),
  LI('<circle cx="12" cy="9" r="5"/><path d="M8.5 13l-1.5 8 5-2.5 5 2.5-1.5-8"/>')];
STEP_IC.splice(0,STEP_IC.length,...STEP_SV);
const ICd={doc:LI('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),clock:LI('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  user:SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',15),car:SV('<path d="M5 16l1.5-5A2 2 0 018.4 9.5h7.2a2 2 0 011.9 1.5L19 16v3h-2.5v-1.5h-9V19H5z"/>',15),
  pin:SV('<path d="M12 21s-6-5.6-6-11a6 6 0 0112 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',15),light:LI('<rect x="8" y="3" width="8" height="18" rx="4"/><circle cx="12" cy="7.5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="16.5" r="1.4"/>'),
  eyeoff:SV('<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0112 6c5 0 9 6 9 6a16 16 0 01-3 3.5M6.3 7.6A16 16 0 003 12s4 6 9 6a9 9 0 004.2-1"/>',18)};
const DEEMOJI=[["👤 ",ICd.user+" "],["🚗 Patente",ICd.car+" Patente"],["📍 ",ICd.pin+" "],["🏷️ Offerte","Offerte"],["🚗 Guida","Guida"],["📚 Teoria","Teoria"],['<div class="e">🔎</div>','']];
const deEmoji=h=>{DEEMOJI.forEach(([a,b])=>{h=h.split(a).join(b)});return h};

/* ---------- l'algoritmo: impara da quello che fai ---------- */
function sigOf(uid){
  let A=db.sig[uid];if(!A){A=db.sig[uid]={s:{},k:{},seen:{},ts:Date.now()}}
  const days=(Date.now()-A.ts)/864e5;
  if(days>0.25){const f=Math.pow(.96,days);for(const m of[A.s,A.k])for(const k in m){m[k]*=f;if(Math.abs(m[k])<.05)delete m[k]}A.ts=Date.now()}
  return A;
}
const kindKey=p=>p.kind==="promo"?"offerte":p.kind==="patentato"?"patentati":p.kind==="avviso"?"avvisi":p.img?"foto":"post";
function signal(p,w,why){
  const u=me();if(!u||!p)return;const A=sigOf(u.id);
  A.s[p.school]=(A.s[p.school]||0)+w;const k=kindKey(p);A.k[k]=(A.k[k]||0)+w*.6;
  if(why)A.last={school:p.school,why,ts:Date.now()};save();
}
const aff=(A,k,m)=>Math.tanh(((A[m]||{})[k]||0)/6);
const _score5=scorePost;
scorePost=function(p,u){
  const A=sigOf(u.id);if((A.hide||{})[p.id])return null;
  const r=_score5(p,u);if(!r)return r;
  const as=aff(A,p.school,"s"),ak=aff(A,kindKey(p),"k");
  r.sc+=22*as+10*ak;r.aff=as;
  const generic=/^(Nuovo su DriveDar|Popolare su DriveDar|Offerta di un'autoscuola)$/.test(r.why);
  if(as>.35&&generic){const s=school(p.school);r.why="Segui spesso "+(s?s.name:"questa autoscuola")}
  else if(ak>.4&&generic)r.why=p.kind==="promo"?"Guardi spesso le offerte":p.kind==="patentato"?"Ti piacciono i nuovi patentati":r.why;
  if(as<-.3)r.sc-=25;
  return r;
};
const _rank5=rankFeed;
rankFeed=function(u,posts){
  const L=_rank5(u,posts);if(feedMode()!=="pertu"||L.length<6)return L;
  const mine=mySchool(u);const fresh=L.filter((x,i)=>i>4&&!(x.aff>0)&&!(mine&&x.p.school===mine.id));
  [4,9,14].forEach(pos=>{const c=fresh.shift();if(!c||pos>=L.length)return;const i=L.indexOf(c);if(i>pos){L.splice(i,1);c.why="Da scoprire: un'autoscuola nuova per te";L.splice(pos,0,c)}});
  return L;
};
function schoolRank(s,u){
  const A=sigOf(u.id);const mf=mutualIn(s.id,u.id).length;const n=membersOf(s.id,"allievo").length;
  const eng=db.posts.filter(p=>p.school===s.id).reduce((a,p)=>a+p.bips.length+p.comments.length*2,0);
  const pr=activePromos(s.id).length;const t=activePromos(s.id).map(p=>(p.title||"")+" "+(p.text||"")).join(" ").toLowerCase();
  let sc=(s.verified?18:0)+12*Math.min(4,mf)+30*aff(A,s.id,"s")+5*Math.log1p(n)+2.5*Math.log1p(eng)+(pr?6:0);
  if(isGuest(u)&&u.age==="18+"&&/rinnov/.test(t))sc+=10;if(u.lic&&s.lic.includes(u.lic))sc+=4;
  return sc;
}
/* segnali: Bip, commenti, tempo sul post, profili aperti, "non mi interessa" */
const _bp5=bindPosts;
bindPosts=function(){
  _bp5();
  $$("[data-bip]").forEach(b=>b.addEventListener("click",()=>{const p=db.posts.find(x=>x.id===b.dataset.bip);if(p&&p.bips.includes(me().id))signal(p,3,"bip")}));
  $$("[data-hide]").forEach(b=>b.onclick=()=>{const p=db.posts.find(x=>x.id===b.dataset.hide);const u=me();const A=sigOf(u.id);A.hide=A.hide||{};A.hide[p.id]=1;signal(p,-6,"hide");
    const el=$("#p-"+p.id);if(el){el.style.transition="opacity .25s,transform .25s";el.style.opacity="0";el.style.transform="scale(.97)";setTimeout(render,260)}toast("Ok, ne vedrai meno così")});
  watchDwell();
};
let DW=null;const dwellT={},dwellDone={};
function watchDwell(){
  if(!("IntersectionObserver" in window))return;if(DW)DW.disconnect();
  DW=new IntersectionObserver(es=>es.forEach(e=>{const id=e.target.id.slice(2);
    if(e.isIntersecting){if(!dwellT[id]&&!dwellDone[id])dwellT[id]=setTimeout(()=>{dwellDone[id]=1;const p=db.posts.find(x=>x.id===id);if(p)signal(p,1)},2500)}
    else{clearTimeout(dwellT[id]);delete dwellT[id]}}),{threshold:.6});
  $$("article.post[id^='p-']").forEach(a=>DW.observe(a));
}
const _ac5=addComment;
addComment=function(p,u,text){const c=_ac5(p,u,text);if(c.st==="ok"||c.st==="chk")signal(p,5,"commento");return c};
const opened={};
const _pc5=postCard;
postCard=function(p,why){
  let h=_pc5(p,why);const u=me();
  if(why&&p.by!==u.id)h=h.replace(`<button class="act rep" data-rep="${p.id}"`,`<button class="act rep" data-hide="${p.id}" title="Non mi interessa" aria-label="Non mi interessa">${ICd.eyeoff}</button><button class="act" style="color:var(--muted)" data-rep="${p.id}"`);
  return deEmoji(h);
};
algoSheet=function(){
  const u=me();const A=sigOf(u.id);
  const top=Object.entries(A.s).filter(([k,v])=>v>.5&&school(k)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>school(k).name);
  const kinds={offerte:"offerte",patentati:"nuovi patentati",avvisi:"avvisi",foto:"foto",post:"post"};
  const tk=Object.entries(A.k).filter(([k,v])=>v>.5).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>kinds[k]);
  sheet("Come funziona il feed",`<div class="legal">
  <p>Il feed <b>Per te</b> mette in alto quello che probabilmente ti interessa di più. Ogni post riceve un punteggio da 6 cose:</p><ol>
  <li><b>La tua autoscuola.</b> Gli avvisi sono sempre in cima, poi i suoi post.</li>
  <li><b>I tuoi amici.</b> I post a cui hanno messo Bip e le autoscuole dove sono iscritti.</li>
  <li><b>Quello che fai tu.</b> Impara da Bip, commenti, profili che apri e post su cui ti fermi a leggere. Scende quello che nascondi con "Non mi interessa".</li>
  <li><b>Le offerte giuste.</b> Per la patente che stai prendendo o il rinnovo se hai più di 18 anni. Se sei già iscritto, quelle delle altre scuole scendono.</li>
  <li><b>Recente e apprezzato.</b> I post nuovi e con più Bip e commenti salgono. Quello che hai già visto scende.</li>
  <li><b>Varietà.</b> Non mostra più di 2 post di fila della stessa scuola e ogni tanto ti propone un'autoscuola nuova.</li></ol>
  <p>Gli interessi si affievoliscono da soli col tempo (circa il 4% al giorno), così il feed segue quello che ti interessa adesso.</p>
  <div class="glass card" style="margin:12px 0"><b>Cosa ha capito di te</b><div class="note" style="margin-top:4px">${top.length||tk.length?[top.length?"Segui: "+top.map(esc).join(", "):"",tk.length?"Ti interessano: "+tk.join(", "):""].filter(Boolean).join("<br>"):"Ancora niente: usa l'app e il feed si adatta."}</div></div>
  <p>Non usiamo la tua posizione e non vendiamo dati per la pubblicità. Con <b>Recenti</b> vedi tutto in ordine di tempo.</p></div>
  <button class="btn g full" id="arst">Azzera i miei interessi</button><button class="btn d full" style="margin-top:10px" id="aok">Ho capito</button>`,()=>{
    $("#aok").onclick=closeSheet;$("#arst").onclick=()=>{delete db.sig[u.id];save();closeSheet();render();toast("Interessi azzerati")};
  });
};

/* ---------- Home allievo: più ordine ---------- */
function patRow(id,icon,title,sub,right,extra){return `<div class="li click prow" ${id?`id="${id}"`:""}><span class="pic">${icon}</span><div class="grow"><b>${title}</b><div class="s">${sub}</div>${extra||""}</div>${right||""}${IC.right}</div>`}
function patenteBlock(u){
  const s=mySchool(u);const rows=[];
  rows.push(patRow("st",STEP_IC[u.step],"Stato patente "+esc(u.lic),esc(STEPS[u.step])));
  if(u.frIss||u.frExp){if(!u.frIss)u.frIss=addMonths(u.frExp,-12);const exp=addMonths(u.frIss,12);const left=Math.round((parse(exp)-parse(today()))/864e5);
    rows.push(patRow("frw",ICd.doc,"Foglio rosa",(left<0?"Scaduto":"Valido fino al "+esc(longDate(exp)))+" · esami "+(u.frTries||0)+" su 3",left>=0&&left<=60?`<span class="tag ${left<15?"r":"y"}">${left} gg</span>`:""))}
  if(u.lic==="B"&&s){const rg=s.regime||"8",tot=+rg;const m=obblHours(u);const done=Math.min(tot,Object.values(m).reduce((a,b)=>a+b,0));const f=x=>(Math.round(x*10)/10).toString().replace(".",",");
    rows.push(patRow("obw",ICd.clock,"Guide obbligatorie",f(done)+" su "+tot+" ore",done>=tot?'<span class="tag g">Fatte</span>':"",`<div class="pbar"><i style="width:${Math.round(done/tot*100)}%"></i></div>`))}
  const l=u.light;rows.push(patRow("smw",ICd.light,"Pronto per l'esame?",l?LIGHT[l][1]:"L'istruttore non l'ha ancora valutato",l?`<span class="ldot ${l}" style="width:12px;height:12px"></span>`:""));
  then(()=>{const o=$("#obw");if(o)o.onclick=()=>sheet("Guide obbligatorie",obblCard(u)+'<button class="btn d full" style="margin-top:14px" id="obx">Chiudi</button>',()=>$("#obx").onclick=closeSheet);
    const f=$("#frw");if(f)f.onclick=()=>sheet("Foglio rosa",frCard(u)+`<p class="note" style="margin-top:12px">Il foglio rosa vale 12 mesi e permette 3 esami pratici. Data e tentativi li aggiorna la tua autoscuola.</p><button class="btn d full" style="margin-top:14px" id="frx2">Chiudi</button>`,()=>$("#frx2").onclick=closeSheet);
    const sm=$("#smw");if(sm)sm.onclick=()=>sheet("Pronto per l'esame?",semaforo(u)+`<p class="note" style="margin-top:12px">Lo aggiorna il tuo istruttore dopo le guide: rosso servono ancora guide, giallo quasi pronto, verde pronto.</p><button class="btn d full" style="margin-top:14px" id="smx">Chiudi</button>`,()=>$("#smx").onclick=closeSheet)});
  return `<div class="sec">La tua patente</div><div class="glass list pat">${rows.join("")}</div>`;
}
const _sh5=studentHome;
studentHome=function(){
  const u=me();let h=_sh5();
  const starts=['<div class="glass card" style="margin-top:12px"><div class="row"><div style="font-size:26px">📄','<div class="obbl glass"','<div class="two" style="margin-top:12px;grid-template-columns:1fr">'].map(x=>h.indexOf(x)).filter(i=>i>=0);
  if(starts.length){const a=Math.min(...starts);const ends=['<div class="tip glass">','<div class="glass card" style="margin-top:12px;display:flex','<div class="feedhead">'].map(x=>h.indexOf(x,a)).filter(i=>i>=0);
    if(ends.length){const b=Math.min(...ends);h=h.slice(0,a)+patenteBlock(u)+h.slice(b)}}
  return deEmoji(h);
};
const _sv5=scopriView;scopriView=function(){return deEmoji(_sv5())};
const _st5=typeof staffToday==="function"?staffToday:null;if(_st5)staffToday=function(){return deEmoji(_st5())};

/* ---------- prenotare una guida: 3 tocchi ---------- */
const _lf5=lessonForm;
lessonForm=function(edit,presetStudent){
  const u=me();if(edit||u.role==="insegnante")return _lf5(edit,presetStudent);
  quickBook(presetStudent);
};
function quickBook(preset,opt){
  opt=opt||{};const mv=opt.move||null;
  const u=me(),s=mySchool(u);const studs=membersOf(s.id,"allievo").sort((a,b)=>fullname(a).localeCompare(fullname(b)));const teach=teachers(s.id);
  const B={step:mv||preset?2:1,st:preset||null,guest:mv?mv.guest:null,move:mv,gd:null,day:cal.day&&cal.day>=today()?cal.day:today(),time:null,dur:60,ins:u.role==="istruttore"?u.id:(teach[0]&&teach[0].id),q:""};
  if(mv){B.day=mv.date;B.time=mv.time;B.dur=+mv.dur||60;B.ins=mv.instructor||B.ins}
  const bkDays=()=>{const d=[...Array(14)].map((_,i)=>addDays(B.from||today(),i));if(mv&&!d.includes(B.day))d.unshift(B.day);return d};
  const bkDay=d=>{const o=dl(d),y=parse(d).getFullYear(),cy=parse(today()).getFullYear();return `<button class="${B.day===d?"on":""}" data-d="${d}"><small>${o.w}</small><b>${o.n}</b><small>${o.m}${y!==cy?" "+String(y).slice(2):""}</small></button>`};
  const dl=d=>{const x=parse(d);return{w:d===today()?"Oggi":d===addDays(today(),1)?"Domani":x.toLocaleDateString("it-IT",{weekday:"short"}).replace(".",""),n:x.getDate(),m:x.toLocaleDateString("it-IT",{month:"short"}).replace(".","")}};
  const sameG=x=>B.guest&&x.guest&&!x.student&&x.guest.n.toLowerCase()===B.guest.n.toLowerCase();
  const busy=(d,t,dur)=>{const st=new Date(d+"T"+t);return db.lessons.find(x=>x!==B.move&&x.type==="guida"&&x.status==="prog"&&x.date===d&&(x.instructor===B.ins||(B.st&&x.student===B.st)||sameG(x))&&Math.abs(startOf(x)-st)<Math.max(+x.dur,dur)*60000)};
  const times=[];for(let h=7;h<=20;h++)for(const m of["00","30"])times.push((h<10?"0":"")+h+":"+m);
  const past=(d,t)=>new Date(d+"T"+t).getTime()<Date.now()+10*60000;
  const head=n=>`<div class="bk-steps">${["Allievo","Giorno e ora","Conferma"].map((t,i)=>`<span class="${i+1===n?"on":i+1<n?"done":""}">${i+1}. ${t}</span>`).join("")}</div>`;
  const who=()=>B.guest?{first:B.guest.n,last:"",lic:B.guest.lic||"B",photo:"",light:null,_g:1}:user(B.st);
  const GK=[];{const seen=new Set();db.lessons.filter(l=>l.school===s.id&&l.guest&&!l.student).sort((a,b)=>(b.created||0)-(a.created||0)).forEach(l=>{const k=l.guest.n.toLowerCase();if(!seen.has(k)){seen.add(k);GK.push({n:l.guest.n,p:l.guest.p||"",lic:l.lic||"B"})}})}
  const draw=()=>{
    if(B.step===0){
      const g=B.gd||{n:"",p:"",lic:"B"};
      sheet("Allievo senza app",`<p class="note" style="margin-bottom:12px">Per chi non ha ancora l'app: la guida resta nella tua agenda e la vedono solo i colleghi della tua autoscuola. Questo allievo non riceve messaggi.</p>
        <div class="field"><label>Nome e cognome</label><input class="inp" id="gn" autocomplete="off" value="${esc(g.n)}" placeholder="Mario Rossi"></div>
        <div class="field"><label>Telefono (facoltativo)</label><input class="inp" id="gp" type="tel" inputmode="tel" autocomplete="off" value="${esc(g.p)}" placeholder="333 123 4567"></div>
        <div class="field"><label>Patente</label><div class="chips" id="gl">${LIC.map(l=>`<button class="chip ${g.lic===l?"on":""}" data-l="${l}">${l}</button>`).join("")}</div></div>
        <div class="err" id="er"></div><button class="btn d full" id="gok">Continua</button><button class="btn g full" style="margin-top:10px" id="gbk">Indietro</button>`,()=>{
        const keep=()=>{B.gd={n:$("#gn").value,p:$("#gp").value,lic:(B.gd&&B.gd.lic)||g.lic}};
        $$("#gl .chip").forEach(b=>b.onclick=()=>{keep();B.gd.lic=b.dataset.l;draw()});
        $("#gbk").onclick=()=>{B.step=1;draw()};
        $("#gok").onclick=()=>{keep();const n=B.gd.n.replace(/\s+/g," ").trim(),p=B.gd.p.replace(/[^\d+]/g,"");
          if(n.length<3||!/[A-Za-zÀ-ÿ]{2}/.test(n))return $("#er").textContent="Scrivi nome e cognome.";
          if(p&&!/^\+?\d{8,13}$/.test(p))return $("#er").textContent="Il numero di telefono non sembra giusto.";
          B.guest={n:n.slice(0,60),p,lic:B.gd.lic||"B"};B.st=null;B.step=2;draw()};
        setTimeout(()=>{const f=$("#gn");if(f&&!f.value)f.focus()},50);
      });
    } else if(B.step===1){
      const L=studs.filter(x=>fullname(x).toLowerCase().includes(B.q.toLowerCase()));
      const G=GK.filter(x=>x.n.toLowerCase().includes(B.q.toLowerCase()));
      sheet("Fissa una guida",`${head(1)}<div class="bk-q">Con chi?</div>${studs.length+GK.length>6?`<input class="inp" id="bq" placeholder="Cerca un allievo" value="${esc(B.q)}" style="margin-bottom:10px">`:""}
        <div class="glass list">${L.length?L.map(x=>`<button class="li click bk-st" data-st="${x.id}">${av(x,46)}<div class="grow" style="text-align:left"><b style="font-size:17px">${esc(fullname(x))}</b><div class="s">Patente ${esc(x.lic)}${x.light?" · "+LIGHT[x.light][1]:""}</div></div>${IC.right}</button>`).join(""):`<div class="li note">${studs.length?"Nessun allievo con questo nome.":"Non hai ancora allievi confermati: li confermi in Allievi."}</div>`}</div>
        ${G.length?`<div class="sec">Senza app</div><div class="glass list">${G.map((x,i)=>`<button class="li click bk-st" data-gk="${GK.indexOf(x)}">${av({first:x.n,last:"",photo:""},46)}<div class="grow" style="text-align:left"><b style="font-size:17px">${esc(x.n)}</b><div class="s">Patente ${esc(x.lic)}${x.p?" · "+esc(x.p):""}</div></div>${IC.right}</button>`).join("")}</div>`:""}
        <button class="btn y full" style="margin-top:14px" id="bgu">＋ Allievo senza app</button>
        <button class="btn g full" style="margin-top:10px" id="bth">Lezione di teoria</button>`,()=>{
        $$("[data-st]").forEach(b=>b.onclick=()=>{B.st=b.dataset.st;B.guest=null;B.step=2;draw()});
        $$("[data-gk]").forEach(b=>b.onclick=()=>{B.guest=Object.assign({},GK[+b.dataset.gk]);B.st=null;B.step=2;draw()});
        $("#bgu").onclick=()=>{B.gd={n:B.q&&!studs.length?B.q:"",p:"",lic:"B"};B.step=0;draw()};
        const q=$("#bq");if(q)q.oninput=e=>{B.q=e.target.value;const p=e.target.selectionStart;draw();const n=$("#bq");n.focus();n.setSelectionRange(p,p)};
        $("#bth").onclick=()=>{closeSheet();setTimeout(()=>_lf5(),60)};
      });
    } else if(B.step===2){
      const x=who();
      sheet(mv?"Sposta la guida":"Fissa una guida",`${head(2)}<div class="bk-who">${av(x,34)}<b>${esc(fullname(x).trim())}</b>${B.guest?`<span class="note" style="margin-left:6px">senza app</span>`:""}${mv?"":`<button class="bk-chg" id="bch">Cambia</button>`}</div>
        <div class="bk-q">Che giorno?</div><div class="bk-days">${bkDays().map(d=>bkDay(d)).join("")}</div>
        <label class="bk-alt">Un'altra data <input type="date" id="bkd" min="${today()}" value="${B.day}"></label>
        <div class="bk-q">A che ora?</div><div class="bk-times">${times.map(t=>{const bz=busy(B.day,t,B.dur),ps=past(B.day,t);return `<button class="${B.time===t?"on":""} ${bz||ps?"off":""}" data-t="${t}" ${bz||ps?"disabled":""}>${t}${bz?"<small>occupato</small>":""}</button>`}).join("")}</div>
`,()=>{
        const bc=$("#bch");if(bc)bc.onclick=()=>{B.step=1;draw()};
        $$("[data-d]").forEach(b=>b.onclick=()=>{B.day=b.dataset.d;if(B.time&&(busy(B.day,B.time,B.dur)||past(B.day,B.time)))B.time=null;draw()});
        $$(".bk-times [data-t]").forEach(b=>b.onclick=()=>{B.time=b.dataset.t;B.step=3;draw()});
        const bd=$(".bk-days"),pick=d=>{B.day=d;if(B.time&&(busy(B.day,B.time,B.dur)||past(B.day,B.time)))B.time=null;draw()};
        if(bd){
          const last=()=>bd.lastElementChild&&bd.lastElementChild.dataset.d;
          const more=()=>{if(bd.scrollLeft+bd.clientWidth<bd.scrollWidth-260)return;let d=last();const h=[];for(let i=0;i<14;i++){d=addDays(d,1);h.push(bkDay(d))}
            bd.insertAdjacentHTML("beforeend",h.join(""));[...bd.querySelectorAll("button:not([data-b])")].forEach(x=>{x.dataset.b=1;x.onclick=()=>pick(x.dataset.d)})};
          bd.addEventListener("scroll",more,{passive:true});more();
          const inp=$("#bkd");if(inp)inp.onchange=()=>{if(inp.value&&inp.value>=today()){B.day=inp.value;if(B.time&&(busy(B.day,B.time,B.dur)||past(B.day,B.time)))B.time=null;B.from=B.day>addDays(today(),10)?addDays(B.day,-2):null;draw()}};
        }
        const on=$(".bk-days .on");if(on)on.scrollIntoView({inline:"center",block:"nearest"});
      });
    } else {
      const x=who();const o=dl(B.day);const end=new Date(new Date(B.day+"T"+B.time).getTime()+B.dur*6e4);const e2=String(end.getHours()).padStart(2,"0")+":"+String(end.getMinutes()).padStart(2,"0");
      const nm=B.guest?B.guest.n:x.first;
      sheet(mv?"Sposta la guida":"Fissa una guida",`${head(3)}<div class="bk-sum glass">${av(x,56)}<div class="grow"><b style="font-size:19px">${esc(fullname(x).trim())}</b><div class="note">Patente ${esc(x.lic)}${B.guest?" · senza app":""}</div></div></div>
        <div class="glass list" style="margin-top:12px">
          <button class="li click" id="bdy"><span class="pic">${IC.cal}</span><div class="grow" style="text-align:left"><b>${o.w==="Oggi"||o.w==="Domani"?o.w+", ":""}${esc(longDate(B.day))}</b><div class="s">${B.time} – ${e2}</div></div><span class="note">Cambia</span></button>
          <div class="li"><span class="pic">${ICd.clock}</span><div class="grow"><b>Quanto dura?</b><div class="bk-dur" style="margin:8px 0 0">${[30,45,60,90,120].map(m=>`<button class="${B.dur===m?"on":""}" data-m="${m}">${m<60?m+" min":m===60?"1 ora":m===90?"1 ora e ½":"2 ore"}</button>`).join("")}</div></div></div>
          ${teach.length>1?`<div class="li"><span class="pic">${ICd.user}</span><div class="grow"><b>Istruttore</b><div class="chips" style="margin-top:8px">${teach.map(t=>`<button class="chip ${B.ins===t.id?"on":""}" data-i="${t.id}">${esc(t.first)}</button>`).join("")}</div></div></div>`:""}
        </div>
        <div class="err" id="er" style="margin-top:10px"></div>
        ${mv?`<button class="btn y full big2" id="bok" style="margin-top:14px">Sposta la guida</button>`
         :B.guest?`<button class="btn y full big2" id="bok" style="margin-top:14px">Conferma la guida</button><p class="note" style="text-align:center;margin-top:10px">${esc(nm)} non ha l'app: non riceve messaggi. Potrai chiamarlo o scrivergli su WhatsApp dalla scheda della guida.</p>`
         :`<button class="btn y full big2" id="bok" style="margin-top:14px">Conferma e avvisa ${esc(nm)}</button><button class="btn g full" style="margin-top:10px" id="bsl">Conferma senza avvisare</button><p class="note" style="text-align:center;margin-top:10px">Se non lo avvisi, ${esc(nm)} vede comunque la guida nella sua agenda, ma non riceve il messaggio in chat.</p>`}`,()=>{
        $("#bdy").onclick=()=>{B.step=2;draw()};
        $$("[data-i]").forEach(b=>b.onclick=()=>{B.ins=b.dataset.i;draw()});
        $$("[data-m]").forEach(b=>b.onclick=()=>{B.dur=+b.dataset.m;draw()});
        const fin=notify=>{
          const cl=window.ddClosed&&window.ddClosed(B.day);
          if(cl&&B.cw!==B.day){B.cw=B.day;return $("#er").textContent="L'autoscuola è chiusa: "+cl+". Tocca di nuovo per fissare lo stesso."}
          if(busy(B.day,B.time,B.dur))return $("#er").textContent="Quell'ora è appena stata occupata: scegline un'altra.";
          if(mv){mv.date=B.day;mv.time=B.time;mv.dur=B.dur;mv.instructor=B.ins;save();closeSheet();cal.day=B.day;render();typeof okMark==="function"?okMark("Guida spostata",shortDate(B.day)+" alle "+B.time,"Confermata"):toast("Guida spostata");return}
          const obj={id:uid(),school:s.id,status:"prog",created:Date.now(),by:u.id,type:"guida",date:B.day,time:B.time,dur:B.dur,place:"",instructor:B.ins,lic:x.lic,paid:false};
          if(B.guest)obj.guest={n:B.guest.n,p:B.guest.p||""};else obj.student=B.st;
          db.lessons.push(obj);if(!B.guest&&notify)sysMsg(u.id,obj.student,"lesson",obj.id,"Guida fissata");
          save();closeSheet();cal.day=B.day;render();
          const _m=B.guest?"Guida fissata per "+B.guest.n:notify?x.first+" è stato avvisato":x.first+" non è stato avvisato";
          if(typeof okMark==="function")okMark("Guida confermata",shortDate(B.day)+" alle "+B.time+" · "+_m,"Confermata");else toast(_m);
        };
        $("#bok").onclick=()=>fin(true);const sl=$("#bsl");if(sl)sl.onclick=()=>fin(false);
      });
    }
  };
  draw();
}

/* ---------- scheda di una guida per un allievo senza app ---------- */
const _ls7=lessonSheet;
lessonSheet=function(l){if(l&&l.type==="guida"&&l.guest&&!l.student)return guestSheet(l);return _ls7(l)};
function guestSheet(l){
  const u=me(),ins=user(l.instructor);const canEdit=isStaff(u)&&(canManage(u)||l.instructor===u.id);
  const ph=(l.guest.p||"").replace(/[^\d+]/g,"");const wa=ph?(ph.startsWith("+")?ph.slice(1):ph.startsWith("00")?ph.slice(2):ph.startsWith("3")&&ph.length<=10?"39"+ph:ph):"";
  sheet("Guida · allievo senza app",`
    <div class="next" style="margin-bottom:12px">${lane}<div class="lbl">${esc(rel(l)).toUpperCase()}</div><div class="when" style="font-size:30px">${l.time} – ${endTime(l)}</div><div class="what">${esc(longDate(l.date))}</div></div>
    <div class="glass card">
      <div class="kv"><span>Allievo</span><b>${esc(l.guest.n)}</b></div>${ph?`<div class="kv"><span>Telefono</span><b>${esc(l.guest.p)}</b></div>`:""}
      <div class="kv"><span>Istruttore</span><b>${esc(fullname(ins))}</b></div><div class="kv"><span>Patente</span><b>${esc(l.lic)}</b></div>
      <div class="kv"><span>Pagamento</span><b>${l.paid?'<span class="tag g">Pagata</span>':'<span class="tag r">Da pagare</span>'}</b></div>
      <div class="kv"><span>Stato</span><b>${l.status==="fatta"?'<span class="tag g">Fatta</span>':l.status==="assente"?'<span class="tag r">Assente</span>':'<span class="tag y">In programma</span>'}</b></div>
    </div>
    <p class="note" style="margin-top:10px">Non ha l'app: non riceve messaggi né promemoria. Questa guida la vede solo la tua autoscuola.</p>
    ${ph?`<div class="two" style="margin-top:12px"><button class="btn g" id="gcl">${IC.phone} Chiama</button><button class="btn g" id="gwa">${IC.chat} WhatsApp</button></div>`:""}
    ${canEdit&&l.status==="prog"?`<div class="two" style="margin-top:10px"><button class="btn d" id="done">✓ Fatta</button><button class="btn r" id="abs">Assente</button></div>`:""}
    ${canEdit&&l.status!=="prog"?`<button class="btn g full" style="margin-top:10px" id="reopen">Rimetti in programma</button>`:""}
    ${canManage(u)?`<button class="btn ${l.paid?"g":"y"} full" style="margin-top:10px" id="pay">${l.paid?"Segna come da pagare":"Segna come pagata"}</button>`:""}
    ${canEdit?`<div class="two" style="margin-top:10px"><button class="btn g" id="ed">Sposta</button><button class="btn g" id="del" style="color:var(--red)">Elimina</button></div>`:""}`,()=>{
    const set=(k,v)=>{l[k]=v;save();closeSheet();render()};
    const c=$("#gcl");if(c)c.onclick=()=>{location.href="tel:"+ph};
    const w=$("#gwa");if(w)w.onclick=()=>{window.open("https://wa.me/"+wa,"_blank","noopener")};
    const d=$("#done");if(d)d.onclick=()=>{set("status","fatta");if(typeof okMark==="function")okMark("Guida fatta","Segnata nel libretto","Fatta")};
    const a=$("#abs");if(a)a.onclick=()=>set("status","assente");
    const r=$("#reopen");if(r)r.onclick=()=>set("status","prog");
    const p=$("#pay");if(p)p.onclick=()=>{set("paid",!l.paid);toast(l.paid?"Segnata come pagata":"Segnata da pagare")};
    const e=$("#ed");if(e)e.onclick=()=>{closeSheet();setTimeout(()=>quickBook(null,{move:l}),60)};
    const x=$("#del");if(x)x.onclick=()=>{if(x.dataset.c){db.lessons=db.lessons.filter(y=>y!==l);save();closeSheet();render();toast("Eliminato")}else{x.dataset.c=1;x.textContent="Tocca di nuovo"}};
  });
}

/* ---------- vetro: barre che si riducono scorrendo ---------- */
let lastY=0;
window.addEventListener("scroll",()=>{const y=window.scrollY;const b=document.body;b.classList.toggle("scrolled",y>8);
  if(Math.abs(y-lastY)>6){b.classList.toggle("compact",y>lastY&&y>120);lastY=y}},{passive:true});
const _r5=render;
render=function(){_r5();const f=$("#fab");const u=me();if(f&&u&&isStaff(u)&&!f.classList.contains("wide")){f.classList.add("wide");f.innerHTML=IC.plus+"<span>Fissa una guida</span>"}};
