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
  const streakOf=days=>{let c=0,dt=new Date(),k=iso(dt);if(!days.includes(k)){dt.setDate(dt.getDate()-1);k=iso(dt)}while(days.includes(k)){c++;dt.setDate(dt.getDate()-1);k=iso(dt)}return c};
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
    if(n==="qp_me")return ok(d.pf&&a.p_tok===d.tk?{nick:d.pf.nick,st:d.pf.st,first:d.pf.first,banned:false,show:d.pf.show!==false,share:d.pf.share!==false,xp:d.pf.xp||0,streak:streakOf(d.pf.days||[]),week:d.pf.week||0}:null);
    if(n==="qp_settings"){if(!d.pf)return ko("prima crea il profilo");if(a.p_show!=null)d.pf.show=!!a.p_show;if(a.p_share!=null)d.pf.share=!!a.p_share;sv(d);return ok({show:d.pf.show!==false,share:d.pf.share!==false})}
    if(n==="qp_xp_log"){if(!d.pf)return ko("non autorizzato");const nn=Math.max(1,Math.min(70,a.p_n||1)),e=Math.max(0,Math.min(a.p_errors||0,nn)),s_=Math.max(0,a.p_secs||0);
      if(s_<nn*2)return ok({xp:0,fast:true,total:d.pf.xp||0,streak:streakOf(d.pf.days||[])});
      const lim=a.p_lic==="CM"||a.p_lic==="CP"?7:3,base=nn-e,bonus=a.p_kind==="exam"&&e<=lim?(e===0&&s_>=240?25:10):0,t=iso(new Date());d.pf.days=d.pf.days||[];const first_=d.pf.days.includes(t)?0:5;
      if(!d.pf.days.includes(t))d.pf.days.push(t);const gain=base+bonus+first_;d.pf.xp=(d.pf.xp||0)+gain;d.pf.week=(d.pf.week||0)+gain;sv(d);
      return ok({xp:gain,base,bonus,first:first_,total:d.pf.xp,streak:streakOf(d.pf.days)})}
    if(n==="qp_register"){if(profane(a.p_nick))return ko("scegli un altro soprannome");if(d.staff.some(x=>x.nick.toLowerCase()===a.p_nick.toLowerCase()))return ko("soprannome già preso");
      d.tk=a.p_tok;d.pf={nick:a.p_nick,first:a.p_first,st:a.p_claim?"pending":"none",show:a.p_show!==false,share:a.p_share!==false,xp:0,week:0,days:[]};if(a.p_claim)d.staff.unshift({id:"me",first:a.p_first,last:a.p_last,nick:a.p_nick,st:"pending",banned:false,strikes:0,reports:0});sv(d);return ok({nick:a.p_nick,st:d.pf.st})}
    if(n==="qp_nick"){if(profane(a.p_nick))return ko("scegli un altro soprannome");d.pf.nick=a.p_nick;sv(d);return ok(a.p_nick)}
    if(n==="qp_delete"){d.pf=null;d.tk="";d.staff=d.staff.filter(x=>x.id!=="me");sv(d);return ok(null)}
    if(n==="qp_exam_log"||n==="qp_strike"||n==="qp_report")return ok(null);
    if(n==="qp_board"){const K=a.p_kind==="punti"?"settimana":a.p_kind==="serie"?"giorni":a.p_kind;
      const base=[["Luca.V",212,true],["MotoKing",180,false],["Sara_P",150,true],["Giuly_07",96,true],["Pilota77",64,false]],f=K==="giorni"?x=>Math.max(1,Math.round(x/40)):K==="sempre"?x=>x*5:K==="sfide"?x=>Math.round(x/50):x=>x;
      const mine=!d.pf?0:K==="settimana"?(d.pf.week||0):K==="giorni"?streakOf(d.pf.days||[]):K==="sempre"?(d.pf.xp||0):0;
      const L=base.map(x=>({nick:x[0],v:f(x[1]),y:x[2],lv:lvOf(x[1]*(K==="sempre"?5:3)).n})).filter(x=>x.v>0);
      const hid=d.pf&&d.pf.show===false;if(d.pf&&!hid&&mine>0)L.push({nick:d.pf.nick,v:mine,y:d.pf.st==="ok",lv:lvOf(d.pf.xp||0).n});
      L.sort((x,y)=>y.v-x.v);L.forEach((x,i)=>x.rk=i+1);const mi=d.pf&&!hid?L.findIndex(x=>x.nick===d.pf.nick):-1;
      const me_=!d.pf?null:hid?{hidden:true,v:mine}:mi>=0?{rk:L[mi].rk,v:mine,up:mi>0?{nick:L[mi-1].nick,gap:L[mi-1].v-mine+1}:null}:null;
      return ok({kind:K,top:L.slice(0,5),me:me_,five:L[4]?L[4].v:null,n:L.length,prev:K==="settimana"?{nick:"Luca.V",v:230}:null,ends:3*86400+5*3600})}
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
    if(n==="qp_staff_stats"){const ex=[["Sara","Pellegrino","Sara_P",3.2,2,5,120],["Luca","Vitale","Luca.V",1.8,0,9,380]];
      return ok({school:{students:2,sharing:2,active7:2,schede7:14,exams:8,avg_err:2.4,pass_pct:75},list:ex.map((x,i)=>({id:"d"+i,first:x[0],last:x[1],nick:x[2],xp:x[6],streak:i+1,schede:x[5],s7:x[5]-2,w:x[6]/2|0,pw:i?190:240,at:new Date().toISOString(),ex:4,avg:x[3],best:x[4],pass:3}))})}
    if(n==="qfeed_send"){d.feed=d.feed||[];d.feed.unshift({id:d.feed.length+1,kind:a.p_kind,body:a.p_body,ctx:a.p_ctx,nick:d.pf?d.pf.nick:null,name:null,at:new Date().toISOString(),done:false});sv(d);return ok(null)}
    if(n==="qfeed_list")return ok((d.feed||[]).filter(x=>a.p_filter==="all"||!x.done));
    if(n==="qfeed_done"){const x=(d.feed||[]).find(y=>y.id===a.p_id);if(x){x.done=!!a.p_done;sv(d)}return ok(null)}
    if(n==="qad_log"){d.ad=d.ad||{};d.ad[a.p_kind]=(d.ad[a.p_kind]||0)+1;sv(d);return ok(null)}
    if(n==="qad_stats")return ok({days:a.p_days,counts:d.ad||{}});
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
#d14 .seg.fl button{flex:1 1 auto}#d14 .seg button.on{background:#12294F;color:#fff}
#d14 .rk i{font-style:normal;flex:none}
#d14 .chk{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:13.5px;line-height:1.35}#d14 .chk input{width:auto;margin:3px 0 0;flex:none}
#d14 .bot{margin-top:6px;font-size:13px;font-weight:800;color:#12294F;background:#FFC800;border-radius:10px;padding:5px 10px;display:inline-block}
#d14 textarea{font:inherit;font-size:14px;width:100%;box-sizing:border-box;min-height:84px;padding:10px;border-radius:12px;border:1.5px solid rgba(127,127,127,.3);background:transparent;color:var(--ink);margin-top:8px}
#d14 .vf button.sel{border-color:#12294F;background:#12294F;color:#fff}
#d14 .nv{display:flex;gap:8px;margin-top:14px}#d14 .nv button{flex:1;font:inherit;font-weight:800;font-size:14px;padding:12px 4px;border-radius:13px;border:0;background:rgba(127,127,127,.18);color:var(--ink);cursor:pointer}#d14 .nv button:disabled{opacity:.35}#d14 .nv .pri{background:#FFC800;color:#12294F}
#d14 .rg{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:12px}#d14 .rg button{font:inherit;font-weight:800;font-size:15px;padding:11px 0;border-radius:12px;border:2px solid transparent;cursor:pointer}
#d14 .rg .an{background:#12294F;color:#fff}#d14 .rg .un{background:transparent;color:#E5484D;border-color:#E5484D}
#d14 .figno{font-size:11.5px;color:var(--muted);text-align:center;margin:4px 0 0;display:block}
#d14 .lnk{display:block;background:none;border:0;color:var(--muted);text-decoration:underline;font:inherit;font-size:12.5px;cursor:pointer;padding:0;margin-top:12px}
#d14 .lvb{display:flex;gap:10px;align-items:center}#d14 .lvb .lv{flex:none;width:44px;height:44px;border-radius:50%;background:#FFC800;color:#12294F;font-weight:900;font-size:19px;display:flex;align-items:center;justify-content:center}
#d14 .xpn{font-size:34px;font-weight:900;color:#B8860B}
#d14 .sec{font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:20px 2px 0}
#d14 .pst{border-radius:22px;overflow:hidden;background:var(--card,rgba(127,127,127,.08));border:1px solid rgba(127,127,127,.2)}
#d14 .pst .hero{position:relative;height:196px;background:linear-gradient(180deg,#1F6FD1 0%,#52B6F2 42%,#FFD98A 72%,#FF9F57 100%);overflow:hidden}
#d14s{position:fixed;left:0;right:0;bottom:0;z-index:96;display:flex;align-items:center;gap:6px;padding:7px 8px calc(7px + env(safe-area-inset-bottom)) 12px;background:rgba(255,255,255,.93);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid rgba(127,127,127,.22);color:#0E2347;font-family:inherit}
html[data-theme=dark] #d14s{background:rgba(24,28,34,.94);color:#E8EEF8}
#d14s a{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-decoration:none;color:inherit}
#d14s img{width:32px;height:32px;border-radius:50%;flex:none}
#d14s span{display:block;min-width:0;line-height:1.2}#d14s b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#d14s small{display:block;font-size:11px;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#d14s em{font-style:normal;flex:none;font-weight:800;font-size:12px;background:#25D366;color:#fff;border-radius:14px;padding:6px 11px;display:flex;gap:5px;align-items:center}#d14s em svg{width:14px;height:14px}
#d14s button{flex:none;border:0;background:transparent;color:inherit;opacity:.55;font-size:20px;line-height:1;padding:6px 8px;cursor:pointer}
#d14.hasbar{padding-bottom:calc(68px + env(safe-area-inset-bottom))}
#d14 .vd{position:relative;background:#0b1b33;aspect-ratio:16/9}#d14 .vd video{width:100%;height:100%;display:block;object-fit:cover}
#d14 .vd .snd{position:absolute;right:10px;bottom:10px;border:0;border-radius:16px;padding:7px 12px;font:800 12px system-ui,sans-serif;background:rgba(10,25,50,.78);color:#fff;cursor:pointer}
#d14 .vd .tag{position:absolute;left:12px;top:12px;font-size:10.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#12294F;background:rgba(255,255,255,.86);padding:5px 9px;border-radius:12px;z-index:2}
#d14 .pst .hero.ph{height:230px;background:#1b3a63;cursor:pointer}
#d14 .pst .hero.ph img.s{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .9s ease}
#d14 .pst .hero.ph img.s.on{opacity:1}
#d14 .pst .hero.ph:after{content:"";position:absolute;left:0;right:0;bottom:0;height:90px;background:linear-gradient(180deg,transparent,rgba(8,25,55,.62))}
#d14 .pst .cap{position:absolute;left:14px;bottom:56px;right:110px;z-index:1;color:#fff;font-size:13px;font-weight:800;text-shadow:0 1px 6px rgba(0,0,0,.55)}
#d14 .pst .dts{position:absolute;right:14px;bottom:62px;z-index:1;display:flex;gap:5px}#d14 .pst .dts i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.5)}#d14 .pst .dts i.on{background:#fff}
#d14 .gal{display:flex;gap:8px;overflow-x:auto;margin:12px -2px 0;padding:2px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
#d14 .gal button{flex:none;width:112px;height:84px;border:0;padding:0;border-radius:12px;overflow:hidden;scroll-snap-align:start;cursor:pointer;background:#cfdcef}
#d14 .gal img{width:100%;height:100%;object-fit:cover;display:block}
#d14 .lbx{position:fixed;inset:0;z-index:99999;background:rgba(5,12,28,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;cursor:zoom-out}
#d14 .lbx img,.lbx img{max-width:100%;max-height:82vh;border-radius:12px;object-fit:contain}.lbx p{color:#fff;font:700 14px system-ui,sans-serif;margin:12px 0 0;text-align:center}
#d14 .pst .sun{position:absolute;left:50%;top:126px;width:84px;height:84px;margin-left:-42px;border-radius:50%;background:radial-gradient(circle,#FFF6C9 0%,#FFD25A 55%,rgba(255,170,60,0) 72%)}
#d14 .pst .wv{position:absolute;left:0;bottom:0;width:200%;height:78px}
#d14 .pst .wv.a{animation:pw 9s linear infinite}#d14 .pst .wv.b{animation:pw 6s linear infinite reverse;opacity:.9}
@keyframes pw{from{transform:translateX(0)}to{transform:translateX(-50%)}}
#d14 .pst .tag{position:absolute;left:12px;top:12px;font-size:10.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#12294F;background:rgba(255,255,255,.86);padding:5px 9px;border-radius:12px}
#d14 .pst .hl{position:absolute;left:0;right:0;top:44px;text-align:center;color:#fff;text-shadow:0 2px 10px rgba(0,40,100,.45)}
#d14 .pst .hl b{display:block;font-size:27px;line-height:1.05;font-weight:900}#d14 .pst .hl small{display:block;margin-top:6px;font-size:13px;font-weight:800;opacity:1}
#d14 .pst .lg{position:relative;width:92px;height:92px;border-radius:50%;margin:-46px auto 0;border:4px solid #fff;box-shadow:0 6px 18px rgba(0,30,80,.3);background:#000;display:block;z-index:2}
#d14 .pst .bd{padding:10px 16px 16px;text-align:center}
#d14 .pst h2{margin:6px 0 2px;font-size:22px}
#d14 .pst .ft{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0 4px;text-align:left}
#d14 .pst .ft div{display:flex;gap:9px;align-items:center;background:rgba(127,127,127,.1);border-radius:12px;padding:8px 10px;font-size:12.5px;font-weight:700;line-height:1.2}
#d14 .pst .ft svg{width:22px;height:22px;flex:none}
#d14 .pst .fl{margin:6px 0 0;font-size:14px;font-weight:800;min-height:20px;color:#1F6FD1}
#d14 .pst .sm{font-size:10.5px;line-height:1.4;color:var(--muted);margin:10px 0 0}
#d14 .wab{display:flex;gap:10px;align-items:center;justify-content:center;background:#25D366;color:#fff!important;text-decoration:none;font-weight:800;border-radius:16px;padding:14px;margin-top:12px;font-size:16px}
#d14 .wab svg{width:30px;height:30px;flex:none}
@media (prefers-reduced-motion:reduce){#d14 .pst .wv{animation:none}}
#d14 .spn{display:flex;gap:12px;align-items:center;margin-top:16px;padding:10px 12px;border-radius:16px;background:rgba(127,127,127,.1);border:1px solid rgba(127,127,127,.2);cursor:pointer;width:100%;font:inherit;color:var(--ink);text-align:left;box-sizing:border-box}
#d14 .spn img{width:46px;height:46px;border-radius:50%;flex:none}#d14 .spn img.pt{width:64px;height:46px;border-radius:10px;object-fit:cover;margin-left:auto}#d14 .spn b{display:block;font-size:14.5px}#d14 .spn small{display:block;color:var(--muted);font-size:12px;margin-top:2px;line-height:1.3}
#d14 .spn em{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
#d14 .adb{text-align:center;padding-top:24px}#d14 .adb img{width:150px;height:150px;border-radius:50%;display:block;margin-left:auto;margin-right:auto}#d14 .adb h2{margin:16px 0 4px;font-size:24px}
#d14 .tgl{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(127,127,127,.18);font-size:14px;line-height:1.35;margin-top:0;color:var(--ink)}#d14 .tgl input{width:auto;margin:3px 0 0;flex:none}
#d14 .kp{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#d14 .kp button{font:inherit;font-weight:800;font-size:13px;padding:9px 13px;border-radius:20px;border:2px solid rgba(127,127,127,.3);background:transparent;color:var(--ink);cursor:pointer}#d14 .kp button.on{background:#12294F;border-color:#12294F;color:#fff}
#d14 .stt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}#d14 .stt div{background:rgba(127,127,127,.1);border-radius:12px;padding:10px 12px}#d14 .stt b{font-size:22px;display:block}#d14 .stt small{display:block;font-size:12px;color:var(--muted);line-height:1.3}
#d14 summary{list-style:none}#d14 details small{margin-top:8px}
`;
document.head.appendChild(st);

/* ---------- finestra a tutto schermo ---------- */
let ov=null,tmr=0,SCR="",HP=false,SKIPPOP=false;
const stop=()=>{clearInterval(tmr);tmr=0};
/* indietro di UN passo (non tutto il giro): vale per la × in alto e per il tasto/gesto indietro del telefono */
function goBack(){
  if(!ov)return;
  if(SCR==="home")return close();
  if(SCR==="run"){if(!confirm("Esci dalla scheda? Le risposte di questa scheda si perdono."))return false;stop();hush();return home()}
  const b=ov.querySelector("#bk")||ov.querySelector("#hm");
  if(b)return b.click();
  close();   /* schermata di caricamento, senza altro dove tornare */
}
function open(title,html,after){
  rmStrip();SCR="";if(!ov){ov=document.createElement("div");ov.id="d14";document.body.appendChild(ov);try{history.pushState({d14:1},"");HP=true}catch(e){}}
  ov.innerHTML=`<div class="tp"><button class="x" aria-label="Indietro">×</button><b>${title}</b></div><div class="bd">${html}</div>`;
  ov.querySelector(".x").onclick=()=>goBack();ov.scrollTop=0;if(after)after(ov.querySelector(".bd"));
}
window.addEventListener("popstate",()=>{
  if(SKIPPOP){SKIPPOP=false;return}
  if(!ov)return;HP=false;
  if(SCR==="home"){close();return}
  try{history.pushState({d14:1},"");HP=true}catch(e){}   /* resto dentro: la prossima volta torno ancora di un passo */
  goBack();
});
function close(){rmStrip();if(HP){HP=false;SKIPPOP=true;setTimeout(()=>{SKIPPOP=false},600);try{history.back()}catch(e){SKIPPOP=false}}stop();hush();try{clearInterval(adT);adT=0;clearInterval(phT);phT=0}catch(e){}if(ov){ov.remove();ov=null}try{if(/[?&](sfida|quiz)=?/.test(location.search))history.replaceState(null,"",location.pathname)}catch(e){}}
const need=fn=>{
  open("Quiz patente",`<div class="glass card c14"><b>Carico le domande…</b></div>`);
  if(!LICS[LIC])LIC="B";
  load().then(fn).catch(()=>{
    open("Quiz patente",`<div class="glass card c14"><b>Non riesco a caricare le domande</b><small>Controlla la connessione e riprova.${LIC!=="B"?" Se continua, intanto puoi passare alla patente A / B.":""}</small></div><button class="bt" id="rt">Riprova</button>${LIC!=="B"?`<button class="bt g" id="tb">Passa alla patente A / B</button>`:""}`,b=>{
      b.querySelector("#rt").onclick=()=>need(fn);const t=b.querySelector("#tb");
      if(t)t.onclick=()=>{LIC="B";const m=mem();m.lic="B";memW(m);need(home)};
    });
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
const go=fn=>{if(!gate())return;bump();adBreak(fn)};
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
/* ---------- livelli, sponsor, feedback, pagina dell'autoscuola ---------- */
const LVN=["Pedone","Monopattino","Bici","Motorino","Scooter","Auto","Rally","Pilota","Campione","Leggenda"],LVT=[0,100,250,500,900,1500,2400,3800,6000,9500];
const lvOf=x=>{let n=0;LVT.forEach((t,k)=>{if(x>=t)n=k});const nx=n+1<LVT.length?LVT[n+1]:null;return{n:n+1,name:LVN[n],nx,pct:nx==null?100:Math.round((x-LVT[n])/(nx-LVT[n])*100)}};
const SPON={id:"eolo",name:"Le Stanze di Eolo",tag:"Casa vacanze a Marsala, a 500 metri dal mare",logo:BASE+"eolo.webp",phone:"3522771353",phoneTxt:"352 277 1353",mail:"lestanzedieolo@gmail.com",
  social:[] /* quando ci sono: [{n:"Instagram",u:"https://..."}] */,
  pts:["5 stanze con aria condizionata e angolo cottura","Giardino con area giochi per i bambini","Parcheggio privato dentro la struttura, compreso nel prezzo","A circa 500 metri dal mare"],
  photos:[["eolo-giardino-relax.webp","Il giardino, con zona relax"],["eolo-camera-1.webp","Camera matrimoniale"],["eolo-giardino-giochi.webp","Giardino con area giochi per i bambini"],["eolo-cucina.webp","Angolo cottura con ceramiche siciliane"],["eolo-camera-2.webp","Camera matrimoniale"],["eolo-camera-3.webp","Camera con due letti singoli"]],
  cin:"IT081011C2RSEIN515",cir:"19081011C214040"};
const EIC={
  ac:'<svg viewBox="0 0 24 24" fill="none" stroke="#1F6FD1" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/></svg>',
  cook:'<svg viewBox="0 0 24 24" fill="none" stroke="#E8741A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h20M9 5c0-1.5 1.5-1.5 1.5-3M14 5c0-1.5 1.5-1.5 1.5-3"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="none" stroke="#2E9E5B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M12 13v8M8 21h8"/></svg>',
  park:'<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" fill="#1F6FD1"/><path d="M9 18V6h4.2a3.4 3.4 0 0 1 0 6.8H9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  sea:'<svg viewBox="0 0 24 24" fill="none" stroke="#1F9BD1" stroke-width="2" stroke-linecap="round"><path d="M2 9c2.5-3 4.5-3 7 0s4.5 3 7 0 4-2.5 6-1M2 15c2.5-3 4.5-3 7 0s4.5 3 7 0 4-2.5 6-1"/></svg>',
  bbq:'<svg viewBox="0 0 24 24" fill="none" stroke="#D9531E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-1.5.6-2.4 1.4-3.2.3 1.1.9 1.6 1.6 1.6 0-2.5-.3-4.4 1-6.4z"/><path d="M8 21h8"/></svg>',
  shw:'<svg viewBox="0 0 24 24" fill="none" stroke="#1F9BD1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h8a4 4 0 0 1 4 4v1"/><path d="M13 9h6"/><path d="M14 13v1M17 13v1M20 13v1M15.5 17v1M18.5 17v1"/></svg>',
  bed:'<svg viewBox="0 0 24 24" fill="none" stroke="#7A4BC9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/></svg>',
  wa:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#fff"/><path fill="#25D366" d="M16.03 5.3a10.6 10.6 0 0 0-9.1 16.04L5.4 26.7l5.5-1.45a10.6 10.6 0 1 0 5.13-19.95zm0 1.9a8.7 8.7 0 1 1-4.5 16.15l-.35-.2-3.2.85.86-3.12-.22-.36A8.7 8.7 0 0 1 16.03 7.2z"/><path fill="#25D366" d="M12.3 10.9c.2-.45.45-.46.7-.47h.55c.2 0 .45.03.65.55l.9 2.2c.1.25.05.45-.1.65l-.55.65c-.15.18-.28.33-.1.65.45.8 1.2 1.7 2.5 2.35.45.22.7.2.95-.05l.9-1.05c.2-.25.45-.2.7-.1l2 1c.3.15.45.25.45.5 0 .6-.45 1.85-1.65 2.3-1 .4-2.25.3-3.9-.5a11.3 11.3 0 0 1-4.65-4.5c-.8-1.4-1.05-2.8-.1-3.95z"/></svg>'};
const FEAT=[["bed","5 stanze, 3 sul retro per la tranquillità"],["ac","Aria condizionata in ogni stanza"],["cook","Angolo cottura"],["play","Giardino con area giochi"],["park","Parcheggio privato, compreso nel prezzo"],["sea","A circa 500 metri dal mare"],["bbq","Barbecue in comune"],["shw","Docce calde all'aperto"]];
const HERO=()=>`<div class="hero ph" data-ph><span class="tag" style="z-index:2">Sponsor principale</span>${SPON.photos.map((f,i)=>`<img class="s${i?"":" on"}" src="${BASE+f[0]}" alt="${f[1]}" ${i?'loading="lazy"':""}>`).join("")}
  <div class="cap" id="phc">${SPON.photos[0][1]}</div><div class="dts">${SPON.photos.map((f,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div></div>
  <img class="lg" src="${SPON.logo}" alt="Logo di ${SPON.name}">`;
let phT=0;
function phStart(root,ms){
  const h=root.querySelector("[data-ph]");if(!h)return;clearInterval(phT);
  const im=[...h.querySelectorAll("img.s")],dt=[...h.querySelectorAll(".dts i")],cp=h.querySelector(".cap");let k=0;
  const go=n=>{im[k].classList.remove("on");dt[k].classList.remove("on");k=(n+im.length)%im.length;im[k].classList.add("on");dt[k].classList.add("on");if(cp)cp.textContent=SPON.photos[k][1]};
  h.onclick=()=>{go(k+1);clearInterval(phT);phT=setInterval(tk,ms||3600)};
  const tk=()=>{if(!document.body.contains(h)){clearInterval(phT);phT=0;return}go(k+1)};
  phT=setInterval(tk,ms||3600);
}
const POSTER=()=>`<div class="pst">${HERO()}<div class="bd"><h2>${SPON.name}</h2>
  <div class="note" style="margin:0">Casa vacanze · a 500 metri dal mare</div>
  <div class="ft">${FEAT.map(f=>`<div>${EIC[f[0]]}<span>${f[1]}</span></div>`).join("")}</div></div></div>`;
const SPON_ON=()=>{try{return /valenti/i.test(SINGLE.name)}catch(e){return false}};
const adLog=k=>{if(online())T(sb().rpc("qad_log",{p_kind:k,p_ad:SPON.id}),4000).catch(()=>{})};
const SPB=()=>SPON_ON()?`<button class="spn" data-a="spon"><img src="${SPON.logo}" alt="Logo di ${SPON.name}"><div><em>Sponsor principale</em><b>${SPON.name}</b><small>${SPON.tag}. Tocca per info.</small></div><img class="pt" src="${BASE+SPON.photos[Math.floor(Math.random()*SPON.photos.length)][0]}" alt="" loading="lazy"></button>`:"";
const waLink=()=>"https://wa.me/"+waOf(SPON.phone)+"?text="+encodeURIComponent("Buongiorno, vi scrivo dall'app dei quiz dell'Autoscuola Valenti. Vorrei informazioni su Le Stanze di Eolo.");
let STRIPX=false;
const rmStrip=()=>{const e=document.getElementById("d14s");if(e)e.remove();if(ov)ov.classList.remove("hasbar")};
/* striscia sottile in fondo: "Casa vacanze Le Stanze di Eolo · Info" -> apre WhatsApp. Mai durante le schede. Si può nascondere. */
function strip(){
  if(!SPON_ON()||STRIPX||!ov)return;rmStrip();
  const d=document.createElement("div");d.id="d14s";
  d.innerHTML=`<a href="${waLink()}" target="_blank" rel="noopener" aria-label="Le Stanze di Eolo: scrivi su WhatsApp"><img src="${SPON.logo}" alt=""><span><b>Casa vacanze Le Stanze di Eolo</b><small>A 500 metri dal mare · Marsala</small></span><em>${EIC.wa}Info</em></a><button aria-label="Nascondi">×</button>`;
  document.body.appendChild(d);ov.classList.add("hasbar");
  d.querySelector("a").addEventListener("click",()=>adLog("wa"));
  d.querySelector("button").onclick=()=>{STRIPX=true;rmStrip()};
  const m=mem(),a=m.ad||(m.ad={n:0,t:0,d:"",c:0,bt:0});
  if(Date.now()-(a.bt||0)>20*60e3){a.bt=Date.now();memW(m);adLog("banner")}
}
function spBanner(b){
  const el=b.querySelector('[data-a="spon"]');if(!el)return;
  el.onclick=()=>{adLog("open");sponsor(home)};
  const m=mem(),a=m.ad||(m.ad={n:0,t:0,d:"",c:0,bt:0});
  if(Date.now()-(a.bt||0)>20*60e3){a.bt=Date.now();memW(m);adLog("banner")}
}
function sponsor(back){
  const wa=waLink();
  open("Sponsor",`${POSTER()}
    <p class="note" style="text-align:center;margin:12px 0 0"><b>Prenotazioni aperte</b> · soggiorni da marzo</p>
    <div class="gal">${SPON.photos.map((f,i)=>`<button data-g="${i}" aria-label="${f[1]}"><img src="${BASE+f[0]}" alt="${f[1]}" loading="lazy"></button>`).join("")}</div>
    <a class="wab" data-k="wa" target="_blank" rel="noopener" href="${wa}">${EIC.wa}Prenota su WhatsApp</a>
    <a class="bt" data-k="call" href="tel:+39${SPON.phone}">Chiama ${SPON.phoneTxt}</a>
    <a class="bt g" data-k="mail" href="mailto:${SPON.mail}">Scrivi una e-mail</a>
    ${SPON.social.map(s=>`<a class="bt g" data-k="site" target="_blank" rel="noopener" href="${s.u}">${esc(s.n)}</a>`).join("")}
    <p class="note" style="font-size:11px">Pubblicità. CIN ${SPON.cin} · CIR ${SPON.cir}. Le Stanze di Eolo è la casa vacanze della famiglia dell'autoscuola.</p>
    <button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=()=>{clearInterval(phT);phT=0;back()};
    b.querySelectorAll("[data-k]").forEach(el=>el.addEventListener("click",()=>adLog(el.dataset.k)));
    phStart(b);
    b.querySelectorAll("[data-g]").forEach(el=>el.onclick=()=>{const f=SPON.photos[+el.dataset.g],d=document.createElement("div");d.className="lbx";
      d.innerHTML=`<img src="${BASE+f[0]}" alt="${f[1]}"><p>${f[1]}</p>`;d.onclick=()=>d.remove();(ov||document.body).appendChild(d)});
  });
}
/* pubblicità da 15 secondi: ogni tanto, tra una scheda e l'altra. Mai nelle sfide, mai a metà scheda. */
let adT=0;
function adBreak(fn){
  const m=mem(),a=m.ad||(m.ad={n:0,t:0,d:"",c:0,bt:0});
  if(a.d!==today()){a.d=today();a.c=0}
  a.n++;
  if(!SPON_ON()||a.n<3||a.c>=3||Date.now()-(a.t||0)<8*60e3){memW(m);return fn()}
  a.n=0;a.t=Date.now();a.c++;a.k=(a.k||0)+1;const VIDEO=a.k%2===0;memW(m);adLog("break");
  let s=15;
  open("Sponsor",`<div class="pst">${VIDEO?`<div class="vd"><span class="tag">Sponsor principale</span><video id="vv" src="${BASE}eolo-spot.mp4" poster="${BASE}eolo-spot.jpg" muted playsinline autoplay preload="auto"></video><button class="snd" id="sn">🔇 Audio</button></div><div class="bd"><h2>${SPON.name}</h2><div class="fl">Prenotazioni aperte · soggiorni da marzo</div></div>`:`${HERO()}<div class="bd"><h2>${SPON.name}</h2><div class="fl" id="fl">${FEAT[0][1]}</div></div>`}</div>
    <div class="bar" style="margin-top:22px"><i id="ab" style="width:0"></i></div>
    <button class="bt g" id="mo">Scopri di più</button><button class="bt" id="cn" disabled>Continua tra 15 s</button><button class="bt g" id="sk" style="display:none">Salta</button>
    <p class="note" style="text-align:center">Pubblicità. Succede ogni tanto, non a ogni scheda.</p>`,b=>{
    clearInterval(adT);const vv=b.querySelector("#vv");
    if(vv){const p=vv.play();if(p&&p.catch)p.catch(()=>{});
      vv.onerror=()=>{const w=b.querySelector(".vd");if(w){w.outerHTML=HERO();phStart(b,2800)}};
      const sn=b.querySelector("#sn");if(sn)sn.onclick=()=>{vv.muted=!vv.muted;sn.textContent=vv.muted?"🔇 Audio":"🔊 Audio";if(vv.paused)vv.play().catch(()=>{})}}
    else phStart(b,2800);
    const go_=why=>{clearInterval(adT);adT=0;clearInterval(phT);phT=0;if(vv)try{vv.pause()}catch(e){}if(why)adLog(why);fn()};
    b.querySelector("#mo").onclick=()=>{clearInterval(adT);adT=0;clearInterval(phT);phT=0;if(vv)try{vv.pause()}catch(e){}adLog("open");sponsor(fn)};
    b.querySelector("#cn").onclick=()=>go_();
    b.querySelector("#sk").onclick=()=>go_("skip");
    adT=setInterval(()=>{
      const cn=document.getElementById("cn");if(!cn){clearInterval(adT);adT=0;return}
      s--;const bar=document.getElementById("ab");if(bar)bar.style.width=((15-s)/15*100)+"%";const fl=document.getElementById("fl");if(fl)fl.textContent=FEAT[Math.min(FEAT.length-1,Math.floor((15-s)/(15/FEAT.length)))][1];
      if(s<=0){cn.disabled=false;cn.textContent="Continua";clearInterval(adT);adT=0;const sk=document.getElementById("sk");if(sk)sk.style.display="none"}
      else{cn.textContent="Continua tra "+s+" s";if(s<=9){const sk=document.getElementById("sk");if(sk)sk.style.display="block"}}
    },1000);
  });
}
/* il tuo parere: arriva a Riccardo (chi gestisce l'app) */
function feedback(back){
  const bk=typeof back==="function"?back:home;let kind="idea";
  if(!online())return open("Il tuo parere",`<div class="glass card c14"><b>Il parere si manda dalla versione online</b><small>Apri l'app dal link ufficiale.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=bk);
  const K={idea:"Un'idea",problema:"Qualcosa non va",domanda:"Una domanda",altro:"Altro"};
  open("Il tuo parere",`<div class="glass card c14"><b>Dimmi cosa ne pensi</b><small>Idee, errori, cose che non funzionano o che vorresti. Il messaggio arriva a chi gestisce l'app. ${PF?"Insieme al messaggio vedo il tuo soprannome.":"Senza profilo il messaggio è anonimo."} Non scrivere dati personali.</small></div>
    <div class="kp" id="kp">${Object.keys(K).map(k=>`<button data-k="${k}" class="${k===kind?"on":""}">${K[k]}</button>`).join("")}</div>
    <textarea id="tx" maxlength="800" placeholder="Scrivi qui…"></textarea><div class="qh"><span></span><span id="ct">0 / 800</span></div>
    <button class="bt" id="go">Invia</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=bk;
    b.querySelectorAll("#kp button").forEach(el=>el.onclick=()=>{kind=el.dataset.k;b.querySelectorAll("#kp button").forEach(x=>x.classList.toggle("on",x===el))});
    const tx=b.querySelector("#tx");tx.oninput=()=>b.querySelector("#ct").textContent=tx.value.length+" / 800";
    b.querySelector("#go").onclick=()=>{
      const t=tx.value.trim();if(t.length<3)return toast("Scrivi almeno qualche parola");
      if(profane(t))return toast("Niente parolacce, per favore");
      const btn=b.querySelector("#go");btn.disabled=true;
      T(sb().rpc("qfeed_send",{p_tok:TK()||"",p_kind:kind,p_body:t,p_ctx:LIC+" · "+(navigator.userAgent.indexOf("Mobi")>=0?"telefono":"computer")}),7000).then(({error})=>{
        if(error){btn.disabled=false;return toast(errMsg(error))}
        open("Il tuo parere",`<div class="glass card c14 big"><b>Grazie, è arrivato!</b><small>Lo leggo io. Se è un errore in una domanda o qualcosa che non va, lo sistemo.</small></div><button class="bt g" id="bk">Torna ai quiz</button>`,bb=>bb.querySelector("#bk").onclick=bk);
      },e=>{btn.disabled=false;toast(errMsg(e))});
    };
  });
}
function reportQ(id){
  if(!online())return toast("La segnalazione funziona nella versione online");
  const r=Q.d[id];if(!r||!confirm("Segnalo questa domanda come sbagliata o poco chiara?"))return;
  T(sb().rpc("qfeed_send",{p_tok:TK()||"",p_kind:"problema",p_body:("Domanda "+LICS[LIC].s+" n."+id+": "+r[1]).slice(0,780),p_ctx:LIC+"#"+id}),6000).then(({error})=>toast(error?errMsg(error):"Segnalata, grazie"),e=>toast(errMsg(e)));
}
function scuola(){
  const ph=String(SINGLE.phone||"").replace(/\s/g,"");
  open(SINGLE.name,`<div class="glass card c14 big"><b>${esc(SINGLE.name)}</b><small>${esc(SINGLE.city||"")}${SINGLE.hours?" · Segreteria "+esc(SINGLE.hours):""}</small></div>
    <p class="note">Per iscriverti, rinnovare la patente o avere informazioni, passa in sede o scrivici.</p>
    ${ph?`<a class="bt" href="tel:+39${ph}">Chiama la segreteria</a><a class="bt g" target="_blank" rel="noopener" href="https://wa.me/${waOf(ph)}">Scrivi su WhatsApp</a>`:""}
    ${SINGLE.site?`<a class="bt g" target="_blank" rel="noopener" href="${esc(SINGLE.site)}">Vai al sito dell'autoscuola</a>`:""}
    <button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
}
/* ---------- trofei, progressi, obiettivo del giorno, coriandoli, condividi ---------- */
const GOAL=3;
const TROS=[
 ["p1","🚀","Prima scheda","Hai fatto la tua prima scheda",(m,t)=>t.n>=1],
 ["a100","💯","100 risposte","Cento risposte date",(m,t)=>t.n>=100],
 ["a500","🏅","500 risposte","Cinquecento risposte date",(m,t)=>t.n>=500],
 ["pas","✅","Promosso","Una simulazione d'esame superata",(m,t)=>t.pas>=1],
 ["pas5","🏆","5 promozioni","Cinque simulazioni superate",(m,t)=>t.pas>=5],
 ["zero","🎯","Zero errori","Una simulazione senza errori",(m,t)=>t.zero>=1],
 ["s3","🔥","3 giorni di fila","Ti alleni da 3 giorni di fila",(m,t)=>t.st>=3],
 ["s7","⚡","7 giorni di fila","Una settimana intera",(m,t)=>t.st>=7],
 ["exp","🧭","Esploratore","Hai provato metà degli argomenti",(m,t)=>t.cat>=Math.ceil(Q.c.length/2)],
 ["pat","🪪","La tua patente","Hai creato la tua patente in 3D",(m,t)=>t.pat]
];
const streakL=m=>{const d=m.dl||[];let c=0,dt=new Date();if(!d.includes(iso(dt)))dt.setDate(dt.getDate()-1);while(d.includes(iso(dt))){c++;dt.setDate(dt.getDate()-1)}return c};
const tStats=m=>{const cs=m.cs[LIC]||{};let n=0,w=0,cat=0;Object.keys(cs).forEach(k=>{n+=cs[k][0];w+=cs[k][1];if(cs[k][0]>=3)cat++});
  const ex=m.ex.filter(x=>(x.l||"B")===LIC);
  return{n,w,cat,pas:ex.filter(x=>x.e<=PASSL()).length,zero:ex.filter(x=>x.e===0).length,st:Math.max(streakL(m),PF&&PF.streak||0),pat:!!LS(LCK)}};
function checkTro(m){m.tro=m.tro||{};const t=tStats(m),nw=[];TROS.forEach(r=>{if(!m.tro[r[0]]&&r[4](m,t)){m.tro[r[0]]=Date.now();nw.push(r)}});if(nw.length)memW(m);return nw}
const ring=(n,t)=>{const p=Math.min(1,n/t),r=26,c=2*Math.PI*r;return `<svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="${n} su ${t} schede oggi"><circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(127,127,127,.25)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${p>=1?"#2FB45A":"#FFC400"}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c*p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${n}/${t}</text></svg>`};
function party(){
  try{if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)return}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([40,60,40])}catch(e){}
  const w=document.createElement("div");w.className="d14cf";w.setAttribute("aria-hidden","true");const C=["#FFC400","#2FB45A","#4C8DFF","#FF5C8A","#9B6BFF"];
  for(let i=0;i<46;i++){const e=document.createElement("i");e.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;background:${C[i%5]};animation-delay:${(Math.random()*.5).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.4).toFixed(2)}s;--dx:${(Math.random()*160-80)|0}px`;w.appendChild(e)}
  document.body.appendChild(w);setTimeout(()=>w.remove(),3700);
}
const PGCSS=`#d14 .gl{display:flex;gap:12px;align-items:center;margin-top:8px}#d14 .gl svg{flex:none}
#d14 .pgs{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;gap:6px}#d14 .pgs b{font-size:24px;display:block}
#d14 .wk{display:flex;justify-content:space-between;margin-top:12px}#d14 .wk span{width:34px;text-align:center;font-size:11px}#d14 .wk i{display:block;width:26px;height:26px;margin:0 auto 3px;border-radius:50%;background:rgba(127,127,127,.22)}#d14 .wk i.on{background:#FFC400}
#d14 .tpr{margin-top:8px}#d14 .tpr .br{height:8px;border-radius:5px;background:rgba(127,127,127,.22);overflow:hidden;margin-top:7px}#d14 .tpr .br i{display:block;height:100%;border-radius:5px}
#d14 .tg .tc{opacity:.5;filter:grayscale(1);margin:0}#d14 .tg .tc.on{opacity:1;filter:none}#d14 .tg .tc .e{font-size:26px;display:block;margin-bottom:4px}
#d14 .trn{display:flex;gap:12px;align-items:center}#d14 .tri{font-size:30px}
.d14cf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2147483000}.d14cf i{position:absolute;top:-16px;width:8px;height:14px;border-radius:2px;animation:d14cff linear forwards}
@keyframes d14cff{to{transform:translate(var(--dx),108vh) rotate(720deg)}}`;
{const st=document.createElement("style");st.textContent=PGCSS;document.head.appendChild(st)}
function progress(bk){
  const m=mem(),t=tStats(m),cs=m.cs[LIC]||{},dl=m.dl||[],pc=t.n?Math.round(100*(t.n-t.w)/t.n):0,tro=m.tro||{};
  const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(iso(d))}
  const rows=Q.c.map((c,i)=>{const a=cs[i]||[0,0];return{c,i,a:a[0],p:a[0]?Math.round(100*(a[0]-a[1])/a[0]):null}}).sort((x,y)=>(x.p==null)-(y.p==null)||(x.p||0)-(y.p||0));
  const nT=TROS.filter(r=>tro[r[0]]).length;
  open("I tuoi progressi",`<div class="glass card c14 big"><div class="pgs"><div><b>${t.n}</b><small>risposte</small></div><div><b>${pc}%</b><small>giuste</small></div><div><b>${t.pas}</b><small>promosse</small></div></div>
    <div class="wk">${days.map(d=>`<span><i class="${dl.includes(d)?"on":""}"></i>${"DLMMGVS"[new Date(d+"T12:00:00").getDay()]}</span>`).join("")}</div>
    <small style="display:block;margin-top:8px">Ultimi 7 giorni: giallo = ti sei allenato.</small></div>
    <div class="sec">Per argomento</div>${t.n?"":`<p class="note">Fai la prima scheda e qui vedi come vai su ogni argomento.</p>`}
    ${rows.map(r=>`<button class="glass card c14 tpr" data-c="${r.i}"><b>${r.c}</b><small>${r.a?`${r.p}% giuste · ${r.a} ${r.a===1?"risposta":"risposte"}`:"non ancora provato"}</small><div class="br"><i style="width:${r.p||0}%;background:${r.p==null?"transparent":r.p>=80?"#2FB45A":r.p>=60?"#FFC400":"#E5484D"}"></i></div></button>`).join("")}
    <div class="sec">Trofei (${nT} su ${TROS.length})</div>
    <div class="g2 tg" style="margin-top:8px">${TROS.map(r=>`<div class="glass card c14 tc${tro[r[0]]?" on":""}"><span class="e">${tro[r[0]]?r[1]:"🔒"}</span><b>${r[2]}</b><small>${r[3]}</small></div>`).join("")}</div>
    <button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=bk;b.querySelectorAll("[data-c]").forEach(el=>el.onclick=()=>startTopic(+el.dataset.c));
  });
}

/* ---------- giro veloce con la mascotte: spiega cosa si può fare, si può saltare ---------- */
function tour(i){
  const m=mem();if(!m.tour){m.tour=1;memW(m)}
  const S=[
   {t:"Ciao, benvenuto!",x:["Qui ti alleni ai quiz della patente, gratis e senza e-mail.","Ti faccio fare un giro veloce: ci metti mezzo minuto e puoi saltarlo quando vuoi."]},
   {e:"📝",t:"Schede e simulazione",x:["Le schede sono quiz sempre nuovi: le scegli per argomento oppure miste.","La simulazione d'esame è come quella vera: 30 domande e il tempo che scorre."]},
   {e:"🎯",t:"Impari dai tuoi errori",x:["Le domande sbagliate restano in “I miei errori” finché non le sai.","La “scheda su misura” sceglie proprio i tuoi punti deboli, e a fine scheda ti dico cosa ripassare."]},
   {e:"⭐",t:"Punti, livelli e trofei",x:["Ogni risposta giusta dà punti e ti fa salire di livello.","Il cerchio in alto ti dice quante schede mancano all'obiettivo di oggi. Se vieni ogni giorno si accende la serie e sblocchi i trofei."]},
   {e:"🏆",t:"Classifica e premio",x:["In classifica si vedono solo i primi 5 della settimana.","Chi chiude la settimana in testa e ha la spunta gialla (allievo dell'autoscuola) può ricevere un premio.","Le sfide con gli amici sono solo un gioco: niente premi, ma sono divertenti."]},
   {e:"🪪",t:"E c'è anche questo",x:["Con l'audio ti leggo le domande ad alta voce.","Puoi creare la tua patente in 3D con nome e foto, per vedere come sarà: è solo una simulazione.","Nel tuo profilo scegli se comparire in classifica."]}
  ],c=S[i],last=i===S.length-1;
  open("Come funziona",`<div style="text-align:center">${i===0?`<img src="${BASE}mascotte.webp" alt="La mascotte di ${esc(SINGLE.name)}" style="width:170px;max-width:55%;display:block;margin:4px auto 0">`:`<div style="font-size:64px;line-height:1.15;margin-top:10px" aria-hidden="true">${c.e}</div>`}</div>
    <div class="glass card c14 big" style="margin-top:12px"><b style="font-size:20px">${c.t}</b>${c.x.map(t=>`<p style="margin:10px 0 0;line-height:1.45">${t}</p>`).join("")}</div>
    <div style="text-align:center;margin:12px 0 4px" aria-hidden="true">${S.map((_,j)=>`<span style="display:inline-block;width:8px;height:8px;border-radius:50%;margin:0 4px;background:${j===i?"#FFC400":"rgba(127,127,127,.35)"}"></span>`).join("")}</div>
    <button class="bt" id="nx">${last?"Iniziamo":"Avanti"}</button><button class="bt g" id="bk">${last?"Chiudi":"Salta"}</button>`,b=>{
    b.querySelector("#nx").onclick=()=>last?home():tour(i+1);b.querySelector("#bk").onclick=home;
  });
}

function home(){
  if(!mem().tour)return tour(0);
  const m=mem(),E=m.errs[LIC],ne=Object.keys(E).length,ex=m.ex.filter(x=>(x.l||"B")===LIC),pas=ex.filter(x=>x.e<=PASSL()).length;
  const z=Math.min(m.z||0,5),claimOk=PF&&PF.st==="ok"&&!PF.banned,left=DAILY-used();
  const px=PF?(PF.xp||0):0,lv=PF?lvOf(px):null;
  open("Quiz patente",`
    <div class="mas"><img src="${BASE}mascotte.webp" alt="Mascotte di Autoscuola Valenti"><div><b>Allenati con noi</b><small>Schede nuove ogni volta, firmate Autoscuola Valenti.</small></div></div>
    <button class="glass card c14" data-a="prof">${PF?`<div class="lvb"><div class="lv">${lv.n}</div><div style="flex:1;min-width:0"><b style="display:flex;gap:7px;align-items:center">${esc(PF.nick)} ${CHK(PF.st==="ok")}</b><small>${lv.name} · ${px} punti${PF.streak>1?` · 🔥 ${PF.streak} giorni di fila`:""}</small></div></div><div class="bar"><i style="width:${lv.pct}%"></i></div><small>${lv.nx?`Ti mancano ${lv.nx-px} punti al livello ${lv.n+1}: ${LVN[lv.n]}.`:"Livello massimo: sei una leggenda."}${PF.st==="ok"?"":" "+stTxt(PF)+"."}</small>`:`<b>Crea il tuo profilo (senza e-mail)</b><small>Ogni scheda ti dà punti: sali di livello ed entri in classifica, anche senza sfidare nessuno. I quiz li fai anche senza profilo.</small>`}</button>
    <div class="seg">${Object.keys(LICS).map(k=>`<button data-l="${k}" class="${k===LIC?"on":""}">${LICS[k].s}</button>`).join("")}</div>
    <button class="glass card c14 big" data-a="exam" style="margin-top:12px"><b>Simulazione d'esame</b><small>${EN()} domande nuove · ${examT()/60} minuti · si passa con al massimo ${PASSL()} errori${ex.length?` · promosso ${pas} volte su ${ex.length}`:""}</small></button>
    <div class="glass card c14 gl">${ring(Math.min(used(),GOAL),GOAL)}<div><b>${used()>=GOAL?"Obiettivo di oggi raggiunto":`Obiettivo di oggi: ${GOAL} schede`}</b><small>${Math.max(streakL(m),PF&&PF.streak||0)>0?`🔥 ${Math.max(streakL(m),PF&&PF.streak||0)} ${Math.max(streakL(m),PF&&PF.streak||0)===1?"giorno":"giorni"} di fila · `:""}${left>0?`te ne restano ${left} di oggi, sempre diverse`:"per oggi hai finito, torna domani"}.</small></div></div>
    <button class="glass card c14" data-a="mine"><b>Scheda su misura</b><small>${EN()} domande scelte sui tuoi punti deboli e sui tuoi errori. Conta anche questa per i punti.</small></button>
    <div class="g2"><button class="glass card c14" data-a="topics"><b>Per argomento</b><small>${Q.c.length} capitoli</small></button>
    <button class="glass card c14" data-a="errs"><b>I miei errori</b><small>${ne?ne+" da ripassare":"nessuno, per ora"}</small></button></div>
    ${TTS?`<button class="glass card c14" data-a="auto"><b>Audio: ${m.auto?"leggo io le domande":"spento"}</b><small>${m.auto?"Ogni domanda viene letta ad alta voce. Tocca per spegnere.":"Con il pulsante dell'altoparlante ascolti ogni domanda. Tocca qui per farle leggere da sole."}</small></button>`:""}
    <button class="glass card c14" data-a="prog"><b>I tuoi progressi e trofei</b><small>${TROS.filter(r=>(m.tro||{})[r[0]]).length} trofei su ${TROS.length} · come vai su ogni argomento</small></button>
    <button class="glass card c14" data-a="board"><b>Classifica dei ragazzi</b><small>${PF&&PF.show===false?"Hai scelto di non comparire: i tuoi punti restano privati.":`Conta solo il tuo punteggio: si vince anche senza sfide. ${PF?`Questa settimana hai ${PF.week||0} punti.`:"Si azzera ogni lunedì."}`}</small></button>
    <button class="glass card c14" data-a="chal"><b>Sfide</b><small>4 formati. Contro un amico (link), contro un avversario a caso o contro un bot se non c'è nessuno.</small></button>
    <div class="glass card c14"><b>Bonus “0 errori”</b><small>5 simulazioni di fila con 0 errori (almeno 4 minuti l'una) e ritiri un premio in segreteria.</small>
      <div class="bar"><i style="width:${z*20}%"></i></div><div class="qh"><span>${z} su 5</span><span>${claimOk?"":"serve il profilo con la spunta gialla"}</span></div>
      ${z>=5&&claimOk?`<button class="bt" data-a="claim">Ritira il codice</button>`:""}${m.bonus.length?`<button class="bt g" data-a="codes">I miei codici (${m.bonus.length})</button>`:""}</div>
    <div class="sec">Altro</div>
    <div class="g2" style="margin-top:8px"><button class="glass card c14" data-a="scuola"><b>${esc(SINGLE.name)}</b><small>Telefono, WhatsApp, sito</small></button>
    <button class="glass card c14" data-a="fb"><b>Il tuo parere</b><small>Idee o problemi: arrivano a me</small></button></div>
    <button class="glass card c14" data-a="tour" style="margin-top:10px"><b>Come funziona</b><small>Il giro veloce con la mascotte: cosa puoi fare qui dentro</small></button>
    <button class="glass card c14" data-a="pat" style="margin-top:10px"><b>🪪 La tua patente, in 3D</b><small>Mettici nome e foto e girala: vedi come starà</small></button>
    ${SPB()}
    ${DEMO?`<p class="note"><b>Versione di prova.</b> Classifica, sfide e segreteria usano ragazzi di esempio: i dati restano solo su questo telefono.</p>`:""}<p class="note">Banca dati ministeriale ${Q.v} (${Q.d.length.toLocaleString("it-IT")} domande vero/falso, fonte ${lic().src}). Potrebbe non coincidere con quella in vigore oggi: per l'esame fidati della tua autoscuola.</p>`,b=>{
    b.querySelectorAll("[data-l]").forEach(el=>el.onclick=()=>{const m=mem();m.lic=LIC=el.dataset.l;memW(m);need(home)});
    b.querySelectorAll("[data-a]").forEach(el=>{if(el.dataset.a!=="spon")el.onclick=()=>({exam:startExam,mine:startMine,topics,errs,chal:()=>sfide(),board:()=>board(),prof:()=>profilo(home),claim,codes,scuola,fb:()=>feedback(home),pat:()=>patente(home),prog:()=>progress(home),tour:()=>tour(0),auto:()=>{const m=mem();m.auto=!m.auto;memW(m);if(m.auto)say("Audio acceso");home()}})[el.dataset.a]()});
    spBanner(b);strip();SCR="home";
    /* punti aggiornati dal server (se arrivo da un altro telefono o dopo una sfida) */
    if(PF&&online()&&TK()&&!home._r){home._r=1;T(sb().rpc("qp_me",{p_tok:TK()}),5000).then(r=>{home._r=0;if(r&&r.data&&ov&&ov.querySelector('[data-a="prof"]')&&(r.data.xp!==PF.xp||r.data.week!==PF.week||r.data.streak!==PF.streak)){PF=r.data;home()}},()=>{home._r=0})}
  });
}
/* ---------- la tua patente (simulazione, da girare in 3D) ---------- */
const LCK=NS+"lic",LCATS=["AM","A1","A2","A","B","BE","C","D"];
const fdt=v=>{if(!v)return"";const d=new Date(v+"T12:00:00");return isNaN(d)?"":d.toLocaleDateString("it-IT",{day:"2-digit",month:"2-digit",year:"numeric"}).replace(/\//g,".")};
const lcExp=v=>{if(!v)return"";const d=new Date(v+"T12:00:00");if(isNaN(d))return"";d.setFullYear(d.getFullYear()+10);return d.toLocaleDateString("it-IT",{day:"2-digit",month:"2-digit",year:"numeric"}).replace(/\//g,".")};
const LCSS=`#d14 .lcs{perspective:1200px;container-type:inline-size;max-width:390px;margin:6px auto 0;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;position:relative}
#d14 .lcs .sh{position:absolute;left:8%;right:8%;bottom:-18px;height:18px;border-radius:50%;background:rgba(80,10,40,.28);filter:blur(11px)}
#d14 .lc{position:relative;width:100%;aspect-ratio:1.586;transform-style:preserve-3d;will-change:transform}
#d14 .lc .ed{position:absolute;inset:0;border-radius:4.2cqw;background:#D98FA7;backface-visibility:visible}
#d14 .lc .fc{position:absolute;inset:0;border-radius:4.2cqw;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;box-shadow:0 0 0 .25cqw rgba(120,30,70,.25)}
#d14 .lc .fr{background:linear-gradient(135deg,#FAD3DE 0%,#F4B4C8 42%,#FBD9E2 70%,#F2AFC4 100%);color:#4A1030;transform:translateZ(1.9px)}
#d14 .lc .bk{background:linear-gradient(150deg,#F7C4D3 0%,#F2ADC3 55%,#FAD0DC 100%);color:#4A1030;transform:rotateY(180deg) translateZ(1.9px)}
#d14 .lc .gl{position:absolute;inset:0;background:repeating-radial-gradient(circle at 88% 110%,rgba(180,40,100,.13) 0 .35cqw,transparent .35cqw 1.5cqw),repeating-radial-gradient(circle at 8% -10%,rgba(255,255,255,.30) 0 .3cqw,transparent .3cqw 1.8cqw)}
#d14 .lc .mt{position:absolute;left:0;right:0;font-size:1.7cqw;font-weight:800;letter-spacing:.18em;white-space:nowrap;overflow:hidden;color:rgba(140,30,80,.38)}
#d14 .lc .hd{position:absolute;left:4cqw;right:4cqw;top:3.4cqw;display:flex;justify-content:space-between;align-items:flex-start}
#d14 .lc .hd b{display:block;font-size:4.4cqw;letter-spacing:.06em;line-height:1.05}#d14 .lc .hd small{display:block;font-size:2.4cqw;letter-spacing:.14em;font-weight:700;opacity:.75}
#d14 .lc .hd i{font-style:normal;font-size:2.6cqw;font-weight:900;letter-spacing:.1em;color:#fff;background:#C42B5E;border-radius:2cqw;padding:1.2cqw 2.2cqw;margin-top:.4cqw}
#d14 .lc .ph{position:absolute;left:4cqw;top:17cqw;width:27cqw;height:34cqw;border-radius:1cqw;background:#e6bfcb;border:.4cqw solid rgba(255,255,255,.85);box-shadow:0 .5cqw 1.6cqw rgba(90,10,50,.28);overflow:hidden}
#d14 .lc .ph img{width:100%;height:100%;object-fit:cover;display:block}#d14 .lc .ph svg{width:100%;height:100%;display:block}
#d14 .lc .fd{position:absolute;left:34.5cqw;right:3.5cqw;top:16.5cqw;font-size:3cqw;line-height:1.2}
#d14 .lc .fd div{display:flex;gap:1.5cqw;margin-bottom:1.35cqw;align-items:baseline}
#d14 .lc .fd em{font-style:normal;font-weight:800;color:#B02157;width:4.4cqw;flex:none;font-size:2.7cqw}
#d14 .lc .fd b{font-size:4cqw;letter-spacing:.02em;word-break:break-word}#d14 .lc .fd span{font-weight:700;word-break:break-word}
#d14 .lc .sg{position:absolute;left:4cqw;bottom:8.6cqw;width:27cqw;font:italic 700 3.8cqw Georgia,serif;color:#4A1030;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-top:.3cqw solid rgba(74,16,48,.4);padding-top:.7cqw}
#d14 .lc .sg:before{content:"7.";position:absolute;left:0;top:-3.3cqw;font:800 2.6cqw system-ui,sans-serif;color:#B02157}
#d14 .lc .wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;transform:rotate(-24deg);font-weight:900;font-size:13cqw;letter-spacing:.06em;color:rgba(196,43,94,.17);white-space:nowrap}
#d14 .lc .bn{position:absolute;left:0;right:0;bottom:0;height:5.4cqw;background:#C42B5E;color:#fff;text-align:center;font-size:2.7cqw;font-weight:800;letter-spacing:.09em;line-height:5.4cqw}
#d14 .lc .shn{position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light}
#d14 .lc .tb{position:absolute;left:4cqw;right:4cqw;top:9cqw;font-size:2.5cqw;line-height:1.1}
#d14 .lc .tb .r{display:grid;grid-template-columns:7cqw 1fr 1fr 1fr;gap:1cqw;padding:.6cqw 1.2cqw;border-bottom:.25cqw solid rgba(176,33,87,.28);font-weight:700}
#d14 .lc .tb .r.h{font-weight:800;color:#B02157;font-size:2.4cqw;border-bottom:.4cqw solid rgba(176,33,87,.5)}
#d14 .lc .tb .r.on{background:rgba(255,255,255,.55);border-radius:1cqw;font-weight:900}
#d14 .lc .bk .nt{position:absolute;left:4cqw;right:4cqw;bottom:6.8cqw;font-size:2.4cqw;line-height:1.3;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#d14 .lcf label{display:block}#d14 .lcf .r2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#d14 .lcf input,#d14 .lcf select{width:100%;box-sizing:border-box}
#d14 .lcp{display:flex;gap:8px;margin-top:10px}#d14 .lcp .bt{margin:0;flex:1}
@media (prefers-reduced-motion:reduce){#d14 .lc{transition:none!important}}`;
const LCST=document.createElement("style");LCST.textContent=LCSS;document.head.appendChild(LCST);
const SIL=`<svg viewBox="0 0 60 80"><rect width="60" height="80" fill="#e6bfcb"/><circle cx="30" cy="30" r="12" fill="#c997a8"/><path d="M6 80c2-20 12-28 24-28s22 8 24 28z" fill="#c997a8"/></svg>`;
const MT=t=>(t+" ").repeat(14);
function lcFaces(L){
  const nome=esc((L.nome||"").trim()||"NOME"),cogn=esc((L.cognome||"").trim()||"COGNOME"),nasc=fdt(L.nato),luogo=esc((L.luogo||"").trim()),cat=LCATS.includes(L.cat)?L.cat:"B";
  const ril=fdt(L.ril),sca=lcExp(L.ril),lv=PF&&PF.xp!=null?lvOf(PF.xp):null;
  const WM='<div class="wm">SIMULAZIONE</div><div class="bn">FAC-SIMILE · NON È UN DOCUMENTO VALIDO</div>';
  const front=`<div class="gl"></div><div class="mt" style="top:1.1cqw">${MT("SIMULAZIONE · NON VALIDA ·")}</div>
    <div class="hd"><div><b>PATENTE DI GUIDA</b><small>DRIVING LICENCE</small></div><i>SIMULAZIONE</i></div>
    <div class="ph">${L.foto?`<img src="${L.foto}" alt="La tua foto">`:SIL}</div>
    <div class="fd"><div><em>1.</em><b>${cogn.toUpperCase()}</b></div><div><em>2.</em><b>${nome.toUpperCase()}</b></div>
      <div><em>3.</em><span>${nasc||"gg.mm.aaaa"}${luogo?" · "+luogo.toUpperCase():""}</span></div>
      <div><em>4a</em><span>${ril||"da conquistare"}</span></div><div><em>4b</em><span>${sca||"—"}</span></div>
      <div><em>4c</em><span>SIMULAZIONE</span></div><div><em>9.</em><span>${cat}</span></div></div>
    <div class="sg">${(L.nome||L.cognome)?nome+" "+cogn:"firma"}</div>${WM}<div class="shn" data-sh></div>`;
  const rows=["AM","A1","A2","A","B","C","D","BE"].map(c=>`<div class="r${c===cat?" on":""}"><span>${c}</span><span>${c===cat?(ril||"—"):""}</span><span>${c===cat?(sca||"—"):""}</span><span></span></div>`).join("");
  const back=`<div class="gl"></div><div class="mt" style="top:1.1cqw">${MT("SIMULAZIONE · NON VALIDA ·")}</div>
    <div class="tb"><div class="r h"><span>9.</span><span>10.</span><span>11.</span><span>12.</span></div>${rows}</div>
    <div class="nt"><b>${esc(SINGLE.name)}</b> · solo una prova: quella vera la prendi con l'esame${lv?` · Livello ${lv.n}`:""}</div>${WM}<div class="shn" data-sh></div>`;
  return [front,back];
}
function patente(bk){
  const L=Object.assign({cat:(LCATS.includes(LIC)?LIC:"B")},LS(LCK)||{});
  if(!L.nome&&PF&&PF.first)L.nome=PF.first;
  const sv=()=>LW(LCK,L);
  open("La tua patente",`<div class="lcs" id="ls"><div class="sh"></div><div class="lc" id="lc">${[-1.4,-.7,0,.7,1.4].map(z=>`<div class="ed" style="transform:translateZ(${z}px)"></div>`).join("")}<div class="fc fr"></div><div class="fc bk"></div></div></div>
    <p class="note" style="text-align:center;margin-top:22px">Trascinala per girarla, tocca per voltarla. È una <b>simulazione</b> per vedere come starà: non è un documento e non vale niente. Non ha stemma né bandiera: la patente vera la dà solo lo Stato.</p>
    <div class="glass card c14 lcf"><b>I tuoi dati</b>
      <div class="r2"><div><label>Nome</label><input id="ln1" maxlength="22" autocomplete="off" value="${esc(L.nome||"")}"></div><div><label>Cognome</label><input id="ln2" maxlength="22" autocomplete="off" value="${esc(L.cognome||"")}"></div></div>
      <div class="r2"><div><label>Data di nascita</label><input id="ln3" type="date" value="${esc(L.nato||"")}"></div><div><label>Luogo di nascita</label><input id="ln4" maxlength="22" autocomplete="off" value="${esc(L.luogo||"")}"></div></div>
      <div class="r2"><div><label>Categoria che prenderai</label><select id="ln5">${LCATS.map(c=>`<option ${c===L.cat?"selected":""}>${c}</option>`).join("")}</select></div><div><label>Quando la prenderai (se vuoi)</label><input id="ln6" type="date" value="${esc(L.ril||"")}"></div></div>
      <div class="lcp"><label class="bt g" style="text-align:center;cursor:pointer">Scegli la foto<input id="lph" type="file" accept="image/*" style="display:none"></label>${L.foto?`<button class="bt g" id="lpx">Togli la foto</button>`:""}</div>
      <p class="note" style="margin:10px 0 0">Foto e dati restano solo su questo telefono: non li mandiamo a nessuno, nemmeno all'autoscuola.</p></div>
    <button class="bt g" id="lrs">Cancella i miei dati</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    const card=b.querySelector("#lc"),host=b.querySelector("#ls");let ry=-16,rx=0,drag=null,moved=0,t0=performance.now(),idle=true,snap=false;
    const paint=()=>{const [f,k]=lcFaces(L);card.querySelector(".fr").innerHTML=f;card.querySelector(".bk").innerHTML=k;shine()};
    const shine=()=>{const a=((ry%360)+360)%360,p=50+Math.sin(ry*Math.PI/180)*45;card.querySelectorAll("[data-sh]").forEach(e=>e.style.background=`linear-gradient(${105+rx*2}deg,transparent ${p-30}%,rgba(255,255,255,.75) ${p}%,rgba(120,200,255,.5) ${p+8}%,transparent ${p+30}%)`)};
    const apply=()=>{card.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;shine()};
    paint();apply();
    const tick=t=>{if(!document.body.contains(card))return;if(idle&&!drag){const s=(t-t0)/1000;ry=-16+Math.sin(s*.9)*16;rx=Math.sin(s*.7)*4;apply()}requestAnimationFrame(tick)};
    if(!matchMedia("(prefers-reduced-motion:reduce)").matches)requestAnimationFrame(tick);
    host.addEventListener("pointerdown",e=>{drag={x:e.clientX,ry0:ry};moved=0;idle=false;card.style.transition="none";try{host.setPointerCapture(e.pointerId)}catch(x){}});
    host.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x;moved=Math.max(moved,Math.abs(dx));ry=drag.ry0+dx*0.7;apply()});
    const end=()=>{if(!drag)return;const tap=moved<6;drag=null;card.style.transition="transform .55s cubic-bezier(.2,.9,.3,1)";
      const base=Math.round(ry/180)*180;ry=tap?(Math.round(ry/180)*180+180):base;rx=0;apply()};
    host.addEventListener("pointerup",end);host.addEventListener("pointercancel",end);
    const bind=(id,k)=>b.querySelector(id).oninput=e=>{L[k]=e.target.value;sv();paint()};
    bind("#ln1","nome");bind("#ln2","cognome");bind("#ln3","nato");bind("#ln4","luogo");bind("#ln6","ril");
    b.querySelector("#ln5").onchange=e=>{L.cat=e.target.value;sv();paint()};
    b.querySelector("#lph").onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
      if(f.size>12e6)return toast("Foto troppo grande: sceglierne una più piccola");
      const r=new FileReader();r.onerror=()=>toast("Non riesco a leggere la foto");r.onload=()=>{const im=new Image();im.onerror=()=>toast("Questa foto non si apre");im.onload=()=>{
        const W=240,H=320,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);
        L.foto=c.toDataURL("image/jpeg",.82);sv();patente(bk)};im.src=r.result};r.readAsDataURL(f)};
    const px=b.querySelector("#lpx");if(px)px.onclick=()=>{delete L.foto;sv();patente(bk)};
    b.querySelector("#lrs").onclick=()=>{if(!confirm("Cancello nome, foto e dati della patente da questo telefono?"))return;LW(LCK,null);toast("Fatto");patente(bk)};
    b.querySelector("#bk").onclick=bk;
  });
}

const quiz=()=>start(home);
window.dd14=quiz;

/* ---------- per argomento / errori ---------- */
function topics(){
  const n={};Q.d.forEach(r=>n[r[0]]=(n[r[0]]||0)+1);
  open("Per argomento",Q.c.map((c,i)=>`<button class="glass card c14" data-c="${i}"><b>${c}</b><small>${n[i]} domande · 20 nuove ogni volta</small></button>`).join("")+`<button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=home;b.querySelectorAll("[data-c]").forEach(el=>el.onclick=()=>startTopic(+el.dataset.c));strip();
  });
}
function errs(){
  const m=mem(),ids=Object.keys(m.errs[LIC]).map(Number).filter(i=>Q.d[i]);
  if(!ids.length)return open("I miei errori",`<div class="glass card c14"><b>Nessun errore da ripassare</b><small>Le domande sbagliate nelle schede compaiono qui, finché non le azzecchi.</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=home);
  run({mode:"err",ids:pick(Math.min(20,ids.length),null,ids)});
}

/* ---------- il motore delle domande ---------- */
function run(cfg){
  stop();hush();const ids=cfg.ids,ans=[],t0=Date.now(),auto=mem().auto&&!cfg.per;let i=0,qt=0,locked=false,fromRev=false;
  const total=cfg.time||0,per=cfg.per||0,study=cfg.mode==="topic"||cfg.mode==="err"||cfg.mode==="mine",NV=cfg.mode!=="ch",exam=cfg.mode==="exam";
  const A=ids.map(()=>undefined),done=()=>A.filter(v=>v!==undefined).length;
  const finish=()=>{stop();hush();end(cfg,NV?A.map(v=>v===undefined?null:v):ans,Math.round((Date.now()-t0)/1000),Date.now()-t0)};
  const ttl=cfg.title||({exam:"Simulazione d'esame",topic:"Argomento",err:"I miei errori",mine:"Scheda su misura"})[cfg.mode]||"Quiz";
  const FIG=r=>r[3]?`<img class="qi" src="${BASE}i/${r[3]}.png" alt="">${String(r[3])[0]==="g"?`<p class="figno">Figura ridisegnata da noi: nel listato ufficiale era vuota.</p>`:""}`:"";
  const fbHtml=(r,g)=>`<div class="fb"><b>${g===r[2]?"Giusto.":"Sbagliato."}</b> La risposta è <b>${r[2]?"Vero":"Falso"}</b>.</div><button class="bt" id="nx">${i+1<ids.length?"Avanti":"Fine"}</button><button class="lnk" id="fq">Domanda sbagliata o poco chiara? Segnalala</button>`;
  const navHtml=()=>exam?`<div class="nv"><button id="pv" ${i?"":"disabled"}>‹ Indietro</button><button id="rv">Rivedi</button><button id="fw" class="pri">${i+1<ids.length?"Avanti ›":"Rivedi e consegna"}</button></div>`:(study&&i?`<div class="nv"><button id="pv">‹ Domanda precedente</button></div>`:"");
  const bindFb=b=>{const nx=b.querySelector("#nx");if(nx)nx.onclick=()=>{i++;show()};const fq=b.querySelector("#fq");if(fq)fq.onclick=()=>reportQ(ids[i])};
  const show=()=>{
    if(i>=ids.length)return NV&&exam?review():finish();
    const r=Q.d[ids[i]],g=NV?A[i]:undefined;locked=NV&&study&&g!==undefined;qt=Date.now();
    const vb=(v,t)=>`<button data-v="${v}" class="${g===undefined?"":study?(v===r[2]?"ok":v===g?"no":""):(v===g?"sel":"")}" ${locked?"disabled":""}>${t}</button>`;
    open(ttl,`
      <div class="qh"><span>${cfg.mode==="ch"&&(total||cfg.surv)?"Domanda "+(i+1):"Domanda "+(i+1)+" di "+ids.length}</span><span id="tm"></span></div><div class="bar"><i style="width:${NV?done()/ids.length*100:(total?0:i/ids.length*100)}%"></i></div>
      ${cfg.bot?`<span class="bot">🤖 ${cfg.bot.name}: <b id="bs">0</b></span>`:""}
      ${FIG(r)}
      <div class="qr"><div class="qt">${r[1]}</div>${TTS?`<button class="sp" id="sp" aria-label="Ascolta la domanda">${SPK}</button>`:""}</div>
      <div class="vf">${vb(1,"Vero")}${vb(0,"Falso")}</div><div id="fb">${locked?fbHtml(r,g):""}</div>${NV?navHtml():""}`,b=>{SCR="run";
      b.querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>answer(+el.dataset.v,b));
      const sp=b.querySelector("#sp");if(sp)sp.onclick=()=>say((r[3]?"Guarda l'immagine. ":"")+r[1]);
      const pv=b.querySelector("#pv");if(pv)pv.onclick=()=>{fromRev=false;i--;show()};
      const rv=b.querySelector("#rv");if(rv)rv.onclick=()=>review();
      const fw=b.querySelector("#fw");if(fw)fw.onclick=()=>{fromRev=false;i++;show()};
      bindFb(b);
    });
    if(auto&&g===undefined)say((r[3]?"Guarda l'immagine. ":"")+r[1]);
    tick();
  };
  /* simulazione: prima di consegnare si rivede tutto, si può tornare su qualsiasi domanda */
  const review=()=>{
    stop();hush();const un=A.filter(v=>v===undefined).length;
    open(ttl,`<div class="qh"><span>Rivedi prima di consegnare</span><span id="tm"></span></div>
      <p class="note" style="margin-top:10px">Tocca un numero per tornare a quella domanda e cambiare la risposta. Le domande senza risposta contano come sbagliate.</p>
      <div class="rg">${ids.map((_,k)=>`<button data-k="${k}" class="${A[k]===undefined?"un":"an"}" aria-label="Domanda ${k+1}${A[k]===undefined?", senza risposta":""}">${k+1}</button>`).join("")}</div>
      <p class="note"><b>${ids.length-un}</b> con risposta · <b>${un}</b> senza risposta</p>
      <button class="bt" id="sub">Consegna la scheda</button><button class="bt g" id="bk">Torna alle domande</button>`,b=>{SCR="rev";
      b.querySelectorAll("[data-k]").forEach(el=>el.onclick=()=>{i=+el.dataset.k;fromRev=true;show()});
      b.querySelector("#bk").onclick=()=>{fromRev=false;i=Math.max(0,A.findIndex(v=>v===undefined));if(i<0)i=ids.length-1;show()};
      b.querySelector("#sub").onclick=()=>{if(un&&!confirm("Hai "+un+(un===1?" domanda senza risposta":" domande senza risposta")+": contano come sbagliate. Consegno lo stesso?"))return;finish()};
    });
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
    if(NV){
      if(locked)return;hush();const r=Q.d[ids[i]],okk=v===r[2];A[i]=v;
      if(study){
        locked=true;stop();
        const bb=ov.querySelector(".vf");if(bb){bb.querySelectorAll("button").forEach(x=>{x.disabled=true;if(+x.dataset.v===r[2])x.classList.add("ok");else if(+x.dataset.v===v)x.classList.add("no")})}
        const bar=ov.querySelector(".bar i");if(bar)bar.style.width=done()/ids.length*100+"%";
        const fb=ov.querySelector("#fb");fb.innerHTML=fbHtml(r,v);bindFb(ov);
        try{navigator.vibrate&&navigator.vibrate(okk?8:[10,30,10])}catch(e){}   /* solo nell'allenamento: nella simulazione non deve dire se è giusta */
        return;
      }
      if(fromRev){fromRev=false;return review()}
      i++;show();return;
    }
    if(locked)return;locked=true;hush();const r=Q.d[ids[i]],okk=v===r[2];ans.push(v);
    if(per){
      stop();
      const bb=ov.querySelector(".vf");if(bb){bb.querySelectorAll("button").forEach(x=>{x.disabled=true;if(+x.dataset.v===r[2])x.classList.add("ok");else if(v!==null&&+x.dataset.v===v)x.classList.add("no")})}
      setTimeout(()=>{if(cfg.surv&&!okk)return finish();i++;show()},650);
      try{navigator.vibrate&&navigator.vibrate(okk?8:[10,30,10])}catch(e){}
      return;
    }
    i++;show();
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

/* carta dei punti nel risultato */
const xpCard=(r,pre)=>{
  if(!r||r.error)return `<div class="glass card c14"><b>Punti</b><small>${esc(r&&r.error?errMsg(r.error):"Non sono riuscito a contare i punti, riprova più tardi.")}</small></div>`;
  const d=r.data||{};
  if(d.fast)return `<div class="glass card c14"><b>0 punti</b><small>Hai risposto a meno di 2 secondi a domanda: per i punti serve leggere le frasi con calma.</small></div>`;
  const before=lvOf(pre),now=lvOf(d.total||0),up=now.n>before.n;
  const parts=[`${d.base} ${d.base===1?"risposta giusta":"risposte giuste"}`];if(d.bonus)parts.push(`${d.bonus} di bonus simulazione`);if(d.first)parts.push(`${d.first} per il primo allenamento di oggi`);
  const cap=d.xp<(d.base+d.bonus+d.first);
  return `<div class="glass card c14" style="text-align:center"><div class="xpn">+${d.xp} punti</div><small style="text-align:center">${parts.join(" + ")}${cap?". Limite giornaliero raggiunto.":""}</small>
    ${up?`<b style="text-align:center;margin-top:10px;color:#B8860B">Nuovo livello: ${now.n} · ${now.name}!</b>`:""}
    <div class="bar"><i style="width:${now.pct}%"></i></div><div class="qh"><span>Livello ${now.n} · ${now.name}</span><span>${d.total} punti</span></div>
    ${d.streak>1?`<small style="text-align:center">🔥 ${d.streak} giorni di fila: domani ne fai ${d.streak+1}.</small>`:d.streak===1?`<small style="text-align:center">🔥 Serie iniziata. Torna domani per farla crescere.</small>`:""}</div>`;
};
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
  if(cfg.mode==="exam"){m.ex.push({t:Date.now(),e,s:secs,l:LIC,n:ids.length});m.ex=m.ex.slice(-60);m.z=(e===0&&secs>=240)?(m.z||0)+1:0}
  if(!m.dl)m.dl=[];if(!m.dl.includes(today()))m.dl.push(today());m.dl=m.dl.slice(-40);
  memW(m);const newT=checkTro(m);
  /* punti: li assegna il server (con profilo); senza profilo mostro quanti ne avresti presi */
  const n=ids.length,okp=online()&&TK()&&PF&&!PF.banned,pre=PF?(PF.xp||0):0;
  const est=(n-e)+(cfg.mode==="exam"&&e<=PASSL()?(e===0&&secs>=240?25:10):0);
  const xpP=okp?T(sb().rpc("qp_xp_log",{p_tok:TK(),p_kind:cfg.mode,p_lic:LIC,p_n:n,p_errors:e,p_secs:Math.min(7200,secs)}),8000).catch(x=>({error:x})):null;
  const passed=cfg.mode==="exam"?e<=PASSL():null,left=DAILY-used();
  const wl=ids.map((id,k)=>[id,k]).filter(([id,k])=>ans[k]!==Q.d[id][2]);
  open("Risultato",`${passed||e===0?MAS():""}${passed!==null?`<div class="res" style="color:${passed?"#2FB45A":"#E5484D"}">${passed?"Promosso":"Bocciato"}</div><p style="text-align:center;margin:6px 0 0"><b>${e}</b> ${e===1?"errore":"errori"} su ${ids.length} · ${Math.floor(secs/60)} min ${secs%60} s</p>`:`<div class="res">${right}/${ids.length}</div><p style="text-align:center;margin:6px 0 0">risposte giuste</p>`}
    <div id="xpc">${okp?`<div class="glass card c14"><small>Conto i punti…</small></div>`:online()&&!(PF&&PF.banned)?`<div class="glass card c14"><b>Con il profilo avresti preso ${est} punti</b><small>Crea il profilo (senza e-mail, 30 secondi): i punti contano per il livello e per la classifica della settimana, anche senza sfidare nessuno.</small><button class="bt" id="mk">Crea il profilo</button></div>`:""}</div>
    ${newT.map(r=>`<div class="glass card c14 trn"><div class="tri">${r[1]}</div><div><b>Nuovo trofeo: ${r[2]}</b><small>${r[3]}</small></div></div>`).join("")}
    ${cfg.mode==="exam"&&e===0&&secs<240?`<p class="note">0 errori, ma in meno di 4 minuti: per il bonus non vale, prenditi il tempo di leggere.</p>`:""}
    ${cfg.mode==="exam"&&e===0&&secs>=240?`<p class="note">0 errori: ${Math.min(m.z,5)} su 5 per il bonus.</p>`:""}
    ${coach(cfg,ids,ans,wrong,secs,prevEx)}
    ${cfg.mode==="mine"&&cfg.weak&&cfg.weak.length?`<p class="note">Questa scheda puntava su: ${cfg.weak.map(c=>Q.c[c]).join(", ")}.</p>`:""}
    <p class="note">Schede di oggi: ${used()} su ${DAILY}${left>0?"":" · per oggi hai finito"}.</p>
    ${wl.length?`<div class="glass card c14"><b>Da rivedere (${wl.length})</b>${wl.map(([i,k])=>{const r=Q.d[i],g=ans[k];return `<div class="rl">${r[3]?`<img src="${BASE}i/${r[3]}.png" alt="" style="display:block;max-height:90px;max-width:100%;background:#fff;border-radius:8px;padding:4px;margin-bottom:6px">${String(r[3])[0]==="g"?`<span class="figno" style="text-align:left">Figura ridisegnata da noi (nel listato ufficiale era vuota)</span>`:""}`:""}${r[1]}<br><em>Era: ${r[2]?"Vero":"Falso"}</em> <span style="color:var(--muted);font-size:12.5px">· tu: ${g===null?"nessuna risposta":g?"Vero":"Falso"}</span> <button class="lnk" data-fq="${i}" style="margin:0 0 0 6px">segnala</button></div>`}).join("")}</div>`:""}
    ${cfg.mode!=="err"&&left>0?`<button class="bt" id="ag">${cfg.mode==="mine"?"Un'altra su misura":"Un'altra scheda nuova"}</button>`:""}<button class="bt g" id="shr">Condividi il risultato</button><button class="bt g" id="lb">Classifica</button><button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
    b.querySelector("#hm").onclick=home;
    if(passed||(e===0&&n>=10)||newT.length)party();
    b.querySelector("#shr").onclick=()=>{
      const sq=ans.map((a,k)=>a===Q.d[ids[k]][2]?"🟩":"🟥"),rowsq=[];for(let i=0;i<sq.length;i+=10)rowsq.push(sq.slice(i,i+10).join(""));
      const tx=`${SINGLE.name} · Quiz patente\n${passed!==null?`${passed?"Promosso":"Bocciato"} · ${e} ${e===1?"errore":"errori"} su ${n}`:`${right} giuste su ${n}`}\n${rowsq.join("\n")}${SINGLE.site?"\n"+SINGLE.site:""}`;
      if(navigator.share)navigator.share({text:tx}).catch(()=>{});
      else if(navigator.clipboard)navigator.clipboard.writeText(tx).then(()=>toast("Risultato copiato: incollalo dove vuoi"),()=>toast("Non riesco a copiare"));
      else toast("Condividere non funziona su questo telefono");
    };b.querySelector("#lb").onclick=()=>board();
    b.querySelectorAll("[data-rc]").forEach(el=>el.onclick=()=>startTopic(+el.dataset.rc));
    b.querySelectorAll("[data-fq]").forEach(el=>el.onclick=()=>reportQ(+el.dataset.fq));
    const ag=b.querySelector("#ag");if(ag)ag.onclick=()=>cfg.mode==="exam"?startExam():cfg.mode==="mine"?startMine():startTopic(cfg.c);
    const mk=b.querySelector("#mk");if(mk)mk.onclick=()=>profilo(home);
    strip();
    if(xpP)xpP.then(r=>{
      if(r&&r.data&&!r.error&&!r.data.fast){PF.xp=r.data.total;PF.streak=r.data.streak;PF.week=(PF.week||0)+(r.data.xp||0)}
      const c=document.getElementById("xpc");if(c&&ov&&ov.contains(c))c.innerHTML=xpCard(r,pre);
    });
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
const INFO=`<div class="glass card c14"><b>Cosa salviamo</b><small>Nome e cognome: li vede solo la segreteria dell'autoscuola, per capire se sei un allievo. Soprannome: lo vedono tutti in classifica (se non la togli), scegline uno che non dica chi sei. I tuoi punti e risultati: l'autoscuola li vede sempre (se sei un suo allievo confermato), gli altri ragazzi solo se lasci la spunta in classifica. Niente e-mail, niente telefono. Il codice personale serve a rientrare da un altro telefono: non darlo a nessuno. Puoi cancellare tutto quando vuoi da questa schermata. Chi ha meno di 14 anni deve avere il permesso di un genitore.</small></div>`;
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
    <div class="glass card c14"><b>Cosa vuoi far vedere</b>
      <label class="tgl"><input type="checkbox" id="psh" checked><span><b style="font-size:14.5px">Voglio comparire in classifica</b><small>Gli altri ragazzi vedono solo il soprannome. Se non ti interessa, toglila: i punti li tieni per te.</small></span></label>
</div>
    <p class="note">🏫 <b>L'autoscuola vede sempre</b> come ti alleni (schede, media degli errori, punti), anche se non compari in classifica: serve a seguire chi va bene e chi ha bisogno di una mano. Gli altri ragazzi vedono solo il soprannome, e solo se lasci la spunta.</p>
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
      T(sb().rpc("qp_register",{p_tok:tk,p_first:f,p_last:l,p_nick:n,p_claim:alu,p_show:b.querySelector("#psh").checked})).then(({data,error})=>{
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
  const px=PF.xp||0,lv=lvOf(px);
  open("Il mio profilo",`<div class="glass card c14 big"><div class="lvb"><div class="lv">${lv.n}</div><div style="flex:1;min-width:0"><b style="display:flex;gap:7px;align-items:center">${esc(PF.nick)} ${CHK(PF.st==="ok")}</b><small>${lv.name} · ${px} punti${PF.streak>1?` · 🔥 ${PF.streak} giorni`:""}</small></div></div><small style="margin-top:8px">${stTxt(PF)}</small></div>
    <div class="glass card c14"><b>Privacy</b>
      <label class="tgl"><input type="checkbox" id="tsh" ${PF.show!==false?"checked":""}><span><b style="font-size:14.5px">Compaio in classifica</b><small>Si vede solo il soprannome. Se lo spegni gli altri ragazzi non ti vedono in classifica né nelle sfide a caso: i punti li tieni lo stesso.</small></span></label>
</div>
    <p class="note">🏫 L'autoscuola vede sempre come ti alleni (schede, media degli errori, punti), anche se non compari in classifica. Nome e cognome li vede solo la segreteria.</p>
    <div class="glass card c14"><b>Cambia soprannome</b><small>Una volta al giorno.</small><input id="nk" maxlength="16" value="${esc(PF.nick)}" autocomplete="off" autocapitalize="off"><button class="bt" id="cn">Salva</button></div>
    <div class="glass card c14"><b>Il mio codice personale</b><small>Serve per rientrare da un altro telefono. Non darlo a nessuno.</small><div class="code s" id="cdv">••••••••••••••••••••••••</div><button class="bt g" id="sh">Mostra il codice</button></div>
    ${INFO}
    <button class="bt g" id="dl" style="color:#E5484D">Cancella il mio profilo</button><button class="bt g" id="bk">Indietro</button>`,b=>{
    b.querySelector("#bk").onclick=bk;
    b.querySelector("#sh").onclick=()=>{b.querySelector("#cdv").textContent=TK();b.querySelector("#sh").remove()};
    const setT=(id,key,val)=>b.querySelector(id).onchange=e=>{const on=e.target.checked;
      T(sb().rpc("qp_settings",{p_tok:TK(),p_show:on,p_share:null})).then(({data,error})=>{
        if(error){e.target.checked=!on;return toast(errMsg(error))}
        if(data){PF.show=data.show;PF.share=data.share}toast("Fatto")},x=>{e.target.checked=!on;toast(errMsg(x))})};
    setT("#tsh","show");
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
  open("Sfide",`<div class="seg fl">${Object.keys(FM).map(k=>`<button data-f="${k}" class="${k===SF?"on":""}">${FM[k].n}</button>`).join("")}</div>
    <p class="note" style="margin-top:10px"><b>${FM[SF].n}</b>: ${FM[SF].d}. Stesse domande per tutti e due, vince chi ne azzecca di più (a pari merito, chi è più veloce).</p>
    <p class="note" style="margin-top:4px">🎮 Le sfide sono solo un gioco per divertirsi: non danno premi. Il premio è per chi chiude la settimana in testa alla classifica.</p>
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
      b.querySelector("#rv").onclick=()=>vsBot(f,lv,false);b.querySelector("#ch").onclick=()=>sfide();b.querySelector("#hm").onclick=home;if(w&&!d)party()});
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
    const pl=data.plays.slice().sort((a,b)=>b.score-a.score||a.ms-b.ms),won=!!(mine&&!fresh_&&pl.length>1&&pl[0].score===mine.right&&pl[0].ms===mine.ms);
    open("Sfida · "+FM[f].n,`${mine?`<div class="res">${sc(f,mine.right)}</div><p style="text-align:center;margin:6px 0 0">${fresh_?"Ora manda la sfida a un amico":won?"<b style=\"color:#2FB45A\">Hai vinto la sfida! 🎉</b>":"Ecco com'è andata"}</p>`:""}
      <div class="glass card c14"><b>Classifica di questa sfida</b>${pl.map((p,k)=>`<div class="rk"><span class="n">${k+1}</span><b>${esc(p.nick)}</b>${CHK(p.y)}<span>${sc(f,p.score)} · ${Math.round(p.ms/1000)} s</span></div>`).join("")}</div>
      <a class="bt" target="_blank" rel="noopener" href="${waShare(id,"Ti sfido al quiz patente! "+FM[f].n+": "+FM[f].d+". Vediamo chi va meglio.")}">Manda su WhatsApp</a>
      <button class="bt g" id="rf">Aggiorna</button><button class="bt g" id="hm">Torna ai quiz</button>`,b=>{
      b.querySelector("#rf").onclick=()=>chShow(id,mine,false);b.querySelector("#hm").onclick=()=>start(home);if(won)party();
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

/* ---------- classifica: conta il tuo punteggio, non servono scontri ---------- */
const KINDS={
  settimana:["Settimana","Punti presi da lunedì con schede, simulazioni e sfide contro ragazzi veri. Si azzera ogni lunedì: tutti ripartono da zero.","punti"],
  giorni:["Serie","Giorni di fila con almeno una scheda. Salti un giorno e riparti da uno.","giorni"],
  sempre:["Sempre","Tutti i punti dal primo giorno. Da questi dipende il tuo livello.","punti"],
  sfide:["Sfide","Sfide vinte contro ragazzi veri in questa settimana. I bot non contano.","vittorie"]};
const un1=(v,U)=>v===1?U.replace(/i$/,"o").replace(/e$/,"a"):U;
const medal=r=>r<=3?["🥇","🥈","🥉"][r-1]:r;
const left_=s=>{s=Math.max(0,s|0);const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),mi=Math.floor(s%3600/60);return d?d+(d===1?" giorno":" giorni")+" e "+h+" h":h?h+" h e "+mi+" min":mi+" min"};
function board(kind){
  kind=KINDS[kind]?kind:"settimana";
  const back=`<button class="bt g" id="bk">Indietro</button>`;
  if(!online())return open("Classifica dei ragazzi",`<div class="glass card c14"><b>La classifica è nella versione online</b></div>${back}`,b=>b.querySelector("#bk").onclick=home);
  T(sb().rpc("qp_board",{p_tok:TK()||"",p_kind:kind})).then(({data,error})=>{
    const top=(data&&data.top)||[],me_=data&&data.me,U=KINDS[kind][2],weekly=kind==="settimana"||kind==="sfide";
    const inTop=PF&&top.some(r=>r.nick===PF.nick);
    open("Classifica dei ragazzi",`
      <div class="seg">${Object.keys(KINDS).map(k=>`<button data-k="${k}" class="${k===kind?"on":""}">${KINDS[k][0]}</button>`).join("")}</div>
      <p class="note" style="margin-top:10px">${KINDS[kind][1]}${weekly&&data&&data.ends!=null?` <b>Finisce tra ${left_(data.ends)}.</b>`:""}</p>
      ${weekly&&data&&data.prev&&kind==="settimana"?`<p class="note" style="margin-top:4px">Ha vinto la settimana scorsa: <b>${esc(data.prev.nick)}</b> con ${data.prev.v} punti.</p>`:""}
      ${kind==="settimana"?`<div class="glass card c14 trn"><div class="tri">🎁</div><div><b>Premio al primo della settimana</b><small>Chi chiude la settimana in testa e ha la spunta gialla (allievo dell'autoscuola) può ricevere un premio: lo ritira in segreteria.</small></div></div>`:""}
      <div class="sec" style="margin-top:12px">I primi 5</div>
      <div class="glass card c14" style="margin-top:8px">${top.length?top.map(r=>`<div class="rk"><span class="n">${medal(r.rk)}</span><b style="${PF&&r.nick===PF.nick?"color:#B8860B":""}">${esc(r.nick)} <small style="display:inline;font-weight:700;color:var(--muted)">Lv ${r.lv||1}</small></b>${CHK(r.y)}<span>${r.v} <small style="display:inline;font-weight:600;color:var(--muted)">${un1(r.v,U)}</small></span>${PF&&r.nick!==PF.nick?`<button class="fl" data-fl="${esc(r.nick)}" title="Segnala" aria-label="Segnala ${esc(r.nick)}">⚑</button>`:""}</div>`).join(""):`<b>${error?"Errore":"Ancora nessuno"}</b><small>${error?esc(errMsg(error)):"Fai una scheda e sei il primo: bastano pochi minuti."}</small>`}
      </div>
      <p class="note">${PF?(me_&&me_.hidden?`Hai scelto di non comparire in classifica: i tuoi punti restano privati${kind==="settimana"?` (questa settimana: ${me_.v})`:""}. Puoi cambiare idea dal profilo.`:me_&&me_.rk?(inTop?`${me_.rk===1?"Sei in testa! 🏆":"Sei tra i primi 5! 🎉"} Hai ${me_.v} ${un1(me_.v,U)}.${me_.up?` Per superare <b>${esc(me_.up.nick)}</b> ti ${me_.up.gap===1?"serve":"servono"} ${me_.up.gap} ${un1(me_.up.gap,U)}.`:""}`:`Hai ${me_.v} ${un1(me_.v,U)}.${data&&data.five!=null?` Per entrare nei primi 5 ${Math.max(1,data.five-me_.v+1)===1?"ti manca":"ti mancano"} <b>${Math.max(1,data.five-me_.v+1)}</b> ${un1(Math.max(1,data.five-me_.v+1),U)}.`:" La classifica ha ancora posto: continua così."}`):"Non sei ancora in questa classifica: fai una scheda."):"Per comparire in classifica crea il profilo (senza e-mail): bastano le schede, non servono sfide."}</p>
      ${data&&data.n!=null&&data.n<10?`<div class="glass card c14"><b>Siete ancora pochi 😊</b><small>Più amici ci sono, più è bello. Invita un amico a fare i quiz con te.</small><button class="bt" id="inv">Invita un amico</button></div>`:""}
      <details class="glass card c14"><summary style="font-weight:800;cursor:pointer">Come si guadagnano i punti</summary><small>1 punto per ogni risposta giusta in una scheda o simulazione. +5 la prima scheda di ogni giorno. +10 se passi una simulazione, +25 se la chiudi con 0 errori (almeno 4 minuti). Sfide vinte contro ragazzi veri: altri punti, ma le sfide sono solo un gioco e non danno premi. Massimo 600 al giorno. Le parolacce tolgono 10 punti. Se rispondi a meno di 2 secondi a domanda non valgono.</small></details>
      <p class="note" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${CHK(true)} allievo dell'Autoscuola Valenti &nbsp; ${CHK(false)} altri</p>
      <p class="note">Si vedono solo i primi 5, con il soprannome, e solo di chi ha scelto di comparire. Il simbolo ⚑ segnala un soprannome scorretto alla segreteria. I punti li manda l'app di chi gioca: è un gioco, non una prova ufficiale.</p>
      ${PF?"":`<button class="bt" id="cp">Crea il profilo</button>`}${back}`,b=>{
      b.querySelector("#bk").onclick=home;const cp=b.querySelector("#cp");if(cp)cp.onclick=()=>profilo(()=>board(kind));
      const iv=b.querySelector("#inv");if(iv)iv.onclick=()=>{const url=location.origin+location.pathname+"?quiz",tx=`Vieni a fare i quiz patente con me: ${SINGLE.name}.`;
        if(navigator.share)navigator.share({text:tx,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(tx+" "+url).then(()=>toast("Link copiato: mandalo a un amico"),()=>toast("Non riesco a copiare"));else toast("Condividere non funziona su questo telefono")};
      b.querySelectorAll("[data-k]").forEach(el=>el.onclick=()=>board(el.dataset.k));
      strip();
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
    <button class="glass card c14 big" data-a="cls"><b>Classifica allievi</b><small>Tutti gli allievi in ordine di punti, con nome e cognome. Qui vedi chi ha vinto la settimana e può ricevere il premio.</small></button>
    <button class="glass card c14" data-a="med"><b>Allievi e medie</b><small>Quanto si allenano gli allievi della scuola, errori medi in simulazione, nome e cognome di ognuno. Solo di chi ha scelto di condividere.</small></button>
    <button class="glass card c14" data-a="radar"><b>Radar scadenze patenti</b><small>Chi deve rinnovare nei prossimi 30 giorni, con il messaggio WhatsApp già pronto.</small></button>
    <button class="glass card c14" data-a="premi"><b>Premi “0 errori”</b><small>Controlla e consegna il codice di un allievo.</small></button>
    <button class="glass card c14" data-a="feed"><b>Pareri dei ragazzi</b><small>Idee, problemi e domande sbagliate segnalate dall'app.</small></button>
    <button class="glass card c14" data-a="ads"><b>Sponsor</b><small>Quante volte è stato visto Le Stanze di Eolo e quante volte hanno chiamato o scritto.</small></button>`,b=>{
    b.querySelector('[data-a="rag"]').onclick=()=>ragazzi(pendN?"pending":"all");b.querySelector('[data-a="radar"]').onclick=()=>radar("30");b.querySelector('[data-a="premi"]').onclick=premi;
    b.querySelector('[data-a="med"]').onclick=()=>medie("act");b.querySelector('[data-a="cls"]').onclick=()=>classifica("w");b.querySelector('[data-a="feed"]').onclick=()=>pareri("new");b.querySelector('[data-a="ads"]').onclick=()=>sponsorStat(30);
  });
}
/* classifica completa degli allievi, per la segreteria (sul telefono dei ragazzi si vedono solo i primi 5) */
function classifica(k){
  k=["w","pw","xp"].includes(k)?k:"w";
  open("Classifica allievi",`<div class="glass card c14"><b>Carico…</b></div>`);
  T(sb().rpc("qp_staff_stats"),9000).then(({data,error})=>{
    if(error||!data)return open("Classifica allievi",`<div class="glass card c14"><b>Errore</b><small>${esc(error?errMsg(error):"Nessun dato")}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=gestione);
    const L=(data.list||[]).map(p=>Object.assign({},p,{v:+(p[k]||0)})).sort((a,b)=>b.v-a.v||String(a.last).localeCompare(String(b.last),"it")),act=L.filter(p=>p.v>0),rest=L.length-act.length;
    const top=act.length?act.filter(p=>p.v===act[0].v):[];
    const lab={w:"Questa settimana",pw:"Settimana scorsa",xp:"Sempre"};
    open("Classifica allievi",`
      <div class="seg">${["w","pw","xp"].map(x=>`<button data-k="${x}" class="${x===k?"on":""}">${lab[x]}</button>`).join("")}</div>
      ${k!=="xp"&&top.length?`<div class="glass card c14 trn"><div class="tri">🏆</div><div><b>${k==="pw"?"Ha vinto la settimana scorsa":"In testa adesso"}: ${top.map(p=>esc(p.first)+" "+esc(p.last)).join(", ")}</b><small>${top.length>1?"Pari merito, ":""}${top[0].v} punti${top.length===1?" · soprannome "+esc(top[0].nick):""}. ${k==="pw"?"Può ricevere il premio: controlla i suoi risultati prima di consegnarlo.":"La settimana si chiude di lunedì."}</small></div></div>`:""}
      <div class="glass card c14">${act.length?act.map((p,i)=>`<div class="rk"><span class="n">${i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}</span><b>${esc(p.first)} ${esc(p.last)} <small style="display:inline;font-weight:700;color:var(--muted)">${esc(p.nick)}</small></b><span>${p.v} <small style="display:inline;font-weight:600;color:var(--muted)">${p.v===1?"punto":"punti"}</small></span></div>`).join(""):`<b>Nessun punto ${k==="w"?"questa settimana":k==="pw"?"la settimana scorsa":"ancora"}</b><small>Appena un allievo confermato fa una scheda compare qui.</small>`}</div>
      ${rest>0&&act.length?`<p class="note">${rest} ${rest===1?"allievo non ha":"allievi non hanno"} ancora punti in questo periodo.</p>`:""}
      <p class="note">Qui ci sono solo gli allievi confermati dalla segreteria, anche chi ha scelto di non comparire sul telefono dei ragazzi: loro vedono solo i primi 5. I punti li manda l'app di chi gioca: è un gioco, prima di dare un premio dai un'occhiata ai risultati.</p>
      <button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=gestione;b.querySelectorAll("[data-k]").forEach(el=>el.onclick=()=>classifica(el.dataset.k));
    });
  },e=>toast(errMsg(e)));
}
/* media degli allievi: solo chi è confermato e ha lasciato la spunta "l'autoscuola vede i miei risultati" */
function medie(ord){
  open("Allievi e medie",`<div class="glass card c14"><b>Carico…</b></div>`);
  T(sb().rpc("qp_staff_stats"),9000).then(({data,error})=>{
    if(error||!data)return open("Allievi e medie",`<div class="glass card c14"><b>Errore</b><small>${esc(error?errMsg(error):"Nessun dato")}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=gestione);
    const S=data.school||{},L=(data.list||[]).slice();
    const cmp={act:(a,b)=>String(b.at||"").localeCompare(String(a.at||"")),nome:(a,b)=>(a.last+a.first).localeCompare(b.last+b.first,"it"),err:(a,b)=>(b.avg==null?-1:+b.avg)-(a.avg==null?-1:+a.avg),xp:(a,b)=>(b.xp||0)-(a.xp||0)};
    L.sort(cmp[ord]||cmp.act);
    open("Allievi e medie",`
      <div class="stt"><div><b>${S.students||0}</b><small>allievi confermati</small></div>        <div><b>${S.active7||0}</b><small>attivi negli ultimi 7 giorni</small></div><div><b>${S.schede7||0}</b><small>schede negli ultimi 7 giorni</small></div>
        <div><b>${S.avg_err==null?"–":String(S.avg_err).replace(".",",")}</b><small>errori medi in simulazione (su 30)</small></div><div><b>${S.pass_pct==null?"–":S.pass_pct+"%"}</b><small>simulazioni superate (max 3 errori su 30)</small></div></div>
      <div class="seg"><button data-o="act" class="${ord==="act"?"on":""}">Più recenti</button><button data-o="nome" class="${ord==="nome"?"on":""}">Cognome</button><button data-o="err" class="${ord==="err"?"on":""}">Più errori</button><button data-o="xp" class="${ord==="xp"?"on":""}">Punti</button></div>
      <div class="glass card c14">${L.length?L.map((p,i)=>`<div class="rw"><div class="m"><b>${ord==="xp"?(i+1)+". ":""}${esc(p.first)} ${esc(p.last)}</b><small style="color:var(--muted)">${esc(p.nick)} · livello ${lvOf(p.xp||0).n} (${p.xp||0} punti) · ${p.schede} ${p.schede===1?"scheda":"schede"}${p.s7?` (${p.s7} negli ultimi 7 giorni)`:""}${p.streak>1?` · 🔥 ${p.streak}`:""}</small>
        <small style="color:var(--muted)">${p.ex?`${p.ex} ${p.ex===1?"simulazione":"simulazioni"} · media <b style="display:inline">${String(p.avg).replace(".",",")}</b> errori · migliore ${p.best}${p.pass?` · superate ${p.pass}`:""}`:"nessuna simulazione negli ultimi 60 giorni"}${p.at?` · ultima attività ${new Date(p.at).toLocaleDateString("it-IT")}`:""}</small></div></div>`).join(""):`<b>Ancora nessun dato</b><small>Compaiono gli allievi che hai confermato dalla segreteria, anche chi ha tolto il nome dalla classifica dei ragazzi.</small>`}</div>
      <p class="note">Gli errori delle simulazioni sono riportati su 30 domande, anche per la CQC. I punti dei ragazzi li manda l'app di chi gioca: sono utili per capire chi si allena, non sono una prova d'esame.</p><button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=gestione;b.querySelectorAll("[data-o]").forEach(el=>el.onclick=()=>medie(el.dataset.o));
    });
  },e=>toast(errMsg(e)));
}
function pareri(f){
  open("Pareri dei ragazzi",`<div class="glass card c14"><b>Carico…</b></div>`);
  T(sb().rpc("qfeed_list",{p_filter:f}),8000).then(({data,error})=>{
    if(error)return open("Pareri dei ragazzi",`<div class="glass card c14"><b>Errore</b><small>${esc(errMsg(error))}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=gestione);
    const L=data||[],KN={idea:"Idea",problema:"Problema",domanda:"Domanda",altro:"Altro"};
    open("Pareri dei ragazzi",`<div class="seg"><button data-f="new" class="${f==="new"?"on":""}">Da leggere</button><button data-f="all" class="${f==="all"?"on":""}">Tutti</button></div>
      <div class="glass card c14">${L.length?L.map(x=>`<div class="rw"><div class="m"><span class="chip ${x.kind==="problema"?"r":x.kind==="idea"?"y":""}">${KN[x.kind]||x.kind}</span> <small style="color:var(--muted);display:inline">${x.name?esc(x.name)+" · ":""}${x.nick?esc(x.nick)+" · ":"anonimo · "}${new Date(x.at).toLocaleDateString("it-IT")}</small><div style="margin-top:6px;white-space:pre-wrap;word-break:break-word;font-size:14.5px;line-height:1.4">${esc(x.body)}</div>${x.ctx?`<small style="color:var(--muted)">${esc(x.ctx)}</small>`:""}</div><button data-d="${x.id}" data-v="${x.done?0:1}">${x.done?"Riapri":"Letto"}</button></div>`).join(""):`<b>Nessun messaggio</b><small>${f==="new"?"Niente da leggere.":"Ancora nessun parere."}</small>`}</div>
      <button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=gestione;b.querySelectorAll("[data-f]").forEach(el=>el.onclick=()=>pareri(el.dataset.f));
      b.querySelectorAll("[data-d]").forEach(el=>el.onclick=()=>T(sb().rpc("qfeed_done",{p_id:+el.dataset.d,p_done:el.dataset.v==="1"})).then(({error:e2})=>e2?toast(errMsg(e2)):pareri(f),e=>toast(errMsg(e))));
    });
  },e=>toast(errMsg(e)));
}
function sponsorStat(d){
  open("Sponsor",`<div class="glass card c14"><b>Carico…</b></div>`);
  T(sb().rpc("qad_stats",{p_days:d}),8000).then(({data,error})=>{
    if(error)return open("Sponsor",`<div class="glass card c14"><b>Errore</b><small>${esc(errMsg(error))}</small></div><button class="bt g" id="bk">Indietro</button>`,b=>b.querySelector("#bk").onclick=gestione);
    const c=(data&&data.counts)||{},g=k=>c[k]||0;
    open("Sponsor",`<div class="glass card c14"><b>${SPON.name}</b><small>Ultimi ${d} giorni. Sono conteggi anonimi di aperture e tocchi, non persone: la stessa persona può contare più volte.</small></div>
      <div class="stt"><div><b>${g("banner")}</b><small>volte che compare il banner</small></div><div><b>${g("break")}</b><small>pubblicità da 15 secondi mostrate</small></div>
      <div><b>${g("open")}</b><small>aperture della scheda sponsor</small></div><div><b>${g("skip")}</b><small>pubblicità saltate prima della fine</small></div>
      <div><b>${g("call")}</b><small>tocchi su “Chiama”</small></div><div><b>${g("wa")}</b><small>tocchi su WhatsApp</small></div>
      <div><b>${g("mail")}</b><small>tocchi su e-mail</small></div><div><b>${g("site")}</b><small>tocchi sui social</small></div></div>
      <div class="seg"><button data-d="7" class="${d===7?"on":""}">7 giorni</button><button data-d="30" class="${d===30?"on":""}">30 giorni</button><button data-d="90" class="${d===90?"on":""}">90 giorni</button></div>
      <p class="note">Un tocco su “Chiama” non vuol dire che la chiamata sia partita o che qualcuno abbia prenotato.</p><button class="bt g" id="bk">Indietro</button>`,b=>{
      b.querySelector("#bk").onclick=gestione;b.querySelectorAll("[data-d]").forEach(el=>el.onclick=()=>sponsorStat(+el.dataset.d));
    });
  },e=>toast(errMsg(e)));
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

/* ---------- Scheda guida da foto: la segreteria fotografa la scheda di carta, l'app trova l'ultima guida e la fa controllare ---------- */
{
const FGCSS=`.fgo{position:fixed;inset:0;z-index:9996;background:#E4E7EE;color:#12294F;overflow:auto;-webkit-overflow-scrolling:touch;font-family:inherit}
.fgo *{box-sizing:border-box}.fgo .bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:rgba(228,231,238,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.fgo .bar b{flex:1;font-size:17px;letter-spacing:-.3px}.fgo .bar button{height:38px;padding:0 14px;border-radius:19px;background:#fff;color:#12294F;font-weight:800;font-size:14px;border:0;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.fgo .in{max-width:520px;margin:0 auto;padding:6px 14px calc(30px + env(safe-area-inset-bottom))}
.fgo .c{background:#fff;border-radius:18px;padding:16px;margin-top:12px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.fgo h3{margin:0 0 4px;font-size:18px;letter-spacing:-.3px}.fgo p{margin:6px 0;color:#5B6577;font-size:14px;line-height:1.4}.fgo small{color:#5B6577;font-size:12.5px}
.fgo .bt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border:0;border-radius:16px;background:#FFD60A;color:#12294F;font-weight:800;font-size:16px;margin-top:12px;cursor:pointer}
.fgo .bt.g{background:#EEF1F6}.fgo .bt[disabled]{opacity:.45}
.fgo .w{background:#FFF4D6;border:1px solid #F2D27A;border-radius:14px;padding:11px 13px;margin-top:12px;font-size:13.5px;line-height:1.4;color:#5B4300}
.fgo .w.r{background:#FDE7E7;border-color:#F0B4B4;color:#7A1F1F}
.fgo label.f{display:block;margin-top:12px;font-size:12.5px;font-weight:800;color:#5B6577;letter-spacing:.2px}
.fgo input[type=date],.fgo input[type=time]{display:block;width:100%;height:48px;margin-top:6px;border:1.5px solid #D3D9E4;border-radius:13px;padding:0 12px;font:inherit;font-size:16px;color:#12294F;background:#fff}
.fgo .ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.fgo .ch button{height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #D3D9E4;background:#fff;color:#12294F;font-weight:700;font-size:14px}
.fgo .ch button.on{background:#12294F;border-color:#12294F;color:#fff}
.fgo .sp{width:34px;height:34px;border-radius:50%;border:4px solid #D3D9E4;border-top-color:#12294F;animation:fgs 0.9s linear infinite;margin:18px auto 6px}@keyframes fgs{to{transform:rotate(360deg)}}
.fgo details{margin-top:12px}.fgo summary{font-weight:800;cursor:pointer;font-size:14.5px}
.fgo .rw{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #EEF1F6;font-size:14.5px}.fgo .rw input{width:22px;height:22px;flex:none}
.fgo .ok{display:inline-block;background:#DDF4E4;color:#1B6B3A;font-weight:800;font-size:12.5px;border-radius:10px;padding:3px 9px}
.sg-foto{max-width:640px;margin:4px auto 6px;padding:0 12px}.sg-foto button{width:100%;min-height:50px;border:0;border-radius:16px;background:#12294F;color:#FFD60A;font-weight:800;font-size:15.5px;display:flex;align-items:center;justify-content:center;gap:8px}`;
{const st=document.createElement("style");st.textContent=FGCSS;document.head.appendChild(st)}
const FGM={urbana:"urbana",extraurbana:"extra",extra:"extra",autostrada:"autostrada",notturna:"notte",veicolo:"veicolo"};
const FGE={login:"Esci e rientra nell'app, poi riprova.",permesso:"Solo titolare e segreteria possono usare questa funzione.",foto_grande:"La foto è troppo pesante: riprova.",troppe:"Troppe foto in poco tempo: aspetta un minuto e riprova.",limite:"Il servizio di lettura è al limite per ora: riprova tra qualche minuto.",chiave_mancante:"Manca la chiave della lettura sul server (segreto GEMINI_API_KEY in Supabase).",chiave_non_valida:"La chiave della lettura non è valida: va rifatta e rimessa tra i segreti di Supabase.",illeggibile:"Non sono riuscito a leggere la foto. Riprova con più luce e la scheda dritta, tutta nell'inquadratura.",rete:"Non riesco a collegarmi al servizio di lettura. Riprova."};
const fgDmy=d=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+"/"+m[2]+"/"+m[1].slice(2):""};
const fgNorm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z ]/g," ").replace(/\s+/g," ").trim();
const fgErr=async e=>{let c="";try{const b=e&&e.context&&e.context.json?await e.context.json():null;c=b&&b.error||""}catch(z){}return FGE[c]||"Non riesco a leggere la foto adesso. Riprova tra poco."};
/* riduco la foto: lato lungo 1800 px, JPEG */
const fgShrink=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{try{const k=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.85).split(",")[1])}catch(e){ko(e)}};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("img"))};im.src=u});
/* chiamo il server; senza server (demo) rispondo con una scheda di esempio */
async function fgCall(body){
  if(typeof SB!=="undefined"&&SB&&SB.functions){const {data,error}=await SB.functions.invoke("guida-foto",{body});if(error)throw error;return data}
  await new Promise(r=>setTimeout(r,900));if(body.ping)return{ok:true,free:true,key:true,demo:true};
  const d=(n)=>{const x=new Date(Date.now()-n*864e5);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
  return{ok:true,demo:true,free:true,student_name:body.demoName||null,rows:[{n:1,date:d(21),time:"09:00",minutes:60,kind:"urbana",instructor:null,sig_student:true,sig_instructor:true},{n:2,date:d(14),time:"15:00",minutes:60,kind:"extraurbana",instructor:null,sig_student:true,sig_instructor:true},{n:3,date:d(3),time:"10:30",minutes:60,kind:"autostrada",instructor:null,sig_student:true,sig_instructor:false}]};
}
function fgOpen(sid){
  const u=user(sid),m=me();if(!u||!m||!canManage(m))return;const sc=mySchool(m);if(!sc)return;
  const T=teachers(sc.id);let pic=null;
  const old=document.querySelector(".fgo");if(old)old.remove();
  const el=document.createElement("div");el.className="fgo";document.body.appendChild(el);
  const shut=()=>el.remove(),bar=t=>`<div class="bar"><button data-f="x">Chiudi</button><b>${t}</b></div>`;
  let free=null;
  const start=()=>{
    el.innerHTML=bar("Guida da foto")+`<div class="in"><div class="c"><h3>${esc(fullname(u))}</h3><p>Fotografa la scheda guida di carta di questo allievo. L'app trova l'ultima guida e te la mostra: la controlli e poi la inserisci.</p>
      <label class="bt" style="cursor:pointer">📷 Fai la foto o scegli dalla galleria<input id="fgf" type="file" accept="image/*" style="display:none"></label>
      <p style="margin-top:12px"><small>Tieni la scheda dritta, con buona luce, tutta nell'inquadratura.</small></p></div>
      <div class="w" id="fgw" style="display:${free?"block":"none"}">⚠️ <b>Servizio di prova.</b> Con la chiave gratuita Google può leggere le foto: finché non passiamo al piano a pagamento usa solo schede finte, senza nomi veri.</div></div>`;
    el.querySelector("#fgf").onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;busy();
      try{const img=await fgShrink(f);const r=await fgCall({school:sc.id,image:img,mime:"image/jpeg",demoName:fullname(u)});if(!r||!r.ok)throw new Error("x");free=!!r.free;result(r)}catch(x){try{console.warn("d14 foto",x&&x.message||x)}catch(z){}fail(await fgErr(x))}};
    if(free===null)fgCall({school:sc.id,ping:true}).then(r=>{free=!!(r&&r.free);const w=el.querySelector("#fgw");if(w&&free)w.style.display="block"}).catch(()=>{});
  };
  const busy=()=>{el.innerHTML=bar("Leggo la scheda…")+`<div class="in"><div class="c" style="text-align:center"><div class="sp"></div><h3>Sto leggendo la scheda</h3><p>Ci vuole qualche secondo.</p></div></div>`};
  const fail=t=>{el.innerHTML=bar("Guida da foto")+`<div class="in"><div class="c"><h3>Non ci sono riuscito</h3><p>${esc(t)}</p><button class="bt" data-f="again">Riprova con un'altra foto</button></div></div>`};
  const exists=r=>db.lessons.some(l=>l.student===u.id&&l.type==="guida"&&l.date===r.date&&(!r.time||!l.time||l.time===r.time));
  const matchIns=n=>{const q=fgNorm(n);if(!q)return null;const hit=T.filter(t=>{const a=fgNorm(t.first),b=fgNorm(t.last);return q===a||q===b||q.includes(a)&&a.length>2||q.includes(b)&&b.length>2||a.includes(q)&&q.length>2});return hit.length===1?hit[0].id:null};
  const result=r=>{
    const rows=(r.rows||[]).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.n||0)-(b.n||0));
    if(!rows.length)return fail("Sulla foto non vedo nessuna guida scritta. Controlla che sia la scheda guida e che le righe siano leggibili.");
    const last=rows[rows.length-1],others=rows.slice(0,-1).filter(x=>!exists(x)),has=exists(last);
    const nm=fgNorm(r.student_name),mine=fgNorm(u.last);
    const nameBad=!!nm&&!(mine&&nm.includes(mine));
    const S={date:last.date,time:last.time||"",dur:last.minutes||60,mod:FGM[last.kind]||"",ins:matchIns(last.instructor)||(T.length===1?T[0].id:""),pick:{}};
    const dur=m=>m<60?m+" min":m===60?"1 ora":m===90?"1 ora e ½":"2 ore";
    const draw=()=>{
      const oth=others.map((x,i)=>`<label class="rw"><input type="checkbox" data-o="${i}" ${S.pick[i]?"checked":""}><span>${esc(fgDmy(x.date))}${x.time?" · "+x.time:""}${x.kind?" · "+esc(x.kind):""}</span></label>`).join("");
      const okForm=/^\d{4}-\d{2}-\d{2}$/.test(S.date)&&/^\d{2}:\d{2}$/.test(S.time)&&S.ins;
      const nPick=Object.values(S.pick).filter(Boolean).length;
      el.innerHTML=bar("Controlla la guida")+`<div class="in">
        ${r.demo?`<div class="w">Questa è una <b>scheda di esempio</b>: qui l'app non è collegata al servizio di lettura.</div>`:""}
        ${nameBad?`<div class="w r">Sulla scheda c'è scritto <b>${esc(r.student_name)}</b>, ma hai aperto <b>${esc(fullname(u))}</b>. Controlla di aver scelto l'allievo giusto prima di inserire.</div>`:""}
        ${free?`<div class="w">⚠️ Servizio di prova: Google può leggere le foto. Usa solo schede finte.</div>`:""}
        <div class="c"><h3>Ultima guida sulla scheda</h3><p>${rows.length} ${rows.length===1?"riga letta":"righe lette"} · controlla che i dati siano giusti.</p>
         ${has?`<div class="w">Questa guida (${esc(fgDmy(last.date))}) c'è già nell'app per ${esc(u.first)}: non la inserisco un'altra volta.</div>`:`
         <label class="f">DATA<input type="date" id="fgd" value="${esc(S.date)}"></label>
         <label class="f">ORA DI INIZIO${S.time?"":" · non letta: scrivila tu"}<input type="time" id="fgt" value="${esc(S.time)}"></label>
         <label class="f">QUANTO È DURATA</label><div class="ch" id="fgu">${[30,45,60,90,120].map(x=>`<button data-u="${x}" class="${S.dur===x?"on":""}">${dur(x)}</button>`).join("")}</div>
         <label class="f">TIPO DI GUIDA</label><div class="ch" id="fgm">${[["urbana","Urbana"],["extra","Extraurbana"],["autostrada","Autostrada"],["notte","Notturna"],["veicolo","Veicolo"],["","Non so"]].map(([k,t])=>`<button data-m="${k}" class="${S.mod===k?"on":""}">${t}</button>`).join("")}</div>
         <label class="f">ISTRUTTORE${S.ins?"":" · scegli chi ha guidato"}</label><div class="ch" id="fgi">${T.map(t=>`<button data-i="${t.id}" class="${S.ins===t.id?"on":""}">${esc(t.first)}</button>`).join("")}</div>`}
        </div>
        ${others.length?`<details class="c"><summary>Altre guide della scheda non presenti nell'app (${others.length})</summary><p><small>Se vuoi, inseriscile insieme alla prima: usano la stessa durata e lo stesso istruttore.</small></p>${oth}</details>`:""}
        <button class="bt" id="fgok" ${(has&&!nPick)||(!has&&!okForm)?"disabled":""}>${has&&!nPick?"Niente da inserire":"Inserisci "+((has?0:1)+nPick)+((has?0:1)+nPick===1?" guida":" guide")}</button>
        <button class="bt g" data-f="again">Rifai la foto</button></div>`;
      const g=id=>el.querySelector(id);
      if(g("#fgd"))g("#fgd").onchange=e=>{S.date=e.target.value;draw()};if(g("#fgt"))g("#fgt").onchange=e=>{S.time=e.target.value;draw()};
      el.querySelectorAll("#fgu [data-u]").forEach(b=>b.onclick=()=>{S.dur=+b.dataset.u;draw()});
      el.querySelectorAll("#fgm [data-m]").forEach(b=>b.onclick=()=>{S.mod=b.dataset.m;draw()});
      el.querySelectorAll("#fgi [data-i]").forEach(b=>b.onclick=()=>{S.ins=b.dataset.i;draw()});
      el.querySelectorAll("[data-o]").forEach(c=>c.onchange=()=>{S.pick[c.dataset.o]=c.checked;draw()});
      g("#fgok").onclick=()=>{
        const mk=(date,time,dur,mod,ins)=>{const o={id:uid(),school:sc.id,status:"fatta",created:Date.now(),by:m.id,type:"guida",date,time,dur,place:"",instructor:ins||S.ins||undefined,lic:u.lic,paid:false,student:u.id,src:"foto"};if(mod)o.mod=mod;return o};
        let n=0;
        if(!has&&okForm){db.lessons.push(mk(S.date,S.time,S.dur,S.mod,S.ins));n++}
        others.forEach((x,i)=>{if(S.pick[i]&&x.time){db.lessons.push(mk(x.date,x.time,x.minutes||S.dur,FGM[x.kind]||"",matchIns(x.instructor)||S.ins));n++}});
        const skipped=others.filter((x,i)=>S.pick[i]&&!x.time).length;
        if(!n){toast(skipped?"Mancava l'ora: scrivila e riprova":"Niente da inserire");return}
        save();shut();try{schedaGuida(u.id)}catch(z){}
        toast(n===1?"Guida inserita nella scheda":n+" guide inserite nella scheda");try{buzz(12)}catch(z){}
      };
    };
    draw();
  };
  el.addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;if(b.dataset.f==="x")shut();if(b.dataset.f==="again")start()});
  start();
}
window.fotoGuida=fgOpen;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-d14-foto]");if(b){e.stopPropagation();e.preventDefault();fgOpen(b.dataset.d14Foto)}},true);
/* il pulsante sta in cima alla scheda guida, solo per titolare e segreteria */
window.sgExtra=u=>{let m=null;try{m=me()}catch(e){}return m&&canManage(m)&&u&&u.role==="allievo"?`<div class="sg-foto"><button data-d14-foto="${u.id}">📷 Leggi la scheda dalla foto</button></div>`:""};
}
})()}
