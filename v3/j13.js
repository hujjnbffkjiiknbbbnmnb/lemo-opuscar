/* ===== Drivedar · Autoscuola Valenti — i dettagli che si scoprono usandola =====
   doppio tocco con il Bip, tracciamento della guida (stile ordini), calendario,
   traguardi, quiz del giorno con serie, coriandoli, macchinina nascosta, copia dei messaggi */
if(typeof SINGLE!=="undefined"&&SINGLE){(()=>{
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const LW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const NS=(typeof KEY!=="undefined"?KEY:"dd")+"_d13_";
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const st=document.createElement("style");
st.textContent=`
.trk{margin-top:12px;padding:14px 16px}
.trk-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.trk-h b{font-size:15px}.trk-h span{font-size:12.5px;font-weight:700;color:var(--muted)}
.trk-l{display:grid;grid-template-columns:repeat(4,1fr);margin:16px 0 4px;position:relative}
.trk-l:before{content:"";position:absolute;left:12.5%;right:12.5%;top:9px;height:3px;border-radius:2px;background:rgba(127,127,127,.28)}
.trk-l u{position:absolute;left:12.5%;top:9px;height:3px;border-radius:2px;background:#FFC800;transition:width .8s cubic-bezier(.2,.8,.2,1);text-decoration:none}
.trk-s{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;text-align:center;font-size:11.5px;font-weight:700;color:var(--muted)}
.trk-s i{width:21px;height:21px;border-radius:50%;background:var(--bg,#fff);border:3px solid rgba(127,127,127,.35);box-sizing:border-box;display:block}
.trk-s.d{color:var(--ink)}.trk-s.d i{background:#FFC800;border-color:#FFC800}
.trk-s.n i{background:#FFC800;border-color:#FFC800;animation:trkp 1.6s ease-out infinite}
.trk-s.n{color:var(--ink)}
@keyframes trkp{0%{box-shadow:0 0 0 0 rgba(255,200,0,.65)}100%{box-shadow:0 0 0 11px rgba(255,200,0,0)}}
.trk-b{display:flex;gap:8px;margin-top:12px}
.trk-b button,.trk-b a{flex:1;text-align:center;text-decoration:none;font:inherit;font-size:13px;font-weight:700;padding:10px 8px;border-radius:12px;background:rgba(127,127,127,.14);color:var(--ink);border:0;cursor:pointer}
.bdgc{margin-top:12px;padding:14px 16px;cursor:pointer}
.bdgc-h{display:flex;justify-content:space-between;align-items:baseline}.bdgc-h b{font-size:15px}.bdgc-h span{font-size:12.5px;font-weight:700;color:var(--muted)}
.bdgr{display:flex;gap:9px;margin-top:12px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.bdgr::-webkit-scrollbar{display:none}
.bdg{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(127,127,127,.16);color:var(--muted);opacity:.7}
.bdg.on{background:linear-gradient(145deg,#FFD84A,#FFB800);color:#12294F;opacity:1;box-shadow:0 3px 10px rgba(255,184,0,.4)}
.bdg svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bdl{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(127,127,127,.16)}.bdl:last-child{border:0}
.bdl .bdg{width:46px;height:46px}.bdl b{display:block;font-size:15px}.bdl small{display:block;color:var(--muted);font-size:13px;margin-top:1px}
.qz{margin-top:12px;padding:14px 16px}
.qz-h{display:flex;justify-content:space-between;align-items:baseline}.qz-h small{font-size:11.5px;font-weight:800;letter-spacing:.6px;color:var(--muted)}
.qz-h span{font-size:12.5px;font-weight:800;color:#12294F;background:#FFC800;border-radius:20px;padding:3px 10px}
.qz p{margin:10px 0 8px;font-size:16px;font-weight:700;line-height:1.3}
.qz button.o{display:block;width:100%;text-align:left;font:inherit;font-size:14.5px;font-weight:600;padding:11px 13px;margin-top:7px;border-radius:12px;border:1.5px solid rgba(127,127,127,.28);background:transparent;color:var(--ink);cursor:pointer;transition:transform .12s}
.qz button.o:active{transform:scale(.98)}
.qz .o.ok{border-color:#2FB45A;background:rgba(47,180,90,.16)}.qz .o.no{border-color:#E5484D;background:rgba(229,72,77,.14)}
.qz .why{margin-top:10px;font-size:13.5px;line-height:1.4;color:var(--muted)}
.cf{position:fixed;top:-16px;width:8px;height:14px;z-index:9999;pointer-events:none;animation:cff 1.9s cubic-bezier(.3,.1,.5,1) forwards}
@keyframes cff{to{transform:translate(var(--dx),108vh) rotate(var(--r));opacity:.85}}
.bb{position:fixed;z-index:9998;pointer-events:none;width:116px;margin:-70px 0 0 -58px;text-align:center;animation:bbp .95s cubic-bezier(.2,.9,.3,1) forwards}
.bb .c{width:92px;height:92px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;background:rgba(18,41,79,.94);box-shadow:0 10px 26px rgba(0,0,0,.4)}
.bb svg{width:54px;height:54px;color:#FFC800}
.bb b{display:block;margin-top:6px;font-size:22px;font-weight:900;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.65)}
@keyframes bbp{0%{transform:scale(.3) rotate(-14deg);opacity:0}18%{transform:scale(1.18) rotate(6deg);opacity:1}32%{transform:scale(.96) rotate(-3deg)}70%{transform:scale(1) translateY(0);opacity:1}100%{transform:scale(1.05) translateY(-46px);opacity:0}}
.rcar{position:fixed;top:64px;left:-90px;z-index:9997;pointer-events:none;animation:rcr 2.6s cubic-bezier(.45,.05,.55,.95) forwards}
@keyframes rcr{0%{transform:translate(0,0)}25%{transform:translate(28vw,-4px)}50%{transform:translate(58vw,2px)}100%{transform:translate(calc(100vw + 120px),-2px)}}

.jr-c{margin-top:12px;padding-top:11px;border-top:1px solid rgba(127,127,127,.2)}
.jr-c small{display:block;font-size:11px;font-weight:800;letter-spacing:.6px;color:var(--muted)}
.jr-c span{display:block;font-size:14px;line-height:1.35;margin-top:3px;font-weight:600}
.trk-wx{display:none;align-items:center;gap:8px;margin-top:12px;font-size:13px;font-weight:600;line-height:1.3;color:var(--ink)}
.trk-wx.on{display:flex}.trk-wx svg{flex:none;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#E39B00}
.trk-wx.r svg{color:#4DB2E6}
.trk-n{margin-top:10px;font-size:13px;line-height:1.35;color:var(--muted);font-weight:600}
.logc{margin-top:12px;padding:14px 16px;cursor:pointer}
.logs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.logs div{background:rgba(127,127,127,.12);border-radius:12px;padding:9px 6px;text-align:center}
.logs b{display:block;font-size:20px;letter-spacing:-.5px}.logs small{font-size:11.5px;color:var(--muted);font-weight:700}
.logp{margin:12px 0 2px;font-size:13.5px;line-height:1.4;color:var(--ink)}
.logr{display:flex;gap:10px;align-items:baseline;padding:8px 0;border-top:1px solid rgba(127,127,127,.16);font-size:13.5px}
.logr span{flex:none;width:80px;white-space:nowrap;color:var(--muted);font-weight:700}.logr b{flex:1;font-weight:700}.logr i{font-style:normal;color:var(--muted)}
.logt{font-size:13px;line-height:1.35;color:var(--muted);margin:0 0 8px 90px}
.docc{margin-top:12px;padding:14px 16px}
.docc p{margin:4px 0 10px;font-size:13px;color:var(--muted);line-height:1.35}
.docr{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-size:14.5px;font-weight:600;color:var(--ink);background:transparent;border:0;padding:9px 0;cursor:pointer;border-top:1px solid rgba(127,127,127,.16)}
.docr i{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid rgba(127,127,127,.4);display:flex;align-items:center;justify-content:center;box-sizing:border-box}
.docr i svg{width:14px;height:14px;stroke:#12294F;stroke-width:3.4;fill:none;stroke-linecap:round;stroke-linejoin:round;opacity:0}
.docr.on i{background:#FFC800;border-color:#FFC800}.docr.on i svg{opacity:1}.docr.on{color:var(--muted);text-decoration:line-through}

/* ---- app ferma, come una vera app ---- */
html,body{overscroll-behavior:none;overflow-x:clip;max-width:100vw;touch-action:manipulation}
body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
input,textarea,select,[contenteditable],.lk-key code,.lk-rec code{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
.main.enter>*{animation:none!important}
.trk-s.n i{animation:trkp 1.6s ease-out 2}
@media (hover:none){.lesson:hover{transform:none}.btn:active,.sch:active{transform:none;opacity:.86}}
/* ---- spunta di conferma ---- */
.okm{position:fixed;inset:0;z-index:9997;display:flex;align-items:center;justify-content:center;background:rgba(14,22,40,.42);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .18s}
.okm.on{opacity:1}.okm.off{opacity:0}
.okc{width:min(78vw,290px);padding:30px 22px 24px;border-radius:30px;text-align:center;background:#fff;color:#12294F;box-shadow:0 24px 60px rgba(0,0,0,.28);transform:scale(.92);transition:transform .28s cubic-bezier(.2,.9,.3,1.1)}
.okm.on .okc{transform:scale(1)}
.okc svg{width:92px;height:92px;display:block;margin:0 auto 14px;overflow:visible}
.okc .ring{fill:none;stroke:#22C55E;stroke-width:5;stroke-linecap:round;stroke-dasharray:289;stroke-dashoffset:289;transform:rotate(-90deg);transform-origin:50% 50%}
.okc .fill{fill:#22C55E;opacity:0;transform:scale(.6);transform-origin:50% 50%}
.okc .tk{fill:none;stroke:#fff;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60}
.okm.on .ring{animation:okr .55s .12s cubic-bezier(.3,.7,.2,1) forwards}
.okm.on .fill{animation:okf .26s .62s cubic-bezier(.2,.9,.3,1.2) forwards}
.okm.on .tk{animation:okt .32s .7s cubic-bezier(.3,.7,.2,1) forwards}
@keyframes okr{to{stroke-dashoffset:0}}@keyframes okf{to{opacity:1;transform:scale(1)}}@keyframes okt{to{stroke-dashoffset:0}}
.okc b{display:block;font-size:21px;letter-spacing:-.4px;line-height:1.2}
.okc span{display:block;margin-top:6px;font-size:14px;color:#5B6577;line-height:1.35}
.okc i{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:6px 12px;border-radius:99px;background:rgba(34,197,94,.14);color:#15803D;font-style:normal;font-weight:800;font-size:12.5px}
.okc i svg{width:14px;height:14px;margin:0;stroke:#15803D;stroke-width:3.4;fill:none;stroke-linecap:round;stroke-linejoin:round}
/* ---- segno "valido" che resta ---- */
.lesson.guida.prog .top2::after,.lesson.teoria.prog .top2::after,.lesson.guida.fatta .top2::after{content:"";flex:none;width:21px;height:21px;border-radius:50%;background:#22C55E url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5.5 12.5l4.2 4.2 8.8-9.4'/%3E%3C/svg%3E") center/13px no-repeat}
.lesson.guida.fatta .top2::after{background-color:#16A34A}
.trk-s.d i{position:relative;background:#22C55E;border-color:#22C55E}
.trk-s.d i::after{content:"";position:absolute;left:3px;top:3.5px;width:9px;height:5px;border-left:2.6px solid #fff;border-bottom:2.6px solid #fff;transform:rotate(-45deg)}
.bub{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
`;
document.head.appendChild(st);

/* ---------- coriandoli ---------- */
function confetti(n){
  const C=["#FFC800","#12294F","#4DB2E6","#FFFFFF","#FFD84A"];
  for(let i=0;i<(n||46);i++){
    const e=document.createElement("i");e.className="cf";
    e.style.left=(Math.random()*100)+"vw";e.style.background=C[i%C.length];
    e.style.setProperty("--dx",((Math.random()-.5)*160)+"px");e.style.setProperty("--r",(Math.random()*900-450)+"deg");
    e.style.animationDelay=(Math.random()*.45)+"s";e.style.borderRadius=i%3?"2px":"50%";
    document.body.appendChild(e);setTimeout(()=>e.remove(),2800);
  }
}
window.ddConfetti=confetti;

/* ---------- doppio tocco sul post = Bip con la tromba ---------- */
let lc={t:0,a:null,x:0,y:0};
document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest("article.post");
  if(!a||e.target.closest("button,a,[data-cm],[data-sp],input,textarea"))return;
  const now=Date.now();
  if(lc.a===a&&now-lc.t<340&&Math.abs(e.clientX-lc.x)<40&&Math.abs(e.clientY-lc.y)<40){
    lc.t=0;
    const b=a.querySelector("[data-bip]");
    if(b&&!b.classList.contains("on"))b.click();
    const el=document.createElement("div");el.className="bb";el.style.left=e.clientX+"px";el.style.top=e.clientY+"px";
    el.innerHTML='<div class="c">'+(typeof IC!=="undefined"&&IC.horn?IC.horn:"")+'</div><b>Bip!</b>';document.body.appendChild(el);setTimeout(()=>el.remove(),1000);buzz(12);
  }else lc={t:now,a,x:e.clientX,y:e.clientY};
},true);

/* ---------- tieni premuto un messaggio = copia ---------- */
let lp=null;
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest&&e.target.closest(".bub");if(!b||b.querySelector("button,a,input"))return;
  const x0=e.clientX,y0=e.clientY;clearTimeout(lp);
  lp=setTimeout(()=>{
    const c=b.cloneNode(true);c.querySelectorAll(".meta").forEach(m=>m.remove());
    const t=(c.textContent||"").trim();if(!t)return;
    try{navigator.clipboard.writeText(t)}catch(x){}
    buzz(14);if(typeof toast==="function")toast("Messaggio copiato");
  },520);
  const mv=ev=>{if(Math.abs(ev.clientX-x0)>8||Math.abs(ev.clientY-y0)>8)clearTimeout(lp)};
  document.addEventListener("pointermove",mv,{once:true});
});
["pointerup","pointercancel","scroll"].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(lp),true));

/* ---------- la macchinina nascosta: tocca 7 volte "Drivedar" ---------- */
let egg={n:0,t:0};
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest(".bar .word")))return;
  const now=Date.now();egg.n=now-egg.t<1200?egg.n+1:1;egg.t=now;
  if(egg.n>=7){
    egg.n=0;
    const c=document.createElement("div");c.className="rcar";
    c.innerHTML='<svg width="84" height="42" viewBox="0 0 84 42" aria-hidden="true"><path d="M6 30l4-13c1-3 3-5 6-5h8l6-7c1-1 2-2 4-2h14c2 0 4 1 5 3l6 9h12c4 0 7 3 7 7v8c0 2-2 4-4 4H8c-2 0-4-2-4-4z" fill="#FFC800" stroke="#12294F" stroke-width="2.4" stroke-linejoin="round"/><path d="M27 12l-5 8h18V9H31c-2 0-3 1-4 3zM44 9v11h19l-6-9c-1-1-2-2-4-2z" fill="#CFEFFF" stroke="#12294F" stroke-width="2"/><circle cx="21" cy="35" r="6" fill="#12294F"/><circle cx="21" cy="35" r="2.4" fill="#fff"/><circle cx="62" cy="35" r="6" fill="#12294F"/><circle cx="62" cy="35" r="2.4" fill="#fff"/></svg>';
    document.body.appendChild(c);setTimeout(()=>c.remove(),2800);
    try{typeof honk==="function"&&honk()}catch(x){}buzz([30,60,30]);
    if(typeof toast==="function")toast("Bip bip! Hai trovato la macchinina");
  }
});

/* ---------- tracciamento della guida (come un ordine) + calendario ---------- */
const pad=n=>String(n).padStart(2,"0");
const icsT=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+pad(d.getHours())+pad(d.getMinutes())+"00";
function nextOf(u){
  if(typeof myLessons!=="function")return null;
  return myLessons(u).filter(l=>l.status==="prog"&&startOf(l).getTime()+l.dur*60000>Date.now()).sort((a,b)=>startOf(a)-startOf(b))[0]||null;
}
function icsFor(l){
  const s=startOf(l),e=new Date(s.getTime()+l.dur*60000),ins=l.instructor&&user(l.instructor);
  const T=l.type==="teoria"?"Lezione di teoria":"Guida patente "+(l.lic||"B");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Drivedar//Autoscuola Valenti//IT","BEGIN:VEVENT","UID:"+l.id+"@drivedar","DTSTAMP:"+icsT(new Date()),
    "DTSTART:"+icsT(s),"DTEND:"+icsT(e),"SUMMARY:"+T+" · "+SINGLE.name,"LOCATION:"+SINGLE.name+", "+SINGLE.city,
    "DESCRIPTION:"+(ins?"Istruttore: "+fullname(ins)+". ":"")+"Porta un documento e arriva qualche minuto prima.",
    "BEGIN:VALARM","TRIGGER:-PT1H","ACTION:DISPLAY","DESCRIPTION:"+T+" tra un'ora","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
}
function saveIcs(l){
  const blob=new Blob([icsFor(l)],{type:"text/calendar"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="guida-autoscuola-valenti.ics";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},1500);
  if(typeof toast==="function")toast("Aggiunta al calendario");
}
const MAPS="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(SINGLE.name+" "+SINGLE.city)+"&query_place_id=ChIJO3KanTPCGxMRZImvGpVnUD0";
function trackHtml(l){
  const ms=startOf(l).getTime()-Date.now();
  const k=ms<=0?3:ms<=3*36e5?2:1;
  const lab=["Prenotata","Confermata","Tra poco","In corso"],say=["","Confermata","Tra poco, preparati","In corso adesso"][k];
  return `<div class="trk glass card" data-d13="trk"><div class="trk-h"><b>${l.type==="teoria"?"Stato della lezione":"Stato della guida"}</b><span>${say}</span></div>
  <div class="trk-l"><u style="width:${k/3*75}%"></u>${lab.map((t,i)=>`<div class="trk-s ${i<k?"d":i===k?"n":""}"><i></i>${t}</div>`).join("")}</div>
  <div class="trk-wx" data-wx="${l.id}"></div>${k>=2?`<div class="trk-n">Oggi: arriva qualche minuto prima e porta un documento.</div>`:""}
  <div class="trk-b"><button data-d13-ics="${l.id}">Aggiungi al calendario</button><a href="${MAPS}" target="_blank" rel="noopener">Come arrivare</a></div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d13-ics]");if(!b)return;
  e.stopPropagation();const l=db.lessons.find(x=>x.id===b.dataset.d13Ics);if(l)saveIcs(l);
},true);

/* ---------- traguardi ---------- */
const P={
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 car:'<path d="M5 17l1.6-5.2A2 2 0 0 1 8.5 10.4h7a2 2 0 0 1 1.9 1.4L19 17M4 17h16v3h-2.5v-1.6h-11V20H4zM8 14h.01M16 14h.01"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6"/>',
 doc:'<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
 shield:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4"/>',
 cup:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a2 2 0 0 0 2 4M16 6h3a2 2 0 0 1-2 4M12 13v4M9 21h6"/>',
 five:'<path d="M5 12l4 4 10-10"/>'
};
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[p]}</svg>`;
function badges(u){
  const ls=db.lessons.filter(l=>l.student===u.id&&l.type==="guida");
  const done=ls.filter(l=>l.status==="fatta").length,dis=ls.filter(l=>l.status==="disdetta").length,step=+u.step||0;
  return [
   {k:"b0",t:"Benvenuto",d:"Sei iscritto all'Autoscuola Valenti.",i:"flag",on:true},
   {k:"b1",t:"Prima guida",d:"Fai la tua prima guida.",i:"car",on:done>=1},
   {k:"b2",t:"Cinque guide",d:"Arriva a 5 guide fatte.",i:"five",on:done>=5},
   {k:"b3",t:"Dieci guide",d:"Arriva a 10 guide fatte.",i:"star",on:done>=10},
   {k:"b4",t:"Teoria superata",d:"Supera l'esame di teoria.",i:"book",on:step>=3},
   {k:"b5",t:"Foglio rosa",d:"Ottieni il foglio rosa.",i:"doc",on:step>=4},
   {k:"b6",t:"Sempre puntuale",d:"5 guide fatte e nessuna disdetta.",i:"shield",on:done>=5&&dis===0},
   {k:"b7",t:"Patentato",d:"Prendi la patente.",i:"cup",on:step>=7}
  ];
}
function badgeCard(u){
  const B=badges(u),n=B.filter(x=>x.on).length;
  return `<div class="glass card bdgc" data-d13="bdg" data-d13-bdg="1"><div class="bdgc-h"><b>I tuoi traguardi</b><span>${n} su ${B.length}</span></div><div class="bdgr">${B.map(x=>`<div class="bdg ${x.on?"on":""}" title="${x.t}">${ic(x.i)}</div>`).join("")}</div></div>`;
}
function badgeSheet(u){
  const B=badges(u);
  sheet("I tuoi traguardi",B.map(x=>`<div class="bdl"><div class="bdg ${x.on?"on":""}">${ic(x.i)}</div><div><b>${x.t}</b><small>${x.on?"Sbloccato":x.d}</small></div></div>`).join(""));
}
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest("[data-d13-bdg]")))return;
  const u=me();if(u)badgeSheet(u);
});
function stepNote(u){
  const k=NS+"step_"+u.id,seen=LS(k),n=+u.step||0;LW(k,n);
  if(seen==null||n<=seen)return;
  if(n===7)setTimeout(()=>{okMark("Patentato!","Complimenti "+u.first+": hai la patente.","Esame superato");confetti(80)},450);
  else if(n===3)setTimeout(()=>okMark("Teoria superata","Ora si va verso il foglio rosa.","Teoria superata"),450);
}
function celebrate(u){stepNote(u);
  const k=NS+"seen_"+u.id,seen=LS(k),on=badges(u).filter(x=>x.on).map(x=>x.k);
  if(!seen){LW(k,on);return}
  const nw=badges(u).filter(x=>x.on&&!seen.includes(x.k));
  if(nw.length){LW(k,on);setTimeout(()=>{confetti(60);buzz([20,40,20]);if(typeof toast==="function")toast("Nuovo traguardo: "+nw[nw.length-1].t)},500)}
}

/* ---------- quiz del giorno ---------- */
const Q=[
 ["Un segnale triangolare con il bordo rosso è un segnale di…",["Divieto","Pericolo","Obbligo"],1,"I triangoli con il bordo rosso avvisano di un pericolo."],
 ["Un cartello rotondo con il bordo rosso indica in genere…",["Un divieto","Un obbligo","Un'indicazione"],0,"I cerchi con il bordo rosso vietano qualcosa."],
 ["Un cartello rotondo con il fondo blu indica…",["Un pericolo","Un obbligo","Un divieto"],1,"Il cerchio blu è un obbligo: si fa quello che dice."],
 ["A un incrocio senza segnali, chi ha la precedenza?",["Chi arriva da sinistra","Chi arriva da destra","Il veicolo più grande"],1,"Senza segnali si dà la precedenza a chi arriva da destra."],
 ["La cintura di sicurezza va allacciata…",["Solo dal conducente","Solo davanti","Da tutti gli occupanti"],2,"È obbligatoria per tutti gli occupanti, anche dietro."],
 ["Tenere il telefono in mano mentre si guida è…",["Consentito se breve","Vietato","Consentito in città"],1,"È vietato: puoi usare solo il vivavoce o l'auricolare."],
 ["In un centro abitato, senza altri cartelli, il limite è di…",["30 km/h","50 km/h","70 km/h"],1,"Il limite generale nei centri abitati è 50 km/h, salvo cartelli diversi."],
 ["Il sorpasso è vietato in prossimità di…",["Una curva senza visibilità","Un rettilineo libero","Una strada larga"],0,"Non si supera dove non si vede abbastanza strada davanti."],
 ["Prima di cambiare corsia bisogna…",["Suonare il clacson","Guardare lo specchietto e usare la freccia","Accelerare di colpo"],1,"Controlla gli specchietti e segnala con la freccia prima di muoverti."],
 ["A cosa serve la distanza di sicurezza?",["A fermarsi senza urtare chi ti precede","A consumare meno","A farsi vedere meglio"],0,"Ti dà il tempo di frenare se chi sta davanti si ferma di colpo."],
 ["Con l'asfalto bagnato la distanza di frenata…",["Diminuisce","Resta uguale","Aumenta"],2,"Sul bagnato i pneumatici aderiscono meno: serve più spazio per fermarsi."],
 ["Il semaforo giallo fisso significa…",["Passa più veloce","Fermati, se puoi farlo in sicurezza","Il semaforo è guasto"],1,"Il giallo avvisa che sta per scattare il rosso: ci si ferma, salvo che frenare sia pericoloso."],
 ["Per i neopatentati, l'alcol alla guida è…",["Consentito in piccole quantità","Vietato del tutto (tolleranza zero)","Consentito a cena"],1,"Nei primi 3 anni dalla patente vale la tolleranza zero."],
 ["Quando si usa il triangolo di emergenza?",["Quando l'auto è ferma e può essere un pericolo","Per parcheggiare","Quando piove"],0,"Si mette dietro l'auto ferma per avvisare chi arriva."]
];
const dayN=()=>{const d=parse(today()),s=new Date(d.getFullYear(),0,0);return Math.floor((d-s)/864e5)};
const prevDay=()=>{const d=parse(today());d.setDate(d.getDate()-1);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
function qzState(u){return LS(NS+"qz_"+u.id)||{last:"",streak:0,ans:{}}}
function quizCard(u){
  const S=qzState(u),q=Q[dayN()%Q.length],td=today(),a=S.ans[td];
  const hd=`<div class="qz-h"><small>QUIZ DEL GIORNO</small>${S.streak?`<span>Serie ${S.streak}</span>`:""}</div>`;
  if(a===undefined)return `<div class="glass card qz" data-d13="qz">${hd}<p>${q[0]}</p>${q[1].map((o,i)=>`<button class="o" data-d13-q="${i}">${o}</button>`).join("")}</div>`;
  return `<div class="glass card qz" data-d13="qz">${hd}<p>${q[0]}</p>${q[1].map((o,i)=>`<button class="o ${i===q[2]?"ok":i===a?"no":""}" disabled>${o}</button>`).join("")}<div class="why"><b>${a===q[2]?"Giusto.":"Quasi."}</b> ${q[3]} Torna domani per continuare la serie.</div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d13-q]");if(!b)return;
  const u=me();if(!u)return;const S=qzState(u),td=today(),i=+b.dataset.d13Q;if(S.ans[td]!==undefined)return;
  S.ans[td]=i;S.streak=S.last===prevDay()?S.streak+1:(S.last===td?S.streak:1);S.last=td;LW(NS+"qz_"+u.id,S);
  const card=b.closest(".qz"),q=Q[dayN()%Q.length];
  card.outerHTML=quizCard(u);
  if(i===q[2]){confetti(28);buzz(18)}else buzz([10,30,10]);
});


/* ---------- "cosa fare adesso" nel percorso ---------- */
const COACH=["Porta in segreteria i documenti per la pratica e fissa la visita medica.","Fai la visita medica: la segreteria ti dice dove e quando.","Segui le lezioni di teoria e fai i quiz ogni giorno: è il modo più sicuro per passare.","Teoria superata. Ora serve il foglio rosa: chiedi alla segreteria come procedere.","Con il foglio rosa puoi iniziare le guide: prenota le prime lezioni.","Completa le ore obbligatorie e chiedi all'istruttore quando sei pronto per l'esame.","All'esame presentati con il foglio rosa e un documento d'identità non scaduto.","Hai la patente. Guida con prudenza: per i primi anni valgono regole più severe."];
const coachHtml=u=>`<div class="jr-c" data-d13="coach"><small>COSA FARE ADESSO</small><span>${COACH[Math.max(0,Math.min(7,+u.step||0))]}</span></div>`;

/* ---------- libretto di guida ---------- */
const MODL={veicolo:"Conoscenza del veicolo",urbana:"Urbana",extra:"Extraurbana",notte:"Notturna",autostrada:"Autostrada"};
const nfmt=x=>(Math.round(x*10)/10).toString().replace(".",",");
function logData(u){
  const all=db.lessons.filter(l=>l.student===u.id&&l.type==="guida"&&l.status==="fatta").sort((a,b)=>startOf(b)-startOf(a));
  const hrs=all.reduce((a,l)=>a+(+l.dur||0),0)/60,now=Date.now(),D=864e5;
  const pace=all.filter(l=>now-startOf(l)<=28*D).length/4;let proj="";
  if(u.lic==="B"&&typeof obblHours==="function"){
    const sc=mySchool(u),tot=+((sc&&sc.regime)||"8"),d=Object.values(obblHours(u)).reduce((a,b)=>a+b,0);
    if(d>=tot)proj="Le ore obbligatorie sono complete.";
    else if(pace>0&&all.length){const avg=hrs/all.length||1,need=Math.ceil((tot-d)/avg),t=new Date(now+need/pace*7*D);
      proj="Stima: a questo ritmo ("+nfmt(pace)+" a settimana) finisci le ore obbligatorie verso il "+t.toLocaleDateString("it-IT",{day:"numeric",month:"long"})+"."}
  }
  return{all,hrs,pace,proj};
}
const logRow=l=>{const ins=l.instructor&&user(l.instructor);return `<div class="logr"><span>${esc(shortDate(l.date))}</span><b>${MODL[l.mod]||"Guida"}</b><i>${ins?esc(ins.first):""}</i></div>${l.tip?`<div class="logt">“${esc(l.tip)}”</div>`:""}`};
function logCard(u){
  const g=logData(u);if(!g.all.length)return "";
  return `<div class="glass card logc" data-d13="log" data-d13-log="1"><div class="bdgc-h"><b>Il tuo libretto di guida</b><span>${g.all.length} ${g.all.length===1?"guida":"guide"}</span></div>
  <div class="logs"><div><b>${g.all.length}</b><small>guide fatte</small></div><div><b>${nfmt(g.hrs)}</b><small>ore</small></div><div><b>${nfmt(g.pace)}</b><small>a settimana</small></div></div>
  ${g.proj?`<p class="logp">${g.proj}</p>`:""}${g.all.slice(0,3).map(logRow).join("")}</div>`;
}
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest("[data-d13-log]")))return;
  const u=me();if(!u)return;const g=logData(u);
  sheet("Il tuo libretto di guida",(g.proj?`<p class="logp" style="margin-top:0">${g.proj}</p>`:"")+g.all.map(logRow).join(""));
});

/* ---------- cosa portare ---------- */
const DOCA=["Documento d'identità valido","Codice fiscale (tessera sanitaria)","2 foto tessera","Certificato medico, dopo la visita"];
const DOCB=["Foglio rosa","Documento d'identità non scaduto"];
function docsCard(u){
  const step=+u.step||0,k=step<=2?"a":step>=4&&step<=6?"b":"";if(!k)return "";
  const L=k==="a"?DOCA:DOCB,S=LS(NS+"docs_"+u.id)||{},n=L.filter((_,i)=>S[k+i]).length;
  return `<div class="glass card docc" data-d13="doc"><div class="bdgc-h"><b>${k==="a"?"Cosa portare in segreteria":"Per l'esame pratico"}</b><span>${n} su ${L.length}</span></div>
  <p>In genere servono questi documenti. Conferma sempre con la segreteria.</p>
  ${L.map((t,i)=>`<button class="docr ${S[k+i]?"on":""}" data-d13-doc="${k}${i}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>${t}</button>`).join("")}</div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d13-doc]");if(!b)return;
  const u=me();if(!u)return;const S=LS(NS+"docs_"+u.id)||{},k=b.dataset.d13Doc;S[k]=!S[k];LW(NS+"docs_"+u.id,S);buzz(8);
  const card=b.closest(".docc");card.outerHTML=docsCard(u);
  const L=(+u.step||0)<=2?DOCA:DOCB,p=(+u.step||0)<=2?"a":"b";
  if(L.every((_,i)=>S[p+i]))confetti(24);
});

/* ---------- meteo della prossima guida ---------- */
const WX_URL="https://api.open-meteo.com/v1/forecast?latitude=37.7505&longitude=12.481&hourly=temperature_2m,weathercode&timezone=Europe%2FRome&forecast_days=10";
const WXS={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',cloud:'<path d="M7 18a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 8.5 4.8 4.8 0 0 1 17 18z"/>',rain:'<path d="M7 14a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 4.5 4.8 4.8 0 0 1 17 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>'};
function wxDesc(c){
  if(c===0)return["sun","Sereno",""];if(c<=2)return["sun","Poco nuvoloso",""];if(c===3)return["cloud","Nuvoloso",""];
  if(c===45||c===48)return["cloud","Nebbia","fari accesi e velocità ridotta"];
  if(c>=51&&c<=67||c>=80&&c<=82)return["rain","Pioggia","asfalto bagnato: più spazio per frenare"];
  if(c>=71&&c<=77)return["cloud","Neve","guida con molta cautela"];
  if(c>=95)return["rain","Temporale","guida con molta cautela"];
  return["cloud","Variabile",""];
}
function wxGet(){
  const c=LS(NS+"wx");if(c&&Date.now()-c.t<36e5)return Promise.resolve(c.d);
  const ac=typeof AbortController!=="undefined"?new AbortController():null,tm=setTimeout(()=>ac&&ac.abort(),5000);
  return fetch(WX_URL,ac?{signal:ac.signal}:{}).then(r=>r.json()).then(d=>{clearTimeout(tm);if(d&&d.hourly){LW(NS+"wx",{t:Date.now(),d:d.hourly});return d.hourly}return null}).catch(()=>c?c.d:null);
}
function wxShow(l){
  const el=document.querySelector('[data-wx="'+l.id+'"]');if(!el||el.dataset.done)return;
  const s=startOf(l),key=s.getFullYear()+"-"+pad(s.getMonth()+1)+"-"+pad(s.getDate())+"T"+pad(s.getHours())+":00";
  wxGet().then(h=>{
    if(!h||!h.time)return;const i=h.time.indexOf(key);if(i<0)return;
    const [ic,t,tip]=wxDesc(h.weathercode[i]),el2=document.querySelector('[data-wx="'+l.id+'"]');if(!el2)return;
    el2.dataset.done="1";el2.classList.add("on");if(ic==="rain")el2.classList.add("r");
    el2.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+WXS[ic]+'</svg><span><b>'+Math.round(h.temperature_2m[i])+'°</b> · '+t+(tip?" — "+tip:"")+'</span>';
  });
}

/* ---------- invita un amico ---------- */
const SHARE_TXT="Ti consiglio l'"+SINGLE.name+" di "+SINGLE.city+": prenoti le guide e scrivi alla segreteria dall'app.";
const shareCard=()=>`<button class="glass card hubask" data-d13="shr" data-d13-shr="1"><span class="hubic" style="background:#FFC800;color:#12294F"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6M18 8v6M15 11h6"/></svg></span><div class="grow" style="text-align:left"><b>Invita un amico</b><div class="note">Mandagli l'app dell'autoscuola.</div></div></button>`;
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest("[data-d13-shr]")))return;
  const url=location.origin+location.pathname;
  if(navigator.share){navigator.share({title:SINGLE.name,text:SHARE_TXT,url}).catch(()=>{});return}
  try{navigator.clipboard.writeText(SHARE_TXT+" "+url);if(typeof toast==="function")toast("Link copiato: incollalo dove vuoi")}catch(x){}
});


/* ---------- spunta di conferma (cerchio + segno che si disegnano) ---------- */
let okT=0;
function okMark(title,sub,tag){
  const old=document.querySelector(".okm");if(old)old.remove();clearTimeout(okT);
  const d=document.createElement("div");d.className="okm";
  d.innerHTML=`<div class="okc"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="fill" cx="50" cy="50" r="46"/><circle class="ring" cx="50" cy="50" r="46"/><path class="tk" d="M30 52l14 14 27-30"/></svg><b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:""}${tag?`<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg>${esc(tag)}</i>`:""}</div>`;
  const close=()=>{d.classList.remove("on");d.classList.add("off");setTimeout(()=>d.remove(),220)};
  d.onclick=close;document.body.appendChild(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add("on")));
  try{buzz([14,40,22])}catch(e){}
  okT=setTimeout(close,2100);
}
// iOS: niente zoom con due dita
window.okMark=okMark;
["gesturestart","gesturechange"].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));

/* ---------- inserisce i pezzi quando la home dell'allievo è sullo schermo ---------- */
function enh(){
  const nx=document.querySelector(".next#nl, .next");
  const hub=document.querySelector(".hub");
  if(hub&&!hub.querySelector('[data-d13="shr"]')){const q=hub.querySelector("#hfq");if(q)q.insertAdjacentHTML("afterend",shareCard())}
  if(!nx)return;
  const wrap=nx.closest(".wrap");if(!wrap)return;
  const u=me();if(!u||u.role!=="allievo")return;
  const l=nextOf(u),old=wrap.querySelector('[data-d13="trk"]');
  if(l&&!old&&nx.id==="nl"){nx.insertAdjacentHTML("afterend",trackHtml(l));wxShow(l)}
  else if(old&&(!l||!old.querySelector('[data-d13-ics="'+l.id+'"]'))){old.remove();if(l&&nx.id==="nl"){nx.insertAdjacentHTML("afterend",trackHtml(l));wxShow(l)}}
  const jr=wrap.querySelector(".jr");if(jr&&!jr.querySelector('[data-d13="coach"]'))jr.insertAdjacentHTML("beforeend",coachHtml(u));
  const sec=wrap.querySelector(".feedhead")||[...wrap.querySelectorAll(".sec")].find(x=>/Dalla tua autoscuola/.test(x.textContent));
  if(!sec)return;
  if(!wrap.querySelector('[data-d13="log"]')){const h=logCard(u);if(h)sec.insertAdjacentHTML("beforebegin",h)}
  if(!wrap.querySelector('[data-d13="doc"]')){const h=docsCard(u);if(h)sec.insertAdjacentHTML("beforebegin",h)}
  if(!wrap.querySelector('[data-d13="bdg"]')){sec.insertAdjacentHTML("beforebegin",badgeCard(u)+quizCard(u));celebrate(u)}
}
let tm=0;
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{enh()}catch(e){console.warn("d13",e)}},50)}).observe(document.body,{childList:true,subtree:true});
})()}
