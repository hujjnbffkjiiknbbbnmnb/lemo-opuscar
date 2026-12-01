/* ================= V3 · ROUTER ================= */
let _enter=false;
go=function(v){V=typeof v==="string"?{tab:v}:v;_enter=true;render();window.scrollTo(0,0)};
tabsFor=function(u){
  const un=unreadCount(u);const f=db.app.feat.friends;
  const freq=db.friends.filter(x=>x.b===u.id&&x.status==="pending").length;
  if(isGuest(u))return[["scopri","Scopri",IC.compass],...(f?[["amici","Amici",IC.users,freq]]:[]),["chat","Chat",IC.chat,un],["me","Profilo",IC.user]];
  if(u.role==="allievo")return[["home","Home",IC.home],["agenda","Agenda",IC.cal],["scopri","Scopri",IC.compass],["chat","Chat",IC.chat,un],...(f?[["amici","Amici",IC.users,freq]]:[["community","Compagni",IC.users]])];
  const s=mySchool(u);const pend=canManage(u)&&s?db.members.filter(m=>m.school===s.id&&m.status==="pending").length:0;
  return[["home","Agenda",IC.cal],["people","Allievi",IC.users,pend],["ai","Assistente",SV('<path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>')],["chat","Chat",IC.chat,un],["feed","Bacheca",IC.board],["school","Autoscuola",IC.school]];
};
IC.compass=SV('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>');
IC.smile=SV('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2M9 9.5h.01M15 9.5h.01"/>',22);
IC.addu=SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5 1.6 0 3 .5 4.1 1.4M19 14v6M16 17h6"/>',20);
IC.tag=SV('<path d="M3 12V4a1 1 0 011-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',20);
IC.shield=SV('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',20);
IC.info=SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',20);
const ACT2={thread:"chat",student:"people",user:"amici",schoolp:null,me:null};
render=function(){fixDb();
  if(location.hash==="#console"||V.tab==="console")return consoleView();
  if(!db.consent)return consentView();
  const u=me();
  if(!u)return authView();
  if(u.blocked)return blockedView(u);
  if(!isGuest(u)){const m=myMembership(u);if(!m||m.status!=="ok")return pendingView(u,m)}
  const tabs=tabsFor(u);const s=mySchool(u);
  const map={ai:()=>aiView(),home:isGuest(u)?scopriView:u.role==="allievo"?studentHome:staffToday,feed:feedView,agenda:studentAgenda,chat:chatList,thread:chatThread,community,amici:friendsView,user:userProfile,scopri:scopriView,people,student:studentCard,school:()=>schoolProfile(s.id),schoolp:()=>schoolProfile(V.id),me:profileView};
  if(!map[V.tab]||(V.tab==="home"&&isGuest(u))||(!s&&["feed","agenda","people","student","school","community"].includes(V.tab)))V={tab:tabs[0][0]};
  const ti=$("#ti");const keep=ti&&V.tab==="thread"?[ti.value,document.activeElement===ti]:null;
  const html=map[V.tab]();
  const act=k=>V.tab===k||ACT2[V.tab]===k||(V.tab==="schoolp"&&k===(isStaff(u)?"school":"scopri"))||(V.tab==="me"&&k==="me");
  $("#app").innerHTML=`<div class="shell">
    <aside class="side"><div class="brand" data-l5="1">${logo(36)} Drivedar</div>
      ${tabs.map(([k,t,i,n])=>`<button class="nv ${act(k)?"on":""}" data-go="${k}">${i}${t}${n?`<span class="pip">${n}</span>`:""}</button>`).join("")}
      <div class="me glass" data-go="me">${av(u,40)}<div class="grow"><b class="ell">${esc(fullname(u))}</b><span class="ell">${ROLE[u.role]}${s?" · "+esc(s.name):""}</span></div></div>
    </aside>
    <main class="main ${_enter?"enter":""}">${db.app.banner?`<div class="banner">${IC.mega}<span>${esc(db.app.banner)}</span></div>`:""}${html}</main>
    <aside class="rail">${rail(u)}</aside>
  </div>
  ${V.tab==="thread"?"":`<nav class="tabs glass strong">${tabs.map(([k,t,i,n])=>`<button class="${act(k)?"on":""}" data-go="${k}">${i}<span>${t}</span>${n?`<span class="pip">${n}</span>`:""}</button>`).join("")}</nav>`}`;
  _enter=false;
  $$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
  const fs=after;after=[];fs.forEach(f=>f());
  if(keep){const n=$("#ti");if(n){n.value=keep[0];if(keep[1])n.focus()}}
  bind5();checkReminders();
};
const _rail=rail;
rail=function(u){
  const s=mySchool(u);
  if(!s){const top=visibleSchools().slice(0,4);then(()=>$$(".rail [data-sp2]").forEach(b=>b.onclick=()=>go({tab:"schoolp",id:b.dataset.sp2,back:"scopri"})));
    return `<div class="glass card"><b>${esc(db.app.slogan)}</b><div class="note" style="margin-top:4px">Offerte, autoscuole e amici: tutto in un posto.</div></div>
    <div class="sec">Autoscuole</div><div class="glass list">${top.map(x=>`<div class="li click" data-sp2="${x.id}">${av(x,40)}<div class="grow"><b class="ell">${esc(x.name)} ${x.verified?badge(14):""}</b><div class="s">${esc(x.city)}</div></div></div>`).join("")||`<div class="li note">Ancora nessuna.</div>`}</div>`}
  return _rail(u).replace(/<p class="note" style="margin:22px 4px">[^<]*<\/p>/,"");
};
/* tocca 5 volte il logo: area creatore (come i menu nascosti delle app vere) */
let _t5=[0,0];
function bind5(){$$("[data-l5]").forEach(el=>el.addEventListener("click",()=>{const n=Date.now();_t5=n-_t5[1]<700?[_t5[0]+1,n]:[1,n];if(_t5[0]>=5){_t5=[0,0];V={tab:"console"};render()}}))}

/* ================= SPLASH ================= */
function splash(){
  const el=document.createElement("div");el.id="splash";
  el.innerHTML=`<div class="sp-logo">${logo(112)}</div><div class="sp-word">Drivedar</div><div class="sp-road"><i></i></div><div class="sp-sl">${esc(db.app.slogan)}</div>`;
  document.body.appendChild(el);setTimeout(()=>el.classList.add("out"),1150);setTimeout(()=>el.remove(),1600);
}

/* ================= REGOLE E COOKIE ================= */
const TXT={
  reg:`<h4>Regolamento di Drivedar</h4><p>Drivedar è il social delle autoscuole: allievi, staff e chi guarda le offerte.</p><ol>
<li><b>Età.</b> Serve avere almeno 13 anni. Sotto i 14 anni serve il consenso di un genitore.</li>
<li><b>Persone vere.</b> Nome e cognome veri. Un account a testa. Lo staff dichiara il ruolo che ha davvero.</li>
<li><b>Rispetto.</b> Niente insulti, minacce, prese in giro o contenuti volgari, nei post, nei commenti e in chat.</li>
<li><b>Foto e sondaggi.</b> Pubblichi solo foto tue o di persone che sono d'accordo. Niente targhe, documenti o dati di altri.</li>
<li><b>Autoscuole.</b> Le offerte devono essere vere e con il prezzo chiaro. La spunta blu va solo alle autoscuole che esistono davvero.</li>
<li><b>Disdette e pagamenti.</b> Le regole le decide ogni autoscuola e le vedi prima di disdire.</li>
<li><b>Segnalazioni.</b> Chi non rispetta le regole può essere sospeso.</li></ol>`,
  priv:`<h4>Privacy</h4><p>Usiamo nome, contatto, ruolo, foto e messaggi solo per far funzionare Drivedar: agenda, chat, bacheca, amici. Non vendiamo i tuoi dati. Puoi decidere chi vede il tuo stato patente e la tua autoscuola, e puoi eliminare l'account.</p>`,
  cookie:`<h4>Cookie</h4><p><b>Necessari</b> (sempre attivi): tengono aperto il tuo accesso, ricordano le tue scelte e salvano i dati dell'app sul dispositivo. Senza, Drivedar non funziona.</p><p><b>Statistiche</b> (facoltativi): contano in forma anonima quali schermate si usano di più, per migliorare l'app.</p>`
};
function consentView(){
  let ok=false;
  $("#app").innerHTML=`<div class="consent"><div class="c-top">${logo(64)}<h1>Benvenuto su Drivedar</h1><p>${esc(db.app.slogan)}. Prima di entrare, due cose importanti.</p></div>
    <div class="c-card glass strong">
      <button class="c-row" data-t="reg">${IC.shield}<div class="grow"><b>Regolamento</b><span>Età minima 13 anni, rispetto, foto e sondaggi</span></div>${IC.right}</button>
      <button class="c-row" data-t="priv">${IC.info}<div class="grow"><b>Privacy</b><span>Cosa usiamo e cosa decidi tu</span></div>${IC.right}</button>
      <button class="c-row" data-t="cookie">${SV('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="14.5" cy="14" r="1"/><circle cx="14" cy="8.5" r=".6"/>',20)}<div class="grow"><b>Cookie</b><span>Necessari sempre attivi, statistiche a scelta</span></div>${IC.right}</button>
      <label class="tick" style="margin-top:14px"><input type="checkbox" id="cok"> Ho letto e accetto il Regolamento e la Privacy</label>
    </div>
    <div class="c-btns"><button class="btn y full" id="call2" disabled>Accetta tutti i cookie</button><button class="btn g full" id="cnec" disabled>Solo i necessari</button></div></div>`;
  $$("[data-t]").forEach(b=>b.onclick=()=>sheet("",`<div class="legal">${TXT[b.dataset.t]}</div><button class="btn d full" id="lgok">Ho capito</button>`,()=>$("#lgok").onclick=closeSheet));
  $("#cok").onchange=e=>{ok=e.target.checked;$("#call2").disabled=$("#cnec").disabled=!ok};
  const done=st=>{db.consent={ts:Date.now(),stats:st,v:1};save();_enter=true;render()};
  $("#call2").onclick=()=>done(true);$("#cnec").onclick=()=>done(false);
}

/* ================= ACCESSO ================= */
authFrame=function(inner){
  $("#app").innerHTML=`<div class="auth"><div class="art">${logo(96)}<h2>${esc(db.app.slogan)}.</h2><p>Guide, promemoria e chat con la tua autoscuola. Amici, bacheca e le offerte di tutte le autoscuole.</p>
    <svg class="road" width="620" height="620" viewBox="0 0 100 100"><path d="M31 23H47A27 27 0 0 1 47 77H31Z" fill="none" stroke="#2E333B" stroke-width="15" stroke-linejoin="round" opacity=".13"/><path d="M31 23H47A27 27 0 0 1 47 77H31Z" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="5.5 4.5" opacity=".55"/></svg></div><div class="panel">${inner}</div></div>`;
  bind5();
};
authView=function(){
  const step=R.step||"welcome";
  if(step==="welcome"){
    const saved=db.accounts.map(user).filter(Boolean);
    authFrame(`<div class="hero w3"><div data-l5="1" class="pop">${logo(108)}</div><h1>Drivedar</h1><p>${esc(db.app.slogan)}</p>
      <div class="feat"><span>🚗 Guide e promemoria</span><span>👥 Amici e bacheca</span><span>🏷️ Offerte delle autoscuole</span></div></div>
      ${saved.length?`<div class="sec" style="margin-top:0">Account su questo dispositivo</div><div class="glass list" style="margin-bottom:14px">${saved.map(x=>`<div class="li click" data-sa="${x.id}">${av(x,40)}<div class="grow"><b class="ell">${esc(fullname(x))}</b><div class="s">${ROLE[x.role]}</div></div>${IC.right}</div>`).join("")}</div>`:""}
      <div style="display:flex;flex-direction:column;gap:10px"><button class="btn y full" id="reg">Crea un account</button><button class="btn g full" id="log">Accedi</button></div>`);
    $("#reg").onclick=()=>{R={step:"role"};authView()};
    $("#log").onclick=()=>{R={step:"login"};authView()};
    $$("[data-sa]").forEach(b=>b.onclick=()=>{R={step:"login",pre:user(b.dataset.sa).login};authView()});return;
  }
  if(step==="login"){
    authFrame(`<button class="back" id="bk">${IC.back} Indietro</button><div class="h">Bentornato</div><p class="hs">Accedi con email o numero di telefono.</p>
      <div class="field"><label>Email o telefono</label><input id="li" autocomplete="username" value="${esc(R.pre||"")}"></div>
      <div class="field"><label>Password</label><input id="pw" type="password" autocomplete="current-password"></div>
      <div class="err" id="er"></div><button class="btn d full" id="go">Accedi</button>`);
    $("#bk").onclick=()=>{R={};authView()};if(R.pre)$("#pw").focus();
    const t=()=>{const id=$("#li").value.trim().toLowerCase().replace(/\s+/g,"");const u=db.users.find(x=>x.login===id&&x.pw===$("#pw").value);if(!u)return $("#er").textContent="Credenziali non corrette.";if(u.blocked)return $("#er").textContent="Questo account è sospeso.";signIn(u);R={};go(isGuest(u)?"scopri":"home")};
    $("#go").onclick=t;$("#pw").onkeydown=e=>{if(e.key==="Enter")t()};return;
  }
  if(step==="role"){
    const work=R.grp==="work";
    const o=[["allievo","Sono un allievo","Sono iscritto a un'autoscuola",IC.car],["ospite","Sto solo guardando","Patente, rinnovo, offerte e amici",IC.compass],["_work","Faccio parte di un'autoscuola","Titolare, segreteria, istruttore",IC.key]];
    const st=[["titolare","Creo la mia autoscuola","Sono il titolare",IC.key],["segreteria","Sono segretario/a","Iscrizioni, agenda, pagamenti",IC.desk],["istruttore","Sono un istruttore","Faccio le guide",IC.car],["insegnante","Insegno teoria","Lezioni in aula",IC.book]];
    const btn=([k,t,s,i])=>`<button class="role glass ${R.role===k?"on":""}" data-r="${k}"><div class="ic">${i}</div><div><b>${t}</b><span>${s}</span></div></button>`;
    authFrame(`<button class="back" id="bk">${IC.back} Indietro</button><div class="dots"><i class="on"></i><i></i><i></i></div>
      <div class="h">${work?"Che ruolo hai?":"Come usi Drivedar?"}</div><p class="hs">${work?"Scegli quello che ti descrive meglio.":"Ognuno vede quello che gli serve."}</p>
      ${(work?st:o).map(btn).join("")}
      ${work?`<div style="height:8px"></div><button class="btn d full" id="nx" ${R.role?"":"disabled"}>Continua</button>`:""}`);
    $("#bk").onclick=()=>{if(work){R.grp="";R.role="";authView()}else{R={};authView()}};
    $$(".role").forEach(b=>b.onclick=()=>{const k=b.dataset.r;
      if(k==="_work"){R.grp="work";R.role="";authView();return}
      R.role=k;if(work)authView();else{R.step="account";authView()}});
    const nx=$("#nx");if(nx)nx.onclick=()=>{R.step="account";authView()};return;
  }
  if(step==="account"){
    const st=R.role==="allievo",staff=!["allievo","ospite"].includes(R.role);
    authFrame(`<button class="back" id="bk">${IC.back} Indietro</button><div class="dots"><i class="on"></i><i class="on"></i><i></i></div>
      <div class="h">I tuoi dati</div><p class="hs">${R.role==="ospite"?"Guardi autoscuole e offerte, aggiungi amici. Quando ti iscrivi entri nella tua autoscuola.":"Nome e cognome veri: così l'autoscuola ti riconosce."}</p>
      <div class="two"><div class="field"><label>Nome</label><input id="fn" value="${esc(R.fn)}" autocomplete="given-name"></div><div class="field"><label>Cognome</label><input id="ln" value="${esc(R.ln)}" autocomplete="family-name"></div></div>
      <div class="field"><label>Email o telefono</label><input id="li" value="${esc(R.li)}" autocomplete="username" placeholder="nome@email.it oppure 333 123 4567"></div>
      <div class="field"><label>Password</label><input id="pw" type="password" autocomplete="new-password" placeholder="Almeno 6 caratteri"></div>
      ${st?`<div class="field"><label>Patente che stai prendendo</label><div class="chips" id="lc">${LIC.map(l=>`<button class="chip ${(R.lic||"B")===l?"on":""}" data-l="${l}">${l}</button>`).join("")}</div></div>`:""}
      ${staff?"":`<div class="field"><label>Quanti anni hai?</label><div class="chips" id="ag2">${[["13","13 anni"],["14-17","14–17"],["18+","18 o più"]].map(([k,t])=>`<button class="chip ${R.age===k?"on":""}" data-a="${k}">${t}</button>`).join("")}</div></div>`}
      <label class="tick"><input type="checkbox" id="ag"> ${staff?"Lavoro davvero in un'autoscuola con questo ruolo.":"Confermo di avere minimo 13 anni."}</label>
      ${R.age==="13"?`<label class="tick"><input type="checkbox" id="par"> Un mio genitore ha dato il consenso (obbligatorio sotto i 14 anni).</label>`:""}
      <div class="err" id="er"></div><button class="btn d full" id="nx">Crea l'account</button>
      <p class="note" style="text-align:center;margin-top:12px">La foto profilo è facoltativa.</p>`);
    const keep=()=>{R.fn=$("#fn").value;R.ln=$("#ln").value;R.li=$("#li").value};
    $("#bk").onclick=()=>{R.step="role";authView()};
    $$("#lc .chip").forEach(b=>b.onclick=()=>{keep();R.lic=b.dataset.l;authView()});
    $$("#ag2 .chip").forEach(b=>b.onclick=()=>{keep();R.age=b.dataset.a;authView()});
    $("#nx").onclick=()=>{
      const fn=$("#fn").value.trim(),ln=$("#ln").value.trim(),li=$("#li").value.trim().toLowerCase().replace(/\s+/g,""),pw=$("#pw").value;Object.assign(R,{fn,ln,li});const er=$("#er");
      if(!fn||!ln)return er.textContent="Scrivi nome e cognome.";
      if(!/^\S+@\S+\.\S+$/.test(li)&&!/^\+?\d{8,13}$/.test(li))return er.textContent="Scrivi un'email o un numero di telefono valido.";
      if(db.users.some(u=>u.login===li))return er.textContent="Esiste già un account con questi dati.";
      if(pw.length<6)return er.textContent="La password deve avere almeno 6 caratteri.";
      if(!staff&&!R.age)return er.textContent="Scegli la tua età.";
      if(!$("#ag").checked)return er.textContent="Conferma la casella per continuare.";
      if(R.age==="13"&&!$("#par").checked)return er.textContent="Sotto i 14 anni serve il consenso di un genitore.";
      const u={id:uid(),role:R.role,first:fn,last:ln,login:li,phone:/^\+?\d/.test(li)?li:"",pw,lic:R.lic||"B",age:R.age||"18+",parent:R.age==="13",step:0,light:null,photo:"",priv:{showStep:true,showSchool:true},created:Date.now()};
      db.users.push(u);signIn(u);R={};_enter=true;render();
    };
  }
};
const _pending=pendingView;
pendingView=function(u,m){
  _pending(u,m);
  if(u.role==="allievo"&&!m){const h=$(".hs");if(h)h.insertAdjacentHTML("afterend",`<button class="btn g full" id="g2" style="margin-bottom:12px">${IC.compass} Prima voglio solo guardare</button>`);const g=$("#g2");if(g)g.onclick=()=>{u.role="ospite";save();go("scopri")}}
};
switcher=function(){
  const cur=db.session;const list=db.accounts.map(user).filter(Boolean);
  sheet("Cambia account",`<div class="glass list">${list.map(u=>{const s=mySchool(u);return `<div class="li click" data-u="${u.id}">${av(u,42)}<div class="grow"><b class="ell">${esc(fullname(u))}</b><div class="s ell">${ROLE[u.role]}${s?" · "+esc(s.name):""}</div></div>${u.id===cur?'<span class="tag n">attuale</span>':""}</div>`}).join("")}</div>
    <button class="btn g full" style="margin-top:14px" id="swadd">${IC.plus} Aggiungi un account</button>`,()=>{
    $$("[data-u]").forEach(r=>r.onclick=()=>{$("#toast").classList.remove("show");resetAlerts();db.session=r.dataset.u;save();closeSheet();V={tab:"home"};_enter=true;render()});
    $("#swadd").onclick=()=>{db.session=null;save();closeSheet();R={};render()};
  });
};
logout=function(){$("#toast").classList.remove("show");resetAlerts();db.accounts=db.accounts.filter(x=>x!==db.session);db.session=null;save();R={};V={tab:"home"};render()};
function blockedView(u){authFrame(`<div class="hero"><div class="empty" style="padding:0"><div class="e">⛔</div></div><div class="h" style="margin:0">Account sospeso</div><p>Questo account non rispetta il Regolamento di Drivedar.</p></div><button class="btn g full" id="lo">Esci</button>`);$("#lo").onclick=logout}

/* ================= OSPITI: 2 ORE AL GIORNO ================= */
function usageOf(u){const d=today();const x=db.usage[u.id];if(!x||x.day!==d)db.usage[u.id]={day:d,sec:0};return db.usage[u.id]}
function guestLeft(u){return db.app.visitorHours*3600-usageOf(u).sec}
const fmtLeft=s=>{s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.ceil((s%3600)/60);return h?h+" h "+(m?m+" min":""):m+" min"};
false&&setInterval(()=>{const u=me();if(!isGuest(u)||document.visibilityState!=="visible")return;const x=usageOf(u);x.sec+=10;save();if(guestLeft(u)<=0)render();else{const c=$("#left");if(c)c.textContent=fmtLeft(guestLeft(u))}},10000);
function lockView(u){
  authFrame(`<div class="hero"><div class="lockic">⏳</div><div class="h" style="margin:0">Per oggi hai finito le ${db.app.visitorHours} ore</div><p>Chi guarda soltanto ha ${db.app.visitorHours} ore al giorno. Gli iscritti a un'autoscuola non hanno limiti.</p></div>
    <div style="display:flex;flex-direction:column;gap:10px"><button class="btn y full" id="en">Iscriviti a un'autoscuola</button><button class="btn g full" id="sw">${IC.swap} Accedi con un altro account</button><button class="btn g full" id="tm">Torna domani</button></div>`);
  $("#en").onclick=()=>{u.role="allievo";save();render()};$("#sw").onclick=switcher;$("#tm").onclick=logout;
}
