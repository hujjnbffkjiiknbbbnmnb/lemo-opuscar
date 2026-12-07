/* ===== Drivedar · Autoscuola Valenti — Campus della Mobilità =====
   Quiz ufficiali (simulazione d'esame, argomenti, errori) · sfide 1vs1 · classifica istituti
   · bonus "0 errori" · radar scadenze rinnovi (solo Gestione). Banca dati: QuizPatenteB (MIT), edizione 2023. */
if(typeof SINGLE!=="undefined"&&SINGLE){(()=>{
const NS=(typeof KEY!=="undefined"?KEY:"dd")+"_d14_";
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const LW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sb=()=>window.__d14sb||(typeof SB!=="undefined"?SB:null);
const BASE="../q/";
const PASS=3, EXAM_N=30, CH_N=10, CH_S=15;
/* A e B hanno lo stesso archivio; AM ne ha uno suo (file q-am.json, da caricare) */
const LICS={B:{n:"Patente A / B",f:"q.json",t:1200},AM:{n:"Patente AM",f:"q-am.json",t:1500}};
let LIC="B";
/* messaggio WhatsApp del radar: cambialo qui */
const RMSG=(n,d)=>`Buongiorno ${n}, sono dell'${SINGLE.name}. La sua patente scade il ${d}. Se vuole, la aiutiamo noi con il rinnovo: ci scriva qui o ci chiami al ${SINGLE.phone}.`;
const waOf=p=>{const ph=String(p).replace(/[^\d+]/g,"");return ph.startsWith("+")?ph.slice(1):ph.startsWith("00")?ph.slice(2):ph.startsWith("3")&&ph.length<=10?"39"+ph:ph};
const pad=n=>String(n).padStart(2,"0");
const dmy4=s=>{const [y,m,d]=s.split("-");return d+"/"+m+"/"+y};
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const daysTo=s=>Math.round((new Date(s+"T12:00:00")-new Date(iso(new Date())+"T12:00:00"))/864e5);
const ICN='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/><path d="m15.5 16.5 1.2 1.2 2.3-2.6"/></svg>';

/* ---------- dati ---------- */
let Q=null;const QS={};
const load=()=>QS[LIC]?Promise.resolve(Q=QS[LIC]):fetch(BASE+LICS[LIC].f).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>Q=QS[LIC]=j);
const userLic=()=>{try{const u=me();return u&&u.lic==="AM"?"AM":"B"}catch(e){return"B"}};
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function pick(n,seed,pool){
  const r=seed==null?Math.random:mul(seed),a=pool||Q.d.map((_,i)=>i);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,n);
}
/* ---------- memoria personale ---------- */
const uid=()=>{try{const u=me();return u?u.id:"ospite"}catch(e){return"ospite"}};
const mem=()=>{const m=Object.assign({ex:[],z:0,nick:"",bonus:[],auto:false,lic:""},LS(NS+uid())||{});if(!m.errs){m.errs={B:m.err||{},AM:{}};delete m.err}if(!m.errs.B)m.errs.B={};if(!m.errs.AM)m.errs.AM={};return m};
const memW=m=>LW(NS+uid(),m);

/* ---------- audio: legge le domande ad alta voce (voce del telefono, gratis) ---------- */
const TTS=typeof window.speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined";
const hush=()=>{try{TTS&&speechSynthesis.cancel()}catch(e){}};
function say(t){
  if(!TTS)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="it-IT";const v=speechSynthesis.getVoices().find(x=>/^it/i.test(x.lang));if(v)u.voice=v;u.rate=.95;speechSynthesis.speak(u)}catch(e){}
}
const SPK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const CHK=y=>`<svg width="17" height="17" viewBox="0 0 24 24" aria-label="${y?"Allievo dell'autoscuola":"Altra scuola o non iscritto"}" style="flex:none"><circle cx="12" cy="12" r="11" fill="${y?"#FFC800":"#9AA1AD"}"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="${y?"#12294F":"#fff"}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- aspetto ---------- */
const st=document.createElement("style");
st.textContent=`
#d14{position:fixed;inset:0;z-index:95;background:#EEF3F9;color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(12px + env(safe-area-inset-top)) 14px calc(30px + env(safe-area-inset-bottom));animation:d14in .22s both}
html[data-theme=dark] #d14{background:#0F1114}
@keyframes d14in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
#d14 .tp{display:flex;align-items:center;gap:10px;margin-bottom:12px;max-width:560px;margin-left:auto;margin-right:auto}
#d14 .tp b{font-size:18px;flex:1}
#d14 .x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(127,127,127,.18);color:var(--ink);font-size:20px;cursor:pointer}
#d14 .bd{max-width:560px;margin:0 auto}
#d14 .c14{padding:14px 16px;margin-top:12px;display:block;width:100%;text-align:left}
#d14 .c14 b{font-size:16px;display:block}#d14 .c14 small{display:block;color:var(--muted);font-size:13px;margin-top:3px;line-height:1.35}
#d14 .big{background:#12294F;color:#fff}#d14 .big small{color:#C9D6EE}
#d14 .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}#d14 .g2 .c14{margin-top:0}
#d14 .bar{height:7px;border-radius:5px;background:rgba(127,127,127,.22);overflow:hidden;margin:10px 0}#d14 .bar i{display:block;height:100%;background:#FFC800;transition:width .25s}
#d14 .qh{display:flex;justify-content:space-between;font-weight:800;font-size:13px;color:var(--muted)}
#d14 .qi{display:block;margin:12px auto 0;max-height:190px;max-width:100%;border-radius:12px;background:#fff;padding:6px}
#d14 .qt{font-size:19px;font-weight:700;line-height:1.3;margin:14px 2px 6px}
#d14 .vf{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
#d14 .vf button{font:inherit;font-weight:800;font-size:19px;padding:18px 0;border-radius:16px;border:2px solid rgba(127,127,127,.3);background:transparent;color:var(--ink);cursor:pointer}
#d14 .vf button:active{transform:scale(.97)}
#d14 .vf .ok{border-color:#2FB45A;background:rgba(47,180,90,.2)}#d14 .vf .no{border-color:#E5484D;background:rgba(229,72,77,.18)}
#d14 .fb{margin-top:12px;font-size:14.5px;line-height:1.4}
#d14 .res{font-size:46px;font-weight:900;text-align:center;margin:10px 0 0}
#d14 .rl{padding:10px 0;border-bottom:1px solid rgba(127,127,127,.18);font-size:14.5px;line-height:1.35}#d14 .rl:last-child{border:0}
#d14 .rl em{font-style:normal;font-weight:800;color:#E5484D}#d14 .rl u{text-decoration:none;font-weight:800;color:#2FB45A}
#d14 .bt{display:block;width:100%;font:inherit;font-weight:800;font-size:15.5px;padding:14px;border-radius:15px;border:0;margin-top:12px;cursor:pointer;background:#FFC800;color:#12294F;text-align:center;text-decoration:none;box-sizing:border-box}
#d14 .bt.g{background:rgba(127,127,127,.18);color:var(--ink)}#d14 .bt:disabled{opacity:.5}
#d14 input,#d14 select{font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:12px 13px;border-radius:12px;border:1.5px solid rgba(127,127,127,.3);background:transparent;color:var(--ink);margin-top:8px}
#d14 label{display:block;font-size:12.5px;font-weight:800;color:var(--muted);margin-top:12px}
#d14 .note{font-size:12.5px;color:var(--muted);line-height:1.4;margin-top:12px}
#d14 .rk{display:flex;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(127,127,127,.18)}#d14 .rk:last-child{border:0}
#d14 .rk .n{width:26px;height:26px;border-radius:50%;background:#FFC800;color:#12294F;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:13px;flex:none}
#d14 .rk b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}#d14 .rk span{font-weight:800;white-space:nowrap}
#d14 .chip{display:inline-block;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:20px;background:rgba(127,127,127,.2)}
#d14 .chip.r{background:#E5484D;color:#fff}#d14 .chip.y{background:#FFC800;color:#12294F}
#d14 .rw{display:flex;gap:8px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(127,127,127,.18)}#d14 .rw .m{flex:1;min-width:0}#d14 .rw b{display:block}
#d14 .rw button,#d14 .rw a{flex:none;font:inherit;font-weight:800;font-size:13px;padding:8px 11px;border-radius:11px;border:0;background:rgba(127,127,127,.2);color:var(--ink);text-decoration:none;cursor:pointer}
#d14 .rw a.wa{background:#25D366;color:#fff}
#d14 .code{font-size:34px;letter-spacing:5px;font-weight:900;text-align:center;margin:12px 0;font-variant-numeric:tabular-nums}
#d14 .qr{display:flex;gap:10px;align-items:flex-start}#d14 .qr .qt{flex:1}
#d14 .sp{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#FFC800;color:#12294F;cursor:pointer;display:flex;align-items:center;justify-content:center;margin-top:12px}
#d14 .seg{display:flex;gap:6px;margin-top:12px}#d14 .seg button{flex:1;font:inherit;font-weight:800;font-size:14px;padding:11px 6px;border-radius:13px;border:0;background:rgba(127,127,127,.18);color:var(--ink);cursor:pointer}
#d14 .seg button.on{background:#12294F;color:#fff}
#d14 .rk i{font-style:normal;flex:none}
#d14 textarea{font:inherit;font-size:14px;width:100%;box-sizing:border-box;min-height:84px;padding:10px;border-radius:12px;border:1.5px solid rgba(127,127,127,.3);background:transparent;color:var(--ink);margin-top:8px}
`;
document.head.appendChild(st);

/* ---------- finestra a tutto schermo ---------- */
let ov=null,tmr=0;
const stop=()=>{clearInterval(tmr);tmr=0};
function open(title,html,after){
  if(!ov){ov=document.createElement("div");ov.id="d14";document.body.appendChild(ov)}
  ov.innerHTML=`<div class="tp"><button class="x" aria-label="Chiudi">×</button><b>${title}</b></div><div class="bd">${html}</div>`;
  ov.querySelector(".x").onclick=close;ov.scrollTop=0;if(after)after(ov.querySelector(".bd"));
}
function close(){stop();if(ov){ov.remove();ov=null}try{if(/[?&]sfida=/.test(location.search))history.replaceState(null,"",location.pathname)}catch(e){}}
const need=fn=>{
  open("Quiz patente",`<div class="glass card c14"><b>Carico le domande…</b></div>`);
  if(!LICS[LIC])LIC="B";
  load().then(fn).catch(()=>{
    if(LIC==="AM")return open("Patente AM",`<div class="glass card c14"><b>Le domande della patente AM non ci sono ancora</b><small>L'archivio ufficiale del Ministero per l'AM è diverso da quello della B e non è ancora caricato. Appena c'è, compare qui.</small></div><button class="bt" id="tb">Passa alla patente A / B</button>`,b=>b.querySelector("#tb").onclick=()=>{LIC="B";const m=mem();m.lic="B";memW(m);need(home)});
    open("Quiz patente",`<div class="glass card c14"><b>Non riesco a caricare le domande</b><small>Controlla la connessione e riprova.</small></div><button class="bt" id="rt">Riprova</button>`,b=>b.querySelector("#rt").onclick=()=>need(fn));
  });
};
const start=fn=>{const m=mem();LIC=m.lic||userLic();need(fn)};
const online=()=>!!sb()&&typeof DD_DEMO==="undefined";
const errMsg=e=>(e&&(e.message||e.details))||"Errore";

/* ---------- home del quiz ---------- */
const lic=()=>LICS[LIC];
const examT=()=>lic().t;
function home(){
  const m=mem(),E=m.errs[LIC],ne=Object.keys(E).length,ex=m.ex,pas=ex.filter(x=>x.e<=PASS).length;
  const z=Math.min(m.z||0,5),u=(()=>{try{return me()}catch(e){return null}})(),stud=u&&u.role==="allievo";
  open("Quiz patente",`
    <div class="seg">${Object.keys(LICS).map(k=>`<button data-l="${k}" class="${k===LIC?"on":""}">${LICS[k].n}</button>`).join("")}</div>
    <button class="glass card c14 big" data-a="exam" style="margin-top:12px"><b>Simulazione d'esame</b><small>${EXAM_N} domande · ${examT()/60} minuti · si passa con al massimo ${PASS} errori${ex.length?` · promosso ${pas} volte su ${ex.length}`:""}</small></button>
    <div class="g2"><button class="glass card c14" data-a="topics"><b>Per argomento</b><small>${Q.c.length} capitoli</small></button>
    <button class="glass card c14" data-a="errs"><b>I miei errori</b><small>${ne?ne+" da ripassare":"nessuno, per ora"}</small></button></div>
    ${TTS?`<button class="glass card c14" data-a="auto"><b>Audio: ${m.auto?"leggo io le domande":"spento"}</b><small>${m.auto?"Ogni domanda viene letta ad alta voce. Tocca per spegnere.":"Con il pulsante dell'altoparlante ascolti ogni domanda. Tocca qui per farle leggere da sole."}</small></button>`:""}
    <button class="glass card c14" data-a="board"><b>Classifica dei ragazzi</b><small>Tre modi di vincere: punti della settimana, serie senza errori, sfide vinte.</small></button>
    <button class="glass card c14" data-a="chal"><b>Sfida un amico</b><small>${CH_N} domande, ${CH_S} secondi l'una. Mandi il link su WhatsApp e vince chi sbaglia meno.</small></button>
    <div class="glass card c14"><b>Bonus “0 errori”</b><small>5 simulazioni di fila con 0 errori (almeno 4 minuti l'una) e ritiri un premio in segreteria.</small>
      <div class="bar"><i style="width:${z*20}%"></i></div><div class="qh"><span>${z} su 5</span><span>${stud?"":"serve l'account da allievo"}</span></div>
      ${z>=5&&stud?`<button class="bt" data-a="claim">Ritira il codice</button>`:""}${m.bonus.length?`<button class="bt g" data-a="codes">I miei codici (${m.bonus.length})</button>`:""}</div>
    <p class="note">Banca dati ministeriale ${Q.v} (${Q.d.length.toLocaleString("it-IT")} domande vero/falso, fonte QuizPatenteB, licenza MIT). Potrebbe non coincidere con quella in vigore oggi: per l'esame fidati della tua autoscuola.</p>`,b=>{
    b.querySelectorAll("[data-l]").forEach(el=>el.onclick=()=>{const m=mem();m.lic=LIC=el.dataset.l;memW(m);need(home)});
    b.querySelectorAll("[data-a]").forEach(el=>el.onclick=()=>({exam:()=>run({mode:"exam",ids:pick(EXAM_N,null),time:examT()}),topics,errs,chal:()=>sfida(),board:()=>board(),claim,codes,auto:()=>{const m=mem();m.auto=!m.auto;memW(m);if(m.auto)say("Audio acceso");home()}})[el.dataset.a]());
  });
}
const quiz=()=>start(home);
window.dd14=quiz;

/* ---------- per argomento / errori ---------- */
function topics(){
  const n={};Q.d.forEach(r=>n[r[0]]=(n[r[0]]||0)+1);
  open("Per argomento",Q.c.map((c,i)=>`<button class="glass card c14" data-c="${i}"><b>${c}</b><small>${n[i]} domande · ne faccio 20 a caso</small></button>`).join("")+`<button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=home;b.querySelectorAll("[data-c]").forEach(el=>el.onclick=()=>{const c=+el.dataset.c;run({mode:"topic",ids:pick(20,null,Q.d.map((_,i)=>i).filter(i=>Q.d[i][0]===c))})});
  });
}
function errs(){
  const m=mem(),ids=Object.keys(m.errs[LIC]).map(Number).filter(i=>Q.d[i]);
  if(!ids.length)return open("I miei errori",`<div class="glass card c14"><b>Nessun errore da ripassare</b><small>Le domande sbagliate nelle simulazioni e negli argomenti compaiono qui, finché non le azzecchi.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
  run({mode:"err",ids:pick(Math.min(20,ids.length),null,ids)});
}

/* ---------- il motore delle domande ---------- */
function run(cfg){
  stop();hush();const ids=cfg.ids,ans=[],t0=Date.now(),auto=mem().auto&&!cfg.per;let i=0,qt=0,locked=false;
  const total=cfg.time||0,per=cfg.per||0,study=cfg.mode==="topic"||cfg.mode==="err";
  const finish=()=>{stop();hush();end(cfg,ans,Math.round((Date.now()-t0)/1000),Date.now()-t0)};
  const show=()=>{
    if(i>=ids.length)return finish();
    const r=Q.d[ids[i]];locked=false;qt=Date.now();
    open(cfg.title||({exam:"Simulazione d'esame",topic:"Argomento",err:"I miei errori",ch:"Sfida"})[cfg.mode],`
      <div class="qh"><span>Domanda ${i+1} di ${ids.length}</span><span id="tm"></span></div><div class="bar"><i style="width:${i/ids.length*100}%"></i></div>
      ${r[3]?`<img class="qi" src="${BASE}i/${r[3]}.png" alt="">`:""}
      <div class="qr"><div class="qt">${r[1]}</div>${TTS?`<button class="sp" id="sp" aria-label="Ascolta la domanda">${SPK}</button>`:""}</div>
      <div class="vf"><button data-v="1">Vero</button><button data-v="0">Falso</button></div><div id="fb"></div>`,b=>{
      b.querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>answer(+el.dataset.v,b));
      const sp=b.querySelector("#sp");if(sp)sp.onclick=()=>say((r[3]?"Guarda l'immagine. ":"")+r[1]);
    });
    if(auto)say((r[3]?"Guarda l'immagine. ":"")+r[1]);
    tick();
  };
  const tick=()=>{
    stop();const el=()=>ov&&ov.querySelector("#tm");
    const f=()=>{const e=el();if(!e)return stop();
      if(total){const l=Math.max(0,total-Math.round((Date.now()-t0)/1000));e.textContent=Math.floor(l/60)+":"+pad(l%60);if(!l){stop();while(ans.length<ids.length)ans.push(null);return finish()}}
      else if(per){const l=Math.max(0,per-Math.floor((Date.now()-qt)/1000));e.textContent=l+" s";if(!l&&!locked)answer(null)}};
    f();tmr=setInterval(f,250);
  };
  const answer=(v,b)=>{
    if(locked)return;locked=true;hush();const r=Q.d[ids[i]],okk=v===r[2];ans.push(v);
    if(study||per){
      stop();const bb=ov.querySelector(".vf");if(bb){bb.querySelectorAll("button").forEach(x=>{x.disabled=true;if(+x.dataset.v===r[2])x.classList.add("ok");else if(v!==null&&+x.dataset.v===v)x.classList.add("no")})}
      if(per){setTimeout(()=>{i++;show()},650);return}
      const fb=ov.querySelector("#fb");fb.innerHTML=`<div class="fb"><b>${okk?"Giusto.":"Sbagliato."}</b> La risposta è <b>${r[2]?"Vero":"Falso"}</b>.</div><button class="bt" id="nx">${i+1<ids.length?"Avanti":"Fine"}</button>`;
      fb.querySelector("#nx").onclick=()=>{i++;show()};
    }else{i++;show()}
    try{navigator.vibrate&&navigator.vibrate(okk?8:[10,30,10])}catch(e){}
  };
  show();
}

/* ---------- fine di una prova ---------- */
function end(cfg,ans,secs,ms){
  const ids=cfg.ids,wrong=[];ans.forEach((v,k)=>{if(v!==Q.d[ids[k]][2])wrong.push(ids[k])});
  while(ans.length<ids.length){wrong.push(ids[ans.length]);ans.push(null)}
  const m=mem(),E=m.errs[LIC],e=wrong.length,right=ids.length-e;
  if(cfg.mode!=="ch"){wrong.forEach(i=>E[i]=(E[i]||0)+1);ids.forEach(i=>{if(!wrong.includes(i)&&E[i]&&cfg.mode==="err")delete E[i]})}
  if(cfg.mode==="exam"){
    m.ex.push({t:Date.now(),e,s:secs,l:LIC});m.ex=m.ex.slice(-60);m.z=(e===0&&secs>=240)?(m.z||0)+1:0;
    const s=sb(),u=(()=>{try{return me()}catch(x){return null}})();
    if(s&&u&&(u.role==="allievo"||u.role==="ospite"))s.rpc("dd_exam_log",{p_errors:e,p_secs:Math.min(1500,secs),p_lic:LIC}).then(()=>{},()=>{});
  }
  memW(m);
  if(cfg.onEnd)return cfg.onEnd({right,e,ms,wrong});
  const passed=cfg.mode==="exam"?e<=PASS:null;
  open("Risultato",`${passed!==null?`<div class="res" style="color:${passed?"#2FB45A":"#E5484D"}">${passed?"Promosso":"Bocciato"}</div><p style="text-align:center;margin:6px 0 0"><b>${e}</b> errori su ${ids.length} · ${Math.floor(secs/60)} min ${secs%60} s</p>`:`<div class="res">${right}/${ids.length}</div><p style="text-align:center;margin:6px 0 0">risposte giuste</p>`}
    ${cfg.mode==="exam"&&e===0&&secs<240?`<p class="note">0 errori, ma in meno di 4 minuti: per il bonus non vale, prenditi il tempo di leggere.</p>`:""}
    ${cfg.mode==="exam"&&e===0&&secs>=240?`<p class="note">0 errori: ${Math.min(m.z,5)} su 5 per il bonus.</p>`:""}
    ${wrong.length?`<div class="glass card c14"><b>Da rivedere (${wrong.length})</b>${wrong.map(i=>{const r=Q.d[i];return `<div class="rl">${r[3]?`<img src="${BASE}i/${r[3]}.png" alt="" style="display:block;max-height:90px;max-width:100%;background:#fff;border-radius:8px;padding:4px;margin-bottom:6px">`:""}${r[1]}<br><em>Era: ${r[2]?"Vero":"Falso"}</em></div>`}).join("")}</div>`:""}
    <button class="bt" id="ag">Ancora</button><button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
    b.querySelector("#hm").onclick=home;
    b.querySelector("#ag").onclick=()=>cfg.mode==="exam"?run({mode:"exam",ids:pick(EXAM_N,null),time:examT()}):cfg.mode==="err"?errs():run({mode:cfg.mode,ids:pick(ids.length,null,Q.d.map((_,i)=>i).filter(i=>Q.d[i][0]===Q.d[ids[0]][0]))});
  });
}

/* ---------- bonus ---------- */
function claim(){
  const s=sb();if(!s)return toast("Il premio funziona nella versione online");
  s.rpc("dd_bonus_claim").then(({data,error})=>{
    if(error)return toast(errMsg(error));
    const m=mem();m.bonus.push({c:data,t:Date.now()});m.z=0;memW(m);codes(data);
  });
}
function codes(last){
  const m=mem();
  open("Bonus 0 errori",`${last?`<div class="glass card c14"><b>Complimenti!</b><small>Mostra questo codice in segreteria per ritirare il premio.</small><div class="code">${last}</div></div>`:""}
    <div class="glass card c14"><b>I tuoi codici</b>${m.bonus.slice().reverse().map(x=>`<div class="rl"><b>${x.c}</b> · ${new Date(x.t).toLocaleDateString("it-IT")}</div>`).join("")||"<small>Nessuno</small>"}</div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
}

/* ---------- sfide 1vs1 (l'id dice la patente: m = AM, b = A/B) ---------- */
const rid=()=>{const a=new Uint8Array(9);crypto.getRandomValues(a);return(LIC==="AM"?"m":"b")+[...a].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("")};
const urlOf=id=>location.origin+location.pathname+"?sfida="+id;
const waShare=(id,txt)=>"https://wa.me/?text="+encodeURIComponent(txt+"\n"+urlOf(id));
function profileForm(m,btn){
  return `<label>Il tuo soprannome (non scrivere il cognome)</label><input id="nk" maxlength="20" value="${esc(m.nick)}" placeholder="es. Pilota77" autocomplete="off">
    <p class="note">Gli altri vedono solo il soprannome.</p>
    <button class="bt" id="go">${btn}</button><button class="bt g" id="bk">Indietro</button>`;
}
function sfida(){
  if(!online())return open("Sfida",`<div class="glass card c14"><b>Le sfide sono nella versione online</b><small>Apri l'app dal link ufficiale per sfidare gli amici.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
  const m=mem(),seed=Math.floor(Math.random()*2147483647),id=rid();
  open("Sfida un amico",`<div class="glass card c14"><b>Come funziona</b><small>Rispondi a ${CH_N} domande, ${CH_S} secondi per ognuna. Poi mandi il link a un amico: avrà le stesse domande e si vede chi ha fatto meglio. Il tuo amico non ha bisogno di iscriversi. Se hai un account, le sfide vinte contano nella classifica.</small></div>${profileForm(m,"Inizia")}`,b=>{
    b.querySelector("#bk").onclick=home;
    b.querySelector("#go").onclick=()=>{
      const nk=b.querySelector("#nk").value.trim();if(nk.length<2)return toast("Scegli un soprannome");
      m.nick=nk;memW(m);
      run({mode:"ch",per:CH_S,ids:pick(CH_N,seed),title:"Sfida",onEnd:r=>{
        const ms=Math.max(3000,Math.min(200000,r.ms));
        sb().rpc("dd_ch_new",{p_id:id,p_seed:seed,p_nick:nk,p_school:null,p_score:r.right,p_ms:ms}).then(({error})=>{
          if(error)return open("Sfida",`<div class="glass card c14"><b>Non sono riuscito a creare la sfida</b><small>${esc(errMsg(error))}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
          chShow(id,{right:r.right,ms},true);
        });
      }});
    };
  });
}
function chShow(id,mine,fresh){
  sb().rpc("dd_ch_get",{p_id:id}).then(({data,error})=>{
    if(error||!data)return open("Sfida",`<div class="glass card c14"><b>Sfida non trovata</b><small>Il link potrebbe essere sbagliato.</small></div><button class="bt g" id="bk">Chiudi</button>`,b=>b.querySelector("#bk").onclick=home);
    const pl=data.plays.slice().sort((a,b)=>b.score-a.score||a.ms-b.ms);
    open("Sfida",`${mine?`<div class="res">${mine.right}/${CH_N}</div><p style="text-align:center;margin:6px 0 0">${fresh?"Ora manda la sfida a un amico":"Ecco com'è andata"}</p>`:""}
      <div class="glass card c14"><b>Classifica di questa sfida</b>${pl.map((p,k)=>`<div class="rk"><span class="n">${k+1}</span><b>${esc(p.nick)}</b><span>${p.score}/${CH_N} · ${Math.round(p.ms/1000)} s</span></div>`).join("")}</div>
      <a class="bt" target="_blank" rel="noopener" href="${waShare(id,"Ti sfido al quiz patente! 10 domande, 15 secondi l'una. Vediamo chi sbaglia meno.")}">Manda su WhatsApp</a>
      <button class="bt g" id="rf">Aggiorna</button><button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
      b.querySelector("#rf").onclick=()=>chShow(id,mine,false);b.querySelector("#hm").onclick=()=>start(home);
    });
  });
}
/* chi apre il link di una sfida */
function incoming(id){
  LIC=id[0]==="m"?"AM":"B";
  need(()=>{
    if(!online())return home();
    sb().rpc("dd_ch_get",{p_id:id}).then(({data,error})=>{
      if(error||!data)return open("Sfida",`<div class="glass card c14"><b>Sfida non trovata</b><small>Il link potrebbe essere sbagliato o scaduto.</small></div><button class="bt g" id="bk">Vai ai quiz</button>`,b=>b.querySelector("#bk").onclick=home);
      const f=data.plays[0],m=mem();
      open("Sei stato sfidato!",`<div class="glass card c14 big"><b>${esc(f.nick)} ha fatto ${f.score}/${CH_N}</b><small>Stesse domande, ${CH_S} secondi l'una. Riesci a fare meglio?</small></div>${profileForm(m,"Accetto la sfida")}`,b=>{
        b.querySelector("#bk").onclick=home;
        b.querySelector("#go").onclick=()=>{
          const nk=b.querySelector("#nk").value.trim();if(nk.length<2)return toast("Scegli un soprannome");
          m.nick=nk;memW(m);
          run({mode:"ch",per:CH_S,ids:pick(CH_N,data.seed),title:"Sfida",onEnd:r=>{
            const ms=Math.max(3000,Math.min(200000,r.ms));
            sb().rpc("dd_ch_play",{p_id:id,p_nick:nk,p_school:null,p_score:r.right,p_ms:ms}).then(({error})=>{
              if(error)toast(errMsg(error));chShow(id,{right:r.right,ms},false);
            });
          }});
        };
      });
    });
  });
}

/* ---------- classifica dei ragazzi: soprannome, spunta gialla/grigia, tre modi di vincere ---------- */
const KINDS={punti:["Punti","Le risposte giuste nelle simulazioni e nelle sfide degli ultimi 7 giorni.","pt"],serie:["Serie","Simulazioni di fila con 0 errori (almeno 4 minuti l'una).","di fila"],sfide:["Sfide","Sfide 1vs1 vinte negli ultimi 7 giorni.","vinte"]};
function board(kind){
  kind=kind||"punti";
  const back=`<button class="bt g" id="bk">Indietro</button>`;
  if(!online())return open("Classifica dei ragazzi",`<div class="glass card c14"><b>La classifica è nella versione online</b></div>${back}`,b=>b.querySelector("#bk").onclick=home);
  const u=(()=>{try{return me()}catch(e){return null}})();
  if(!u)return open("Classifica dei ragazzi",`<div class="glass card c14"><b>Per entrare in classifica serve un account</b><small>Ci metti due minuti: scegli “Voglio fare i quiz” e poi un soprannome.</small></div><button class="bt" id="ca">Crea un account</button>${back}`,b=>{b.querySelector("#bk").onclick=home;b.querySelector("#ca").onclick=()=>{close();R={step:"role"};authView()}});
  sb().rpc("dd_player_me").then(({data:nick})=>{
    if(!nick)return nickForm(kind);
    const m=mem();if(m.nick!==nick){m.nick=nick;memW(m)}
    sb().rpc("dd_board",{p_kind:kind}).then(({data,error})=>{
      const top=(data&&data.top)||[],me_=data&&data.me;
      open("Classifica dei ragazzi",`
        <div class="seg">${Object.keys(KINDS).map(k=>`<button data-k="${k}" class="${k===kind?"on":""}">${KINDS[k][0]}</button>`).join("")}</div>
        <p class="note" style="margin-top:10px">${KINDS[kind][1]}</p>
        <div class="glass card c14">${top.length?top.map(r=>`<div class="rk"><span class="n">${r.rk}</span><b style="${r.nick===nick?"color:#B8860B":""}">${esc(r.nick)}</b>${CHK(r.y)}<span>${r.v} <small style="font-weight:600;color:var(--muted)">${KINDS[kind][2]}</small></span></div>`).join(""):`<b>${error?"Errore":"Ancora nessuno"}</b><small>${error?esc(errMsg(error)):"Fai una simulazione d'esame e sei il primo."}</small>`}</div>
        <p class="note">${me_?`Tu sei <b>n° ${me_.rk}</b> con ${me_.v} ${KINDS[kind][2]}.`:"Tu non sei ancora in questa classifica."}</p>
        <p class="note" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${CHK(true)} allievo dell'Autoscuola Valenti &nbsp; ${CHK(false)} altri</p>
        <p class="note">Si vedono solo i soprannomi. I punti li manda l'app di chi gioca: è un gioco, non una prova ufficiale.</p>${back}`,b=>{
        b.querySelector("#bk").onclick=home;b.querySelectorAll("[data-k]").forEach(el=>el.onclick=()=>board(el.dataset.k));
      });
    });
  });
}
function nickForm(kind){
  open("Scegli il soprannome",`<div class="glass card c14"><b>Come ti chiami in classifica?</b><small>Gli altri vedono solo questo soprannome, mai il tuo nome vero. Non usare nome e cognome. Da 3 a 16 caratteri: lettere, numeri, punto, trattino.</small></div>
    <input id="nk" maxlength="16" placeholder="es. Pilota77" autocomplete="off" autocapitalize="off"><button class="bt" id="go">Entra in classifica</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=home;
    b.querySelector("#go").onclick=()=>sb().rpc("dd_player_set",{p_nick:b.querySelector("#nk").value.trim()}).then(({data,error})=>{
      if(error)return toast(errMsg(error));const m=mem();m.nick=data;memW(m);board(kind);
    });
  });
}

/* ---------- Gestione: premi e radar scadenze ---------- */
const mgr=()=>{try{const u=me();return u&&(u.role==="titolare"||u.role==="segreteria")}catch(e){return false}};
function gestione(){
  open("Scadenze e premi",`
    <button class="glass card c14 big" data-a="radar"><b>Radar scadenze patenti</b><small>Chi deve rinnovare nei prossimi 30 giorni, con il messaggio WhatsApp già pronto.</small></button>
    <button class="glass card c14" data-a="premi"><b>Premi “0 errori”</b><small>Controlla e consegna il codice di un allievo.</small></button>`,b=>{
    b.querySelector('[data-a="radar"]').onclick=()=>radar("30");b.querySelector('[data-a="premi"]').onclick=premi;
  });
}
function premi(res){
  open("Premi “0 errori”",`<label>Codice dell'allievo</label><input id="cd" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="8 caratteri"><button class="bt" id="ck">Controlla</button><div id="out"></div><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=gestione;
    b.querySelector("#ck").onclick=()=>{
      const c=b.querySelector("#cd").value.trim().toUpperCase();if(c.length!==8)return toast("Il codice è di 8 caratteri");
      sb().rpc("dd_bonus_check",{p_code:c}).then(({data,error})=>{
        const o=b.querySelector("#out");
        if(error||!data)return o.innerHTML=`<div class="glass card c14"><b>Codice non valido</b><small>${error?esc(errMsg(error)):"Non esiste, o non è di questa autoscuola."}</small></div>`;
        const pf=(data.proof||[]).map(p=>`${new Date(p.at).toLocaleDateString("it-IT")} · ${Math.round(p.secs/60)} min · ${p.errors} errori`).join("<br>");
        o.innerHTML=`<div class="glass card c14"><b>${esc(data.name)}</b><small>Codice del ${new Date(data.at).toLocaleDateString("it-IT")}${data.redeemed?` · <b>già consegnato il ${new Date(data.redeemed).toLocaleDateString("it-IT")}</b>`:""}</small><div class="note">${pf}</div>${data.redeemed?"":`<button class="bt" id="rd">Consegna premio</button>`}</div>`;
        const rd=o.querySelector("#rd");if(rd)rd.onclick=()=>sb().rpc("dd_bonus_redeem",{p_code:c}).then(({data:ok,error:e2})=>{toast(ok?"Premio consegnato":(e2?errMsg(e2):"Non si può consegnare"));if(ok)premi()});
      });
    };
  });
}
function radar(f){
  const s=sb(),sid=(()=>{try{return mySchool().id}catch(e){return null}})();
  open("Radar scadenze",`<div class="glass card c14"><b>Carico…</b></div>`);
  s.from("dd_renew").select("*").eq("done",false).order("expires").then(({data,error})=>{
    if(error)return open("Radar scadenze",`<div class="glass card c14"><b>Errore</b><small>${esc(errMsg(error))}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=gestione);
    const all=data||[],L=f==="30"?all.filter(r=>daysTo(r.expires)<=30):all;
    open("Radar scadenze",`
      <div class="two" style="display:flex;gap:8px"><button class="bt ${f==="30"?"":"g"}" data-f="30" style="margin-top:0">Entro 30 giorni (${all.filter(r=>daysTo(r.expires)<=30).length})</button><button class="bt ${f==="all"?"":"g"}" data-f="all" style="margin-top:0">Tutte (${all.length})</button></div>
      <div class="glass card c14">${L.length?L.map(r=>{const d=daysTo(r.expires),first=r.name.split(" ")[0],ph=r.phone?waOf(r.phone):"";
        return `<div class="rw"><div class="m"><b>${esc(r.name)}</b><span class="chip ${d<=0?"r":d<=30?"y":""}">${d<0?"scaduta da "+(-d)+" gg":d===0?"scade oggi":"tra "+d+" gg"}</span> <small style="color:var(--muted)">${dmy4(r.expires)}</small></div>
        ${ph?`<a class="wa" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(RMSG(first,dmy4(r.expires)))}">WhatsApp</a>`:""}<button data-ok="${r.id}" title="Fatto">✓</button><button data-del="${r.id}" title="Elimina">×</button></div>`}).join(""):`<b>Nessuno da contattare</b><small>Aggiungi i clienti qui sotto.</small>`}</div>
      <div class="glass card c14"><b>Aggiungi un cliente</b><label>Nome e cognome</label><input id="rn" maxlength="80"><label>Telefono</label><input id="rp" type="tel" maxlength="20" placeholder="333 1234567"><label>Scadenza della patente</label><input id="rd" type="date"><button class="bt" id="ra">Aggiungi</button></div>
      <div class="glass card c14"><b>Incolla da Excel o Fogli</b><small>Una riga per cliente: Nome, Telefono, Scadenza (gg/mm/aaaa). Copia le tre colonne e incolla qui.</small><textarea id="rb"></textarea><button class="bt g" id="rbb">Importa</button></div>
      <p class="note">Sono dati dei clienti: usali solo per ricordare la scadenza, avvisali che li conservi e cancellali se te lo chiedono. WhatsApp non parte da solo: premi tu il tasto per ogni messaggio.</p>
      <button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=gestione;b.querySelectorAll("[data-f]").forEach(el=>el.onclick=()=>radar(el.dataset.f));
      b.querySelectorAll("[data-ok]").forEach(el=>el.onclick=()=>s.from("dd_renew").update({done:true}).eq("id",el.dataset.ok).then(()=>radar(f)));
      b.querySelectorAll("[data-del]").forEach(el=>el.onclick=()=>{if(confirm("Eliminare questo cliente dal radar?"))s.from("dd_renew").delete().eq("id",el.dataset.del).then(()=>radar(f))});
      b.querySelector("#ra").onclick=()=>{
        const n=b.querySelector("#rn").value.trim(),p=b.querySelector("#rp").value.trim(),d=b.querySelector("#rd").value;
        if(n.length<2||!d)return toast("Servono nome e scadenza");
        s.from("dd_renew").insert({school_id:sid,name:n,phone:p||null,expires:d}).then(({error})=>error?toast(errMsg(error)):radar(f));
      };
      b.querySelector("#rbb").onclick=()=>{
        const rows=[],bad=[];
        b.querySelector("#rb").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach(x=>{
          const c=x.split(/\t|;|,(?=\s*[\d+])/).map(y=>y.trim());let m=(c[2]||"").match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/),dd=m?`${m[3]}-${pad(+m[2])}-${pad(+m[1])}`:(/^\d{4}-\d{2}-\d{2}$/.test(c[2]||"")?c[2]:"");
          if(c[0]&&c[0].length>=2&&dd&&!isNaN(new Date(dd)))rows.push({school_id:sid,name:c[0].slice(0,80),phone:(c[1]||"").slice(0,20)||null,expires:dd});else bad.push(x);
        });
        if(!rows.length)return toast("Non riconosco nessuna riga");
        s.from("dd_renew").insert(rows).then(({error})=>{if(error)return toast(errMsg(error));toast(rows.length+(rows.length===1?" importato":" importati")+(bad.length?", "+bad.length+(bad.length===1?" riga":" righe")+" da controllare":""));radar(f)});
      };
    });
  });
}

/* ---------- le schede nella home ---------- */
const CARD=`<button class="glass card hubask" style="margin-top:12px" data-d14="e"><span class="hubic" style="background:#12294F;color:#FFD60A">${ICN}</span><div class="grow" style="text-align:left"><b>Quiz patente</b><div class="note">Simulazioni d'esame, errori da ripassare, sfide con gli amici.</div></div></button>`;
const SCARD=n=>`<button class="glass card hubask" style="margin-top:12px" data-d14="s"><span class="hubic" style="background:#12294F;color:#FFD60A">${ICN}</span><div class="grow" style="text-align:left"><b>Scadenze e premi</b><div class="note">${n?`<b>${n}</b> patenti scadono entro 30 giorni.`:"Radar rinnovi e premi “0 errori”."}</div></div></button>`;
let radN=null,radT=0;
function enh(){
  if(typeof DD_GEST!=="undefined"){
    const u=(()=>{try{return me()}catch(e){return null}})();
    if(u&&mgr()&&online()&&typeof V!=="undefined"&&V.tab==="home"){
      const w=document.querySelector(".main .wrap")||document.querySelector(".main");
      if(w&&!w.querySelector('[data-d14="s"]')){
        w.insertAdjacentHTML("afterbegin",SCARD(radN||0));
        if(Date.now()-radT>60000){radT=Date.now();const lim=new Date();lim.setDate(lim.getDate()+30);
          sb().from("dd_renew").select("id",{count:"exact",head:true}).eq("done",false).lte("expires",iso(lim)).then(({count})=>{radN=count||0;const c=document.querySelector('[data-d14="s"] .note');if(c)c.innerHTML=radN?`<b>${radN}</b> patenti scadono entro 30 giorni.`:"Radar rinnovi e premi “0 errori”."},()=>{})}
      }
    }
    return;
  }
  const hub=document.querySelector(".hub");
  if(hub&&!hub.querySelector('[data-d14="e"]')){const q=hub.querySelector("#hfq");if(q)q.insertAdjacentHTML("afterend",CARD)}
  try{const u=me();if(u&&u.role==="ospite"&&typeof V!=="undefined"&&V.tab==="scopri"){const w=document.querySelector(".main .wrap")||document.querySelector(".main");if(w&&!w.querySelector('[data-d14="e"]'))w.insertAdjacentHTML("afterbegin",CARD)}}catch(e){}
  const nx=document.querySelector(".next#nl, .next"),wrap=nx&&nx.closest(".wrap");
  if(wrap&&!wrap.querySelector('[data-d14="e"]')){const q=wrap.querySelector(".qz");if(q)q.insertAdjacentHTML("afterend",CARD)}
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d14]");if(!b)return;e.stopPropagation();
  if(b.dataset.d14==="e")start(home);else if(b.dataset.d14==="s")gestione();
},true);
/* ---------- all'ingresso: allievo / sto solo guardando / voglio fare i quiz ---------- */
if(typeof DD_GEST==="undefined"){
  const _av14=authView;
  authView=function(){
    _av14();
    if(R.step!=="role"||R.grp==="work")return;
    const g=document.querySelector('[data-r="ospite"]');if(!g||document.querySelector('[data-r="_quiz"]'))return;
    g.insertAdjacentHTML("afterend",`<button class="role glass" data-r="_quiz"><div class="ic">${IC.book}</div><div><b>Voglio fare i quiz</b><span>Simulazioni d'esame, sfide e classifica</span></div></button>`);
    document.querySelector('[data-r="_quiz"]').onclick=()=>{LW(NS+"goal","quiz");R.role="ospite";R.step="account";authView()};
  };
  const _r14=render;
  render=function(){
    _r14();
    try{if(LS(NS+"goal")==="quiz"){const u=me();if(u&&u.role==="ospite"&&db.consent){LW(NS+"goal",null);u.quiz=1;try{save()}catch(e){}setTimeout(()=>start(home),500)}}}catch(e){}
  };
}
let tm=0;
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{enh()}catch(e){console.warn("d14",e)}},90)}).observe(document.body,{childList:true,subtree:true});
/* link di una sfida */
try{const id=new URLSearchParams(location.search).get("sfida");if(id&&/^[a-z0-9]{8,12}$/.test(id)&&!(typeof DD_GEST!=="undefined"))setTimeout(()=>incoming(id),700)}catch(e){}
})()}
