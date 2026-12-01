/* ================= V3 · CORE ================= */
const APP_DEF={theme:"auto",slogan:"La tua patente, prima di tutto",banner:"",visitorHours:2,subPrice:0,feat:{stories:true,friends:true,stickers:true}};
function fixDb(){
  db.app=Object.assign({},APP_DEF,db.app||{});db.app.feat=Object.assign({},APP_DEF.feat,db.app.feat||{});
  ["friends","calls","accounts"].forEach(k=>{if(!Array.isArray(db[k]))db[k]=[]});
  ["notified","usage","views"].forEach(k=>{if(!db[k]||typeof db[k]!=="object")db[k]={}});
  db.schools.forEach(s=>{s.policy=s.policy||{hours:24,late:"pagata"};if(s.price==null)s.price=0;s.verify=s.verify||{status:s.verified?"ok":"none"}});
}
fixDb();
ROLE.ospite="Ospite";
/* sessione per scheda: due schede = due account (così chiamate e messaggi arrivano dal vivo) */
try{const ss=sessionStorage.getItem("dd_s");if(ss!==null)db.session=ss||null;else{const l=localStorage.getItem(KEY+"_last");if(l&&db.users.some(u=>u.id===l))db.session=l}}catch(e){}
save=function(){
  try{sessionStorage.setItem("dd_s",db.session||"");localStorage.setItem(KEY+"_last",db.session||"")}catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast("Memoria piena: elimina qualche foto");return false}
};
/* nome dell'allievo di una guida: registrato oppure "senza app" (solo nome) */
function lname(l){return l&&l.guest&&!l.student?l.guest.n:fullname(user(l&&l.student))}
function owed(l){return l.type==="guida"&&!l.paid&&(l.status==="fatta"||(l.status==="disdetta"&&l.charged))}
const isGuest=u=>u&&u.role==="ospite";
function resetAlerts(){aq=[];abusy=false;const a=document.getElementById("alert");if(a){clearTimeout(a._t);a.classList.remove("show")}}
function signIn(u){resetAlerts();db.session=u.id;V={tab:"home"};if(!db.accounts.includes(u.id))db.accounts.push(u.id);save()}
const euro=n=>"€ "+(Math.round(n*100)/100).toLocaleString("it-IT");

/* ---------- logo: una D d'asfalto con la strada dentro ---------- */
const THEMES={
  classico:{n:"Classico",bg:["#FFE14D","#FFC800"],d:"#2E333B",dot:"#FFD60A"},
  natale:{n:"Natale",bg:["#F25C5C","#C81E2B"],d:"#2E333B",dot:"#FFD60A",snow:1},
  estate:{n:"Estate",bg:["#FFC24D","#FF8A00"],d:"#2E333B",dot:"#FFF3B0"},
  notte:{n:"Notte",bg:["#3A4250","#1C2027"],d:"#FFD60A",dot:"#fff",dash:"#2E333B"}
};
/* logo a tema: "auto" lo cambia da solo in base al periodo dell'anno */
function seasonTheme(d){const m=d.getMonth()+1,g=d.getDate();
  if(m===12||(m===1&&g<=6))return"natale";
  if((m===6&&g>=15)||m===7||m===8||(m===9&&g<=15))return"estate";
  return"classico"}
function curTheme(){const t=db.app&&db.app.theme;return t&&t!=="auto"&&THEMES[t]?t:seasonTheme(new Date())}
let _lg=0;
logo=function(s=40,theme){
  const t=THEMES[theme||curTheme()]||THEMES.classico;const id="lg"+(++_lg);const small=s<34;
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-label="Drivedar" style="flex:none;display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset="1" stop-color="${t.bg[1]}"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#${id})"/>${t.snow?'<g fill="#fff" opacity=".85"><circle cx="80" cy="16" r="2.4"/><circle cx="88" cy="30" r="1.6"/><circle cx="72" cy="84" r="2"/><circle cx="86" cy="70" r="1.5"/><circle cx="14" cy="12" r="1.5"/></g>':""}<path d="M24 20h22a30 30 0 0 1 0 60H24z" fill="${t.d}"/>${small?`<path d="M33 72V28h12a22 22 0 0 1 0 44" fill="none" stroke="${t.dash||"#fff"}" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>`:`<path d="M33 72V28h12a22 22 0 0 1 0 44" fill="none" stroke="${t.dash||"#fff"}" stroke-width="2.8" stroke-dasharray="6 5" stroke-linecap="round"/>`}<circle cx="45" cy="72" r="5.5" fill="${t.dot}"/></svg>`;
};

/* ---------- suoni ---------- */
function tone(f,t0,d,type="sine",vol=.22){const a=ac();if(!a)return;const t=a.currentTime+t0;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.setValueAtTime(vol,t+d*.7);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
function ding(){tone(1318,0,.16);tone(1760,.12,.32)}
/* squillo Drivedar: motore che sale di giri + doppio clacson */
function carRing(){
  const a=ac();if(!a)return;try{a.resume()}catch(e){}const t=a.currentTime;
  const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type="sawtooth";
  o.frequency.setValueAtTime(48,t);o.frequency.exponentialRampToValueAtTime(165,t+.6);o.frequency.exponentialRampToValueAtTime(62,t+.95);
  f.type="lowpass";f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1100,t+.6);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.06);g.gain.setValueAtTime(.2,t+.82);g.gain.linearRampToValueAtTime(0,t+.98);
  o.connect(f).connect(g).connect(a.destination);o.start(t);o.stop(t+1);
  [[1.08,.16],[1.32,.34]].forEach(([d,len])=>[370,466].forEach(fr=>tone(fr,d,len,"square",.07)));
  try{navigator.vibrate&&navigator.vibrate([300,120,300])}catch(e){}
}
function ringback(){tone(425,0,1,"sine",.12)}

/* ---------- amici ---------- */
const frel=(a,b)=>db.friends.find(f=>(f.a===a&&f.b===b)||(f.a===b&&f.b===a));
function friendsOf(id){return db.friends.filter(f=>f.status==="ok"&&(f.a===id||f.b===id)).map(f=>f.a===id?f.b:f.a).filter(x=>user(x))}
function mutual(a,b){const fb=friendsOf(b);return friendsOf(a).filter(x=>fb.includes(x))}
function mutualIn(sid,uid_){return friendsOf(uid_).filter(x=>{const s=mySchool(user(x));return s&&s.id===sid})}
function addFriend(to){const u=me();if(frel(u.id,to))return;db.friends.push({id:uid(),a:u.id,b:to,status:"pending",ts:Date.now()});save()}
function faces(ids,s=24){return `<span class="faces">${ids.slice(0,3).map(id=>av(user(id),s)).join("")}</span>`}
function canChat(u,o){if(!o||o.blocked)return false;const s=mySchool(u),so=mySchool(o);if(s&&so&&s.id===so.id&&(isStaff(u)||isStaff(o)))return true;const f=frel(u.id,o.id);return !!(f&&f.status==="ok")||db.msgs.some(m=>(m.from===o.id&&m.to===u.id)||(m.from===u.id&&m.to===o.id))}

/* ---------- adesivi a tema guida ---------- */
const STK={
  stop:['STOP','<polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="#E5484D" stroke="#fff" stroke-width="5"/><text x="50" y="61" text-anchor="middle" font-size="27" font-weight="900" fill="#fff" font-family="Arial">STOP</text>'],
  prec:['Dare precedenza','<path d="M6 12h88L50 92z" fill="#fff" stroke="#E5484D" stroke-width="10" stroke-linejoin="round"/>'],
  verde:['Verde!','<rect x="30" y="4" width="40" height="92" rx="14" fill="#2E333B"/><circle cx="50" cy="24" r="11" fill="#4a2020"/><circle cx="50" cy="50" r="11" fill="#4a4320"/><circle cx="50" cy="76" r="12" fill="#22C55E"/><circle cx="50" cy="76" r="18" fill="#22C55E" opacity=".25"/>'],
  rosso:['Fermo lì','<rect x="30" y="4" width="40" height="92" rx="14" fill="#2E333B"/><circle cx="50" cy="24" r="18" fill="#FF4D4F" opacity=".25"/><circle cx="50" cy="24" r="12" fill="#FF4D4F"/><circle cx="50" cy="50" r="11" fill="#4a4320"/><circle cx="50" cy="76" r="11" fill="#1f3a28"/>'],
  foglio:['Foglio rosa','<rect x="16" y="6" width="68" height="88" rx="6" fill="#F9C6D3" stroke="#E79AB0" stroke-width="3" transform="rotate(-6 50 50)"/><g transform="rotate(-6 50 50)" stroke="#C9708A" stroke-width="3" stroke-linecap="round"><path d="M28 30h44M28 42h44M28 54h30"/></g><text x="50" y="82" text-anchor="middle" font-size="12" font-weight="900" fill="#9B3657" font-family="Arial" transform="rotate(-6 50 50)">FOGLIO ROSA</text>'],
  patente:['Patente!','<rect x="4" y="20" width="92" height="60" rx="9" fill="#F7D4DC" stroke="#D98CA0" stroke-width="3"/><rect x="12" y="30" width="24" height="30" rx="4" fill="#fff"/><circle cx="24" cy="41" r="6" fill="#C9708A"/><path d="M15 58c2-6 16-6 18 0" fill="#C9708A"/><text x="64" y="40" text-anchor="middle" font-size="11" font-weight="900" fill="#9B3657" font-family="Arial">PATENTE</text><path d="M44 50h38M44 60h28" stroke="#C9708A" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="70" r="5" fill="#1D5FBF"/>'],
  bip:['BIP!','<path d="M50 3l11 20 22-8-6 22 20 11-20 11 6 22-22-8-11 20-11-20-22 8 6-22L3 48l20-11-6-22 22 8z" fill="#FFD60A" stroke="#2E333B" stroke-width="3" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" font-size="24" font-weight="900" fill="#2E333B" font-family="Arial">BIP!</text>'],
  volante:['Si parte','<circle cx="50" cy="50" r="40" fill="none" stroke="#2E333B" stroke-width="11"/><circle cx="50" cy="50" r="11" fill="#2E333B"/><path d="M12 46q38-12 76 0M50 61v29" stroke="#2E333B" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#FFD60A"/>'],
  cono:['Attenzione','<path d="M50 6L78 84H22z" fill="#FF8A00" stroke="#D96C00" stroke-width="3" stroke-linejoin="round"/><path d="M40 34h20l5 15H35zM31 60h38l5 14H26z" fill="#fff"/><rect x="12" y="82" width="76" height="10" rx="4" fill="#2E333B"/>'],
  promosso:['Promosso!','<circle cx="50" cy="42" r="34" fill="#22C55E" stroke="#fff" stroke-width="5"/><path d="M34 42l11 11 21-22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 70l-8 26 14-6 8 10 6-22M70 70l8 26-14-6-8 10-6-22" fill="#1FA971"/><rect x="14" y="70" width="72" height="20" rx="6" fill="#2E333B"/><text x="50" y="84.5" text-anchor="middle" font-size="11" font-weight="900" fill="#FFD60A" font-family="Arial">PROMOSSO!</text>'],
  ritardo:['Arrivo!','<circle cx="50" cy="44" r="36" fill="#fff" stroke="#2E333B" stroke-width="7"/><path d="M50 22v22l14 9" stroke="#E5484D" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="10" y="74" width="80" height="20" rx="6" fill="#E5484D"/><text x="50" y="89" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="Arial">IN RITARDO</text>'],
  grazie:['Grazie!','<path d="M50 88S8 62 8 34a20 20 0 0 1 42-8 20 20 0 0 1 42 8c0 28-42 54-42 54z" fill="#FFD60A" stroke="#2E333B" stroke-width="4"/><text x="50" y="52" text-anchor="middle" font-size="15" font-weight="900" fill="#2E333B" font-family="Arial">GRAZIE!</text>']
};
function stkSvg(k,s=112,sid){
  if(k==="school"){const sc=school(sid);if(!sc)return"";return `<div class="stk-school" style="width:${s}px">${av(sc,s*.78)}<span>${esc(sc.name.split(" ").slice(-1)[0].toUpperCase())}</span></div>`}
  const d=STK[k];if(!d)return"";return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" class="stk" aria-label="${esc(d[0])}">${d[1]}</svg>`;
}
