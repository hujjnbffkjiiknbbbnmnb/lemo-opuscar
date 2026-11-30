/* ================= CHAT A TEMA AUTOSCUOLA ================= */
const rr=read=>`<span class="rr ${read?"g":"y"}" title="${read?"Letto":"Inviato"}"><i></i><i></i></span>`;
preview=function(m){
  if(m.kind==="lesson"){const l=db.lessons.find(x=>x.id===m.lesson);return "🚗 Guida fissata"+(l?" · "+shortDate(l.date)+" "+l.time:"")}
  if(m.kind==="moved"){const l=db.lessons.find(x=>x.id===m.lesson);return "🔁 Guida spostata"+(l?" · "+shortDate(l.date)+" "+l.time:"")}
  if(m.kind==="cancel")return "❌ Guida disdetta";
  if(m.kind==="img")return "📷 Foto";
  if(m.kind==="stk")return "Adesivo · "+(m.stk==="school"?"logo autoscuola":STK[m.stk]?.[0]||"");
  if(m.kind==="lead")return "📩 Richiesta informazioni · "+m.interest;
  if(m.kind==="call")return m.st==="missed"?"📵 Chiamata persa":m.st==="declined"?"📵 Chiamata rifiutata":"📞 Chiamata";
  return m.text;
};
bubble=function(m,u,first){
  const mine=m.from===u.id;const cls=`bub ${mine?"me":"them"} ${first?"first":""}`;
  const meta=`<span class="meta">${hm(m.ts)}${mine?rr(m.read):""}</span>`;
  if(m.kind==="lesson"||m.kind==="moved"||m.kind==="cancel"){
    const l=db.lessons.find(x=>x.id===m.lesson);const c=m.kind==="cancel";
    return `<div class="${cls} card ${c?"cx":""}"><div class="ch">${c?"❌ GUIDA DISDETTA":m.kind==="moved"?"🔁 GUIDA SPOSTATA":"🚗 GUIDA FISSATA"}</div><div class="cb">${l?`<b>${esc(longDate(l.date).replace(/^\w/,c=>c.toUpperCase()))}</b><div class="s">ore ${l.time}–${endTime(l)} · con ${esc(fullname(user(c?l.student:l.instructor)))}</div>${c?`<div class="s" style="margin-top:4px">${l.charged?"Disdetta tardi: la guida resta da pagare":"Disdetta gratis, nei tempi"}</div>`:`<div class="s" style="margin-top:4px">🔔 Promemoria attivi</div>`}`:`<b>Guida non più in agenda</b>`}${meta}</div>${l&&!c?`<button class="cbtn" data-ol="${l.id}">Vedi la guida</button>`:""}</div>`;
  }
  if(m.kind==="lead"){const s=school(m.school);return `<div class="${cls} card lead"><div class="ch">📩 RICHIESTA INFORMAZIONI</div><div class="cb"><b>${esc(m.interest)}</b>${s?`<div class="s">per ${esc(s.name)}</div>`:""}${m.text?`<div style="margin-top:6px">${esc(m.text)}</div>`:""}${meta}</div></div>`}
  if(m.kind==="call"){const miss=m.st==="missed"||m.st==="declined";return `<div class="${cls} callb ${miss?"miss":""}"><div class="ci">${miss?"📵":IC.phone}</div><div class="grow"><b style="font-size:14.5px">${m.st==="declined"?"Chiamata rifiutata":miss?(mine?"Non ha risposto":"Chiamata persa"):"Chiamata Drivedar"}</b><div class="note" style="font-size:12.5px">${mine?"In uscita":"In arrivo"}</div></div><button class="rcall" data-rc="1">${mine?"Richiama":"Richiama"}</button>${meta}</div>`}
  if(m.kind==="stk")return `<div class="bub stkb ${mine?"me":"them"}">${stkSvg(m.stk,124,m.school)}<span class="meta">${hm(m.ts)}${mine?rr(m.read):""}</span></div>`;
  if(m.kind==="img")return `<div class="${cls}"><img src="${m.img}" alt="">${m.text?esc(m.text):""}${meta}</div>`;
  return `<div class="${cls}">${esc(m.text)}${meta}</div>`;
};
let stkOpen=false;
chatThread=function(){
  const u=me(),o=user(V.id);if(!o)return chatList();
  let rd=0;db.msgs.forEach(m=>{if(m.from===o.id&&m.to===u.id&&!m.read){m.read=true;db.notified[m.id]=1;rd=1}});if(rd)save();
  const ms=db.msgs.filter(m=>(m.from===u.id&&m.to===o.id)||(m.to===u.id&&m.from===o.id));
  const s=mySchool(u)||mySchool(o);const same=mySchool(u)&&mySchool(o)&&mySchool(u).id===mySchool(o).id;
  let html="",lastDay="",lastFrom="";
  ms.forEach(m=>{const d=dayLabel(m.ts);if(d!==lastDay){html+=`<div class="dsep"><span>${d}</span></div>`;lastDay=d;lastFrom=""}html+=bubble(m,u,m.from!==lastFrom);lastFrom=m.from});
  const keys=Object.keys(STK);const stk=db.app.feat.stickers;
  then(()=>{
    $("#bk").onclick=()=>{stkOpen=false;go("chat")};$("#cl").onclick=()=>callScreen(o);
    const w=$("#wall");w.scrollTop=w.scrollHeight;
    const push=m=>{db.msgs.push(Object.assign({id:uid(),from:u.id,to:o.id,ts:Date.now(),read:false},m));if(!save()){db.msgs.pop();return}render()};
    const send=()=>{const t=$("#ti").value.trim();if(!t)return;$("#ti").value="";push({kind:"text",text:t});setTimeout(()=>{const n=$("#ti");if(n)n.focus()},0)};
    $("#sd").onclick=send;$("#ti").onkeydown=e=>{if(e.key==="Enter")send()};
    $("#at").onclick=()=>pickImage(d=>push({kind:"img",img:d,text:""}),1080);
    const sb=$("#sb");if(sb)sb.onclick=()=>{stkOpen=!stkOpen;render()};
    $$("[data-stk]").forEach(b=>b.onclick=()=>{stkOpen=false;push({kind:"stk",stk:b.dataset.stk,school:s?.id});honk()});
    $$("[data-q]").forEach(b=>b.onclick=()=>{$("#ti").value=b.dataset.q;$("#ti").focus()});
    $$("[data-ol]").forEach(b=>b.onclick=()=>lessonSheet(db.lessons.find(x=>x.id===b.dataset.ol)));
    $$("[data-rc]").forEach(b=>b.onclick=()=>callScreen(o));
    $("#tho").onclick=()=>go({tab:isStaff(o)&&!isStaff(u)&&mySchool(o)?"schoolp":"user",id:isStaff(o)&&!isStaff(u)&&mySchool(o)?mySchool(o).id:o.id,back:"chat"});
  });
  const quick=same&&(isStaff(u)||isStaff(o))?(isStaff(u)?["Ti ricordo la guida di domani","Puoi passare in segreteria?","Ricordati il foglio rosa"]:["Posso spostare la guida?","Arrivo 5 minuti in ritardo","Grazie!"]):[];
  return `<div class="thread t3"><div class="th"><button class="ib" id="bk" aria-label="Indietro">${IC.back}</button><div class="row grow" id="tho" style="gap:10px;cursor:pointer;min-width:0">${av(o,40)}<div class="grow" style="min-width:0"><b class="ell">${esc(fullname(o))}</b><span class="ell">${isStaff(o)&&mySchool(o)?ROLE[o.role]+" · "+esc(mySchool(o).name):same?"Allievo · "+esc(s.name):frel(u.id,o.id)?.status==="ok"?"Amici su Drivedar":ROLE[o.role]}</span></div></div><button class="ib" id="cl" aria-label="Chiama">${IC.phone}</button></div>
    <div class="wall" id="wall">${ms.length?html:`<div class="dsep"><span>Inizio della chat</span></div><div class="hello">${s?av(s,64):logo(64)}<b>${esc(o.first)} e ${esc(u.first)}</b><span>${same?"Chat dentro "+esc(s.name):"Chat su Drivedar"}</span></div>`}</div>
    ${stkOpen&&stk?`<div class="stkp">${s?`<button data-stk="school">${stkSvg("school",64,s.id)}</button>`:""}${keys.map(k=>`<button data-stk="${k}">${stkSvg(k,64)}</button>`).join("")}</div>`:""}
    ${quick.length&&!stkOpen?`<div class="qr">${quick.map(q=>`<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>`:""}
    <div class="cbar"><div class="box">${stk?`<button class="att" id="sb" aria-label="Adesivi">${IC.smile}</button>`:""}<input id="ti" placeholder="Scrivi…" autocomplete="off"><button class="att" id="at" aria-label="Foto">${IC.clip}</button></div><button class="snd" id="sd" aria-label="Invia">${IC.send}</button></div></div>`;
};
newChat=function(){
  const u=me(),s=mySchool(u);
  const ids=new Set();if(s)membersOf(s.id).filter(x=>x.id!==u.id&&(isStaff(u)||isStaff(x))).forEach(x=>ids.add(x.id));friendsOf(u.id).forEach(x=>ids.add(x));
  const ppl=[...ids].map(user).filter(x=>x&&!x.blocked);
  sheet("Nuova chat",ppl.length?`<div class="glass list">${ppl.map(x=>`<div class="li click" data-p="${x.id}">${av(x,44)}<div class="grow"><b>${esc(fullname(x))}</b><div class="s">${isStaff(x)?ROLE[x.role]:frel(u.id,x.id)?"Amico":ROLE[x.role]}</div></div></div>`).join("")}</div>`:`<div class="empty"><div class="e">💬</div><b>Nessuno a cui scrivere</b>Aggiungi amici o chiedi informazioni a un'autoscuola da Scopri.</div>`,()=>$$("[data-p]").forEach(r=>r.onclick=()=>{closeSheet();openThread(r.dataset.p)}));
};
const _cl=chatList;
chatList=function(){return _cl().replace(/<span style="color:(#1D8CF8|var\(--muted\));display:flex">[\s\S]*?<\/span>/g,(m0,c)=>rr(c==="#1D8CF8"))};

/* ================= CHIAMATE DRIVEDAR ================= */
let CALL={id:null,st:null,loop:null};
function stopLoop(){clearInterval(CALL.loop);CALL.loop=null}
function closeCall(){stopLoop();CALL={id:null,st:null,loop:null};$("#call").classList.remove("open");$("#call").className="call";if(V.tab==="thread")render()}
function endCallMsg(c){
  const id="c_"+c.id;if(db.msgs.some(m=>m.id===id))return;
  db.msgs.push({id,from:c.from,to:c.to,kind:"call",st:c.status,ts:Date.now(),read:c.status==="answered"});
  if(c.status==="answered")db.notified[id]=1;
}
callScreen=function(o){
  const u=me();if(!o||!o.id)return toast("Nessuno da chiamare");
  if(!canChat(u,o))return toast("Diventate amici per chiamarvi");
  const c={id:uid(),from:u.id,to:o.id,ts:Date.now(),status:"ringing"};db.calls.push(c);save();
  CALL={id:c.id,st:"ringing",loop:null};drawOut(o,"ringing");ringback();CALL.loop=setInterval(ringback,4000);
};
function callUI(o,top,mid,btns,extra=""){
  const el=$("#call");el.className="call c3 open";
  el.innerHTML=`<div class="road3"><i></i></div><div class="who ${extra}">${av(o,124)}<div class="c-k">${top}</div><h2>${esc(fullname(o))}</h2><p>${mid}</p></div><div class="ctr">${btns}</div>`;
}
function drawOut(o,st){
  const tel=o.phone?`<a class="cb go" id="ct" href="tel:${esc(o.phone)}"><span>${IC.phone}</span>Telefono</a>`:"";
  if(st==="ringing")callUI(o,"CHIAMATA DRIVEDAR","Sta squillando…",`<button class="cb no" id="cx"><span>${IC.hang}</span>Termina</button>`,"pulse");
  else if(st==="answered")callUI(o,"HA RISPOSTO","Continuate dal telefono o in chat",`${tel}<button class="cb ch" id="cm"><span>${IC.chat}</span>Chat</button><button class="cb no" id="cx"><span>${IC.hang}</span>Chiudi</button>`);
  else callUI(o,st==="declined"?"OCCUPATO":"NESSUNA RISPOSTA",st==="declined"?"Ha rifiutato la chiamata":"Non ha risposto",`<button class="cb ch" id="cm"><span>${IC.chat}</span>Scrivi</button><button class="cb no" id="cx"><span>${IC.hang}</span>Chiudi</button>`);
  const c=()=>db.calls.find(x=>x.id===CALL.id);
  const x=$("#cx");if(x)x.onclick=()=>{const k=c();if(k&&k.status==="ringing"){k.status="missed";endCallMsg(k);save()}closeCall()};
  const m=$("#cm");if(m)m.onclick=()=>{closeCall();openThread(o.id)};
}
function drawIn(c){
  const o=user(c.from);
  callUI(o,"DRIVEDAR · CHIAMATA IN ARRIVO",isStaff(o)&&mySchool(o)?esc(mySchool(o).name):"Su Drivedar",`<button class="cb no" id="cr"><span>${IC.hang}</span>Rifiuta</button><button class="cb go" id="ca"><span>${IC.phone}</span>Rispondi</button>`,"pulse in");
  const k=()=>db.calls.find(x=>x.id===c.id)||c;
  $("#cr").onclick=()=>{const x=k();x.status="declined";endCallMsg(x);save();closeCall()};
  $("#ca").onclick=()=>{const x=k();x.status="answered";endCallMsg(x);save();stopLoop();CALL.st="answered";
    const tel=o.phone?`<a class="cb go" href="tel:${esc(o.phone)}"><span>${IC.phone}</span>Telefono</a>`:"";
    callUI(o,"COLLEGATI","Continuate dal telefono o in chat",`${tel}<button class="cb ch" id="cm"><span>${IC.chat}</span>Chat</button><button class="cb no" id="cx"><span>${IC.hang}</span>Chiudi</button>`);
    $("#cm").onclick=()=>{closeCall();openThread(o.id)};$("#cx").onclick=closeCall};
}
function callTick(){
  const u=me();if(!u)return;const now=Date.now();let ch=false;
  db.calls.forEach(c=>{if(c.status==="ringing"&&now-c.ts>30000){c.status="missed";endCallMsg(c);ch=true}});
  if(ch)save();
  if(CALL.id){const c=db.calls.find(x=>x.id===CALL.id);if(!c)return closeCall();
    if(c.status!==CALL.st){const was=CALL.st;CALL.st=c.status;
      if(c.from===u.id){stopLoop();drawOut(user(c.to),c.status)}
      else if(was==="ringing"&&c.status!=="answered"){closeCall()}}
    return}
  const inc=db.calls.find(c=>c.to===u.id&&c.status==="ringing"&&now-c.ts<30000);
  if(inc&&!$("#call").classList.contains("open")){CALL={id:inc.id,st:"ringing",loop:null};drawIn(inc);carRing();CALL.loop=setInterval(carRing,2700);
    try{if(document.visibilityState!=="visible"&&"Notification" in window&&Notification.permission==="granted")new Notification("Drivedar · chiamata",{body:fullname(user(inc.from))+" ti sta chiamando"})}catch(e){}}
}

/* ================= NOTIFICHE (anche dei messaggi) ================= */
showAlert=function(title,text,kind,go2){aq.push([title,text,kind,go2]);if(!abusy)nextAlert()};
nextAlert=function(){
  const it=aq.shift();if(!it){abusy=false;return}
  abusy=true;const[title,text,kind,go2]=it;const el=$("#alert");const fu=kind==="msg"&&go2?user(go2):null;
  el.innerHTML=`<div class="ic">${fu?av(fu,44):logo(44)}</div><div class="grow" style="min-width:0"><b class="ell">${esc(title)}</b><span class="ell" style="display:block">${esc(text)}</span></div><button class="x" style="background:rgba(255,255,255,.14);color:#fff" id="alx">×</button>`;
  el.classList.add("show");kind==="msg"?ding():chime();
  const hide=()=>{clearTimeout(el._t);el.classList.remove("show");setTimeout(nextAlert,450)};
  $("#alx").onclick=e=>{e.stopPropagation();hide()};el.onclick=()=>{hide();if(go2&&kind==="msg")openThread(go2);if(kind==="friend")go("amici")};el._t=setTimeout(hide,7000);
  try{if(document.visibilityState!=="visible"&&"Notification" in window&&Notification.permission==="granted")new Notification(title,{body:text})}catch(e){}
};
function notifyTick(){
  const u=me();if(!u||V.tab==="console"||$("#call").classList.contains("open"))return;let ch=false;
  const fresh=db.msgs.filter(m=>m.to===u.id&&!m.read&&!db.notified[m.id]);
  fresh.forEach(m=>{db.notified[m.id]=1;ch=true});
  const here=fresh.filter(m=>V.tab==="thread"&&V.id===m.from),rest=fresh.filter(m=>!here.includes(m));
  if(here.length){here.forEach(m=>m.read=true);ding()}
  if(rest.length){const by=[...new Set(rest.map(m=>m.from))];
    if(rest.length<=2)rest.forEach(m=>showAlert(fullname(user(m.from)),preview(m),"msg",m.from));
    else showAlert(by.length===1?fullname(user(by[0])):"Drivedar",rest.length+" nuovi messaggi"+(by.length>1?" da "+by.length+" persone":""),"msg",by.length===1?by[0]:null)}
  db.friends.filter(f=>f.b===u.id&&f.status==="pending"&&!db.notified["f"+f.id]).forEach(f=>{db.notified["f"+f.id]=1;ch=true;showAlert("Richiesta di amicizia",fullname(user(f.a))+" vuole aggiungerti","friend")});
  db.schools.filter(s=>s.owner===u.id&&s.verify&&s.verify.status==="ok"&&!s.verify.seen).forEach(s=>{s.verify.seen=1;ch=true;showAlert("Spunta blu attiva",s.name+" ora è verificata")});
  if(ch){save();if(here.length||(rest.length&&!$("#ov").classList.contains("open")))render()}
}
function onRemote(){
  const fresh=load();
  if($("#ov").classList.contains("open")){["calls","msgs","friends","notified"].forEach(k=>db[k]=fresh[k]||db[k])}
  else{const s=db.session;db=fresh;fixDb();db.session=s}
  callTick();notifyTick();
  const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&V.tab!=="thread";
  if(!$("#ov").classList.contains("open")&&!typing&&V.tab!=="console")render();
}
window.addEventListener("storage",e=>{if(e.key===KEY)onRemote()});
setInterval(()=>{callTick();notifyTick()},1500);

/* ================= GUIDE: DISDETTA SECONDO LE REGOLE DELL'AUTOSCUOLA ================= */
const _ls=lessonSheet;
lessonSheet=function(l){
  if(!l)return;_ls(l);const u=me();const s=school(l.school);
  if(l.status==="disdetta"){$$("#sheet .tag.y").forEach(t=>{if(t.textContent==="In programma"){t.className="tag r";t.textContent="Disdetta"}});
    if(!l.charged)$$("#sheet .tag.r").forEach(t=>{if(t.textContent==="Da pagare"){t.className="tag n";t.textContent="Non dovuta"}})}
  if(u.role==="allievo"&&l.type==="guida"&&l.status==="prog"&&startOf(l)>Date.now()){
    $("#sheet").insertAdjacentHTML("beforeend",`<button class="btn r full" style="margin-top:10px" id="dsd">Disdici la guida</button>`);
    $("#dsd").onclick=()=>cancelSheet(l,s);
  }
};
function cancelSheet(l,s){
  const p=s.policy||{hours:0};const left=(startOf(l)-Date.now())/36e5;
  const free=!p.hours||left>=p.hours||p.late==="gratis";
  sheet("Disdici la guida",`<div class="glass card"><div class="kv"><span>Guida</span><b>${esc(shortDate(l.date))} · ${l.time}</b></div><div class="kv"><span>Regola di ${esc(s.name)}</span><b style="max-width:60%">${p.hours?"Gratis fino a "+p.hours+" ore prima":"Sempre gratis"}</b></div></div>
    <div class="cxbox ${free?"ok":"no"}">${free?`✓ Puoi disdire <b>gratis</b>${p.hours&&left>=p.hours?": mancano più di "+p.hours+" ore.":"."}`:`Mancano meno di ${p.hours} ore: per le regole dell'autoscuola la guida <b>resta da pagare</b>${s.price?" ("+euro(s.price)+")":""}.`}</div>
    <button class="btn r full" id="dok">${free?"Disdici gratis":"Disdici lo stesso"}</button><button class="btn g full" style="margin-top:10px" id="dno">Tengo la guida</button>`,()=>{
    $("#dno").onclick=closeSheet;
    $("#dok").onclick=()=>{l.status="disdetta";l.charged=!free;l.cancelTs=Date.now();const u=me();
      sysMsg(u.id,l.instructor,"cancel",l.id,"");const seg=membersOf(s.id).find(x=>x.role==="segreteria");if(seg&&seg.id!==l.instructor)sysMsg(u.id,seg.id,"cancel",l.id,"");
      save();closeSheet();render();toast(free?"Guida disdetta, gratis":"Guida disdetta: resta da pagare")};
  });
}

/* ================= PROFILO ================= */
profileView=function(){
  const u=me(),s=mySchool(u);
  const done=db.lessons.filter(l=>l.student===u.id&&l.type==="guida"&&l.status==="fatta").length;
  then(()=>{
    $$("[data-pv]").forEach(b=>b.onclick=()=>{u.priv[b.dataset.pv]=!u.priv[b.dataset.pv];save();render()});
    $("#nt").onclick=async()=>{try{const p=await Notification.requestPermission();toast(p==="granted"?"Notifiche attive":"Notifiche non concesse")}catch(e){toast("Qui le notifiche non sono disponibili")}};
    $("#sw").onclick=switcher;$("#lo").onclick=logout;
    $("#ph").onclick=()=>pickImage(d=>{const o=u.photo;u.photo=d;if(!save())u.photo=o;render()},512);
    const rp=$("#rp");if(rp)rp.onclick=()=>{u.photo="";save();render()};
    const lv=$("#lv");if(lv)lv.onclick=()=>{const m=myMembership(u);if(lv.dataset.c){db.members=db.members.filter(x=>x!==m);u.role="ospite";save();go("scopri")}else{lv.dataset.c=1;lv.textContent="Tocca di nuovo per confermare"}};
    const en=$("#en");if(en)en.onclick=()=>{u.role="allievo";save();render()};
    const st=$("#stp");if(st)st.onclick=()=>stepSheet();
    const sp=$("#mysch");if(sp)sp.onclick=()=>go({tab:"schoolp",id:s.id,back:"me"});
    const bk=$("#bk");if(bk)bk.onclick=()=>go(isStaff(u)?"school":"home");
    $("#rg").onclick=()=>sheet("",`<div class="legal">${TXT.reg}${TXT.priv}${TXT.cookie}</div><button class="btn d full" id="lgok">Chiudi</button>`,()=>$("#lgok").onclick=closeSheet);
  });
  const nf=friendsOf(u.id).length;
  return `<div class="bar">${!isGuest(u)?`<button class="ib g" id="bk">${IC.back}</button>`:""}<h1>${isStaff(u)?"Il mio account":"Profilo"}</h1></div><div class="wrap">
    <div class="glass card" style="text-align:center;padding:24px 16px">
      <div style="width:max-content;margin:0 auto;position:relative;cursor:pointer" id="ph">${av(u,96)}<span style="position:absolute;right:-2px;bottom:-2px;width:32px;height:32px;border-radius:50%;background:var(--y);display:flex;align-items:center;justify-content:center;border:3px solid #fff">${SV('<path d="M12 5v14M5 12h14"/>',16)}</span></div>
      <div style="font-size:23px;font-weight:850;letter-spacing:-.7px;margin-top:12px">${esc(fullname(u))}</div>
      <div class="note">${ROLE[u.role]}${s?` · <span id="mysch" style="cursor:pointer;color:var(--ink);font-weight:650">${esc(s.name)} ${s.verified?badge(13):""}</span>`:""}</div>
      ${u.photo?`<button class="note" id="rp" style="margin-top:8px;text-decoration:underline">Togli la foto</button>`:`<div class="note" style="margin-top:6px">La foto è facoltativa</div>`}
      ${!isStaff(u)?`<div class="pstats" style="justify-content:center"><div><b>${nf}</b><span>amici</span></div>${u.role==="allievo"?`<div><b>${done}</b><span>guide fatte</span></div><div><b>${esc(u.lic)}</b><span>patente</span></div>`:""}</div>`:""}
    </div>
    ${isGuest(u)?`<div class="glass card" style="margin-top:12px"><b>Ti stai prendendo la patente?</b><div class="note">Iscriviti alla tua autoscuola: guide, promemoria e chat con lo staff.</div><button class="btn y full" style="margin-top:12px" id="en">Iscriviti a un'autoscuola</button></div>`:""}
    ${u.role==="allievo"?`<div class="status" id="stp" style="margin-top:12px"><div class="i">${STEP_IC[u.step]}</div><div class="grow"><small>STATO PATENTE ${esc(u.lic)}</small><b>${STEPS[u.step]}</b></div>${IC.right}</div>`:""}
    ${!isStaff(u)?`<div class="sec">Cosa vedono gli altri</div>
    <div class="glass card">${u.role==="allievo"?`<div class="row" style="justify-content:space-between;margin-bottom:14px"><div><b>Lo stato patente</b><div class="note">"In teoria", "Foglio rosa"…</div></div><button class="sw ${u.priv.showStep?"on":""}" data-pv="showStep" aria-label="Mostra stato"></button></div>`:""}
      <div class="row" style="justify-content:space-between"><div><b>La mia autoscuola</b><div class="note">Visibile a chi non è della tua autoscuola</div></div><button class="sw ${u.priv.showSchool?"on":""}" data-pv="showSchool" aria-label="Mostra autoscuola"></button></div></div>`:""}
    <div class="sec">Notifiche</div>
    <div class="glass card"><div class="note" style="margin-bottom:12px">Guide (2 giorni prima, il giorno prima, 30 minuti prima), messaggi, chiamate e richieste di amicizia.</div><button class="btn g full" id="nt">${IC.bell} Attiva le notifiche del telefono</button></div>
    <div class="sec">Account</div>
    <div class="glass list"><div class="li click" id="sw">${IC.swap}<b class="grow">Cambia account</b></div><div class="li click" id="rg">${IC.shield}<b class="grow">Regolamento, privacy e cookie</b></div><div class="li click" id="lo">${IC.out}<b class="grow">Esci</b></div></div>
    ${s&&u.role!=="titolare"?`<button class="btn g full" style="margin-top:12px;color:var(--red)" id="lv">Lascia ${esc(s.name)}</button>`:""}
    <p class="note" style="text-align:center;margin-top:18px" data-l5="1">Drivedar · ${esc(db.app.slogan)}</p>
  </div>`;
};
