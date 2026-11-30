/* ================= V8: Management blindato ================= */
let UNLOCK=null;
function mgLock(){}
if(MGMT){
const SK=KEY+"_sec",VK=KEY+"_vault",LK=KEY+"_lock",ITER=600000;
try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+"_last")}catch(e){}
db=structuredClone(BLANK);fixDb();
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const hex=u=>[...new Uint8Array(u)].map(x=>x.toString(16).padStart(2,"0")).join("");
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const h256=async t=>hex(await crypto.subtle.digest("SHA-256",enc.encode("ddm|"+t)));
async function derive(pw,salt,iter){
  const base=await crypto.subtle.importKey("raw",enc.encode(pw.normalize("NFC")),"PBKDF2",false,["deriveBits"]);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:iter},base,512));
  const ver=hex(await crypto.subtle.digest("SHA-256",bits.slice(0,32)));
  const key=await crypto.subtle.importKey("raw",bits.slice(32),"AES-GCM",false,["encrypt","decrypt"]);bits.fill(0);return{ver,key}}
async function seal(key,obj){const iv=rnd(12);const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(obj)));return{iv:b64(iv),ct:b64(ct)}}
async function unseal(key,box){return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:ub64(box.iv)},key,ub64(box.ct))))}
/* codice dal telefono (TOTP, come Google Authenticator) */
const B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const b32e=u=>{let b="",o="";u.forEach(x=>b+=x.toString(2).padStart(8,"0"));for(let i=0;i<b.length;i+=5)o+=B32[parseInt(b.slice(i,i+5).padEnd(5,"0"),2)];return o};
const b32d=s=>{let b="";for(const c of s)b+=B32.indexOf(c).toString(2).padStart(5,"0");const o=[];for(let i=0;i+8<=b.length;i+=8)o.push(parseInt(b.slice(i,i+8),2));return new Uint8Array(o)};
async function totp(secret,ctr){const k=await crypto.subtle.importKey("raw",b32d(secret),{name:"HMAC",hash:"SHA-1"},false,["sign"]);const m=new Uint8Array(8);let c=ctr;for(let i=7;i>=0;i--){m[i]=c%256;c=Math.floor(c/256)}
  const h=new Uint8Array(await crypto.subtle.sign("HMAC",k,m));const o=h[19]&15;return String((((h[o]&127)<<24)|(h[o+1]<<16)|(h[o+2]<<8)|h[o+3])%1e6).padStart(6,"0")}
async function totpCheck(secret,code,last){const now=Math.floor(Date.now()/30000);for(const d of [0,-1,1]){const c=now+d;if(c<=(last||0))continue;if(await totp(secret,c)===code)return c}return 0}
const otpUri=s=>`otpauth://totp/${encodeURIComponent("Drivedar Management:Riccardo")}?secret=${s}&issuer=${encodeURIComponent("Drivedar Management")}&algorithm=SHA1&digits=6&period=30`;
function qrSvg(t){const q=new DDQR.QRCode(-1,DDQR.L.M);q.addData(t);q.make();const n=q.getModuleCount(),m=3;let p="";for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+=`M${c+m} ${r+m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n+2*m} ${n+2*m}" width="196" height="196" shape-rendering="crispEdges" aria-label="Codice QR"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#000"/></svg>`}
const RA="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const recCode=()=>{const r=rnd(8);let s="";r.forEach(x=>s+=RA[x%RA.length]);return s.slice(0,4)+"-"+s.slice(4)};
const recNorm=s=>{s=s.toUpperCase().replace(/[^A-Z0-9]/g,"");return s.length===8?s.slice(0,4)+"-"+s.slice(4):""};
/* regole password */
const WEAK=/password|passw0rd|drivedar|riccardo|valenti|marsala|autoscuola|qwerty|asdfgh|123456|abcdef|letmein|admin/i;
function pwClasses(p){return [/[a-z]/,/[A-Z]/,/\d/,/[^A-Za-z0-9]/].filter(r=>r.test(p)).length}
function pwProblem(p){if(p.length<12)return "Almeno 12 caratteri.";if(WEAK.test(p)||/(.)\1{3,}/.test(p))return "Troppo facile da indovinare: niente nomi, date o sequenze.";if(p.length<16&&pwClasses(p)<3)return "Usa lettere, numeri e un simbolo, oppure una frase di almeno 16 caratteri.";return ""}
function pwScore(p){if(!p)return 0;let s=0;if(p.length>=12)s++;if(p.length>=16)s++;if(pwClasses(p)>=3)s++;if(pwClasses(p)===4||p.length>=20)s++;if(WEAK.test(p)||p.length<8)s=Math.min(s,1);return s}
/* tentativi e dispositivo */
const getJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const setJ=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const dev=()=>{const u=navigator.userAgent;return (/iPhone|iPad/.test(u)?"iPhone/iPad":/Android/.test(u)?"Android":/Mac/.test(u)?"Mac":/Windows/.test(u)?"Windows":/Linux/.test(u)?"Linux":"Dispositivo")+" · "+(/Edg\//.test(u)?"Edge":/Chrome\//.test(u)?"Chrome":/Firefox\//.test(u)?"Firefox":/Safari\//.test(u)?"Safari":"browser")};
const lockSt=()=>getJ(LK,{fails:0,until:0,bad:[],last:0});
function failed(){const l=lockSt();l.fails=(l.fails||0)+1;l.bad=(l.bad||[]).concat([{ts:Date.now(),d:dev()}]).slice(-50);if(l.fails>=5)l.until=Date.now()+Math.min(3600e3,30e3*2**(l.fails-5));setJ(LK,l);return l}
const waitLeft=()=>Math.max(0,(lockSt().until||0)-Date.now());
const mmss=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
/* salvataggio: solo cifrato, mai in chiaro */
let _svP=Promise.resolve();
save=function(){if(!UNLOCK)return true;const snap=JSON.stringify(db),key=UNLOCK.key;
  _svP=_svP.then(async()=>{const iv=rnd(12);const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(snap));if(UNLOCK&&UNLOCK.key===key)localStorage.setItem(VK,JSON.stringify({iv:b64(iv),ct:b64(ct)}))}).catch(()=>toast("Salvataggio non riuscito"));return true};
async function writeSec(key,secObj,salt,ver){const old=getJ(SK,{});setJ(SK,{v:1,iter:ITER,salt:salt?b64(salt):old.salt,ver:ver||old.ver,box:await seal(key,secObj),created:old.created||Date.now()})}
async function finishUnlock(key,secObj){
  const box=getJ(VK,null);let data={};if(box){try{data=await unseal(key,box)}catch(e){data={}}}
  db=Object.assign(structuredClone(BLANK),data);fixDb();db.admin={h:"mgmt",name:"Riccardo"};db.session=null;
  const l=lockSt(),bad=l.bad||[];db.secLog=db.secLog||[];bad.forEach(b=>db.secLog.unshift({ts:b.ts,ok:0,d:b.d}));
  db.secLog.unshift({ts:Date.now(),ok:1,d:dev()});db.secLog=db.secLog.slice(0,60);setJ(LK,{fails:0,until:0,bad:[],last:l.last||0});
  UNLOCK={key,sec:secObj};L={step:null};CS.in=true;CS.tab=bad.length?"set":"home";V={tab:"console"};_act=Date.now();save();
  const o=$("#mglock");if(o)o.remove();render();
  if(bad.length)toast(bad.length===1?"C'è stato 1 tentativo sbagliato dall'ultimo accesso":`Ci sono stati ${bad.length} tentativi sbagliati dall'ultimo accesso`)}
mgLock=function(why){UNLOCK=null;db=structuredClone(BLANK);fixDb();CS.in=false;L={step:null};try{closeSheet()}catch(e){}render();if(why)toast(why)};
/* schermata di blocco */
let L={step:null,tmp:null};
const LOCK_IC=SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',14);
function busy(sel,t){const b=$(sel);if(b){b.disabled=true;b.dataset.t=b.textContent;b.innerHTML=`<span class="lk-spin"></span> ${t}`}}
function unbusy(sel){const b=$(sel);if(b){b.disabled=false;b.textContent=b.dataset.t||"Avanti"}}
function lockView(){
  $("#app").innerHTML="";let o=$("#mglock");if(!o){o=document.createElement("div");o.id="mglock";document.body.appendChild(o)}
  clearInterval(L.iv);const sec=getJ(SK,null);
  if(!sec&&!(L.step||"").startsWith("s"))L={step:"s1"};
  if(sec&&!L.step)L={step:"pw"};
  const card=(t,p,inner,steps)=>`<div class="lk-card">${steps?`<div class="lk-dots">${[1,2,3].map(i=>`<i class="${i<=steps?"on":""}"></i>`).join("")}</div>`:""}<div class="lk-logo">${logo(68)}</div><div class="lk-brand">Drivedar <b>Management</b></div><h2>${t}</h2>${p?`<p class="lk-p">${p}</p>`:""}${inner}</div><div class="lk-foot">${LOCK_IC} Dati cifrati su questo dispositivo · password + codice dal telefono</div>`;
  const S=L.step,t=L.tmp;
  if(S==="s1"){
    o.innerHTML=card("Crea la tua password","La chiave che cifra tutto il Management. Usane una che non usi da nessun'altra parte.",`<div class="field"><input id="p1" type="password" autocomplete="new-password" placeholder="Almeno 12 caratteri"></div><div class="lk-meter"><i id="pm"></i></div><div class="lk-hint" id="ph">Meglio una frase: «Il-mare-di-Mozia-alle-7!»</div><div class="field"><input id="p2" type="password" autocomplete="new-password" placeholder="Ripeti la password"></div><div class="err" id="pe"></div><button class="btn y full" id="pg">Continua</button><p class="lk-p sm">Non esiste un "recupera password": se la perdi, il Management va azzerato. Scrivila su carta e tienila al sicuro.</p>`,1);
    $("#p1").oninput=()=>{const p=$("#p1").value,s=pwScore(p);$("#pm").style.width=(p?Math.max(8,s*25):0)+"%";$("#pm").className="s"+s;$("#ph").textContent=p?["Troppo debole","Debole","Discreta","Buona","Ottima"][s]:"Meglio una frase: «Il-mare-di-Mozia-alle-7!»"};
    const go=async()=>{const p=$("#p1").value,e=pwProblem(p);if(e)return $("#pe").textContent=e;if(p!==$("#p2").value)return $("#pe").textContent="Le due password non coincidono.";
      busy("#pg","Preparo la cifratura…");const salt=rnd(16);const {ver,key}=await derive(p,salt,ITER);
      L={step:"s2",tmp:{salt,ver,key,secret:b32e(rnd(20)),codes:Array.from({length:8},recCode)}};lockView()};
    $("#pg").onclick=go;$("#p2").onkeydown=e=>{if(e.key==="Enter")go()};$("#p1").focus();return}
  if(S==="s2"){
    const uri=otpUri(t.secret);
    o.innerHTML=card("Collega il telefono","Dopo la password, ogni volta ti chiederà un codice di 6 cifre che cambia ogni 30 secondi. Senza il tuo telefono nessuno entra.",`<ol class="lk-steps"><li>Scarica <b>Google Authenticator</b> sul telefono (gratis).</li><li>Tocca <b>+</b> → <b>Scansiona un codice QR</b> e inquadra questo:</li></ol><div class="lk-qr">${qrSvg(uri)}</div><details class="lk-key"><summary>Sei sul telefono o non riesci a inquadrarlo?</summary><a class="btn g full" href="${uri}">Aggiungi con un tocco</a><p>Oppure scegli <b>Inserisci chiave di configurazione</b> e scrivi:</p><code>${t.secret.match(/.{1,4}/g).join(" ")}</code><span>Nome: Drivedar Management · Tipo: basata sul tempo</span></details><p class="lk-lab">Poi scrivi qui il codice che vedi nell'app:</p><input id="tc" class="lk-code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"><div class="err" id="te"></div><button class="btn y full" id="tg">Verifica</button>`,2);
    const go=async()=>{const c=$("#tc").value.replace(/\D/g,"");if(c.length!==6)return $("#te").textContent="Scrivi le 6 cifre.";const ok=await totpCheck(t.secret,c,0);if(!ok)return $("#te").textContent="Codice sbagliato. Controlla che l'ora del telefono sia automatica e riprova.";t.ctr=ok;L.step="s3";lockView()};
    $("#tg").onclick=go;$("#tc").oninput=()=>{if($("#tc").value.replace(/\D/g,"").length===6)go()};return}
  if(S==="s3"){
    o.innerHTML=card("Codici di emergenza","Se perdi il telefono, ognuno di questi codici sostituisce il codice di 6 cifre, una volta sola. Salvali lontano da questo computer.",`<div class="lk-rec">${t.codes.map(c=>`<code>${c}</code>`).join("")}</div><button class="btn g full" id="rcp">Copia i codici</button><label class="lk-chk"><input type="checkbox" id="rok"> Li ho salvati in un posto sicuro</label><div class="err" id="re"></div><button class="btn y full" id="rg">Apri il Management</button>`,3);
    $("#rcp").onclick=()=>{try{navigator.clipboard.writeText("Drivedar Management · codici di emergenza\n"+t.codes.join("\n"));toast("Codici copiati")}catch(e){toast("Copiali a mano")}};
    $("#rg").onclick=async()=>{if(!$("#rok").checked)return $("#re").textContent="Prima salva i codici e spunta la casella.";busy("#rg","Apro…");
      const secObj={totp:t.secret,rec:await Promise.all(t.codes.map(h256))};await writeSec(t.key,secObj,t.salt,t.ver);
      localStorage.removeItem(VK);setJ(LK,{fails:0,until:0,bad:[],last:t.ctr});finishUnlock(t.key,secObj)};return}
  const waitBox=sel=>{const w=waitLeft();if(!w)return false;const b=$(sel);b.disabled=true;const upd=()=>{const x=waitLeft();if(!x){clearInterval(L.iv);lockView();return}$("#lw").textContent=`Troppi tentativi sbagliati. Riprova tra ${mmss(x)}.`};$("#lw").hidden=false;upd();L.iv=setInterval(upd,1000);return true};
  if(S==="pw"){
    o.innerHTML=card("Bentornato","Inserisci la tua password.",`<div class="field"><input id="lp" type="password" autocomplete="current-password" placeholder="Password"></div><div class="lk-wait" id="lw" hidden></div><div class="err" id="le"></div><button class="btn y full" id="lg">Avanti</button><button class="lk-link" id="lost">Ho perso la password</button>`);
    if(waitBox("#lg"))return;
    const go=async()=>{if(waitLeft())return lockView();const p=$("#lp").value;if(!p)return;busy("#lg","Controllo…");const s=getJ(SK,null);
      const {ver,key}=await derive(p,ub64(s.salt),s.iter||ITER);
      if(ver!==s.ver){const l=failed();unbusy("#lg");$("#lp").value="";if(l.until>Date.now())return lockView();$("#le").textContent=`Password sbagliata.${l.fails>=3?` Ancora ${5-l.fails} tentativi, poi si blocca.`:""}`;return}
      try{L={step:"otp",tmp:{key,secObj:await unseal(key,s.box)}};lockView()}catch(e){unbusy("#lg");$("#le").textContent="Dati di sicurezza danneggiati."}};
    $("#lg").onclick=go;$("#lp").onkeydown=e=>{if(e.key==="Enter")go()};$("#lp").focus();
    $("#lost").onclick=()=>sheet("Azzera il Management",`<p class="note">Senza password i dati non si possono aprire: sono cifrati. L'unica strada è cancellare password, codice e dati del Management <b>su questo dispositivo</b> e ripartire da zero. L'app Drivedar non viene toccata.</p><div class="field"><label>Per confermare scrivi AZZERA</label><input id="zz" autocomplete="off"></div><button class="btn r full" id="zgo">Cancella tutto e ricomincia</button>`,()=>$("#zgo").onclick=()=>{if($("#zz").value.trim().toUpperCase()!=="AZZERA")return toast("Scrivi AZZERA");[SK,VK,LK].forEach(k=>localStorage.removeItem(k));closeSheet();L={step:"s1"};lockView()});
    return}
  if(S==="otp"||S==="rec"){
    const rec=S==="rec";
    o.innerHTML=card(rec?"Codice di emergenza":"Codice dal telefono",rec?"Scrivi uno dei codici di emergenza che hai salvato. Ogni codice vale una volta.":"Apri Google Authenticator e scrivi il codice di <b>Drivedar Management</b>.",`${rec?`<input id="oc" class="lk-code rec" maxlength="9" autocomplete="off" placeholder="XXXX-XXXX">`:`<input id="oc" class="lk-code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••">`}<div class="lk-wait" id="lw" hidden></div><div class="err" id="oe"></div><button class="btn y full" id="og">Entra</button><button class="lk-link" id="osw">${rec?"Usa il codice dal telefono":"Ho perso il telefono: usa un codice di emergenza"}</button><button class="lk-link" id="obk">Torna alla password</button>`);
    $("#osw").onclick=()=>{L.step=rec?"otp":"rec";lockView()};$("#obk").onclick=()=>{L={step:"pw"};lockView()};
    if(waitBox("#og"))return;
    let running=false;
    const go=async()=>{if(running)return;if(waitLeft())return lockView();running=true;const v=$("#oc").value;const {key,secObj}=t;
      if(rec){const n=recNorm(v);const h=n&&await h256(n);const i=h?secObj.rec.indexOf(h):-1;
        if(i<0){running=false;const l=failed();if(l.until>Date.now())return lockView();return $("#oe").textContent="Codice non valido o già usato."}
        secObj.rec.splice(i,1);await writeSec(key,secObj);await finishUnlock(key,secObj);toast(`Codice di emergenza usato: te ne restano ${secObj.rec.length}. Ricollega il telefono in Impostazioni.`);return}
      const c=v.replace(/\D/g,"");if(c.length!==6){running=false;return $("#oe").textContent="Scrivi le 6 cifre."}
      const ok=await totpCheck(secObj.totp,c,lockSt().last);
      if(!ok){running=false;$("#oc").value="";const l=failed();if(l.until>Date.now())return lockView();return $("#oe").textContent="Codice sbagliato o già usato. Aspetta il prossimo."}
      const l=lockSt();l.last=ok;setJ(LK,l);finishUnlock(key,secObj)};
    $("#og").onclick=go;$("#oc").oninput=()=>{if(!rec&&$("#oc").value.replace(/\D/g,"").length===6)go()};$("#oc").onkeydown=e=>{if(e.key==="Enter")go()};$("#oc").focus();return}
}
const _r10=render;
render=function(){if(!UNLOCK){lockView();return}_r10()};
/* blocco automatico */
let _act=Date.now(),_hid=0;
["pointerdown","keydown","wheel","touchstart"].forEach(e=>addEventListener(e,()=>{_act=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(UNLOCK&&Date.now()-_act>10*60e3)mgLock("Bloccato dopo 10 minuti senza attività")},15000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)_hid=Date.now();else if(UNLOCK&&_hid&&Date.now()-_hid>5*60e3)mgLock("Bloccato perché eri via da più di 5 minuti")});
/* sicurezza dentro Impostazioni */
function linkPhoneSheet(){
  const secret=b32e(rnd(20)),uri=otpUri(secret);
  sheet("Ricollega il telefono",`<p class="note">Inquadra il nuovo codice con Google Authenticator. Il vecchio smette di funzionare.</p><div class="lk-qr">${qrSvg(uri)}</div><details class="lk-key"><summary>Scrivi la chiave a mano</summary><code>${secret.match(/.{1,4}/g).join(" ")}</code></details><div class="field"><input id="nc" class="lk-code" inputmode="numeric" maxlength="6" placeholder="Codice di 6 cifre"></div><button class="btn y full" id="ncg">Conferma</button>`,()=>$("#ncg").onclick=async()=>{
    const ok=await totpCheck(secret,$("#nc").value.replace(/\D/g,""),0);if(!ok)return toast("Codice sbagliato");UNLOCK.sec.totp=secret;await writeSec(UNLOCK.key,UNLOCK.sec);const l=lockSt();l.last=ok;setJ(LK,l);closeSheet();toast("Telefono ricollegato");consoleView()})}
function newCodesSheet(){
  const codes=Array.from({length:8},recCode);
  sheet("Nuovi codici di emergenza",`<p class="note">I vecchi codici non valgono più. Salva questi lontano da questo computer.</p><div class="lk-rec">${codes.map(c=>`<code>${c}</code>`).join("")}</div><button class="btn y full" id="ncc">Copia e chiudi</button>`,async()=>{
    UNLOCK.sec.rec=await Promise.all(codes.map(h256));await writeSec(UNLOCK.key,UNLOCK.sec);
    $("#ncc").onclick=()=>{try{navigator.clipboard.writeText("Drivedar Management · codici di emergenza\n"+codes.join("\n"))}catch(e){}closeSheet();consoleView()}})}
function changePwSheet(){
  sheet("Cambia password",`<div class="field"><label>Password attuale</label><input id="c0" type="password" autocomplete="current-password"></div><div class="field"><label>Nuova password</label><input id="c1" type="password" autocomplete="new-password" placeholder="Almeno 12 caratteri"></div><div class="field"><label>Ripeti la nuova</label><input id="c2" type="password" autocomplete="new-password"></div><div class="err" id="ce"></div><button class="btn y full" id="cgo">Cambia password</button>`,()=>$("#cgo").onclick=async()=>{
    const s=getJ(SK,null),p0=$("#c0").value,p1=$("#c1").value;const e=pwProblem(p1);if(e)return $("#ce").textContent=e;if(p1!==$("#c2").value)return $("#ce").textContent="Le nuove password non coincidono.";
    busy("#cgo","Ricifro tutto…");const a=await derive(p0,ub64(s.salt),s.iter||ITER);if(a.ver!==s.ver){failed();unbusy("#cgo");return $("#ce").textContent="La password attuale è sbagliata."}
    const salt=rnd(16),n=await derive(p1,salt,ITER);await writeSec(n.key,UNLOCK.sec,salt,n.ver);UNLOCK.key=n.key;save();await _svP;
    db.secLog.unshift({ts:Date.now(),ok:2,d:dev()});save();closeSheet();toast("Password cambiata");consoleView()})}
const _cv10=consoleView;
consoleView=function(){
  if(!UNLOCK)return render();
  _cv10();if(CS.tab!=="set")return;const sec=$("#app .con section");if(!sec)return;
  const log=(db.secLog||[]).slice(0,10);const bad=log.filter(x=>!x.ok).length;
  sec.insertAdjacentHTML("afterbegin",`<div class="cbox lk-sec"><h3>${IC.shield} Sicurezza</h3>
    <div class="lk-row"><span>Password</span><b class="ok">Attiva</b></div><div class="lk-row"><span>Codice dal telefono</span><b class="ok">Attivo</b></div>
    <div class="lk-row"><span>Codici di emergenza</span><b class="${UNLOCK.sec.rec.length<3?"warn":"ok"}">${UNLOCK.sec.rec.length} rimasti</b></div>
    <div class="lk-row"><span>Dati</span><b>Cifrati (AES-256)</b></div><div class="lk-row"><span>Blocco automatico</span><b>10 minuti</b></div>
    <div class="lk-btns"><button class="btn g sm" id="scp">Cambia password</button><button class="btn g sm" id="stf">Ricollega il telefono</button><button class="btn g sm" id="snc">Nuovi codici</button><button class="btn r sm" id="slk">Blocca ora</button></div>
    <h4>Ultimi accessi${bad?` · <span class="warn">${bad} sbagliati</span>`:""}</h4>
    <div class="lk-log">${log.map(x=>`<div class="${x.ok?"":"bad"}"><i></i><span class="grow">${x.ok===2?"Password cambiata":x.ok?"Accesso riuscito":"Tentativo sbagliato"}<small>${esc(x.d||"")}</small></span><time>${new Date(x.ts).toLocaleString("it-IT",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</time></div>`).join("")}</div></div>`);
  $("#scp").onclick=changePwSheet;$("#stf").onclick=linkPhoneSheet;$("#snc").onclick=newCodesSheet;$("#slk").onclick=()=>mgLock("Management bloccato")};
/* logo nero del Management */
const _lg10=logo;
logo=function(s=40,theme){if(theme)return _lg10(s,theme);const id="lg"+(++_lg),sm=s<34;
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-label="Drivedar Management" style="flex:none;display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C2E33"/><stop offset="1" stop-color="#060607"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#${id})"/><rect x="1" y="1" width="98" height="98" rx="22" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/><path d="${DROAD}" fill="none" stroke="#F4F4F2" stroke-width="${sm?17:15}" stroke-linejoin="round"/><path d="${DROAD}" pathLength="190" fill="none" stroke="#FFC800" stroke-width="${sm?3.4:2.4}" stroke-dasharray="${sm?"6 4":"5.5 4.5"}" stroke-dashoffset="${sm?8:7.75}"/></svg>`};
const _sp10=splash;
splash=function(){_sp10();const w=$("#splash .sp-word");if(w)w.innerHTML='Drivedar <span style="opacity:.55;font-weight:600">Management</span>';const s=$("#splash .sp-sl");if(s)s.textContent="Area riservata";const sp=$("#splash");if(sp)sp.classList.add("mg")};
}
/* grafica: icone a linea al posto delle emoji negli stati vuoti */
const EIC={"🗓️":'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',"🎉":'<path d="M4 20l5-14 9 9z"/><path d="M14 4v2M19 9h2M17.5 5.5l-1.5 1.5"/>',"🏫":'<path d="M3 10l9-6 9 6"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>',"👋":'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',"💬":'<path d="M20 12a8 8 0 01-11.6 7.1L4 20l1-4.2A8 8 0 1120 12z"/>',"📸":'<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M9 7l1.5-3h3L15 7"/>',"⛔":'<circle cx="12" cy="12" r="9"/><path d="M7.5 12h9"/>',"🔎":'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',"🤝":'<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/><path d="M2.5 20a6.5 6.5 0 0113 0M15 14.2a5 5 0 016.5 4.8"/>'};
function polishDom(){$$("#app .empty .e").forEach(e=>{const k=e.textContent.trim();if(EIC[k]){e.innerHTML=SV(EIC[k],26);e.classList.add("ln")}});
  $$("#app .empty").forEach(e=>{if(e.innerHTML.includes("Premi + per aggiungere una guida"))e.innerHTML=e.innerHTML.replace("Premi + per aggiungere una guida o una lezione di teoria.","Tocca «Fissa una guida» qui sotto per aggiungerne una.")})}
const _r10b=render;render=function(){_r10b();try{polishDom()}catch(e){}};
if(!(typeof DD_SB!=="undefined"&&window.supabase)){splash();render()}
