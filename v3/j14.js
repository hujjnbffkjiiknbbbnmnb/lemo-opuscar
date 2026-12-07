/* ===== Drivedar · Autoscuola Valenti — Campus della Mobilità (v2: quiz per tutti) =====
   Quiz ufficiali (schede infinite, max 10 al giorno) · scheda su misura · sfide (amico, avversario a caso, bot)
   · classifica con soprannome · profilo senza e-mail · filtro parolacce · radar scadenze e segreteria (solo Gestione).
   Banca dati: QuizPatenteB (MIT), edizione 2023. */
if(typeof SINGLE!=="undefined"&&SINGLE){(()=>{
const NS=(typeof KEY!=="undefined"?KEY:"dd")+"_d14_";
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const LW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const DEMO=typeof DD_DEMO!=="undefined";
const sb=()=>window.__d14sb||(DEMO?demoSB:(typeof SB!=="undefined"?SB:null));
const BASE="../q/";
const DAILY=10;
/* patenti: code = lettera nell'id delle sfide; N domande, max errori e tempo (secondi) dell'esame vero.
   Per aggiungerne una (es. la C) basta un file di domande e una riga qui. */
const LICS={
  B:{n:"Patente A / B",s:"A / B",f:"q.json",t:1200,N:30,pass:3,code:"b",src:"QuizPatenteB, licenza MIT"},
  AM:{n:"Patente AM",s:"AM",f:"q-am.json",t:1500,N:30,pass:3,code:"m",src:"listato ministeriale AM 2014"},
  CM:{n:"CQC Merci",s:"CQC Merci",f:"q-cqm.json",t:5400,N:70,pass:7,code:"q",src:"listato ministeriale CQC"},
  CP:{n:"CQC Persone",s:"CQC Persone",f:"q-cqp.json",t:5400,N:70,pass:7,code:"p",src:"listato ministeriale CQC"}};
const LK=Object.keys(LICS),byCode=c=>LK.find(k=>LICS[k].code===c)||"B";
let LIC="B";
/* formati di sfida: id = patente (m/b) + formato (c/l/t/s) + codice */
const FM={
  c:{n:"Classica",d:"10 domande, 15 secondi l'una",N:10,per:15,tot:0},
  l:{n:"Lampo",d:"10 domande, 7 secondi l'una",N:10,per:7,tot:0},
  t:{n:"60 secondi",d:"Più risposte giuste che riesci in un minuto",N:60,per:0,tot:60},
  s:{n:"Sopravvivenza",d:"Vai avanti finché non sbagli (massimo 40)",N:40,per:12,tot:0,surv:1}};
const sc=(f,v)=>f==="t"?v+(v===1?" giusta":" giuste"):f==="s"?v+" di fila":v+"/10";
const LV={facile:{n:"Bot facile",a:.62,k:1.35},medio:{n:"Bot medio",a:.8,k:1},difficile:{n:"Bot difficile",a:.93,k:.7}};
/* messaggio WhatsApp del radar: cambialo qui */
const RMSG=(n,d)=>`Buongiorno ${n}, sono dell'${SINGLE.name}. La sua patente scade il ${d}. Se vuole, la aiutiamo noi con il rinnovo: ci scriva qui o ci chiami al ${SINGLE.phone}.`;
const waOf=p=>{const ph=String(p).replace(/[^\d+]/g,"");return ph.startsWith("+")?ph.slice(1):ph.startsWith("00")?ph.slice(2):ph.startsWith("3")&&ph.length<=10?"39"+ph:ph};
const pad=n=>String(n).padStart(2,"0");
const dmy4=s=>{const [y,m,d]=s.split("-");return d+"/"+m+"/"+y};
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const daysTo=s=>Math.round((new Date(s+"T12:00:00")-new Date(iso(new Date())+"T12:00:00"))/864e5);
const ICN='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/><path d="m15.5 16.5 1.2 1.2 2.3-2.6"/></svg>';
const T=(p,ms)=>Promise.race([Promise.resolve(p),new Promise((_,r)=>setTimeout(()=>r(new Error("Il server non risponde, riprova tra poco")),ms||8000))]);

/* ---------- dati ---------- */
let Q=null;const QS={};
const load=()=>QS[LIC]?Promise.resolve(Q=QS[LIC]):fetch(BASE+LICS[LIC].f).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>Q=QS[LIC]=j);
const userLic=()=>{try{const u=me();return u&&LICS[u.lic]?u.lic:"B"}catch(e){return"B"}};
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function pick(n,seed,pool){
  const r=seed==null?Math.random:mul(seed),a=pool||Q.d.map((_,i)=>i);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,n);
}

/* ---------- memoria sul telefono (non dipende da un account) ---------- */
const MK=NS+"mem",uidOld=()=>{try{const u=me();return u?u.id:"ospite"}catch(e){return"ospite"}};
const mem=()=>{
  let m=LS(MK);if(!m)m=LS(NS+uidOld())||{};
  m=Object.assign({ex:[],z:0,nick:"",bonus:[],auto:false,lic:""},m);
  if(!m.errs){m.errs={B:m.err||{}};delete m.err}
  if(!m.seen)m.seen={};if(!m.cs)m.cs={};
  LK.forEach(k=>{if(!m.errs[k])m.errs[k]={};if(!m.seen[k])m.seen[k]=[];if(!m.cs[k])m.cs[k]={}});
  if(!m.day)m.day={d:"",n:0};
  return m;
};
const memW=m=>LW(MK,m);
const today=()=>iso(new Date());
const used=()=>{const m=mem();return m.day.d===today()?m.day.n:0};
const bump=()=>{const m=mem();if(m.day.d!==today())m.day={d:today(),n:0};m.day.n++;memW(m)};


/* ---------- versione di prova: un finto server sul telefono, con ragazzi di esempio ---------- */
const demoSB=(()=>{
  const K=NS+"demodb",day=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
  const seed=()=>({tk:"",pf:null,ch:{},bonus:{DEMO2026:{name:"Giulia Russo (Giuly_07)",at:new Date().toISOString(),redeemed:null}},
    staff:[{id:"d1",first:"Marco",last:"Esposito",nick:"Marco88",st:"pending",banned:false,strikes:0,reports:0},{id:"d2",first:"Sara",last:"Pellegrino",nick:"Sara_P",st:"ok",banned:false,strikes:0,reports:0},{id:"d3",first:"Luca",last:"Vitale",nick:"Luca.V",st:"ok",banned:false,strikes:0,reports:1},{id:"d4",first:"Davide",last:"Greco",nick:"MotoKing",st:"none",banned:false,strikes:2,reports:2}],
    rows:[{id:"r1",name:"Anna Bianchi",phone:"333 1112222",expires:day(9),done:false},{id:"r2",name:"Paolo Neri",phone:"",expires:day(-3),done:false},{id:"r3",name:"Lucia Verdi",phone:"3394445555",expires:day(75),done:false}]});
  const ld=()=>LS(K)||seed(),sv=d=>LW(K,d),ok=d=>Promise.resolve({data:d===undefined?null:d,error:null}),ko=m=>Promise.resolve({data:null,error:{message:m}});
  const pts=()=>{const m=mem(),lim=Date.now()-7*864e5;return m.ex.filter(x=>x.t>lim&&x.s>=120).reduce((a,x)=>a+30-Math.min(30,Math.round(x.e*30/(x.n||30))),0)};
  const chain=tbl=>{const q={op:"select",f:[],args:null};
    const b={select(c,o){if(q.op==="select")q.args=[c,o];return b},eq(c,v){q.f.push(r=>r[c]===v);return b},lte(c,v){q.f.push(r=>r[c]<=v);return b},order(){return b},
      insert(v){q.op="insert";q.v=v;return b},update(v){q.op="update";q.v=v;return b},delete(){q.op="delete";return b},
      then(res,rej){const d=ld(),all=d.rows,hit=r=>q.f.every(f=>f(r));let out={data:null,error:null};
        if(q.op==="select"){const L=all.filter(hit).sort((x,y)=>x.expires<y.expires?-1:1);out=q.args&&q.args[1]&&q.args[1].head?{count:L.length,error:null}:{data:L,error:null}}
        else if(q.op==="insert"){[].concat(q.v).forEach(v=>all.push(Object.assign({id:"r"+Math.random().toString(36).slice(2,8),done:false},v)));sv(d)}
        else if(q.op==="update"){all.filter(hit).forEach(r=>Object.assign(r,q.v));sv(d)}
        else if(q.op==="delete"){d.rows=all.filter(r=>!hit(r));sv(d)}
        return Promise.resolve(out).then(res,rej)}};return b};
  return{from:chain,rpc:(n,a)=>{const d=ld();
    if(n==="qp_me")return ok(d.pf&&a.p_tok===d.tk?{nick:d.pf.nick,st:d.pf.st,first:d.pf.first,banned:false}:null);
    if(n==="qp_register"){if(profane(a.p_nick))return ko("scegli un altro soprannome");if(d.staff.some(x=>x.nick.toLowerCase()===a.p_nick.toLowerCase()))return ko("soprannome già preso");
      d.tk=a.p_tok;d.pf={nick:a.p_nick,first:a.p_first,st:a.p_claim?"pending":"none"};if(a.p_claim)d.staff.unshift({id:"me",first:a.p_first,last:a.p_last,nick:a.p_nick,st:"pending",banned:false,strikes:0,reports:0});sv(d);return ok({nick:a.p_nick,st:d.pf.st})}
    if(n==="qp_nick"){if(profane(a.p_nick))return ko("scegli un altro soprannome");d.pf.nick=a.p_nick;sv(d);return ok(a.p_nick)}
    if(n==="qp_delete"){d.pf=null;d.tk="";d.staff=d.staff.filter(x=>x.id!=="me");sv(d);return ok(null)}
    if(n==="qp_exam_log"||n==="qp_strike"||n==="qp_report")return ok(null);
    if(n==="qp_board"){const base=[["Luca.V",212,true],["MotoKing",180,false],["Sara_P",150,true],["Giuly_07",96,true],["Pilota77",64,false]];
      if(a.p_kind==="serie")base.forEach(x=>x[1]=Math.round(x[1]/40));if(a.p_kind==="sfide")base.forEach(x=>x[1]=Math.round(x[1]/50));
      let mine=a.p_kind==="punti"?pts():0;const L=base.map(x=>({nick:x[0],v:x[1],y:x[2]}));
      if(d.pf&&mine>0)L.push({nick:d.pf.nick,v:mine,y:d.pf.st==="ok"});
      L.sort((x,y)=>y.v-x.v);L.forEach((x,i)=>x.rk=i+1);const me_=d.pf&&L.find(x=>x.nick===d.pf.nick);
      return ok({top:L.filter(x=>x.v>0),me:me_?{rk:me_.rk,v:me_.v}:null})}
    if(n==="qch_find"){if(Math.random()<.35)return ok(null);const id=a.p_lic+"x";const cid=(LICS[a.p_lic]?LICS[a.p_lic].code:"b")+a.p_fmt+Math.random().toString(36).slice(2,10).padEnd(8,"x");
      const F=FM[a.p_fmt],score=a.p_fmt==="t"?12:a.p_fmt==="s"?7:7;const ms=a.p_fmt==="t"?60000:55000;d.ch[cid]={seed:Math.floor(Math.random()*2147483647),plays:[{nick:"Luca.V",score,ms,y:true}]};sv(d);
      return ok({id:cid,seed:d.ch[cid].seed,nick:"Luca.V",score,ms,y:true})}
    if(n==="qch_new"){d.ch[a.p_id]={seed:a.p_seed,plays:[{nick:a.p_nick,score:a.p_score,ms:a.p_ms,y:!!(d.pf&&d.pf.st==="ok")}]};sv(d);return ok(null)}
    if(n==="qch_get"){const c=d.ch[a.p_id];return ok(c?{seed:c.seed,plays:c.plays}:null)}
    if(n==="qch_play"){const c=d.ch[a.p_id];if(c){c.plays.push({nick:a.p_nick,score:a.p_score,ms:a.p_ms,y:!!(d.pf&&d.pf.st==="ok")});sv(d)}return ok(null)}
    if(n==="qp_staff_list"){const L=d.staff.filter(x=>a.p_filter==="all"||(a.p_filter==="pending"&&x.st==="pending")||(a.p_filter==="flag"&&(x.banned||x.reports||x.strikes)));return ok(L.map(x=>Object.assign({at:new Date().toISOString()},x)))}
    if(n==="qp_staff_set"){const x=d.staff.find(y=>y.id===a.p_id);if(x){if(a.p_action==="accept")x.st="ok";else if(a.p_action==="reject")x.st="no";else if(a.p_action==="ban")x.banned=true;else if(a.p_action==="unban"){x.banned=false;x.reports=0;x.strikes=0}
      if(d.pf&&x.id==="me"){d.pf.st=x.st}sv(d)}return ok(null)}
    if(n==="qp_bonus_claim"){const c=Math.random().toString(36).slice(2,10).toUpperCase().padEnd(8,"0");d.bonus[c]={name:(d.pf?d.pf.first+" ("+d.pf.nick+")":"Allievo"),at:new Date().toISOString(),redeemed:null};sv(d);return ok(c)}
    if(n==="qp_bonus_check"){const x=d.bonus[a.p_code];return ok(x?Object.assign({code:a.p_code,proof:[{at:x.at,secs:300,errors:0},{at:x.at,secs:410,errors:0}]},x):null)}
    if(n==="qp_bonus_redeem"){const x=d.bonus[a.p_code];if(!x||x.redeemed)return ok(false);x.redeemed=new Date().toISOString();sv(d);return ok(true)}
    return ok(null)}};
})();

/* ---------- profilo senza e-mail: codice personale sul telefono, il server tiene solo l'impronta ---------- */
const TK=()=>{const t=LS(NS+"tk");return typeof t==="string"?t:""};
const newTK=()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);return[...a].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("")};
let PF=null;
const online=()=>!!sb();
const errMsg=e=>(e&&(e.message||e.details))||"Errore";
function pfLoad(cb){
  if(!online()||!TK()){PF=null;return cb()}
  T(sb().rpc("qp_me",{p_tok:TK()}),6000).then(r=>{PF=(r&&r.data)||null;cb()},()=>{cb()});
}

/* ---------- filtro parolacce (stessa logica del server) ---------- */
const norm=t=>String(t||"").toLowerCase().replace(/[0134578@$àáâèéêìíîòóôùúû!]/g,c=>({"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","8":"b","@":"a","$":"s","à":"a","á":"a","â":"a","è":"e","é":"e","ê":"e","ì":"i","í":"i","î":"i","ò":"o","ó":"o","ô":"o","ù":"u","ú":"u","û":"u","!":"i"}[c]||c)).replace(/[^a-z]/g,"").replace(/(.)\1+/g,"$1");
const STEMS=["cazz","minch","merd","stronz","puttan","troia","troie","vaffa","fancul","culo","culon","inculo","coglion","bastard","porcod","porcama","diocan","dioporc","diobest","diomerd","cristomerd","bestemm","negro","nigg","frocio","froci","ricchion","mongoloid","zoccola","pompin","sborr","segaiol","rottin","inculat","scopat","scopare","vagin","tette","pisell","cornut","fuck","shit","bitch","dick","pussy","cunt","asshole","whore","stupr","nazis","hitler","fascist","mafios","ammazz"].map(w=>w.replace(/(.)\1+/g,"$1"));
const profane=t=>{const n=norm(t);return STEMS.some(w=>n.includes(w))||/(^|[^a-zàèéìòù])(fica|figa|ficone|figona)([^a-zàèéìòù]|$)/i.test(String(t||""))};
const CB=NS+"cban";
if(typeof addComment==="function"){
  const _ac=addComment;
  addComment=function(p,u,text){
    const cb=LS(CB)||{b:0,l:[]};
    if(cb.b>Date.now()){const c={id:uid(),by:u.id,text,ts:Date.now(),st:"no",why:"Commenti sospesi per 24 ore",auto:"filtro"};p.comments.push(c);try{save()}catch(e){}return c}
    const c=_ac(p,u,text);
    if(c.st!=="no"&&profane(text)){c.st="no";c.why="Linguaggio offensivo";c.auto="filtro";try{save()}catch(e){}}
    if(c.st==="no"&&c.auto==="filtro"&&c.why==="Linguaggio offensivo"){
      const now=Date.now();cb.l=(cb.l||[]).filter(x=>x>now-7*864e5);cb.l.push(now);
      if(cb.l.length>=3){cb.b=now+864e5;cb.l=[];try{toast("Troppi commenti offensivi: non puoi commentare per 24 ore")}catch(e){}}
      LW(CB,cb);
      if(online()&&TK())T(sb().rpc("qp_strike",{p_tok:TK(),p_why:"commento"}),5000).catch(()=>{});
    }
    return c;
  };
}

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
#d14 .mas{display:flex;align-items:center;gap:12px;margin:0 0 12px}#d14 .mas img{width:42%;max-width:170px;height:auto;flex:none}#d14 .mas b{display:block;font-size:17px;line-height:1.25}#d14 .mas small{display:block;color:var(--muted);font-size:13px;margin-top:3px;line-height:1.35}#d14 .masw{display:block;margin:0 auto 6px;width:62%;max-width:230px;height:auto}
#d14 .rob{display:flex;gap:12px;align-items:flex-start}#d14 .rob svg{flex:none;width:64px;height:64px}
#d14 .rob .rbb{flex:1;min-width:0;background:rgba(18,41,79,.08);border-radius:16px 16px 16px 4px;padding:11px 13px;font-size:14.5px;line-height:1.45}
#d14 .rob .rbb b{display:block;margin-bottom:3px}#d14 .c14 .rt b{display:inline;font-size:inherit}
#d14 .rt{margin:8px 0 0;padding:0;list-style:none}#d14 .rt li{padding:7px 0 7px 22px;position:relative;font-size:14px;line-height:1.45;border-top:1px solid rgba(127,127,127,.18)}
#d14 .rt li:before{content:"›";position:absolute;left:6px;font-weight:900;color:#12294F}
#d14 .rc{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}#d14 .rc button{font:inherit;font-weight:800;font-size:13px;padding:9px 12px;border-radius:12px;border:0;background:#12294F;color:#fff;cursor:pointer}
#d14 .rk{display:flex;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(127,127,127,.18)}#d14 .rk:last-child{border:0}
#d14 .rk .n{width:26px;height:26px;border-radius:50%;background:#FFC800;color:#12294F;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:13px;flex:none}
#d14 .rk b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}#d14 .rk span{font-weight:800;white-space:nowrap}
#d14 .rk .fl{flex:none;font:inherit;font-size:14px;border:0;background:transparent;color:var(--muted);cursor:pointer;padding:4px 6px}
#d14 .chip{display:inline-block;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:20px;background:rgba(127,127,127,.2)}
#d14 .chip.r{background:#E5484D;color:#fff}#d14 .chip.y{background:#FFC800;color:#12294F}
#d14 .rw{display:flex;gap:8px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(127,127,127,.18)}#d14 .rw .m{flex:1;min-width:0}#d14 .rw b{display:block}
#d14 .rw button,#d14 .rw a{flex:none;font:inherit;font-weight:800;font-size:13px;padding:8px 11px;border-radius:11px;border:0;background:rgba(127,127,127,.2);color:var(--ink);text-decoration:none;cursor:pointer}
#d14 .rw a.wa{background:#25D366;color:#fff}
#d14 .code{font-size:34px;letter-spacing:5px;font-weight:900;text-align:center;margin:12px 0;font-variant-numeric:tabular-nums}
#d14 .code.s{font-size:19px;letter-spacing:2px;word-break:break-all}
#d14 .qr{display:flex;gap:10px;align-items:flex-start}#d14 .qr .qt{flex:1}
#d14 .sp{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#FFC800;color:#12294F;cursor:pointer;display:flex;align-items:center;justify-content:center;margin-top:12px}
#d14 .seg{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap}#d14 .seg button{flex:1;font:inherit;font-weight:800;font-size:14px;padding:11px 6px;border-radius:13px;border:0;background:rgba(127,127,127,.18);color:var(--ink);cursor:pointer;min-width:70px}
#d14 .seg button.on{background:#12294F;color:#fff}
#d14 .rk i{font-style:normal;flex:none}
#d14 .chk{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:13.5px;line-height:1.35}#d14 .chk input{width:auto;margin:3px 0 0;flex:none}
#d14 .bot{margin-top:6px;font-size:13px;font-weight:800;color:#12294F;background:#FFC800;border-radius:10px;padding:5px 10px;display:inline-block}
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
function close(){stop();hush();if(ov){ov.remove();ov=null}try{if(/[?&](sfida|quiz)=?/.test(location.search))history.replaceState(null,"",location.pathname)}catch(e){}}
const need=fn=>{
  open("Quiz patente",`<div class="glass card c14"><b>Carico le domande…</b></div>`);
  if(!LICS[LIC])LIC="B";
  load().then(fn).catch(()=>{
    if(LIC!=="B")return open(LICS[LIC].n,`<div class="glass card c14"><b>Le domande di questa patente non ci sono ancora</b><small>Arrivano dall'elenco ufficiale del Ministero, diverso da quello della B. Appena le carichiamo, compaiono qui.</small></div><button class="bt" id="tb">Passa alla patente A / B</button>`,b=>b.querySelector("#tb").onclick=()=>{LIC="B";const m=mem();m.lic="B";memW(m);need(home)});
    open("Quiz patente",`<div class="glass card c14"><b>Non riesco a caricare le domande</b><small>Controlla la connessione e riprova.</small></div><button class="bt" id="rt">Riprova</button>`,b=>b.querySelector("#rt").onclick=()=>need(fn));
  });
};
const start=fn=>{const m=mem();LIC=m.lic||userLic();open("Quiz patente",`<div class="glass card c14"><b>Carico…</b></div>`);pfLoad(()=>need(fn))};
const lic=()=>LICS[LIC];
const examT=()=>lic().t,EN=()=>lic().N,PASSL=()=>lic().pass;

/* ---------- schede nuove ogni volta: le domande già viste si ripetono solo a giro finito ---------- */
function fresh(n,pool,skip){
  const m=mem(),S=new Set(m.seen[LIC]||[]),sk=new Set(skip||[]);
  const P=(pool||Q.d.map((_,i)=>i)).filter(i=>!sk.has(i));
  const un=P.filter(i=>!S.has(i));
  let ids=pick(Math.min(n,un.length),null,un),round=false;
  if(ids.length<n){round=true;const rest=P.filter(i=>S.has(i)&&!ids.includes(i));ids=ids.concat(pick(n-ids.length,null,rest));P.forEach(i=>S.delete(i))}
  ids.forEach(i=>S.add(i));m.seen[LIC]=[...S];memW(m);
  if(round)try{toast("Le hai viste tutte: ricomincio un nuovo giro")}catch(e){}
  return ids;
}
function gate(){
  if(used()<DAILY)return true;
  open("Per oggi basta",`<div class="glass card c14"><b>Hai fatto le tue ${DAILY} schede di oggi</b><small>Il limite serve a ripassare con calma. Domani ne hai altre ${DAILY}, tutte nuove. Intanto puoi ripassare i tuoi errori o sfidare qualcuno.</small></div><button class="bt" id="er">Ripassa i miei errori</button><button class="bt g" id="ch">Vai alle sfide</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#er").onclick=errs;b.querySelector("#ch").onclick=()=>sfide();b.querySelector("#bk").onclick=home});
  return false;
}
const go=fn=>{if(!gate())return;bump();fn()};
const startExam=()=>go(()=>run({mode:"exam",ids:fresh(EN()),time:examT()}));
const startTopic=c=>go(()=>run({mode:"topic",c,ids:fresh(20,Q.d.map((_,i)=>i).filter(i=>Q.d[i][0]===c))}));
function startMine(){
  go(()=>{
    const m=mem(),E=Object.keys(m.errs[LIC]).map(Number).filter(i=>Q.d[i]),cs=m.cs[LIC]||{};
    const weak=Object.keys(cs).map(Number).filter(c=>cs[c][0]>=4).sort((a,b)=>cs[b][1]/cs[b][0]-cs[a][1]/cs[a][0]).slice(0,3);
    let ids=pick(Math.min(10,E.length),null,E.slice());
    const S=new Set(m.seen[LIC]||[]);
    const wp=Q.d.map((_,i)=>i).filter(i=>weak.includes(Q.d[i][0])&&!ids.includes(i)&&!S.has(i));
    ids=ids.concat(pick(Math.min(12,wp.length),null,wp));
    ids.forEach(i=>S.add(i));m.seen[LIC]=[...S];memW(m);
    ids=ids.concat(fresh(EN()-ids.length,null,ids));
    run({mode:"mine",ids:pick(ids.length,null,ids.slice()),weak});
  });
}

/* ---------- home del quiz ---------- */
const stTxt=p=>p.banned?"Sospeso per qualche giorno: niente classifica e sfide":p.st==="ok"?"Allievo confermato dalla segreteria":p.st==="pending"?"In attesa: la segreteria deve confermare che sei allievo":p.st==="no"?"La segreteria non ti ha riconosciuto come allievo":"Profilo senza spunta gialla";
const MAS=()=>`<img class="masw" src="${BASE}mascotte.webp" alt="Mascotte di Autoscuola Valenti con il pollice alzato">`;
function home(){
  const m=mem(),E=m.errs[LIC],ne=Object.keys(E).length,ex=m.ex.filter(x=>(x.l||"B")===LIC),pas=ex.filter(x=>x.e<=PASSL()).length;
  const z=Math.min(m.z||0,5),claimOk=PF&&PF.st==="ok"&&!PF.banned,left=DAILY-used();
  open("Quiz patente",`
    <div class="mas"><img src="${BASE}mascotte.webp" alt="Mascotte di Autoscuola Valenti"><div><b>Allenati con noi</b><small>Schede nuove ogni volta, firmate Autoscuola Valenti.</small></div></div>
    <button class="glass card c14" data-a="prof">${PF?`<b style="display:flex;gap:7px;align-items:center">${esc(PF.nick)} ${CHK(PF.st==="ok")}</b><small>${stTxt(PF)}</small>`:`<b>Crea il tuo profilo (senza e-mail)</b><small>Nome, cognome e un soprannome: ti servono per classifica e sfide con gli altri. I quiz li fai anche senza.</small>`}</button>
    <div class="seg">${Object.keys(LICS).map(k=>`<button data-l="${k}" class="${k===LIC?"on":""}">${LICS[k].s}</button>`).join("")}</div>
    <button class="glass card c14 big" data-a="exam" style="margin-top:12px"><b>Simulazione d'esame</b><small>${EN()} domande nuove · ${examT()/60} minuti · si passa con al massimo ${PASSL()} errori${ex.length?` · promosso ${pas} volte su ${ex.length}`:""}</small></button>
    <p class="note" style="margin-top:8px"><b>Schede di oggi: ${used()} su ${DAILY}</b> · ${left>0?`te ne restano ${left}, sempre diverse`:"per oggi hai finito, torna domani"}.</p>
    <button class="glass card c14" data-a="mine"><b>Scheda su misura</b><small>${EN()} domande scelte sui tuoi punti deboli e sui tuoi errori. Solo per te: niente punti, niente classifica.</small></button>
    <div class="g2"><button class="glass card c14" data-a="topics"><b>Per argomento</b><small>${Q.c.length} capitoli</small></button>
    <button class="glass card c14" data-a="errs"><b>I miei errori</b><small>${ne?ne+" da ripassare":"nessuno, per ora"}</small></button></div>
    ${TTS?`<button class="glass card c14" data-a="auto"><b>Audio: ${m.auto?"leggo io le domande":"spento"}</b><small>${m.auto?"Ogni domanda viene letta ad alta voce. Tocca per spegnere.":"Con il pulsante dell'altoparlante ascolti ogni domanda. Tocca qui per farle leggere da sole."}</small></button>`:""}
    <button class="glass card c14" data-a="chal"><b>Sfide</b><small>4 formati. Contro un amico (link), contro un avversario a caso o contro un bot se non c'è nessuno.</small></button>
    <button class="glass card c14" data-a="board"><b>Classifica dei ragazzi</b><small>Tre modi di vincere: punti della settimana, serie senza errori, sfide vinte.</small></button>
    <div class="glass card c14"><b>Bonus “0 errori”</b><small>5 simulazioni di fila con 0 errori (almeno 4 minuti l'una) e ritiri un premio in segreteria.</small>
      <div class="bar"><i style="width:${z*20}%"></i></div><div class="qh"><span>${z} su 5</span><span>${claimOk?"":"serve il profilo con la spunta gialla"}</span></div>
      ${z>=5&&claimOk?`<button class="bt" data-a="claim">Ritira il codice</button>`:""}${m.bonus.length?`<button class="bt g" data-a="codes">I miei codici (${m.bonus.length})</button>`:""}</div>
    ${DEMO?`<p class="note"><b>Versione di prova.</b> Classifica, sfide e segreteria usano ragazzi di esempio: i dati restano solo su questo telefono.</p>`:""}<p class="note">Banca dati ministeriale ${Q.v} (${Q.d.length.toLocaleString("it-IT")} domande vero/falso, fonte ${lic().src}). Potrebbe non coincidere con quella in vigore oggi: per l'esame fidati della tua autoscuola.</p>`,b=>{
    b.querySelectorAll("[data-l]").forEach(el=>el.onclick=()=>{const m=mem();m.lic=LIC=el.dataset.l;memW(m);need(home)});
    b.querySelectorAll("[data-a]").forEach(el=>el.onclick=()=>({exam:startExam,mine:startMine,topics,errs,chal:()=>sfide(),board:()=>board(),prof:()=>profilo(home),claim,codes,auto:()=>{const m=mem();m.auto=!m.auto;memW(m);if(m.auto)say("Audio acceso");home()}})[el.dataset.a]());
  });
}
const quiz=()=>start(home);
window.dd14=quiz;

/* ---------- per argomento / errori ---------- */
function topics(){
  const n={};Q.d.forEach(r=>n[r[0]]=(n[r[0]]||0)+1);
  open("Per argomento",Q.c.map((c,i)=>`<button class="glass card c14" data-c="${i}"><b>${c}</b><small>${n[i]} domande · 20 nuove ogni volta</small></button>`).join("")+`<button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=home;b.querySelectorAll("[data-c]").forEach(el=>el.onclick=()=>startTopic(+el.dataset.c));
  });
}
function errs(){
  const m=mem(),ids=Object.keys(m.errs[LIC]).map(Number).filter(i=>Q.d[i]);
  if(!ids.length)return open("I miei errori",`<div class="glass card c14"><b>Nessun errore da ripassare</b><small>Le domande sbagliate nelle schede compaiono qui, finché non le azzecchi.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
  run({mode:"err",ids:pick(Math.min(20,ids.length),null,ids)});
}

/* ---------- il motore delle domande ---------- */
function run(cfg){
  stop();hush();const ids=cfg.ids,ans=[],t0=Date.now(),auto=mem().auto&&!cfg.per;let i=0,qt=0,locked=false;
  const total=cfg.time||0,per=cfg.per||0,study=cfg.mode==="topic"||cfg.mode==="err"||cfg.mode==="mine";
  const finish=()=>{stop();hush();end(cfg,ans,Math.round((Date.now()-t0)/1000),Date.now()-t0)};
  const ttl=cfg.title||({exam:"Simulazione d'esame",topic:"Argomento",err:"I miei errori",mine:"Scheda su misura"})[cfg.mode]||"Quiz";
  const show=()=>{
    if(i>=ids.length)return finish();
    const r=Q.d[ids[i]];locked=false;qt=Date.now();
    open(ttl,`
      <div class="qh"><span>${cfg.mode==="ch"&&(total||cfg.surv)?"Domanda "+(i+1):"Domanda "+(i+1)+" di "+ids.length}</span><span id="tm"></span></div><div class="bar"><i style="width:${total?0:i/ids.length*100}%"></i></div>
      ${cfg.bot?`<span class="bot">🤖 ${cfg.bot.name}: <b id="bs">0</b></span>`:""}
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
      if(cfg.bot){const bs=ov.querySelector("#bs"),n=Date.now()-t0;if(bs)bs.textContent=cfg.bot.ev.filter(x=>x.t<=n&&x.ok).length}
      if(total){const l=Math.max(0,total-Math.round((Date.now()-t0)/1000));e.textContent=Math.floor(l/60)+":"+pad(l%60);if(!l){stop();return finish()}}
      else if(per){const l=Math.max(0,per-Math.floor((Date.now()-qt)/1000));e.textContent=l+" s";if(!l&&!locked)answer(null)}};
    f();tmr=setInterval(f,250);
  };
  const answer=(v,b)=>{
    if(locked)return;locked=true;hush();const r=Q.d[ids[i]],okk=v===r[2];ans.push(v);
    if(study||per){
      if(per)stop();
      const bb=ov.querySelector(".vf");if(bb){bb.querySelectorAll("button").forEach(x=>{x.disabled=true;if(+x.dataset.v===r[2])x.classList.add("ok");else if(v!==null&&+x.dataset.v===v)x.classList.add("no")})}
      if(per){setTimeout(()=>{if(cfg.surv&&!okk)return finish();i++;show()},650);return}
      stop();
      const fb=ov.querySelector("#fb");fb.innerHTML=`<div class="fb"><b>${okk?"Giusto.":"Sbagliato."}</b> La risposta è <b>${r[2]?"Vero":"Falso"}</b>.</div><button class="bt" id="nx">${i+1<ids.length?"Avanti":"Fine"}</button>`;
      fb.querySelector("#nx").onclick=()=>{i++;show()};
    }else{i++;show()}
    try{navigator.vibrate&&navigator.vibrate(okk?8:[10,30,10])}catch(e){}
  };
  show();
}


/* ---------- Drivy: il robottino che commenta la scheda (regole sue, niente servizi esterni, niente chiavi) ---------- */
const BOT=mood=>`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="30" y="3" width="4" height="9" rx="2" fill="#12294F"/><circle cx="32" cy="4" r="4" fill="#FFC800"/><rect x="10" y="12" width="44" height="34" rx="12" fill="#12294F"/><rect x="15" y="18" width="34" height="20" rx="8" fill="#fff"/><circle cx="25" cy="28" r="${mood==="up"?4.2:3.4}" fill="#12294F"/><circle cx="39" cy="28" r="${mood==="up"?4.2:3.4}" fill="#12294F"/>${mood==="up"?'<path d="M25 35q7 6 14 0" stroke="#12294F" stroke-width="2.4" fill="none" stroke-linecap="round"/>':mood==="down"?'<path d="M26 36q6-4 12 0" stroke="#12294F" stroke-width="2.4" fill="none" stroke-linecap="round"/>':'<path d="M26 35h12" stroke="#12294F" stroke-width="2.4" stroke-linecap="round"/>'}<rect x="6" y="24" width="5" height="10" rx="2.5" fill="#FFC800"/><rect x="53" y="24" width="5" height="10" rx="2.5" fill="#FFC800"/><rect x="20" y="48" width="24" height="12" rx="6" fill="#12294F"/><circle cx="32" cy="54" r="2.6" fill="#FFC800"/></svg>`;
const ABS=/\b(sempre|mai|soltanto|solo|esclusivamente|tutti|tutte|nessun[oa]?|ogni|qualsiasi|unic[oa])\b/i;
function coach(cfg,ids,ans,wrong,secs,prevEx){
  if(cfg.mode==="ch")return"";
  const n=ids.length,e=wrong.length,lim=PASSL(),ex=cfg.mode==="exam";
  const byC={};wrong.forEach(i=>{const c=Q.d[i][0];byC[c]=(byC[c]||0)+1});
  const tot={};ids.forEach(i=>{const c=Q.d[i][0];tot[c]=(tot[c]||0)+1});
  const worst=Object.keys(byC).map(Number).sort((a,b)=>byC[b]-byC[a]||a-b).filter(c=>byC[c]>=(e>=6?2:1)).slice(0,3);
  const cs=mem().cs[LIC]||{};
  const hist=Object.keys(cs).map(Number).filter(c=>cs[c][0]>=8&&cs[c][1]/cs[c][0]>=.35&&!worst.includes(c)).sort((a,b)=>cs[b][1]/cs[b][0]-cs[a][1]/cs[a][0]).slice(0,2);
  const tips=[];
  /* 1. com'è andata */
  let head,mood="ok";
  if(e===0){head="Zero errori. Perfetta!";mood="up";tips.push("Per il bonus serve farlo cinque volte di fila, con calma: leggi bene ogni frase anche quando ti sembra facile.")}
  else if(ex&&e<=lim){head=`Promosso, con ${e} ${e===1?"errore":"errori"}`;mood="up";tips.push(`All'esame vero ti bocciano dal ${lim+1}° errore: te ne restano ${lim-e} di scorta, ma non contarci. Sistema i punti qui sotto.`)}
  else if(ex){head=`Ti mancavano ${e-lim} ${e-lim===1?"errore":"errori"} per passare`;mood="down"}
  else if(e<=Math.ceil(n*.1)){head="Bel lavoro, quasi tutto giusto";mood="up"}
  else{head=`${e} errori su ${n}`;mood=e>n*.3?"down":"ok"}
  /* 2. dove */
  if(worst.length)tips.push(`I punti deboli di questa scheda: <b>${worst.map(c=>`${Q.c[c]} (${byC[c]} su ${tot[c]})`).join(", ")}</b>.`);
  if(hist.length)tips.push(`Anche nelle schede passate sbagli spesso: <b>${hist.map(c=>Q.c[c]).join(", ")}</b>.`);
  /* 3. come sbagli */
  const wA=wrong.filter(i=>ABS.test(Q.d[i][1])).length,wN=wrong.filter(i=>/\d/.test(Q.d[i][1])).length;
  const wT=wrong.filter(i=>Q.d[i][2]===1).length,wF=e-wT;
  if(e>=4&&wT/e>=.7)tips.push("Hai sbagliato soprattutto frasi <b>Vere</b>: rispondi Falso troppo in fretta. Se la frase è una regola normale, di solito è vera.");
  else if(e>=4&&wF/e>=.7)tips.push("Hai sbagliato soprattutto frasi <b>False</b>: ti fidi troppo delle frasi che suonano bene. Cerca la parola che le rende false.");
  if(wA>=2)tips.push(`In ${wA} errori c'erano parole come <i>sempre, mai, solo, tutti</i>. Spesso rendono la frase falsa, ma non sempre: chiediti se esiste un'eccezione.`);
  if(wN>=2)tips.push(`In ${wN} errori c'erano numeri (distanze, limiti, tempi). Quelli si ripassano a memoria, uno per uno.`);
  if(n>=10&&secs/n<4&&e>(ex?lim:Math.ceil(n*.1)))tips.push(`Sei andato a ${Math.round(secs/n*10)/10} secondi a domanda: troppo veloce. Rileggi la frase fino alla fine prima di rispondere.`);
  /* 4. andamento */
  if(prevEx&&ex){const d=prevEx.e-e;tips.push(d>0?`Rispetto all'ultima simulazione hai ${d} ${d===1?"errore":"errori"} in meno. Si vede il miglioramento.`:d<0?`Nell'ultima simulazione avevi ${prevEx.e} errori: stavolta è andata peggio, capita. Ripassa gli argomenti qui sotto.`:`Stesso risultato dell'ultima simulazione (${e}). Per salire serve lavorare sui punti deboli.`)}
  if(!tips.length)tips.push("Continua così: una scheda nuova al giorno basta, l'importante è la costanza.");
  const btn=worst.concat(hist).slice(0,3);
  return `<div class="glass card c14"><div class="rob">${BOT(mood)}<div class="rbb"><b>Drivy · ${head}</b>L'ho guardata io. Ecco cosa farei.</div></div>
    <ul class="rt">${tips.map(t=>`<li>${t}</li>`).join("")}</ul>
    ${btn.length&&used()<DAILY?`<div class="rc">${btn.map(c=>`<button data-rc="${c}">Allenati: ${esc(Q.c[c])}</button>`).join("")}</div>`:""}
    <p class="note">Drivy non è un'intelligenza artificiale vera: conta e confronta i tuoi errori con delle regole, direttamente sul tuo telefono. Non invia niente a nessuno.</p></div>`;
}

/* ---------- fine di una prova ---------- */
function end(cfg,ans,secs,ms){
  const ids=cfg.ids,wrong=[];let right=0;
  ans.forEach((v,k)=>{if(v===Q.d[ids[k]][2])right++;else wrong.push(ids[k])});
  if(cfg.mode!=="ch")while(ans.length<ids.length){wrong.push(ids[ans.length]);ans.push(null)}
  if(cfg.mode==="ch"){if(cfg.onEnd)cfg.onEnd({right,ms,secs});return}
  const m=mem(),E=m.errs[LIC],e=wrong.length,prevEx=cfg.mode==="exam"?m.ex.filter(x=>(x.l||"B")===LIC).slice(-1)[0]:null;
  wrong.forEach(i=>E[i]=(E[i]||0)+1);
  ids.forEach(i=>{if(!wrong.includes(i)&&E[i]&&(cfg.mode==="err"||cfg.mode==="mine"))delete E[i]});
  const cs=m.cs[LIC];ids.forEach((id,k)=>{const c=Q.d[id][0];cs[c]=cs[c]||[0,0];cs[c][0]++;if(ans[k]!==Q.d[id][2])cs[c][1]++});
  if(cfg.mode==="exam"){
    m.ex.push({t:Date.now(),e,s:secs,l:LIC,n:ids.length});m.ex=m.ex.slice(-60);m.z=(e===0&&secs>=240)?(m.z||0)+1:0;
    if(online()&&TK()&&PF&&!PF.banned)T(sb().rpc("qp_exam_log",{p_tok:TK(),p_errors:Math.min(30,Math.round(e*30/ids.length)),p_secs:Math.min(1500,secs),p_lic:LIC}),6000).then(r=>{if(r&&r.error&&/basta|presto/.test(r.error.message))toast(r.error.message)},()=>{});
  }
  memW(m);
  const passed=cfg.mode==="exam"?e<=PASSL():null,left=DAILY-used();
  open("Risultato",`${passed||e===0?MAS():""}${passed!==null?`<div class="res" style="color:${passed?"#2FB45A":"#E5484D"}">${passed?"Promosso":"Bocciato"}</div><p style="text-align:center;margin:6px 0 0"><b>${e}</b> ${e===1?"errore":"errori"} su ${ids.length} · ${Math.floor(secs/60)} min ${secs%60} s</p>`:`<div class="res">${right}/${ids.length}</div><p style="text-align:center;margin:6px 0 0">risposte giuste</p>`}
    ${cfg.mode==="exam"&&e===0&&secs<240?`<p class="note">0 errori, ma in meno di 4 minuti: per il bonus non vale, prenditi il tempo di leggere.</p>`:""}
    ${cfg.mode==="exam"&&e===0&&secs>=240?`<p class="note">0 errori: ${Math.min(m.z,5)} su 5 per il bonus.</p>`:""}
    ${coach(cfg,ids,ans,wrong,secs,prevEx)}
    ${cfg.mode==="mine"&&cfg.weak&&cfg.weak.length?`<p class="note">Questa scheda puntava su: ${cfg.weak.map(c=>Q.c[c]).join(", ")}.</p>`:""}
    <p class="note">Schede di oggi: ${used()} su ${DAILY}${left>0?"":" · per oggi hai finito"}.</p>
    ${wrong.length?`<div class="glass card c14"><b>Da rivedere (${wrong.length})</b>${wrong.map(i=>{const r=Q.d[i];return `<div class="rl">${r[3]?`<img src="${BASE}i/${r[3]}.png" alt="" style="display:block;max-height:90px;max-width:100%;background:#fff;border-radius:8px;padding:4px;margin-bottom:6px">`:""}${r[1]}<br><em>Era: ${r[2]?"Vero":"Falso"}</em></div>`}).join("")}</div>`:""}
    ${cfg.mode!=="err"&&left>0?`<button class="bt" id="ag">${cfg.mode==="mine"?"Un'altra su misura":"Un'altra scheda nuova"}</button>`:""}<button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
    b.querySelector("#hm").onclick=home;
    b.querySelectorAll("[data-rc]").forEach(el=>el.onclick=()=>startTopic(+el.dataset.rc));
    const ag=b.querySelector("#ag");if(ag)ag.onclick=()=>cfg.mode==="exam"?startExam():cfg.mode==="mine"?startMine():startTopic(cfg.c);
  });
}

/* ---------- bonus ---------- */
function claim(){
  if(!online()||!TK())return toast("Il premio funziona nella versione online, con il profilo");
  T(sb().rpc("qp_bonus_claim",{p_tok:TK()})).then(({data,error})=>{
    if(error)return toast(errMsg(error));
    const m=mem();m.bonus.push({c:data,t:Date.now()});m.z=0;memW(m);codes(data);
  },e=>toast(errMsg(e)));
}
function codes(last){
  const m=mem();
  open("Bonus 0 errori",`${last?`<div class="glass card c14"><b>Complimenti!</b><small>Mostra questo codice in segreteria per ritirare il premio.</small><div class="code">${last}</div></div>`:""}
    <div class="glass card c14"><b>I tuoi codici</b>${m.bonus.slice().reverse().map(x=>`<div class="rl"><b>${x.c}</b> · ${new Date(x.t).toLocaleDateString("it-IT")}</div>`).join("")||"<small>Nessuno</small>"}</div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
}

/* ---------- profilo: nome e cognome (li vede solo la segreteria), soprannome (lo vedono tutti), allievo sì/no ---------- */
const INFO=`<div class="glass card c14"><b>Cosa salviamo</b><small>Nome e cognome: li vede solo la segreteria dell'autoscuola, per capire se sei un allievo. Soprannome: lo vedono tutti, scegline uno che non dica chi sei. I tuoi risultati. Niente e-mail, niente telefono. Il codice personale serve a rientrare da un altro telefono: non darlo a nessuno. Puoi cancellare tutto quando vuoi da questa schermata. Chi ha meno di 14 anni deve avere il permesso di un genitore.</small></div>`;
function profilo(back){
  const bk=typeof back==="function"?back:home;
  if(!online())return open("Profilo",`<div class="glass card c14"><b>Il profilo è nella versione online</b><small>Da qui puoi fare tutti i quiz e giocare contro il bot. Classifica e sfide con gli altri si fanno dal link ufficiale.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=bk);
  if(PF)return profiloView(bk);
  let alu=null;
  open("Crea il profilo",`<div class="glass card c14"><b>Senza e-mail, in un minuto</b><small>I quiz li fai anche senza profilo. Il profilo serve per classifica, sfide e per dire all'autoscuola che sei un allievo.</small></div>
    <label>Nome</label><input id="fn" maxlength="30" autocomplete="off" placeholder="Il tuo nome vero">
    <label>Cognome</label><input id="ln" maxlength="30" autocomplete="off" placeholder="Il tuo cognome vero">
    <label>Soprannome (lo vedono tutti, da 3 a 16 caratteri: lettere, numeri, punto, trattino)</label><input id="nk" maxlength="16" autocomplete="off" autocapitalize="off" placeholder="es. Pilota77">
    <label>Sei allievo dell'Autoscuola Valenti?</label>
    <div class="seg" id="al"><button data-y="1">Sì</button><button data-y="0">No</button></div>
    <p class="note" id="alt">Se dici sì, la segreteria controlla e ti dà la spunta gialla in classifica. Chi dice sì senza esserlo viene respinto.</p>
    <label class="chk"><input type="checkbox" id="ag"><span>Ho almeno 14 anni, oppure un genitore sa che uso l'app e ha letto qui sotto cosa salviamo.</span></label>
    ${INFO}
    <button class="bt" id="go">Crea il profilo</button><button class="bt g" id="rs">Ho già un codice personale</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=bk;b.querySelector("#rs").onclick=()=>ripristina(bk);
    b.querySelectorAll("#al button").forEach(el=>el.onclick=()=>{alu=el.dataset.y==="1";b.querySelectorAll("#al button").forEach(x=>x.classList.toggle("on",x===el))});
    b.querySelector("#go").onclick=()=>{
      const f=b.querySelector("#fn").value.trim(),l=b.querySelector("#ln").value.trim(),n=b.querySelector("#nk").value.trim();
      if(f.length<2||l.length<2)return toast("Scrivi nome e cognome");
      if(!/^[A-Za-z0-9._-]{3,16}$/.test(n))return toast("Soprannome da 3 a 16 caratteri: lettere, numeri, punto, trattino");
      if(profane(n))return toast("Scegli un altro soprannome");
      if(alu===null)return toast("Dicci se sei allievo dell'autoscuola: sì o no");
      if(!b.querySelector("#ag").checked)return toast("Serve la spunta sull'età o sul permesso");
      const tk=newTK(),btn=b.querySelector("#go");btn.disabled=true;
      T(sb().rpc("qp_register",{p_tok:tk,p_first:f,p_last:l,p_nick:n,p_claim:alu})).then(({data,error})=>{
        btn.disabled=false;if(error)return toast(errMsg(error));
        LW(NS+"tk",tk);const m=mem();m.nick=n;memW(m);
        pfLoad(()=>open("Profilo creato",`<div class="glass card c14 big"><b>Benvenuto, ${esc(n)}!</b><small>${data&&data.st==="pending"?"La segreteria controlla che sei allievo: appena conferma compare la spunta gialla.":data&&data.st==="ok"?"Sei già riconosciuto come allievo: spunta gialla attiva.":"Sei in classifica con la spunta grigia."}</small></div>
          <div class="glass card c14"><b>Il tuo codice personale</b><small>Scrivilo da qualche parte: se cambi telefono ti serve per rientrare. Lo trovi anche nel tuo profilo.</small><div class="code s">${tk}</div></div><button class="bt" id="ok">Avanti</button>`,bb=>bb.querySelector("#ok").onclick=bk));
      },e=>{btn.disabled=false;toast(errMsg(e))});
    };
  });
}
function ripristina(bk){
  open("Rientra con il codice",`<div class="glass card c14"><b>Hai già un profilo?</b><small>Scrivi il codice personale che ti avevamo dato quando l'hai creato.</small></div><input id="cd" maxlength="40" autocomplete="off" autocapitalize="off" placeholder="codice di 24 caratteri"><button class="bt" id="go">Rientra</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=()=>profilo(bk);
    b.querySelector("#go").onclick=()=>{const c=b.querySelector("#cd").value.trim().toLowerCase();if(c.length<20)return toast("Il codice è di 24 caratteri");
      T(sb().rpc("qp_me",{p_tok:c})).then(({data})=>{if(!data)return toast("Non trovo nessun profilo con questo codice");LW(NS+"tk",c);PF=data;toast("Bentornato "+data.nick);bk()},e=>toast(errMsg(e)))};
  });
}
function profiloView(bk){
  open("Il mio profilo",`<div class="glass card c14 big"><b style="display:flex;gap:7px;align-items:center">${esc(PF.nick)} ${CHK(PF.st==="ok")}</b><small>${stTxt(PF)}</small></div>
    <div class="glass card c14"><b>Cambia soprannome</b><small>Una volta al giorno.</small><input id="nk" maxlength="16" value="${esc(PF.nick)}" autocomplete="off" autocapitalize="off"><button class="bt" id="cn">Salva</button></div>
    <div class="glass card c14"><b>Il mio codice personale</b><small>Serve per rientrare da un altro telefono. Non darlo a nessuno.</small><div class="code s" id="cdv">••••••••••••••••••••••••</div><button class="bt g" id="sh">Mostra il codice</button></div>
    ${INFO}
    <button class="bt g" id="dl" style="color:#E5484D">Cancella il mio profilo</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=bk;
    b.querySelector("#sh").onclick=()=>{b.querySelector("#cdv").textContent=TK();b.querySelector("#sh").remove()};
    b.querySelector("#cn").onclick=()=>{const n=b.querySelector("#nk").value.trim();if(n===PF.nick)return toast("È già il tuo soprannome");
      T(sb().rpc("qp_nick",{p_tok:TK(),p_nick:n})).then(({data,error})=>{if(error)return toast(errMsg(error));PF.nick=data;const m=mem();m.nick=data;memW(m);toast("Fatto");profiloView(bk)},e=>toast(errMsg(e)))};
    b.querySelector("#dl").onclick=()=>{if(!confirm("Cancello nome, cognome, soprannome e tutti i risultati dal server? Non si torna indietro."))return;
      T(sb().rpc("qp_delete",{p_tok:TK()})).then(({error})=>{if(error)return toast(errMsg(error));LW(NS+"tk",null);PF=null;toast("Profilo cancellato");bk()},e=>toast(errMsg(e)))};
  });
}
/* serve il profilo: se manca, lo si crea e poi si prosegue */
const needPF=next=>{if(PF&&!PF.banned)return next();if(PF&&PF.banned)return open("Sospeso",`<div class="glass card c14"><b>Sei sospeso per qualche giorno</b><small>Hai usato parole offensive. Finita la sospensione torni in classifica e nelle sfide.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);profilo(()=>PF?next():home())};

/* ---------- sfide: amico (link), avversario a caso, bot ---------- */
const rid=f=>{const a=new Uint8Array(9);crypto.getRandomValues(a);return lic().code+f+[...a].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("")};
const urlOf=id=>location.origin+location.pathname+"?sfida="+id;
const waShare=(id,txt)=>"https://wa.me/?text="+encodeURIComponent(txt+"\n"+urlOf(id));
const wins=(a,am,b,bm)=>a>b||(a===b&&am<bm);
function botSim(f,lv){
  const L=LV[lv],F=FM[f],ev=[];let t=0,ok=0;
  for(let i=0;i<F.N;i++){
    let th=(f==="l"?2000+Math.random()*3000:f==="t"?2200+Math.random()*3800:3500+Math.random()*7000)*L.k;
    th=Math.min(th,F.per?F.per*1000-500:th);t+=th;if(f==="t"&&t>60000)break;
    const good=Math.random()<L.a;ev.push({t:Math.round(t),ok:good});if(good)ok++;if(F.surv&&!good)break;
  }
  return{name:L.n,ev,score:Math.min(40,ok),ms:f==="t"?60000:Math.max(1000,Math.min(600000,Math.round(t)))};
}
function chRun(f,seed,bot,onEnd){
  const F=FM[f];
  run({mode:"ch",fmt:f,title:"Sfida · "+F.n,per:F.per,time:F.tot,surv:F.surv,bot,ids:pick(F.N,seed),onEnd:r=>onEnd({right:Math.min(40,r.right),ms:f==="t"?60000:Math.max(1000,Math.min(600000,r.ms))})});
}
let SF="c";
function sfide(){
  open("Sfide",`<div class="seg">${Object.keys(FM).map(k=>`<button data-f="${k}" class="${k===SF?"on":""}">${FM[k].n}</button>`).join("")}</div>
    <p class="note" style="margin-top:10px"><b>${FM[SF].n}</b>: ${FM[SF].d}. Stesse domande per tutti e due, vince chi ne azzecca di più (a pari merito, chi è più veloce).</p>
    <button class="glass card c14 big" data-a="rand"><b>Contro un avversario a caso</b><small>Cerco un ragazzo vero. Se non c'è nessuno giochi contro un bot, e la tua partita resta aperta per chi arriva dopo.</small></button>
    <button class="glass card c14" data-a="friend"><b>Contro un amico</b><small>Giochi tu, poi mandi il link su WhatsApp. Il tuo amico non deve iscriversi.</small></button>
    <button class="glass card c14" data-a="bot"><b>Contro il bot</b><small>Tre livelli: facile, medio, difficile. Si gioca anche senza internet e senza profilo.</small></button>
    <button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=home;
    b.querySelectorAll("[data-f]").forEach(el=>el.onclick=()=>{SF=el.dataset.f;sfide()});
    b.querySelectorAll("[data-a]").forEach(el=>el.onclick=()=>({rand:()=>online()?needPF(()=>casuale(SF)):botMenu(SF,true),friend:()=>amico(SF),bot:()=>botMenu(SF,false)})[el.dataset.a]());
  });
}
function botMenu(f,after){
  open("Contro il bot · "+FM[f].n,`${after?`<div class="glass card c14"><b>Le sfide con gli altri sono nella versione online</b><small>Intanto puoi allenarti contro il bot.</small></div>`:""}
    ${Object.keys(LV).map(k=>`<button class="glass card c14" data-lv="${k}"><b>${LV[k].n}</b><small>${k==="facile"?"Sbaglia spesso e risponde piano.":k==="medio"?"Come un ragazzo che ha studiato un po'.":"Veloce e quasi sempre giusto."}</small></button>`).join("")}<button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=()=>sfide();b.querySelectorAll("[data-lv]").forEach(el=>el.onclick=()=>vsBot(f,el.dataset.lv,false));
  });
}
function vsBot(f,lv,post){
  const seed=Math.floor(Math.random()*2147483647),bot=botSim(f,lv);
  chRun(f,seed,bot,r=>{
    const w=wins(r.right,r.ms,bot.score,bot.ms),d=r.right===bot.score&&r.ms===bot.ms;
    let posted="";
    if(post&&online()&&TK()&&PF&&!PF.banned){
      const id=rid(f);T(sb().rpc("qch_new",{p_id:id,p_seed:seed,p_tok:TK(),p_nick:PF.nick,p_score:r.right,p_ms:r.ms,p_open:true}),6000).catch(()=>{});
      posted=`<p class="note">Nessun ragazzo vero era online: la tua partita resta aperta. Se qualcuno la accetta e perde, la vittoria conta in classifica.</p>`;
    }
    open("Sfida finita",`<div class="res" style="color:${d?"inherit":w?"#2FB45A":"#E5484D"}">${d?"Pareggio":w?"Hai vinto!":"Ha vinto il bot"}</div>
      <div class="glass card c14"><div class="rk"><span class="n">1</span><b>Tu</b><span>${sc(f,r.right)} · ${Math.round(r.ms/1000)} s</span></div><div class="rk"><span class="n">🤖</span><b>${bot.name}</b><span>${sc(f,bot.score)} · ${Math.round(bot.ms/1000)} s</span></div></div>${posted}
      <button class="bt" id="rv">Rivincita</button><button class="bt g" id="ch">Altre sfide</button><button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
      b.querySelector("#rv").onclick=()=>vsBot(f,lv,false);b.querySelector("#ch").onclick=()=>sfide();b.querySelector("#hm").onclick=home});
  });
}
function casuale(f){
  open("Cerco un avversario",`<div class="glass card c14"><b>Cerco un avversario…</b><small>Un attimo.</small></div>`);
  T(sb().rpc("qch_find",{p_tok:TK(),p_lic:LIC,p_fmt:f}),7000).then(({data})=>{
    if(!data)return vsBot(f,"medio",true);
    open("Avversario trovato",`<div class="glass card c14 big"><b style="display:flex;gap:7px;align-items:center">${esc(data.nick)} ${CHK(data.y)}</b><small>Ha fatto ${sc(f,data.score)} in ${Math.round(data.ms/1000)} secondi. Stesse domande: riesci a fare meglio?</small></div><button class="bt" id="go">Accetto la sfida</button><button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=()=>sfide();
      b.querySelector("#go").onclick=()=>chRun(f,data.seed,null,r=>{
        T(sb().rpc("qch_play",{p_id:data.id,p_tok:TK(),p_nick:PF.nick,p_score:r.right,p_ms:r.ms})).then(({error})=>{if(error)toast(errMsg(error));chShow(data.id,r,false)},e=>{toast(errMsg(e));chShow(data.id,r,false)});
      });
    });
  },()=>vsBot(f,"medio",false));
}
function nickAsk(m,ok){
  if(PF&&!PF.banned)return ok(PF.nick);
  open("Come ti chiami?",`<div class="glass card c14"><b>Scegli un soprannome</b><small>Gli altri vedono solo questo. Non scrivere il tuo cognome.</small></div><input id="nk" maxlength="20" value="${esc(m.nick)}" placeholder="es. Pilota77" autocomplete="off"><button class="bt" id="go">Inizia</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=()=>sfide();
    b.querySelector("#go").onclick=()=>{const nk=b.querySelector("#nk").value.trim();if(nk.length<2)return toast("Scegli un soprannome");if(profane(nk))return toast("Scegli un altro soprannome");m.nick=nk;memW(m);ok(nk)};
  });
}
function amico(f){
  if(!online())return open("Sfida",`<div class="glass card c14"><b>Le sfide con gli amici sono nella versione online</b><small>Apri l'app dal link ufficiale. Qui puoi allenarti contro il bot.</small></div><button class="bt" id="bt">Contro il bot</button><button class="bt g" id="bk">Indietro</button>`,b=>{b.querySelector("#bk").onclick=()=>sfide();b.querySelector("#bt").onclick=()=>botMenu(f,false)});
  const m=mem(),seed=Math.floor(Math.random()*2147483647),id=rid(f);
  nickAsk(m,nk=>chRun(f,seed,null,r=>{
    T(sb().rpc("qch_new",{p_id:id,p_seed:seed,p_tok:TK(),p_nick:nk,p_score:r.right,p_ms:r.ms,p_open:false})).then(({error})=>{
      if(error)return open("Sfida",`<div class="glass card c14"><b>Non sono riuscito a creare la sfida</b><small>${esc(errMsg(error))}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=()=>sfide());
      chShow(id,r,true);
    },e=>toast(errMsg(e)));
  }));
}
function chShow(id,mine,fresh_){
  const f=id[1];
  T(sb().rpc("qch_get",{p_id:id})).then(({data,error})=>{
    if(error||!data)return open("Sfida",`<div class="glass card c14"><b>Sfida non trovata</b><small>Il link potrebbe essere sbagliato.</small></div><button class="bt g" id="bk">Chiudi</button>`,b=>b.querySelector("#bk").onclick=home);
    const pl=data.plays.slice().sort((a,b)=>b.score-a.score||a.ms-b.ms);
    open("Sfida · "+FM[f].n,`${mine?`<div class="res">${sc(f,mine.right)}</div><p style="text-align:center;margin:6px 0 0">${fresh_?"Ora manda la sfida a un amico":"Ecco com'è andata"}</p>`:""}
      <div class="glass card c14"><b>Classifica di questa sfida</b>${pl.map((p,k)=>`<div class="rk"><span class="n">${k+1}</span><b>${esc(p.nick)}</b>${CHK(p.y)}<span>${sc(f,p.score)} · ${Math.round(p.ms/1000)} s</span></div>`).join("")}</div>
      <a class="bt" target="_blank" rel="noopener" href="${waShare(id,"Ti sfido al quiz patente! "+FM[f].n+": "+FM[f].d+". Vediamo chi va meglio.")}">Manda su WhatsApp</a>
      <button class="bt g" id="rf">Aggiorna</button><button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
      b.querySelector("#rf").onclick=()=>chShow(id,mine,false);b.querySelector("#hm").onclick=()=>start(home);
    });
  },e=>toast(errMsg(e)));
}
/* chi apre il link di una sfida */
function incoming(id){
  LIC=byCode(id[0]);const f=id[1];
  pfLoad(()=>need(()=>{
    if(!online())return home();
    T(sb().rpc("qch_get",{p_id:id})).then(({data,error})=>{
      if(error||!data||!data.plays.length)return open("Sfida",`<div class="glass card c14"><b>Sfida non trovata</b><small>Il link potrebbe essere sbagliato o scaduto.</small></div><button class="bt" id="bk">Vai ai quiz</button>`,b=>b.querySelector("#bk").onclick=home);
      const p0=data.plays[0],m=mem();
      open("Sei stato sfidato!",`<div class="glass card c14 big"><b style="display:flex;gap:7px;align-items:center">${esc(p0.nick)} ${CHK(p0.y)}</b><small>${FM[f].n}: ha fatto ${sc(f,p0.score)}. Stesse domande. Riesci a fare meglio? Non serve iscriversi.</small></div><button class="bt" id="go">Accetto la sfida</button><button class="bt g" id="bk">Vai ai quiz</button>`,b=>{
        b.querySelector("#bk").onclick=home;
        b.querySelector("#go").onclick=()=>nickAsk(m,nk=>chRun(f,data.seed,null,r=>{
          T(sb().rpc("qch_play",{p_id:id,p_tok:TK(),p_nick:nk,p_score:r.right,p_ms:r.ms})).then(({error})=>{if(error)toast(errMsg(error));chShow(id,r,false)},e=>{toast(errMsg(e));chShow(id,r,false)});
        }));
      });
    },e=>toast(errMsg(e)));
  }));
}

/* ---------- classifica dei ragazzi: soprannome, spunta gialla/grigia, tre modi di vincere ---------- */
const KINDS={punti:["Punti","Simulazioni (30 meno gli errori, almeno 2 minuti) e sfide degli ultimi 7 giorni. Ogni parolaccia toglie 10 punti.","pt"],serie:["Serie","Simulazioni di fila con 0 errori (almeno 4 minuti l'una).","di fila"],sfide:["Sfide","Sfide vinte contro ragazzi veri negli ultimi 7 giorni (i bot non contano).","vinte"]};
function board(kind){
  kind=kind||"punti";
  const back=`<button class="bt g" id="bk">Indietro</button>`;
  if(!online())return open("Classifica dei ragazzi",`<div class="glass card c14"><b>La classifica è nella versione online</b></div>${back}`,b=>b.querySelector("#bk").onclick=home);
  T(sb().rpc("qp_board",{p_tok:TK()||"",p_kind:kind})).then(({data,error})=>{
    const top=(data&&data.top)||[],me_=data&&data.me;
    open("Classifica dei ragazzi",`
      <div class="seg">${Object.keys(KINDS).map(k=>`<button data-k="${k}" class="${k===kind?"on":""}">${KINDS[k][0]}</button>`).join("")}</div>
      <p class="note" style="margin-top:10px">${KINDS[kind][1]}</p>
      <div class="glass card c14">${top.length?top.map(r=>`<div class="rk"><span class="n">${r.rk}</span><b style="${PF&&r.nick===PF.nick?"color:#B8860B":""}">${esc(r.nick)}</b>${CHK(r.y)}<span>${r.v} <small style="font-weight:600;color:var(--muted)">${KINDS[kind][2]}</small></span>${PF&&r.nick!==PF.nick?`<button class="fl" data-fl="${esc(r.nick)}" title="Segnala" aria-label="Segnala ${esc(r.nick)}">⚑</button>`:""}</div>`).join(""):`<b>${error?"Errore":"Ancora nessuno"}</b><small>${error?esc(errMsg(error)):"Fai una simulazione d'esame e sei il primo."}</small>`}</div>
      <p class="note">${PF?(me_?`Tu sei <b>n° ${me_.rk}</b> con ${me_.v} ${KINDS[kind][2]}.`:"Tu non sei ancora in questa classifica."):"Per comparire in classifica crea il profilo (senza e-mail)."}</p>
      <p class="note" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${CHK(true)} allievo dell'Autoscuola Valenti &nbsp; ${CHK(false)} altri</p>
      <p class="note">Si vedono solo i soprannomi. Chi scrive parolacce perde punti e viene sospeso. Il simbolo ⚑ segnala un soprannome o un comportamento scorretto alla segreteria. I punti li manda l'app di chi gioca: è un gioco, non una prova ufficiale.</p>
      ${PF?"":`<button class="bt" id="cp">Crea il profilo</button>`}${back}`,b=>{
      b.querySelector("#bk").onclick=home;const cp=b.querySelector("#cp");if(cp)cp.onclick=()=>profilo(()=>board(kind));
      b.querySelectorAll("[data-k]").forEach(el=>el.onclick=()=>board(el.dataset.k));
      b.querySelectorAll("[data-fl]").forEach(el=>el.onclick=()=>{if(!confirm("Segnalo “"+el.dataset.fl+"” alla segreteria?"))return;
        T(sb().rpc("qp_report",{p_tok:TK(),p_nick:el.dataset.fl})).then(({error})=>toast(error?errMsg(error):"Segnalato, grazie. La segreteria controlla."),e=>toast(errMsg(e)))});
    });
  },e=>open("Classifica dei ragazzi",`<div class="glass card c14"><b>Non riesco a caricarla</b><small>${esc(errMsg(e))}</small></div>${back}`,b=>b.querySelector("#bk").onclick=home));
}

/* ---------- Gestione: premi, ragazzi del quiz, radar scadenze ---------- */
const mgr=()=>{try{const u=me();return u&&(u.role==="titolare"||u.role==="segreteria")}catch(e){return false}};
let pendN=null;
function gestione(){
  open("Quiz, scadenze e premi",`
    <button class="glass card c14 big" data-a="rag"><b>Ragazzi del quiz</b><small>${pendN?`<b style="display:inline">${pendN}</b> da confermare come allievi. `:""}Conferma chi è davvero allievo, guarda le segnalazioni, sospendi chi scrive parolacce.</small></button>
    <button class="glass card c14" data-a="radar"><b>Radar scadenze patenti</b><small>Chi deve rinnovare nei prossimi 30 giorni, con il messaggio WhatsApp già pronto.</small></button>
    <button class="glass card c14" data-a="premi"><b>Premi “0 errori”</b><small>Controlla e consegna il codice di un allievo.</small></button>`,b=>{
    b.querySelector('[data-a="rag"]').onclick=()=>ragazzi(pendN?"pending":"all");b.querySelector('[data-a="radar"]').onclick=()=>radar("30");b.querySelector('[data-a="premi"]').onclick=premi;
  });
}
function ragazzi(f){
  open("Ragazzi del quiz",`<div class="glass card c14"><b>Carico…</b></div>`);
  T(sb().rpc("qp_staff_list",{p_filter:f})).then(({data,error})=>{
    if(error)return open("Ragazzi del quiz",`<div class="glass card c14"><b>Errore</b><small>${esc(errMsg(error))}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=gestione);
    const L=data||[];if(f==="pending")pendN=L.length;
    const chip=p=>p.banned?`<span class="chip r">sospeso</span>`:p.st==="ok"?`<span class="chip y">allievo</span>`:p.st==="pending"?`<span class="chip">da confermare</span>`:p.st==="no"?`<span class="chip">non allievo</span>`:"";
    open("Ragazzi del quiz",`<div class="seg"><button data-f="pending" class="${f==="pending"?"on":""}">Da confermare</button><button data-f="flag" class="${f==="flag"?"on":""}">Segnalati</button><button data-f="all" class="${f==="all"?"on":""}">Tutti</button></div>
      <div class="glass card c14">${L.length?L.map(p=>`<div class="rw"><div class="m"><b>${esc(p.first)} ${esc(p.last)}</b><small style="color:var(--muted)">${esc(p.nick)} · ${new Date(p.at).toLocaleDateString("it-IT")}</small><div>${chip(p)}${p.reports?` <span class="chip r">${p.reports} segnalaz.</span>`:""}${p.strikes?` <span class="chip r">${p.strikes} parolacce</span>`:""}</div></div>
        ${p.st==="pending"?`<button data-s="${p.id}" data-x="accept" title="È allievo">✓</button><button data-s="${p.id}" data-x="reject" title="Non è allievo">×</button>`:""}
        ${p.banned?`<button data-s="${p.id}" data-x="unban">Riammetti</button>`:`<button data-s="${p.id}" data-x="ban" title="Sospendi e azzera i punti">Ban</button>`}</div>`).join(""):`<b>Nessuno</b><small>${f==="pending"?"Nessun ragazzo aspetta la conferma.":f==="flag"?"Nessuna segnalazione.":"Ancora nessun profilo."}</small>`}</div>
      <p class="note">Nome e cognome li vedi solo tu. In classifica gli altri vedono solo il soprannome. “Ban” toglie i punti della settimana e nasconde il ragazzo da classifica e sfide.</p><button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=gestione;b.querySelectorAll("[data-f]").forEach(el=>el.onclick=()=>ragazzi(el.dataset.f));
      b.querySelectorAll("[data-s]").forEach(el=>el.onclick=()=>{if(el.dataset.x==="ban"&&!confirm("Sospendo questo ragazzo e azzero i punti della settimana?"))return;
        T(sb().rpc("qp_staff_set",{p_id:el.dataset.s,p_action:el.dataset.x})).then(({error})=>{if(error)return toast(errMsg(error));toast("Fatto");ragazzi(f)},e=>toast(errMsg(e)))});
    });
  },e=>toast(errMsg(e)));
}
function premi(){
  open("Premi “0 errori”",`<label>Codice dell'allievo</label><input id="cd" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="8 caratteri"><button class="bt" id="ck">Controlla</button><div id="out"></div><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=gestione;
    b.querySelector("#ck").onclick=()=>{
      const c=b.querySelector("#cd").value.trim().toUpperCase();if(c.length!==8)return toast("Il codice è di 8 caratteri");
      T(sb().rpc("qp_bonus_check",{p_code:c})).then(({data,error})=>{
        const o=b.querySelector("#out");
        if(error||!data)return o.innerHTML=`<div class="glass card c14"><b>Codice non valido</b><small>${error?esc(errMsg(error)):"Non esiste, o non è di questa autoscuola."}</small></div>`;
        const pf=(data.proof||[]).map(p=>`${new Date(p.at).toLocaleDateString("it-IT")} · ${Math.round(p.secs/60)} min · ${p.errors} errori`).join("<br>");
        o.innerHTML=`<div class="glass card c14"><b>${esc(data.name)}</b><small>Codice del ${new Date(data.at).toLocaleDateString("it-IT")}${data.redeemed?` · <b>già consegnato il ${new Date(data.redeemed).toLocaleDateString("it-IT")}</b>`:""}</small><div class="note">${pf}</div>${data.redeemed?"":`<button class="bt" id="rd">Consegna premio</button>`}</div>`;
        const rd=o.querySelector("#rd");if(rd)rd.onclick=()=>T(sb().rpc("qp_bonus_redeem",{p_code:c})).then(({data:ok,error:e2})=>{toast(ok?"Premio consegnato":(e2?errMsg(e2):"Non si può consegnare"));if(ok)premi()});
      },e=>toast(errMsg(e)));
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
const CARD=`<button class="glass card hubask" style="margin-top:12px" data-d14="e"><span class="hubic" style="background:#12294F;color:#FFD60A">${ICN}</span><div class="grow" style="text-align:left"><b>Quiz patente</b><div class="note">Schede nuove ogni volta, sfide con amici e bot, classifica. Senza e-mail.</div></div></button>`;
const SCARD=(n,p)=>`<button class="glass card hubask" style="margin-top:12px" data-d14="s"><span class="hubic" style="background:#12294F;color:#FFD60A">${ICN}</span><div class="grow" style="text-align:left"><b>Quiz, scadenze e premi</b><div class="note">${scNote(n,p)}</div></div></button>`;
const scNote=(n,p)=>[p?`<b>${p}</b> ragazzi da confermare`:"",n?`<b>${n}</b> patenti scadono entro 30 giorni`:""].filter(Boolean).join(" · ")||"Ragazzi del quiz, radar rinnovi e premi “0 errori”.";
let radN=null,radT=0;
function enh(){
  if(typeof DD_GEST!=="undefined"){
    const u=(()=>{try{return me()}catch(e){return null}})();
    if(u&&mgr()&&online()&&typeof V!=="undefined"&&V.tab==="home"){
      const w=document.querySelector(".main .wrap")||document.querySelector(".main");
      if(w&&!w.querySelector('[data-d14="s"]')){
        w.insertAdjacentHTML("afterbegin",SCARD(radN||0,pendN||0));
        if(Date.now()-radT>60000){radT=Date.now();const lim=new Date();lim.setDate(lim.getDate()+30);
          const upd=()=>{const c=document.querySelector('[data-d14="s"] .note');if(c)c.innerHTML=scNote(radN,pendN)};
          sb().from("dd_renew").select("id",{count:"exact",head:true}).eq("done",false).lte("expires",iso(lim)).then(({count})=>{radN=count||0;upd()},()=>{});
          T(sb().rpc("qp_staff_list",{p_filter:"pending"}),6000).then(({data})=>{pendN=(data||[]).length;upd()},()=>{})}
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
/* ---------- all'ingresso: "Voglio fare i quiz" apre direttamente i quiz, senza account né e-mail ---------- */
if(typeof DD_GEST==="undefined"){
  const _av14=authView;
  authView=function(){
    _av14();
    if(R.step!=="role"||R.grp==="work")return;
    const g=document.querySelector('[data-r="ospite"]');if(!g||document.querySelector('[data-r="_quiz"]'))return;
    g.insertAdjacentHTML("afterend",`<button class="role glass" data-r="_quiz"><div class="ic">${IC.book}</div><div><b>Voglio fare i quiz</b><span>Subito, senza account e senza e-mail</span></div></button>`);
    document.querySelector('[data-r="_quiz"]').onclick=e=>{e.stopPropagation();start(home)};
  };
}
let tm=0;
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{enh()}catch(e){console.warn("d14",e)}},90)}).observe(document.body,{childList:true,subtree:true});
/* link di una sfida, o ?quiz */
try{
  const P=new URLSearchParams(location.search),id=P.get("sfida");
  if(typeof DD_GEST==="undefined"){
    if(id&&/^[bmqpc][clts][a-z0-9]{6,10}$/.test(id))setTimeout(()=>incoming(id),700);
    else if(P.has("quiz"))setTimeout(()=>start(home),700);
  }
}catch(e){}
})()}
