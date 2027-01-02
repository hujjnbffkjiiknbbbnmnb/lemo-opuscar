(()=>{"use strict";
/* ---------- base ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LG=window.LINGUE;
const M=Object.assign({lic:null,lang:null,ex:{},err:{},out:[],sf:[],nick:""},LS("dd_nuova")||{});
if(!LG.includes(M.lang)){const n=(navigator.language||"it").slice(0,2).toLowerCase();M.lang=LG.includes(n)?n:"it"}
const salva=()=>LS("dd_nuova",M);
const t=(k,o)=>{const r=window.T_[k];let s=r?r[LG.indexOf(M.lang)]||r[0]:k;if(o)for(const x in o)s=s.replace("{"+x+"}",o[x]);return s};
const LOC={it:"it-IT",en:"en-GB",ar:"ar",ru:"ru-RU",uk:"uk-UA",ro:"ro-RO"};
const buzz=x=>{try{navigator.vibrate&&navigator.vibrate(x)}catch(e){}};
const TEL="+393276943462",WA="393276943462";
const Q_=location.pathname.replace(/drivedar\/.*$/,"q/");
const LIC={B:{f:"q-uff.json",g:"g-b.json",m:20,c:"b"},AM:{f:"q-am.json",m:25,c:"m"}};
const IC=(p,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${p}</svg>`;
const I={
 strada:IC('<path d="M8 3 4 21M16 3l4 18M12 4v2.5M12 10.5v3M12 17.5V21"/>'),
 sfida:IC('<path d="M13 2 5 14h6l-1 8 9-13h-6l0-7Z"/>'),
 scuola:IC('<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11.5V16c1.8 1.7 3.8 2.5 6 2.5s4.2-.8 6-2.5v-4.5M22 9v6"/>'),
 io:IC('<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4 3.6-6 7.5-6s6.700 2 7.500 6"/>'),
 x:IC('<path d="m6 6 12 12M18 6 6 18"/>'),ok:IC('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
 av:IC('<path d="m9 5 7 7-7 7"/>'),chi:IC('<path d="M4 5h16v11H10l-5 4v-4H4V5Z"/><path d="M8.500 9.500h7M8.500 12.500h4"/>'),
 orol:IC('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9.500 2h5"/>'),manda:IC('<path d="M4 12 20 4l-5 16-3.500-6.500L4 12Z"/>'),
 camp:IC('<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2.500H4L6 16ZM10 21h4"/>'),occ:IC('<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>')};
/* ---------- server ---------- */
const SB=window.supabase?supabase.createClient("https://zukyunsdujbohfitiocg.supabase.co","sb_publishable_kwRar7n6xyJJ3LGWL6Wz9A_VL39Tttr",{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit",storageKey:"dd_sb"}}):null;
const rpc=async(n,a)=>{if(!SB)throw Error("offline");const r=await Promise.race([SB.rpc(n,a),new Promise((_,k)=>setTimeout(()=>k(Error("rete")),12000))]);if(r.error)throw r.error;return r.data};
const uso=e=>{rpc("uso_log",{p_app:"ragazzi",p_evento:e}).catch(()=>{})};
const TKK=["drivedar_cloud_d14_tk","drivedar_cloud_d13_tk"];
const TK=()=>{for(const k of TKK){const v=LS(k);if(typeof v==="string"&&v.length>=20)return v}return""};
const caso=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
let PF=null,RD=null; // profilo quiz e stato "pronto" dal server
async function profilo(){const k=TK();if(!k)return;try{const[p,r]=await Promise.all([rpc("qp_me",{p_tok:k}),rpc("qp_ready",{p_tok:k})]);if(p){PF=p;RD=r;
  /* le prove gia' sul server (fatte su un altro giorno o con la versione vecchia) tornano sul telefono */
  for(const e of(r&&r.ex)||[]){if(!LIC[e.l])continue;const L=M.ex[e.l]=M.ex[e.l]||[];if(!L.some(x=>x.t===e.t||(x.e===e.e&&Math.abs(x.t-e.t)<36e5)))L.push({e:e.e,t:e.t})}
  for(const l in M.ex)M.ex[l]=M.ex[l].sort((a,b)=>a.t-b.t).slice(-15);salva();if(!OV)disegna()}}catch(e){}}
/* le prove fatte senza internet, o prima di iscriversi, partono una alla volta */
let inv=false;
async function spedisci(){if(inv||!TK()||!M.out.length||M.stop===oggi())return;inv=true;try{while(M.out.length){const o=M.out[0];
  try{await rpc("qp_xp_log",{p_tok:TK(),p_kind:o.k,p_lic:o.l,p_n:o.n,p_errors:o.e,p_secs:o.s});if(o.a)await rpc("qp_topic_log",{p_tok:TK(),p_lic:o.l,p_topics:o.a}).catch(()=>{});M.out.shift();salva()}
  catch(e){const m=e.message||"";if(/troppo presto/.test(m)){await new Promise(r=>setTimeout(r,21500));continue}if(/per oggi basta/.test(m)){M.stop=oggi();salva()}else if(/non autorizzato/.test(m)){M.out=[];salva()}break}}}finally{inv=false}}
const registra=o=>{M.out.push(o);if(!TK())M.out=M.out.filter(x=>x.k==="exam").slice(-14);M.out=M.out.slice(-30);salva();spedisci()};
const oggi=()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});
/* ---------- domande ---------- */
const DQ={};
const carica=l=>DQ[l]=DQ[l]||(async()=>{const L=LIC[l],r=await fetch(Q_+L.f);if(!r.ok)throw Error("quiz");const D=await r.json();
  let g=null;if(L.g)try{g=await(await fetch(Q_+L.g)).json()}catch(e){}
  const d=D.d.map((x,i)=>({i,a:x[0],q:x[1],v:!!x[2],f:x[3],k:imp(x[1]+"|"+(x[3]||""))}));
  const G={};d.forEach(x=>{const k=g?g[x.i]:x.f?"f"+x.f:null;x.g=k;if(k!=null)(G[k]=G[k]||[]).push(x)});
  return{c:D.c,d,G,perA:D.c.map((_,a)=>d.filter(x=>x.a===a))}})().catch(e=>{delete DQ[l];throw e});
const imp=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const dado=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const mesc=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fig=f=>f?`<figure><img src="${Q_}i/${esc(f)}.png" alt="" draggable="false"></figure>`:"";
/* perche': un'altra frase vera dello stesso quesito ministeriale */
const perche=(D,x)=>{const r=`<p>${t(x.v?"era_v":"era_f")}</p>`;if(x.v||x.g==null)return r;
  const V=(D.G[x.g]||[]).filter(y=>y.v&&y.q!==x.q);if(!V.length)return r;const par=s=>new Set(s.toLowerCase().split(/[^a-zàèéìòù0-9]+/).filter(w=>w.length>3)),A=par(x.q);
  const y=V.map(v=>[v,[...par(v.q)].filter(w=>A.has(w)).length]).sort((a,b)=>b[1]-a[1])[0][0];
  return r+`<div class="ver"><small>${t("invece")}</small><b lang="it" dir="ltr">${esc(y.q)}</b><em>${t("listato")}</em></div>`};
const errL=()=>M.err[M.lic]=M.err[M.lic]||{};
const segna=(x,ok)=>{const E=errL();if(ok){if(E[x.k]!=null){if(++E[x.k]>=2)delete E[x.k]}}else E[x.k]=0;salva()};
const argom=(D,R)=>{const o={};R.forEach(r=>{const a=D.c[r.x.a];o[a]=o[a]||[0,0];o[a][0]++;if(!r.ok)o[a][1]++});return o};
/* ---------- pronto davvero ---------- */
const ultime=()=>(M.ex[M.lic]||[]).slice(-15);
const stato=()=>{const L=ultime(),n=L.filter(x=>x.e<=3).length;return{L,n,si:L.length===15&&n>=13,man:Math.max(1,13-n,L.length<15?Math.min(13,15-L.length):0)}};
const corsie=(L,tot=15)=>`<div class="corsie" aria-hidden="true">${Array.from({length:tot},(_,i)=>{const e=L[i];return`<i class="${!e?"":e.e<=3?"si":"no"}"></i>`}).join("")}</div>`;
/* ---------- telaio ---------- */
const ST=window.Strada($("#cielo"));let TAB="strada",OV=null;
const V=$("#vista"),F=$("#foglio"),B=$("#barra");
const brind=s=>{const b=$("#brindisi");b.textContent=s;b.classList.add("on");clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove("on"),2600)};
const apri=(h,cl="")=>{if(!F.open)F.showModal();F.className=cl;F.innerHTML=`<div class="maniglia"></div><button class="chiudi" data-chiudi aria-label="${t("esci")}">${I.x}</button>${h}`;F.scrollTop=0;return F};
const chiudi=()=>{if(F.open)F.close()};
F.addEventListener("click",e=>{if(e.target===F||e.target.closest("[data-chiudi]"))chiudi()});
F.addEventListener("cancel",e=>{e.preventDefault();chiudi()});
/* tasto indietro del telefono: chiude quello che e' aperto, poi lascia uscire */
addEventListener("popstate",()=>{const f=F.open,o=OV&&OV.indietro;if(f||o||TAB!=="strada"){history.pushState({g:1},"");if(f)chiudi();else if(o)OV.indietro();else vai("strada")}else history.back()});
const chiedi=(p,si,cb,ross,n)=>{const f=apri(`<h2>${esc(p)}</h2>${n?`<p>${esc(n)}</p>`:""}<div class="col"><button class="bt ${ross?"ro":"gi"}" id="si">${si}</button><button class="bt li" data-chiudi>${t("annulla")}</button></div>`);$("#si",f).onclick=()=>{chiudi();setTimeout(cb,30)}};
const vai=x=>{TAB=x;OV=null;scrollTo(0,0);disegna();uso({strada:"tab_home",sfida:"sfide",scuola:"tab_community",io:"tab_me"}[x])};
function barra(){B.innerHTML=[["strada","strada"],["sfida","scontro"],["scuola","scuola"],["io","io"]].map(([k,l])=>`<button data-t="${k}" ${TAB===k?'aria-current="page"':""}>${I[k]}<span>${t(l)}</span>${k==="scuola"&&nonLetti()?'<u></u>':""}</button>`).join("")}
B.onclick=e=>{const b=e.target.closest("[data-t]");if(b)vai(b.dataset.t)};
function disegna(){document.documentElement.lang=M.lang;document.documentElement.dir=M.lang==="ar"?"rtl":"ltr";document.body.className=OV?"gioco":"t-"+TAB;B.hidden=!!OV;
  if(OV){OV.disegna();return}barra();ST.orizzonte(TAB==="strada"?.69:.42);({strada:vStrada,sfida:vSfida,scuola:vScuola,io:vIo})[TAB]()}
const capo=(h,s)=>`<header class="capo"><h1>${h}</h1>${s?`<p>${s}</p>`:""}</header>`;
/* ---------- strada (inizio) ---------- */
function vStrada(){if(!M.lic)return sceltaPatente();const S=stato(),n=Object.keys(errL()).length,L=LIC[M.lic];
  V.innerHTML=`<div class="alto"><img src="marchio.webp" alt="Autoscuola Valenti" width="120" height="68"><button class="chip" id="pat">${M.lic==="B"?"A · B":"AM"}</button><button class="chip tondo" id="chi" aria-label="${t("aiuto")}">${I.chi}</button></div>
  <section class="eroe"><button class="pronto" id="reg"><span>${t("pronto_t")}</span><b><bdi>${S.n}</bdi><small>${t("su15",{n:15})}</small></b></button>${corsie(S.L)}
  <p>${!S.L.length?t("inizia"):S.si?t("pronto_si"):S.man===1?t("manca1"):t("mancano",{n:S.man})}</p></section>
  <section class="foglia"><button class="bt gi grande" id="sim"><b>${t("simula")}</b><small>${t("sim_d",{n:30,m:L.m})}</small></button>
  <div class="righe">
   <button id="vel"><i class="tess a">10</i><span><b>${t("veloce")}</b><small>${t("veloce_d")}</small></span>${I.av}</button>
   <button id="err" ${n?"":"disabled"}><i class="tess r">${n>99?"99+":n}</i><span><b>${t("errori")}</b><small>${n?t("err_d",{n}):t("err_0")}</small></span>${I.av}</button>
   <button id="arg"><i class="tess b">${M.lic==="B"?25:22}</i><span><b>${t("arg")}</b><small>${t("arg_d")}</small></span>${I.av}</button></div>
  <p class="nota">${t("fonte",{n:(M.lic==="B"?7020:2061).toLocaleString(LOC[M.lang])})}. ${t("q_it")}</p></section>`;
  $("#pat").onclick=()=>{M.lic=null;disegna()};$("#chi").onclick=assistente;$("#reg").onclick=()=>apri(`<h2>${t("pronto_t")}</h2>${corsie(S.L)}<p>${t("regola")}</p><button class="bt gi" data-chiudi>${t("ok")}</button>`);
  $("#sim").onclick=()=>esame();$("#vel").onclick=()=>allena("topic");$("#err").onclick=()=>allena("err");$("#arg").onclick=argomenti;carica(M.lic).catch(()=>{})}
function sceltaPatente(){B.hidden=true;V.innerHTML=`<div class="alto"><img src="marchio.webp" alt="Autoscuola Valenti" width="120" height="68"><button class="chip" id="lin">${NOMI_LINGUE[LG.indexOf(M.lang)]}</button></div><section class="eroe scelta"><h1>${t("patente")}</h1></section>
  <section class="foglia due"><button class="pt" data-l="B"><b>A · B</b><span>${t("pB")}</span><small>${t("pBd")}</small></button><button class="pt" data-l="AM"><b>AM</b><span>${t("pAM")}</span><small>${t("pAMd")}</small></button><p class="nota">${t("q_it")}</p></section>`;
  $("#lin").onclick=lingue;$$("[data-l]").forEach(b=>b.onclick=()=>{M.lic=b.dataset.l;salva();ST.vai(3);disegna()})}
function lingue(){const f=apri(`<h2>${t("lingua")}</h2><div class="righe">${LG.map((l,i)=>`<button data-g="${l}" lang="${l}"><span><b>${NOMI_LINGUE[i]}</b></span>${l===M.lang?I.ok:""}</button>`).join("")}</div>`);
  $$("[data-g]",f).forEach(b=>b.onclick=()=>{M.lang=b.dataset.g;salva();chiudi();disegna();uso("lingua")})}
async function argomenti(){let D;try{D=await carica(M.lic)}catch(e){return brind(t("e_rete"))}
  const W={};((RD&&RD.weak)||[]).forEach(w=>W[w.t]=w);
  const f=apri(`<h2>${t("arg")}</h2><div class="righe fitte">${D.c.map((c,i)=>`<button data-a="${i}"><span><b lang="it">${esc(c)}</b><small>${D.perA[i].length}${W[c]?` · ${Math.round(W[c].w/W[c].n*100)}% ${t("sbagliato").toLowerCase()}`:""}</small></span>${I.av}</button>`).join("")}</div>`);
  $$("[data-a]",f).forEach(b=>b.onclick=()=>{chiudi();setTimeout(()=>allena("topic",+b.dataset.a),40)})}
/* ---------- allenamento: risposta subito ---------- */
const entra=o=>{OV=o;scrollTo(0,0);disegna()};
const fuori=()=>{OV=null;scrollTo(0,0);disegna()};
const testata=(a,b,extra="")=>`<div class="gt"><button class="chip tondo" id="via" aria-label="${t("esci")}">${I.x}</button><div class="tacche" role="img" aria-label="${t("dom_n",{a:a+1,b})}">${Array.from({length:b},(_,i)=>`<i class="${i<a?"f":i===a?"o":""}"></i>`).join("")}</div>${extra}</div>`;
async function allena(k,a){let D;try{D=await carica(M.lic)}catch(e){return brind(t("e_rete"))}
  let L;if(k==="err"){const E=errL();L=mesc(D.d.filter(x=>E[x.k]!=null)).slice(0,10);if(!L.length){M.err[M.lic]={};salva();return disegna()}}else L=mesc(a!=null?D.perA[a]:D.d).slice(0,10);
  uso(k==="err"?"miei_errori":a!=null?"per_argomento":"quiz_veloce");
  let i=0,R=[],t0=Date.now(),risp=null;
  const o={indietro(){OV=null;disegna()},disegna(){ST.orizzonte(.78);
    if(i>=L.length)return esito();const x=L[i];
    V.innerHTML=testata(i,L.length)+`<article class="dom ${x.f?"cf":""}"><small lang="it">${esc(D.c[x.a])}</small>${fig(x.f)}<p lang="it" dir="ltr">${esc(x.q)}</p></article>
     <div class="vf" id="vf"><button data-v="1" class="v">${t("vero")}</button><button data-v="0" class="f">${t("falso")}</button></div>`;
    $("#via").onclick=fuori;$$("#vf button").forEach(b=>b.onclick=()=>{if(risp!==null)return;risp=b.dataset.v==="1";const ok=risp===x.v;R.push({x,ok});segna(x,ok);ok?ST.giusto():ST.sbagliato();buzz(ok?12:[30,50,30]);
      b.classList.add(ok?"ok":"ko");$("#vf").classList.add("fatto");
      const d=document.createElement("div");d.className="esit "+(ok?"ok":"ko");d.setAttribute("role","status");d.innerHTML=`<h2>${ok?I.ok:I.x}${t(ok?"giusto":"sbagliato")}</h2>${ok?"":perche(D,x)}<button class="bt bi" id="av">${t("avanti")}</button>`;V.appendChild(d);$("#av").onclick=()=>{i++;risp=null;scrollTo(0,0);o.disegna()};$("#av").focus({preventScroll:true})})}};
  const esito=()=>{const g=R.filter(r=>r.ok).length;if(!o.reg){o.reg=1;registra({k:k==="err"?"err":"topic",l:M.lic,n:R.length,e:R.length-g,s:Math.round((Date.now()-t0)/1000),a:argom(D,R)})}
    ST.vai(2);V.innerHTML=`<section class="fine"><b class="num"><bdi>${g}</bdi></b><h1>${t("giuste",{a:g,b:R.length})}</h1><div class="col"><button class="bt gi" id="an">${t("ancora")}</button><button class="bt ve" id="fi">${t("fine")}</button></div></section>`;
    $("#an").onclick=()=>{allena(k,a)};$("#fi").onclick=fuori};
  entra(o)}
/* ---------- simulazione d'esame ---------- */
async function esame(){let D;try{D=await carica(M.lic)}catch(e){return brind(t("e_rete"))}
  uso("simulazione");const base=D.perA.map(a=>mesc(a)[0]).filter(Boolean),pr=new Set(base.map(x=>x.i));
  const altri=mesc(D.d.filter(x=>x.a<10&&!pr.has(x.i))).slice(0,30-base.length),L=mesc(base.concat(altri)).slice(0,30),A=Array(30).fill(null);
  let i=0,t0=Date.now(),fineT=t0+LIC[M.lic].m*6e4,R=null,tk=null;
  const mm=()=>{const s=Math.max(0,Math.ceil((fineT-Date.now())/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
  const conta=()=>{if(R||OV!==o)return clearInterval(tk);const e=$("#oro");if(e){e.textContent=mm();e.parentNode.classList.toggle("poco",fineT-Date.now()<12e4)}if(Date.now()>=fineT){brind(t("tempo"));if(F.open)F.close();chiude()}};
  const chiude=()=>{if(R)return;clearInterval(tk);R=L.map((x,j)=>({x,ok:A[j]===x.v,r:A[j]}));R.forEach(r=>segna(r.x,r.ok));const e=R.filter(r=>!r.ok).length;
    (M.ex[M.lic]=M.ex[M.lic]||[]).push({e,t:Date.now()});M.ex[M.lic]=M.ex[M.lic].slice(-15);
    registra({k:"exam",l:M.lic,n:30,e,s:Math.round((Date.now()-t0)/1000),a:argom(D,R)});setTimeout(profilo,4000);scrollTo(0,0);o.disegna()};
  const o={indietro(){if(R){OV=null;return disegna()}esci()},disegna(){if(R)return esito();ST.orizzonte(.78);const x=L[i],ult=i===29;
    V.innerHTML=`<div class="gt"><button class="chip tondo" id="via" aria-label="${t("esci")}">${I.x}</button><span class="chip oro">${I.orol}<bdi id="oro">${mm()}</bdi></span><button class="chip" id="cons">${t("consegna")}</button></div>
     <div class="numeri" id="nu">${L.map((_,j)=>`<button data-n="${j}" class="${A[j]!==null?"f":""}" ${j===i?'aria-current="true"':""}>${j+1}</button>`).join("")}</div>
     <article class="dom ${x.f?"cf":""}">${fig(x.f)}<p lang="it" dir="ltr">${esc(x.q)}</p></article>
     <div class="vf" id="vf"><button data-v="1" class="v ${A[i]===true?"sel":""}" aria-pressed="${A[i]===true}">${t("vero")}</button><button data-v="0" class="f ${A[i]===false?"sel":""}" aria-pressed="${A[i]===false}">${t("falso")}</button></div>
     <div class="nav2"><button class="chip" id="ind" ${i?"":"disabled"}>${t("indietro")}</button><button class="chip" id="ava" ${ult?"disabled":""}>${t("avanti")}</button></div>`;
    const c=$(`[data-n="${i}"]`);c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.clientWidth/2+20;
    $("#via").onclick=esci;$("#cons").onclick=cons;$("#ind").onclick=()=>{i--;o.disegna()};$("#ava").onclick=()=>{i++;o.disegna()};$$("[data-n]").forEach(b=>b.onclick=()=>{i=+b.dataset.n;o.disegna()});
    $$("#vf button").forEach(b=>b.onclick=()=>{A[i]=b.dataset.v==="1";buzz(8);ST.vai(1.6);if(!ult)i++;o.disegna();if(ult&&!A.includes(null))cons()})}};
  const esci=()=>chiedi(t("esci_q"),t("esci"),()=>{clearInterval(tk);fuori()},1);
  const cons=()=>{const v=A.filter(x=>x===null).length;chiedi(v?t("cons_v",{n:v}):t("consegna")+"?",v?t("cons_si"):t("consegna"),chiude)};
  const esito=()=>{const e=R.filter(r=>!r.ok).length,si=e<=3,S=stato();si?ST.vai(3.2):ST.vai(.6);ST.orizzonte(.86);
    V.innerHTML=`<section class="fine ${si?"si":"no"}"><b class="num"><bdi>${e}</bdi></b><h1>${t(si?"superata":"nonsup")}</h1><p>${e===0?t("n_err0"):e===1?t("n_err1"):t("n_err",{n:e})}</p>${corsie(S.L)}
     <div class="col">${e?`<button class="bt gi" id="ri">${t("rivedi")}</button>`:""}<button class="bt ve" id="fi">${t("fine")}</button></div></section>
     ${!TK()?`<section class="foglia mini"><h2>${t("prof_s")}</h2><p>${t("prof_p")}</p><button class="bt bl" id="ps">${t("prof_s")}</button></section>`:""}`;
    $("#fi").onclick=fuori;if($("#ps"))$("#ps").onclick=()=>creaProfilo();
    if($("#ri"))$("#ri").onclick=()=>apri(`<h2>${t("rivedi")}</h2>${R.filter(r=>!r.ok).map(r=>`<article class="riv">${fig(r.x.f)}<p lang="it" dir="ltr"><b>${esc(r.x.q)}</b></p>${perche(D,r.x)}</article>`).join("")}<button class="bt gi" data-chiudi>${t("ok")}</button>`,"alto")};
  entra(o);tk=setInterval(conta,500)}
/* ---------- sfida: 5 domande, 5 secondi ---------- */
async function partita(lic,seme,fatto){let D;try{D=await carica(lic)}catch(e){return brind(t("e_rete"))}
  const r=dado(seme),L=mesc(D.d.filter(x=>x.q.length<95),r).slice(0,5);let i=0,g=0,ms=0,t0=0,tm=0,fer=true;
  /* le figure si scaricano prima: i 5 secondi devono essere uguali per tutti */
  await Promise.all(L.filter(x=>x.f).map(x=>new Promise(k=>{const m=new Image();m.onload=m.onerror=k;m.src=Q_+"i/"+x.f+".png";setTimeout(k,5000)})));
  const o={indietro(){clearTimeout(tm);OV=null;disegna()},disegna(){ST.orizzonte(.78);const x=L[i];
    V.innerHTML=testata(i,5)+`<div class="cinque"><i id="cin"></i></div><article class="dom ${x.f?"cf":""}">${fig(x.f)}<p lang="it" dir="ltr">${esc(x.q)}</p></article><div class="vf" id="vf"><button data-v="1" class="v">${t("vero")}</button><button data-v="0" class="f">${t("falso")}</button></div>`;
    $("#via").onclick=()=>{clearTimeout(tm);fuori()};fer=false;t0=performance.now();$("#cin").classList.add("via");
    const ris=(v,b)=>{if(fer)return;fer=true;clearTimeout(tm);const d=Math.min(5000,performance.now()-t0),ok=v!==null&&v===x.v;ms+=ok?d:5000;if(ok)g++;ok?ST.giusto():ST.sbagliato();buzz(ok?12:[30,40,30]);$("#cin").style.animationPlayState="paused";
      $$("#vf button").forEach(q=>{if((q.dataset.v==="1")===x.v)q.classList.add("ok");else if(q===b)q.classList.add("ko")});$("#vf").classList.add("fatto");setTimeout(()=>{if(OV!==o)return;if(++i<5)o.disegna();else fatto(g,Math.round(ms))},850)};
    $$("#vf button").forEach(b=>b.onclick=()=>ris(b.dataset.v==="1",b));tm=setTimeout(()=>ris(null),5000)}};
  entra(o)}
const cond=async(testo,url)=>{try{if(navigator.share){await navigator.share({text:testo,url});return}}catch(e){if(e.name==="AbortError")return}try{await navigator.clipboard.writeText(testo+" "+url);brind(t("copiato"))}catch(e){apri(`<p class="link" dir="ltr">${esc(url)}</p>`)}};
const indir=()=>location.origin+location.pathname;
function nick(cb){const n=(PF&&PF.nick)||M.nick;if(n)return cb(n);const f=apri(`<h2>${t("sf_nome")}</h2><form class="col"><input id="nk" maxlength="16" autocomplete="nickname" aria-label="${t("sf_nome")}" required minlength="2"><button class="bt gi">${t("continua")}</button></form>`);setTimeout(()=>$("#nk").focus(),80);
  $("form",f).onsubmit=e=>{e.preventDefault();const v=$("#nk").value.trim();if(v.length<2)return;M.nick=v;salva();chiudi();setTimeout(()=>cb(v),40)}}
const sec=ms=>(ms/1000).toLocaleString(LOC[M.lang],{minimumFractionDigits:1,maximumFractionDigits:1})+"″";
const duello=(a,b)=>`<div class="duello"><div><span>${t("tu")}</span><b>${a.score}</b><small>${sec(a.ms)}</small></div><em>VS</em><div><span>${esc(b?b.nick:"?")}</span><b>${b?b.score:"?"}</b><small>${b?sec(b.ms):""}</small></div></div>`;
const esitoD=(a,b)=>a.score>b.score||(a.score===b.score&&a.ms<b.ms)?1:a.score===b.score&&a.ms===b.ms?0:-1;
function nuovaSfida(){nick(n=>{const seme=crypto.getRandomValues(new Uint32Array(1))[0]>>>1,id=LIC[M.lic||"B"].c+"l"+caso(8);M.lic=M.lic||"B";uso("sfida_amico");
  partita(M.lic,seme,async(g,ms)=>{const mia={score:g,ms};const mostra=()=>{V.innerHTML=`<section class="fine"><h1>${t("giuste",{a:g,b:5})}</h1>${duello(mia,null)}<div class="col"><button class="bt gi" id="ma">${I.manda}${t("sf_manda")}</button><button class="bt ve" id="fi">${t("fine")}</button></div></section>`;
      $("#ma").onclick=()=>cond(t("sf_msg"),indir()+"?s="+id);$("#fi").onclick=fuori};
    const prova=async()=>{try{await rpc("qch_new",{p_id:id,p_seed:seme,p_tok:TK(),p_nick:n,p_score:g,p_ms:ms,p_open:false});M.sf.unshift({id,g,ms,t:Date.now()});M.sf=M.sf.slice(0,12);salva();OV={indietro(){OV=null;disegna()},disegna:mostra};mostra()}
      catch(e){if(/soprannome/.test(e.message||"")){M.nick="";salva();return nick(x=>{n=x;prova()})}OV={indietro(){OV=null;disegna()},disegna(){}};V.innerHTML=`<section class="fine"><h1>${t("e_rete")}</h1><div class="col"><button class="bt gi" id="rp">${t("sf_manda")}</button><button class="bt ve" id="fi">${t("fine")}</button></div></section>`;$("#rp").onclick=prova;$("#fi").onclick=fuori}};prova()})})}
async function sfidaRicevuta(id){const l=Object.keys(LIC).find(k=>LIC[k].c===id[0]);let C=null,err=0;try{C=l?await rpc("qch_get",{p_id:id}):null}catch(e){err=1}
  history.replaceState({g:1},"",indir());const p=C&&C.plays&&C.plays[0];
  const o={indietro(){OV=null;disegna()},disegna(){ST.orizzonte(.72);if(!p){V.innerHTML=`<section class="fine"><h1>${t(err?"e_rete":"sf_no")}</h1><div class="col"><button class="bt gi" id="fi">${t("fine")}</button></div></section>`;$("#fi").onclick=fuori;return}
    V.innerHTML=`<section class="fine"><h1>${t("sf_inv",{n:`<bdi>${esc(p.nick)}</bdi>`})}</h1><p>${t("sf_sot")}</p><div class="col"><button class="bt gi grande" id="gi"><b>${t("sf_vai")}</b></button></div></section>`;
    $("#gi").onclick=()=>nick(n=>partita(l,C.seed,async(g,ms)=>{const m={score:g,ms};try{await rpc("qch_play",{p_id:id,p_tok:TK(),p_nick:n,p_score:g,p_ms:ms})}catch(e){if(/soprannome/.test(e.message||"")){M.nick="";salva()}brind(/gioc/.test(e.message||"")?t("sf_no"):t("e_rete"))}
      const w=esitoD(m,p);ST.vai(w>0?3.2:.8);const fin={indietro(){OV=null;disegna()},disegna(){V.innerHTML=`<section class="fine ${w>0?"si":""}"><h1>${w>0?t("sf_v"):w<0?t("sf_l",{n:`<bdi>${esc(p.nick)}</bdi>`}):t("sf_p2")}</h1>${duello(m,p)}<div class="col"><button class="bt gi" id="rv">${t("sf_riv")}</button><button class="bt ve" id="fi">${t("app_tua")}</button></div></section>`;
        $("#rv").onclick=()=>{M.lic=M.lic||l;OV=null;nuovaSfida()};$("#fi").onclick=()=>{M.lic=M.lic||l;salva();fuori()}}};OV=fin;fin.disegna()}))}};
  entra(o)}
function vSfida(){V.innerHTML=capo(t("sf_h"),t("sfida_d"))+`<section class="foglia"><p>${t("sf_p")}</p><button class="bt gi grande" id="ns"><b>${t("sfida_am")}</b><small>${t("sfida_d")}</small></button>${M.sf.length?`<h2>${t("sf_mie")}</h2><div class="righe" id="ls"></div>`:""}</section>`;
  $("#ns").onclick=nuovaSfida;if(M.sf.length)Promise.all(M.sf.slice(0,8).map(s=>rpc("qch_get",{p_id:s.id}).catch(()=>null))).then(C=>{const l=$("#ls");if(!l)return;l.innerHTML=C.map((c,i)=>{const s=M.sf[i],a=c&&c.plays?c.plays.slice(1):[];if(!a.length)return`<button data-m="${s.id}"><i class="tess a">${s.g}</i><span><b>${t("sf_att")}</b><small>${new Date(s.t).toLocaleDateString(LOC[M.lang],{day:"numeric",month:"short"})}</small></span>${I.manda}</button>`;
    return a.map(p=>{const w=esitoD({score:s.g,ms:s.ms},p);return`<div><i class="tess ${w>0?"b":w<0?"r":"a"}">${s.g}-${p.score}</i><span><b>${w>0?t("sf_v"):w<0?t("sf_l",{n:`<bdi>${esc(p.nick)}</bdi>`}):t("sf_p2")}</b><small><bdi>${esc(p.nick)}</bdi></small></span></div>`}).join("")}).join("");
    $$("[data-m]",l).forEach(b=>b.onclick=()=>cond(t("sf_msg"),indir()+"?s="+b.dataset.m))})}
/* ---------- scuola ---------- */
const DB={dd_profiles:{},dd_members:{},dd_lessons:{},dd_msgs:{},dd_posts:{},dd_schools:{},dd_private:{}};let UT=null,DA=null,SK=null,sin=false,canale=null;
const righe=k=>Object.values(DB[k]);
const io=()=>UT&&DB.dd_profiles[UT.id];const isc=()=>UT&&righe("dd_members").find(m=>m.user_id===UT.id&&m.status!=="no");
const scuola=()=>righe("dd_schools")[0];
const nonLetti=()=>UT?righe("dd_msgs").filter(m=>m.recipient===UT.id&&!m.read&&m.kind==="text").length:0;
const spingi=async a=>{const r=await rpc("dd_push",{p:a});if(r.err&&r.err.length)throw Error(r.err[0].msg);await sincro();return r};
async function sincro(){if(!UT||sin)return;sin=true;try{const r=await rpc("dd_sync",DA?{p_since:DA}:{});for(const k in DB)for(const x of r[k]||[])DB[k][x.id]=x;for(const d of r.deleted||[])if(DB[d.t])delete DB[d.t][d.id];DA=new Date(new Date(r.now)-4000).toISOString();
  if(!io()){const m=UT.user_metadata||{};sin=false;await rpc("dd_push",{p:[{t:"dd_profiles",row:{id:UT.id,role:"allievo",data:{first:m.first||"",last:m.last||"",lic:m.lic||M.lic||"B",age:m.age||"",parent:!!m.parent,step:0,created:Date.now()}}},{t:"dd_private",row:{id:UT.id,data:{login:UT.email||"",phone:m.phone||""}}}]});DA=null;return sincro()}
  const i=isc();if(i&&i.status==="ok"){SK=await rpc("dd_sch_mine").catch(()=>SK);if(!canale)canale=SB.channel("dd-sync-"+i.school_id).on("broadcast",{event:"change"},()=>setTimeout(()=>sincro().then(ridis),300)).subscribe()}
  }catch(e){if(/JWT|accesso richiesto/.test(e.message||""))UT=null}finally{sin=false}}
const ridis=()=>{if(!OV&&!F.open&&(TAB==="scuola"))disegna();else if(!OV)barra();if(F.open&&F.classList.contains("chat"))chatRighe()};
async function dentro(u){UT=u;DA=null;rpc("dd_beat").catch(()=>{});await sincro();if(!OV)disegna()}
function svuota(){UT=null;DA=null;SK=null;for(const k in DB)DB[k]={};if(canale){SB.removeChannel(canale);canale=null}}
const inizio=l=>{/* data e ora sono quelle di Roma */const d=l.data,z=new Date(d.date+"T"+d.time+":00Z"),r=new Date(z.toLocaleString("en-US",{timeZone:"Europe/Rome"})),u=new Date(z.toLocaleString("en-US",{timeZone:"UTC"}));return new Date(z-(r-u))};
const quando=l=>{const g=l.data.date,o=oggi(),dm=new Date(Date.now()+864e5).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"}),s=g===o?t("oggi"):g===dm?t("domani"):new Date(g+"T12:00").toLocaleDateString(LOC[M.lang],{weekday:"short",day:"numeric",month:"short"});return s.charAt(0).toUpperCase()+s.slice(1)+", "+l.data.time};
const eur=n=>new Intl.NumberFormat(LOC[M.lang],{style:"currency",currency:"EUR",minimumFractionDigits:n%1?2:0}).format(n);
function vScuola(){if(!UT){V.innerHTML=capo(t("sc_h"),t("sc_p"))+`<section class="foglia"><button class="bt gi" id="cr">${t("crea")}</button><button class="bt li" id="en">${t("entra")}</button><button class="riga1" id="as"><i class="tess a">${I.chi}</i><span><b>${t("aiuto")}</b><small>${esc(ASS[0].q[LG.indexOf(M.lang)])}</small></span>${I.av}</button></section>`;
    $("#cr").onclick=()=>modulo(true);$("#en").onclick=()=>modulo(false);$("#as").onclick=assistente;return}
  const u=io(),m=isc(),s=scuola();if(!u){V.innerHTML=capo(t("scuola"))+`<section class="foglia"><div class="attesa"></div></section>`;return}
  let h="";
  if(u.role!=="allievo"&&u.role!=="ospite")h=`<p>${t("staff")}</p>`;
  else if(!m)h=`<h2>${t("isc")}</h2><p>${t("isc_p")}</p><button class="bt gi" id="is">${t("isc")}</button>`;
  else if(m.status!=="ok")h=`<p class="avv">${t("isc_att")}</p>`;
  else{const mie=righe("dd_lessons").filter(l=>l.student===UT.id||l.type==="teoria"),fut=mie.filter(l=>l.data.status==="prog"&&+inizio(l)+(l.data.dur||60)*6e4>Date.now()).sort((a,b)=>inizio(a)-inizio(b)),p=fut[0],ist=p&&p.instructor&&DB.dd_profiles[p.instructor],fat=mie.filter(l=>l.type==="guida"&&l.data.status==="fatta").length;
    h=`<div class="guida"><span>${t("pros")}</span>${p?`<b>${esc(quando(p))}</b><small>${t("minuti",{n:p.data.dur||60})}${ist?" · "+t("con",{n:esc(ist.data.first)}):""}${p.data.place?" · "+esc(p.data.place):""}</small><div class="duo"><button class="bt ve" id="ca">${t("cal")}</button>${p.type==="guida"&&inizio(p)>Date.now()?`<button class="bt ve" id="di">${t("disdici")}</button>`:""}</div>`:`<b>${t("pros_0")}</b><small>${t("pros_p")}</small>`}</div>
    ${fut.slice(1,6).map(l=>`<div class="lez"><b>${esc(quando(l))}</b><small>${t("minuti",{n:l.data.dur||60})}</small></div>`).join("")}
    ${SK&&SK.total!=null?(()=>{const r=Math.max(0,SK.total-SK.paid);return`<div class="soldi"><span>${t(r?"resta":"pagato")}</span><b>${eur(r||SK.paid)}</b>${r?`<small>${t("su_t",{n:eur(SK.total)})}</small>`:""}<div class="sb"><i style="width:${SK.total?Math.min(100,SK.paid/SK.total*100):100}%"></i></div></div>`})():""}
    ${SK?`<h2>${t("percorso")}</h2><ol class="perc">${["visita","teoria","rosa","obbl","esame"].map((k,i)=>{const z=(SK.steps||{})[k]||{};return`<li class="${z.ok?"ok":""}"><i>${z.ok?I.ok:i+1}</i><span>${t("st"+(i+1))}</span>${z.d?`<small>${esc(z.d)}</small>`:""}</li>`}).join("")}</ol>`:""}<p class="nota">${t("guide_f",{n:fat})}</p>
    <div class="righe"><button id="me"><i class="tess b">${nonLetti()||I.chi}</i><span><b>${t("mess")}</b></span>${I.av}</button><button id="as"><i class="tess a">?</i><span><b>${t("aiuto")}</b><small>${esc(ASS[1].q[LG.indexOf(M.lang)])}</small></span>${I.av}</button>${avvOk()?"":`<button id="nt"><i class="tess a">${I.camp}</i><span><b>${t("not")}</b><small>${t("not_d")}</small></span>${I.av}</button>`}</div>
    ${(()=>{const P=righe("dd_posts").filter(x=>["avviso","promo","patentato"].includes(x.kind)&&(x.data.text||x.data.title)).sort((a,b)=>(b.data.ts||0)-(a.data.ts||0)).slice(0,4);return P.length?`<h2>${t("avvisi")}</h2>${P.map(x=>`<article class="avviso">${x.data.title?`<b>${esc(x.data.title)}</b>`:""}<p>${esc(x.data.text||"")}</p></article>`).join("")}`:""})()}`;
    setTimeout(()=>{if($("#ca"))$("#ca").onclick=()=>ics(p);if($("#di"))$("#di").onclick=()=>{const po=(s&&s.data.policy)||{},hr=+po.hours||0,tardi=hr&&po.late!=="gratis"&&inizio(p)-Date.now()<hr*36e5;chiedi(t("disd_ok"),t("disdici"),async()=>{try{await spingi([{t:"dd_lessons",row:{id:p.id,data:{...p.data,status:"disdetta"}}}]);brind(t("disdetta"));disegna()}catch(e){brind(t("e_rete"))}},1,tardi?t("disd_t",{n:hr}):"")};
      if($("#me"))$("#me").onclick=chat;if($("#as"))$("#as").onclick=assistente;if($("#nt"))$("#nt").onclick=avvisami})}
  V.innerHTML=capo(u.data.first?esc(u.data.first):t("scuola"),s?esc(s.data.name):"")+`<section class="foglia">${h}</section>`;
  if($("#is"))$("#is").onclick=async()=>{try{const sid=(scuola()||{}).id;if(!sid)throw Error();const a=[];if(u.role!=="allievo")a.push({t:"dd_profiles",row:{id:u.id,role:"allievo"}});a.push({t:"dd_members",row:{id:caso(12),user_id:UT.id,school_id:sid,status:"pending",data:{ts:Date.now()}}});await spingi(a);disegna()}catch(e){brind(t("e_rete"))}}}
function ics(l){const z=d=>d.toISOString().replace(/[-:]|\.\d+/g,""),s=inizio(l),x=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//DriveDar//IT","BEGIN:VEVENT","UID:"+l.id+"@drivedar","DTSTAMP:"+z(new Date()),"DTSTART:"+z(s),"DTEND:"+z(new Date(+s+(l.data.dur||60)*6e4)),"SUMMARY:Guida · Autoscuola Valenti","BEGIN:VALARM","TRIGGER:-PT1H","ACTION:DISPLAY","DESCRIPTION:Guida","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([x],{type:"text/calendar"}));a.download="guida.ics";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const segr=()=>{const i=isc(),L=righe("dd_members").filter(m=>m.school_id===(i||{}).school_id&&m.status==="ok");return(L.find(m=>m.role==="segreteria")||L.find(m=>m.role==="titolare")||{}).user_id};
const staffId=()=>righe("dd_members").filter(m=>m.role!=="allievo"&&m.status==="ok").map(m=>m.user_id);
function chatRighe(){const S=staffId(),L=righe("dd_msgs").filter(m=>m.kind==="text"&&(S.includes(m.sender)||S.includes(m.recipient))).sort((a,b)=>(a.data.ts||0)-(b.data.ts||0)),w=$("#muro");if(!w)return;
  w.innerHTML=L.length?L.map(m=>`<p class="${m.sender===UT.id?"mio":""}">${esc(m.data.text)}<small>${new Date(m.data.ts||m.created_at).toLocaleString(LOC[M.lang],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</small></p>`).join(""):`<p class="nota">${t("mess0")}</p>`;w.scrollTop=w.scrollHeight;
  const n=L.filter(m=>m.recipient===UT.id&&!m.read);if(n.length){n.forEach(m=>m.read=true);rpc("dd_push",{p:n.map(m=>({t:"dd_msgs",row:{id:m.id,read:true}}))}).catch(()=>{})}}
function chat(){apri(`<h2>${t("mess")}</h2><div class="muro" id="muro" role="log"></div><form class="scr"><input id="tx" maxlength="800" placeholder="${t("scrivi")}" aria-label="${t("scrivi")}" autocomplete="off"><button class="bt gi" aria-label="${t("invia")}">${I.manda}</button></form>`,"alto chat");chatRighe();
  $("form",F).onsubmit=async e=>{e.preventDefault();const i=$("#tx"),v=i.value.trim(),to=segr();if(!v||!to)return;i.value="";try{await spingi([{t:"dd_msgs",row:{id:caso(12),sender:UT.id,recipient:to,kind:"text",read:false,data:{text:v,ts:Date.now()}}}]);chatRighe()}catch(x){i.value=v;brind(t("e_rete"))}}}
const errA=e=>{const m=(e.code||"")+" "+(e.message||"");return t(/invalid_cred|Invalid login/i.test(m)?"e_cred":/not.confirmed/i.test(m)?"e_conf":/already|exists/i.test(m)?"e_esiste":/rate|429|many/i.test(m)?"e_molti":/weak|least/i.test(m)?"pw":/invalid/i.test(m)?"e_dati":"e_rete")};
function modulo(nuovo){const c=(id,l,x="")=>`<label>${t(l)}<input id="${id}" ${x}></label>`;
  const f=apri(`<h2>${t(nuovo?"crea":"entra")}</h2><form class="col" novalidate>${nuovo?c("fn","nome",'autocomplete="given-name"')+c("ln","cogn",'autocomplete="family-name"'):""}${c("em","email",'type="email" autocomplete="email" inputmode="email" dir="ltr"')}<label>${nuovo?t("pw"):"Password"}<span class="pw"><input id="pw" type="password" dir="ltr" autocomplete="${nuovo?"new-password":"current-password"}"><button type="button" id="occ" aria-label="Password">${I.occ}</button></span></label>
  ${nuovo?`<label class="sp"><input type="radio" name="eta" value="14">${t("eta14")}</label><label class="sp"><input type="radio" name="eta" value="13">${t("eta13")}</label><label class="sp"><input type="checkbox" id="pr"><span>${t("priv")} · <a href="privacy.html" target="_blank" rel="noopener">${t("privl")}</a></span></label>`:""}
  <p class="er" role="alert" id="er"></p><button class="bt gi" id="ok">${t(nuovo?"crea":"entra")}</button>${nuovo?`<button type="button" class="bt li" id="al">${t("entra")}</button>`:`<button type="button" class="bt li" id="di">${t("dim")}</button>`}</form>`,"alto");
  const er=x=>$("#er").textContent=x;$("#occ").onclick=()=>{const p=$("#pw");p.type=p.type==="password"?"text":"password"};if(nuovo)$("#al").onclick=()=>modulo(false);
  else $("#di").onclick=async()=>{const e=$("#em").value.trim();if(!/^\S+@\S+\.\S+$/.test(e))return er(t("e_dati"));const{error}=await SB.auth.resetPasswordForEmail(e,{redirectTo:indir()});er(error?errA(error):t("dim_ok"))};
  $("form",f).onsubmit=async ev=>{ev.preventDefault();if(!SB)return er(t("e_rete"));const email=$("#em").value.trim().toLowerCase(),password=$("#pw").value;const eta=nuovo&&$("[name=eta]:checked",f);
    if(!/^\S+@\S+\.\S+$/.test(email)||password.length<6||(nuovo&&(!$("#fn").value.trim()||!$("#ln").value.trim()||!eta||!$("#pr").checked)))return er(t("e_dati"));
    const b=$("#ok");b.disabled=true;er("");try{const r=nuovo?await SB.auth.signUp({email,password,options:{emailRedirectTo:indir(),data:{first:$("#fn").value.trim(),last:$("#ln").value.trim(),role:"allievo",lic:M.lic||"B",age:eta.value==="13"?"13":"14+",parent:eta.value==="13"}}}):await SB.auth.signInWithPassword({email,password});
      if(r.error)throw r.error;if(nuovo&&!r.data.session){b.disabled=false;return er(t("conf_m"))}chiudi();await dentro(r.data.user)}catch(e){b.disabled=false;er(errA(e))}}}
/* ---------- avvisi sul telefono ---------- */
const avvOk=()=>"Notification"in window&&Notification.permission==="granted"&&LS("dd_push_ok");
async function avvisami(){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);if(!("PushManager"in window)||!("Notification"in window))return apri(`<h2>${t("not")}</h2><p>${t(ios?"not_ios":"not_no")}</p><button class="bt gi" data-chiudi>${t("ok")}</button>`);
  try{if(await Notification.requestPermission()!=="granted")return brind(t("not_no"));const s="BBzHg84OPMI_T1bAPZlCR8r3Xg24IQw_UJz19oK6PI8GczGbqrDP2aoRMg-R4Ak1MJOS5M9GEqUZd45qhyD78ss".replace(/-/g,"+").replace(/_/g,"/"),k=Uint8Array.from(atob(s+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
    const r=await navigator.serviceWorker.ready,p=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k}),j=p.toJSON();await rpc("dd_wp_save",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_app:"allievo"});LS("dd_push_ok",1);brind(t("not_ok"));disegna()}catch(e){brind(t("e_rete"))}}
/* ---------- assistente ---------- */
function assistente(){const n=LG.indexOf(M.lang),b=`<div class="duo"><a class="bt ve2" href="https://wa.me/${WA}" target="_blank" rel="noopener">${t("wa")}</a><a class="bt li" href="tel:${TEL}">${t("chiama")}</a></div>`;
  apri(`<h2>${t("aiuto")}</h2><div class="muro as" id="asm" role="log"><p>${t("as_c")}</p></div><div class="sug">${ASS.map((a,i)=>`<button data-q="${i}">${esc(a.q[n])}</button>`).join("")}</div><form class="scr"><input id="aq" maxlength="200" placeholder="${t("scrivi")}" aria-label="${t("scrivi")}" autocomplete="off"><button class="bt gi" aria-label="${t("invia")}">${I.manda}</button></form>`,"alto chat2");
  const w=$("#asm"),di=(q,a)=>{w.insertAdjacentHTML("beforeend",`<p class="mio">${esc(q)}</p>`);w.insertAdjacentHTML("beforeend",a?`<p>${esc(a.a[n])}</p>${a.w?b:""}`:`<p>${t("as_no")}</p>${b}`);w.scrollTop=w.scrollHeight};
  $$("[data-q]",F).forEach(x=>x.onclick=()=>{const a=ASS[+x.dataset.q];di(a.q[n],a)});
  const ordine=[7,8,3,6,0,1,2,4,5];
  $("form",F).onsubmit=e=>{e.preventDefault();const v=$("#aq").value.trim();if(!v)return;$("#aq").value="";const i=ordine.find(j=>ASS[j].k.test(v));di(v,i==null?null:ASS[i])}}
/* ---------- io ---------- */
function creaProfilo(){const a=io(),f=apri(`<h2>${t("prof_s")}</h2><p>${t("prof_p")}</p><form class="col" novalidate><label>${t("nome")}<input id="pf" autocomplete="given-name" value="${esc(a?a.data.first:"")}"></label><label>${t("cogn")}<input id="pl" autocomplete="family-name" value="${esc(a?a.data.last:"")}"></label><label>${t("sopr")}<input id="pn" maxlength="16" dir="ltr" value="${esc(/^[A-Za-z0-9._-]{3,16}$/.test(M.nick)?M.nick:"")}"></label>
  <label class="sp"><input type="checkbox" id="pa"><span>${t("all_v")}</span></label><label class="sp"><input type="checkbox" id="pp"><span>${t("priv")} · <a href="privacy.html" target="_blank" rel="noopener">${t("privl")}</a></span></label><label class="sp"><input type="radio" name="et2" value="14">${t("eta14")}</label><label class="sp"><input type="radio" name="et2" value="13">${t("eta13")}</label><p class="er" role="alert" id="er"></p><button class="bt gi">${t("salva")}</button></form>`,"alto");
  $("form",f).onsubmit=async e=>{e.preventDefault();const k=caso(32),n=$("#pn").value.trim();if(!$("#pp").checked||!$("[name=et2]:checked",f)||$("#pf").value.trim().length<2||$("#pl").value.trim().length<2||!/^[A-Za-z0-9._-]{3,16}$/.test(n))return $("#er").textContent=t("e_dati");
    try{await rpc("qp_register",{p_tok:k,p_first:$("#pf").value,p_last:$("#pl").value,p_nick:n,p_claim:$("#pa").checked,p_show:false,p_share:$("#pa").checked});LS(TKK[0],k);M.nick=n;salva();chiudi();await profilo();spedisci();disegna()}catch(x){$("#er").textContent=M.lang==="it"&&x.message?x.message:t(/preso|soprannome/.test(x.message||"")?"sopr":"e_rete")}}}
function vIo(){const p=RD&&RD.par;
  V.innerHTML=capo(PF?`<bdi>${esc(PF.nick)}</bdi>`:t("io"),PF&&PF.streak?t("g_serie")+": "+PF.streak:"")+`<section class="foglia">
  ${TK()?`<div class="gen"><h2>${t("gen")}</h2><p>${t("gen_d")}</p>${p?`<p class="avv">${p.last?t("gen_st",{d:new Date(p.last).toLocaleString(LOC[M.lang],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}):t("gen_st0")}</p>`:""}<button class="bt gi" id="gm">${I.manda}${t(p?"gen_r":"gen_m")}</button>${p?`<button class="bt li" id="go">${t("gen_off")}</button>`:""}</div>
   ${RD&&RD.weak&&RD.weak.length?`<h2>${t("deb")}</h2><div class="righe fitte">${RD.weak.map(w=>`<div><span><b lang="it">${esc(w.t)}</b><small><bdi dir="ltr">${w.w} / ${w.n}</bdi></small></span></div>`).join("")}</div>`:""}`:`<div class="gen"><h2>${t("prof_s")}</h2><p>${t("prof_p")}</p><button class="bt gi" id="ps">${t("prof_s")}</button></div>`}
  <div class="righe"><button id="li"><span><b>${t("lingua")}</b><small>${NOMI_LINGUE[LG.indexOf(M.lang)]}</small></span>${I.av}</button><button id="pa"><span><b>${t("pat")}</b><small>${M.lic==="AM"?"AM":"A · B"}</small></span>${I.av}</button><button id="nt"><span><b>${t("not")}</b><small>${avvOk()?t("not_ok"):t("not_d")}</small></span>${I.av}</button><a href="privacy.html"><span><b>${t("privl")}</b></span>${I.av}</a>
  ${UT?`<button id="lo"><span><b>${t("esci_a")}</b><small dir="ltr">${esc(UT.email||"")}</small></span></button><button id="ce" class="ross"><span><b>${t("canc")}</b></span></button>`:""}${TK()?`<button id="cp" class="ross"><span><b>${t("canc_p")}</b></span></button>`:""}</div></section>`;
  if($("#ps"))$("#ps").onclick=creaProfilo;$("#li").onclick=lingue;$("#pa").onclick=()=>{M.lic=null;TAB="strada";disegna()};$("#nt").onclick=()=>UT?avvisami():vai("scuola");
  if($("#gm"))$("#gm").onclick=async()=>{const b=$("#gm");b.disabled=true;try{const c=await rpc("par_new",{p_tok:TK()});await cond(t("gen_msg"),indir()+"#g="+c);await profilo()}catch(e){brind(t("e_rete"))}disegna()};
  if($("#go"))$("#go").onclick=async()=>{try{await rpc("par_off",{p_tok:TK()});await profilo();disegna()}catch(e){brind(t("e_rete"))}};
  if($("#lo"))$("#lo").onclick=async()=>{await SB.auth.signOut();svuota();disegna()};
  if($("#ce"))$("#ce").onclick=()=>chiedi(t("canc_q"),t("canc"),async()=>{try{await rpc("dd_delete_me");await SB.auth.signOut();svuota();disegna()}catch(e){brind(M.lang==="it"&&e.message?e.message:t("e_rete"))}},1);
  if($("#cp"))$("#cp").onclick=()=>chiedi(t("canc_p")+"?",t("canc_p"),async()=>{try{await rpc("qp_delete",{p_tok:TK()});TKK.forEach(k=>localStorage.removeItem(k));PF=RD=null;M.ex={};M.err={};M.out=[];salva();disegna()}catch(e){brind(t("e_rete"))}},1)}
/* ---------- pagina del genitore ---------- */
async function genitore(c){let G=null,er=0;try{G=await rpc("par_get",{p_code:c})}catch(e){er=1}
  const o={disegna(){ST.orizzonte(.69);const li=`<button class="chip" id="lin">${NOMI_LINGUE[LG.indexOf(M.lang)]}</button>`,al=`<div class="alto"><img src="marchio.webp" alt="Autoscuola Valenti" width="120" height="68">${li}</div>`;
    if(!G)V.innerHTML=al+`<section class="eroe scelta"><h1>${t(er?"e_rete":"g_no")}</h1></section>`;
    else{const L=G.ex||[],n=L.filter(x=>x.e<=3).length,m=L.length?L.reduce((a,x)=>a+x.e,0)/L.length:0,g=G.guide;
     V.innerHTML=al+`<section class="eroe"><button class="pronto" disabled><span>${t("g_h",{n:esc(G.first)})}</span><b><bdi>${n}</bdi><small>${t("su15",{n:15})}</small></b></button>${corsie(L)}<p>${L.length?t("superate"):t("g_0")}</p></section><section class="foglia"><p>${t("g_regola")}</p>
      <div class="dati"><div><b>${L.length?m.toLocaleString(LOC[M.lang],{maximumFractionDigits:1}):"–"}</b><span>${t("g_media")}</span><small>${t("g_max")}</small></div><div><b>${G.streak||0}</b><span>${t("g_serie")}</span></div></div>
      ${(G.weak||[]).length?`<h2>${t("g_deb")}</h2><div class="righe fitte">${G.weak.map(w=>`<div><span><b lang="it">${esc(w.t)}</b><small><bdi dir="ltr">${w.w} / ${w.n}</bdi></small></span></div>`).join("")}</div>`:""}
      ${g?`<div class="guida"><span>${t("pros")}</span><b>${g.next&&g.next.d?esc(quando({data:{date:g.next.d,time:g.next.t}})):t("pros_0")}</b><small>${t("guide_f",{n:g.done})}</small></div>`:""}
      <div class="duo"><a class="bt ve2" href="https://wa.me/${WA}" target="_blank" rel="noopener">${t("wa")}</a><a class="bt li" href="tel:${TEL}">${t("chiama")}</a></div></section>`}
    $("#lin").onclick=lingue}};OV=o;disegna()}
/* ---------- partenza ---------- */
if(!history.state)history.replaceState({b:1},"");history.pushState({g:1},"");
const P=new URLSearchParams(location.search),gc=(location.hash.match(/^#g=([0-9a-f]{64})$/)||[])[1],sid=P.get("s");
if(gc)genitore(gc);else{disegna();if(sid&&/^[bm]l[a-z0-9]{6,10}$/.test(sid))sfidaRicevuta(sid);else uso("visita")}
if(SB&&!gc){SB.auth.onAuthStateChange((e,s)=>{if(e==="PASSWORD_RECOVERY")setTimeout(()=>{const f=apri(`<h2>${t("pw_new")}</h2><form class="col"><input id="np" type="password" minlength="6" autocomplete="new-password" aria-label="${t("pw")}"><p class="er" id="er" role="alert"></p><button class="bt gi">${t("salva")}</button></form>`);$("form",f).onsubmit=async x=>{x.preventDefault();const{error}=await SB.auth.updateUser({password:$("#np").value});if(error)$("#er").textContent=errA(error);else{chiudi();brind(t("ok"))}}},300)});
  SB.auth.getSession().then(({data})=>{if(data&&data.session)dentro(data.session.user)}).catch(()=>{});profilo();spedisci();
  setInterval(()=>{if(!document.hidden&&UT)sincro().then(ridis)},6e4);document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(UT)sincro().then(ridis);spedisci()}});if(P.get("go")==="chat")TAB="scuola"}
addEventListener("offline",()=>brind(t("offl")));
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
