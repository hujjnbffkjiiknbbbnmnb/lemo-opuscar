/* ================= SCOPRI (la bacheca di tutte le autoscuole) ================= */
function visibleSchools(){return db.schools.filter(s=>!s.hidden&&!s.suspended)}
function activePromos(sid){return db.posts.filter(p=>p.kind==="promo"&&(!sid||p.school===sid)&&(!p.until||p.until>=today())&&school(p.school)&&!school(p.school).hidden&&!school(p.school).suspended).sort((a,b)=>b.ts-a.ts)}
let SQ={q:"",f:"tutte"};
function scopriView(){
  const u=me();const mine=mySchool(u);
  let list=visibleSchools();
  const q=SQ.q.trim().toLowerCase();
  if(q)list=list.filter(s=>(s.name+" "+s.city).toLowerCase().includes(q));
  if(LIC.includes(SQ.f))list=list.filter(s=>s.lic.includes(SQ.f));
  if(SQ.f==="offerte")list=list.filter(s=>activePromos(s.id).length);
  if(SQ.f==="rinnovo")list=list.filter(s=>(s.services||[]).includes("rinnovo")||activePromos(s.id).some(p=>/rinnov/i.test(p.title+" "+p.text)));
  list.sort((a,b)=>schoolRank(b,u)-schoolRank(a,u));
  const promos=activePromos();
  then(()=>{
    bindPosts();
    $$("[data-sc]").forEach(b=>b.onclick=e=>{if(e.target.closest("[data-lead]"))return;go({tab:"schoolp",id:b.dataset.sc,back:"scopri"})});
    $$("[data-lead]").forEach(b=>b.onclick=()=>leadSheet(b.dataset.lead));
    $$("[data-f]").forEach(b=>b.onclick=()=>{SQ.f=b.dataset.f;render()});
    $$("[data-pr]").forEach(b=>b.onclick=()=>go({tab:"schoolp",id:b.dataset.pr,back:"scopri"}));
    const s=$("#sq");s.oninput=e=>{SQ.q=e.target.value;const p=e.target.selectionStart;render();const n=$("#sq");n.focus();n.setSelectionRange(p,p)};
    const av2=$("#meav");if(av2)av2.onclick=()=>go("me");
  });
  const f=[["tutte","Tutte"],["offerte","🏷️ Offerte"],["B","Patente B"],["A","Moto A"],["AM","AM"],["rinnovo","Rinnovo"]];
  return `<div class="bar"><div class="word">${logo(30)} Scopri</div><h1 class="dt">Scopri</h1>${u.role==="allievo"?`<button class="avbtn" id="meav">${av(u,34)}</button>`:""}</div>
  <div class="wrap">
    <input class="inp glass" id="sq" placeholder="Cerca un'autoscuola o una città" value="${esc(SQ.q)}">
    <div class="filters" style="margin-top:10px">${f.map(([k,t])=>`<button class="chip ${SQ.f===k?"on":""}" data-f="${k}">${t}</button>`).join("")}</div>
    ${promos.length&&!q&&SQ.f!=="offerte"?`<div class="sec" style="margin-top:6px">Offerte del momento</div><div class="hscroll">${promos.slice(0,8).map(p=>{const s=school(p.school);return `<button class="offer" data-pr="${s.id}"><div class="o-top">${av(s,30)}<b class="ell">${esc(s.name)}</b>${s.verified?badge(13):""}</div><div class="o-t">${esc(p.title)}</div>${p.price?`<div class="o-p">${esc(p.price)}</div>`:""}${p.until?`<div class="o-u">fino al ${esc(shortDate(p.until))}</div>`:""}</button>`}).join("")}</div>`:""}
    <div class="sec">${list.length} autoscuol${list.length===1?"a":"e"}${mine?` <a data-go="${isStaff(u)?"school":"home"}">La tua: ${esc(mine.name)}</a>`:""}</div>
    ${list.length?list.map(s=>{const mf=mutualIn(s.id,u.id);const pr=activePromos(s.id)[0];const n=membersOf(s.id,"allievo").length;const pat=db.posts.filter(p=>p.school===s.id&&p.kind==="patentato").length;
      return `<article class="sch glass" data-sc="${s.id}"><div class="sch-cv">${s.cover?`<img src="${s.cover}" alt="">`:`<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice"><path d="M-20 100 C 100 40, 260 150, 420 50" stroke="#2E333B" stroke-width="30" fill="none" opacity=".9"/><path d="M-20 100 C 100 40, 260 150, 420 50" stroke="#fff" stroke-width="3" stroke-dasharray="14 12" fill="none"/></svg>`}${pr?`<span class="o-flag">🏷️ ${esc(pr.title)}</span>`:""}${mine&&mine.id===s.id?`<span class="o-flag mine">La tua autoscuola</span>`:""}</div>
        <div class="sch-b">${av(s,56)}<div class="grow"><b class="ell" style="font-size:17px">${esc(s.name)} ${s.verified?badge(16):""}</b><div class="note ell">${esc(s.city)} · Patenti ${s.lic.join(", ")}</div></div></div>
        <div class="sch-s"><span><b>${n}</b> allievi</span><span><b>${pat}</b> patentati</span>${s.price?`<span>Guida <b>${euro(s.price)}</b></span>`:""}</div>
        ${mf.length?`<div class="sch-f">${faces(mf,22)}<span>${esc(user(mf[0]).first)}${mf.length>1?" e altri "+(mf.length-1):""} ${mf.length>1?"sono iscritti":"è iscritto"} qui</span></div>`:""}
        ${mine&&mine.id===s.id?"":`<button class="btn g sm" data-lead="${s.id}" style="margin:0 14px 14px">${IC.chat} Chiedi informazioni</button>`}
      </article>`}).join(""):`<div class="glass card empty"><div class="e">🔎</div><b>Nessuna autoscuola trovata</b>Prova con un'altra città o togli il filtro.</div>`}
    ${promos.length&&SQ.f==="offerte"?`<div class="sec">Tutte le offerte</div>${promos.map(postCard).join("")}`:""}
  </div>`;
}
function leadSheet(sid){
  const s=school(sid);const u=me();let it=u.role==="ospite"&&u.age==="18+"?"Rinnovo":"Patente B";
  const opts=["Patente B","Patente A","Patente AM","Rinnovo","Duplicato","Altro"];
  sheet("Chiedi informazioni",`<div class="row" style="margin-bottom:12px">${av(s,44)}<div><b>${esc(s.name)} ${s.verified?badge(14):""}</b><div class="note">Ti risponde la segreteria in chat</div></div></div>
    <div class="field"><label>Ti interessa</label><div class="chips" id="li2">${opts.map(o=>`<button class="chip ${it===o?"on":""}" data-o="${o}">${o}</button>`).join("")}</div></div>
    <div class="field"><label>Messaggio</label><textarea id="lm" placeholder="Es. Quanto costa e quando posso iniziare?"></textarea></div>
    <button class="btn y full" id="ls">${IC.send} Invia la richiesta</button>`,()=>{
    $$("#li2 .chip").forEach(b=>b.onclick=()=>{it=b.dataset.o;$$("#li2 .chip").forEach(x=>x.classList.toggle("on",x===b))});
    $("#ls").onclick=()=>{
      const to=membersOf(sid).find(x=>x.role==="segreteria")||user(s.owner);if(!to)return toast("Autoscuola non raggiungibile");
      db.msgs.push({id:uid(),from:u.id,to:to.id,kind:"lead",school:sid,interest:it,text:$("#lm").value.trim(),ts:Date.now(),read:false});save();closeSheet();openThread(to.id);toast("Richiesta inviata");
    };
  });
}

/* ---------- profilo autoscuola: verifica vera, cruscotto titolare, contatto ---------- */
const _sp=schoolProfile;
schoolProfile=function(sid){
  const u=me(),s=school(sid);if(!s)return scopriView();
  const mine=isStaff(u)&&mySchool(u)?.id===sid;const member=mySchool(u)?.id===sid;
  if(!mine&&V._vc!==sid){V._vc=sid;db.views[sid]=(db.views[sid]||0)+1;save()}
  let h=_sp(sid);
  const vs=s.verify||{status:"none"};
  const vcard=vs.status==="pending"?`<div class="glass card vcard"><div class="row"><div class="spin"></div><div class="grow"><b>Spunta blu in verifica</b><div class="note">Stiamo controllando che ${esc(s.name)} esista davvero. Di solito entro 12 ore: ti avvisiamo qui.</div></div></div></div>`
    :`<div class="glass card vcard"><div class="row"><div style="flex:none">${badge(36)}</div><div class="grow"><b>Ottieni la spunta blu</b><div class="note">${vs.status==="no"?"La richiesta non è passata"+(vs.why?": "+esc(vs.why):"")+". Controlla i dati e riprova.":"Mostra a tutti che la tua autoscuola è vera. Ci mandi codice e un link pubblico, noi controlliamo."}</div></div></div><button class="btn d full" style="margin-top:12px" id="ver3">Richiedi la verifica</button></div>`;
  h=h.replace(/<div class="glass card" style="margin-top:12px"><div class="row"><div style="flex:none">[\s\S]*?id="ver">Richiedi la verifica<\/button><\/div>/,vcard);
  if(mine&&canManage(u))h=h.replace('<div class="ptabs">',ownerDash(s)+'<div class="ptabs">');
  if(!mine){
    const act=isGuest(u)||(!member&&u.role==="allievo")?`<button class="btn y" id="lead3">${IC.chat} Chiedi informazioni</button>`:`<button class="btn y" id="mm">${IC.chat} Messaggio</button>`;
    h=h.replace(/<button class="btn y" id="mm">[\s\S]*?<\/button>/,act);
    const pr=activePromos(sid);
    if(pr.length)h=h.replace('<div class="ptabs">',`<div class="sec">Offerte</div>${pr.map(postCard).join("")}<div class="ptabs">`);
    const mf=mutualIn(sid,u.id);
    if(mf.length)h=h.replace('<div class="pstats">',`<div class="sch-f" style="margin:10px 4px 0">${faces(mf,24)}<span>${mf.map(x=>esc(user(x).first)).slice(0,2).join(", ")}${mf.length>2?" e altri "+(mf.length-2):""}: amici tuoi iscritti qui</span></div><div class="pstats">`);
    if(isGuest(u))h=h.replace('<div class="ptabs">',`<button class="btn d full" id="join3" style="margin-top:10px">Sono iscritto qui: entra a far parte</button><div class="ptabs">`);
  }
  then(()=>{
    bindPosts();
    const v=$("#ver3");if(v)v.onclick=()=>verifySheet(s);
    const l=$("#lead3");if(l)l.onclick=()=>leadSheet(sid);
    const j=$("#join3");if(j)j.onclick=()=>{u.role="allievo";db.members.push({id:uid(),user:u.id,school:sid,status:"pending",ts:Date.now()});save();render()};
    const bk=$("#bk");if(bk&&V.back)bk.onclick=()=>go(V.back);
    const cc=$("#cc");if(cc)cc.onclick=()=>{const t=membersOf(sid).find(x=>x.role==="segreteria")||user(s.owner);if(!canChat(u,t))return leadSheet(sid);callScreen(t)};
    const mm=$("#mm");if(mm&&!member)mm.onclick=()=>leadSheet(sid);
    const rp=$("#rules");if(rp)rp.onclick=()=>rulesSheet(s);
    $$("[data-fr]").forEach(b=>b.onclick=()=>go({tab:"student",id:b.dataset.fr}));
  });
  return h;
};
function verifySheet(s){
  sheet("Spunta blu",`<p class="note" style="margin-bottom:14px">Controlliamo che l'autoscuola esista davvero: nome, indirizzo e sede devono corrispondere a quello che si trova online.</p>
    <div class="field"><label>Codice autoscuola o Partita IVA</label><input id="vc" value="${esc(s.verify?.code||"")}" placeholder="Es. 01234567890"></div>
    <div class="field"><label>Link pubblico (Google Maps o sito)</label><input id="vl" value="${esc(s.verify?.link||"")}" placeholder="https://maps.google.com/…"></div>
    <div class="err" id="ve"></div><button class="btn y full" id="vs">Invia la richiesta</button>`,()=>{
    $("#vs").onclick=()=>{const code=$("#vc").value.trim(),link=$("#vl").value.trim();
      if(!/^[A-Za-z0-9]{4,16}$/.test(code.replace(/\s/g,"")))return $("#ve").textContent="Scrivi un codice o una Partita IVA valida.";
      if(!/^https?:\/\/\S+\.\S+/.test(link))return $("#ve").textContent="Incolla un link che inizia con https://";
      s.verify={status:"pending",code,link,ts:Date.now()};save();closeSheet();render();toast("Richiesta inviata");};
  });
}
function weekRange(){const d=new Date();const k=(d.getDay()+6)%7;const a=iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()-k));return[a,addDays(a,6)]}
function ownerDash(s){
  const[a,b]=weekRange();const L=db.lessons.filter(l=>l.school===s.id&&l.type==="guida");const W=L.filter(l=>l.date>=a&&l.date<=b);
  const owe=L.filter(owed);const staffIds=membersOf(s.id).filter(isStaff).map(x=>x.id);
  const leads=db.msgs.filter(m=>m.kind==="lead"&&m.school===s.id&&Date.now()-m.ts<7*864e5).length;
  const fr=membersOf(s.id,"allievo").filter(x=>x.frExp&&(parse(x.frExp)-new Date())/864e5<=60).sort((x,y)=>x.frExp.localeCompare(y.frExp));
  const pol=s.policy;const price=db.app.subPrice;
  return `<div class="sec">La tua settimana</div><div class="dash">
    <div class="glass"><b>${W.filter(l=>l.status==="fatta").length}</b><span>guide fatte</span></div>
    <div class="glass"><b>${W.filter(l=>l.status==="prog").length}</b><span>in programma</span></div>
    <div class="glass"><b style="color:var(--red)">${W.filter(l=>l.status==="assente").length}</b><span>assenze</span></div>
    <div class="glass"><b>${W.filter(l=>l.status==="disdetta").length}</b><span>disdette</span></div>
    <div class="glass wide"><b style="${owe.length?"color:var(--red)":""}">${s.price?euro(owe.length*s.price):owe.length}</b><span>${s.price?"da incassare ("+owe.length+" guide)":"guide da incassare"}</span></div>
    <div class="glass"><b>${leads}</b><span>richieste info</span></div>
    <div class="glass"><b>${db.views[s.id]||0}</b><span>visite al profilo</span></div></div>
    ${fr.length?`<div class="glass list" style="margin-top:10px">${fr.slice(0,4).map(x=>{const d=Math.round((parse(x.frExp)-parse(today()))/864e5);return `<div class="li click" data-fr="${x.id}">${av(x,38)}<div class="grow"><b class="ell">${esc(fullname(x))}</b><div class="s">Foglio rosa ${d<0?"scaduto":"scade "+(d===0?"oggi":"tra "+d+" giorni")}</div></div><span class="tag ${d<15?"r":"y"}">📄 ${esc(shortDate(x.frExp))}</span></div>`}).join("")}</div>`:""}
    <button class="glass card rulesbtn" id="rules"><div class="grow" style="text-align:left"><b>Regole disdetta e prezzi</b><div class="note">${pol.hours?"Gratis fino a "+pol.hours+" ore prima, poi "+(pol.late==="pagata"?"la guida resta da pagare":"comunque gratis"):"Disdetta sempre gratis"}${s.price?" · guida "+euro(s.price):""}</div></div>${IC.right}</button>
    <div class="plan"><div class="grow"><small>PIANO AUTOSCUOLA</small><b>${price?euro(price)+" al mese":"Gratis durante il lancio"}</b><div>Agenda e promemoria, chat, bacheca e offerte in Scopri, richieste di nuovi allievi, spunta blu.</div></div>${logo(46)}</div>`;
}
function rulesSheet(s){
  let p=Object.assign({},s.policy);
  const draw=()=>sheet("Regole disdetta e prezzi",`<div class="field"><label>Prezzo di una guida (€)</label><input id="rp2" type="number" min="0" step="1" value="${s.price||""}" placeholder="Es. 35"></div>
    <div class="field"><label>L'allievo può disdire gratis</label><div class="chips" id="rh">${[[0,"Sempre"],[12,"Fino a 12 ore prima"],[24,"Fino a 24 ore prima"],[48,"Fino a 48 ore prima"]].map(([h,t])=>`<button class="chip ${p.hours===h?"on":""}" data-h="${h}">${t}</button>`).join("")}</div></div>
    ${p.hours?`<div class="field"><label>Se disdice più tardi</label><div class="chips" id="rl">${[["pagata","La guida resta da pagare"],["gratis","È gratis comunque"]].map(([k,t])=>`<button class="chip ${p.late===k?"on":""}" data-k="${k}">${t}</button>`).join("")}</div></div>`:""}
    <p class="note" style="margin-bottom:14px">Gli allievi vedono la regola prima di disdire.</p><button class="btn y full" id="rs">Salva</button>`,()=>{
    $$("#rh .chip").forEach(b=>b.onclick=()=>{s._pr=$("#rp2").value;p.hours=+b.dataset.h;draw();$("#rp2").value=s._pr});
    $$("#rl .chip").forEach(b=>b.onclick=()=>{s._pr=$("#rp2").value;p.late=b.dataset.k;draw();$("#rp2").value=s._pr});
    $("#rs").onclick=()=>{s.policy=p;s.price=Math.max(0,+$("#rp2").value||0);delete s._pr;save();closeSheet();render();toast("Regole salvate")};
  });
  draw();
}

/* ---------- post: offerte ---------- */
const _pc=postCard;
postCard=function(p){
  if(p.kind!=="promo")return _pc(p);
  const u=me();const member=mySchool(u)?.id===p.school;
  const h=_pc(Object.assign({},p,{kind:"foto",text:""}));
  const box=`<div class="promo"><div class="flag2">${IC.tag} OFFERTA</div><h3>${esc(p.title)}</h3>${p.text?`<p>${esc(p.text)}</p>`:""}<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${p.price?`<span class="price">${esc(p.price)}</span>`:""}${p.until?`<span class="tag n">fino al ${esc(shortDate(p.until))}</span>`:""}<div class="grow"></div>${member?"":`<button class="btn d sm" data-lead="${p.school}">Chiedi info</button>`}</div></div>`;
  then(()=>$$("[data-lead]").forEach(b=>b.onclick=()=>leadSheet(b.dataset.lead)));
  return h.replace('<div class="acts">',box+'<div class="acts">');
};
postForm=function(withPhoto){
  const u=me(),s=mySchool(u);let img="",kind="foto";const F={};
  const keep=()=>["pt","pti","ppr","pun"].forEach(k=>{const e=$("#"+k);if(e)F[k]=e.value});
  const draw=()=>sheet("Nuovo post",`<div class="row" style="margin-bottom:12px">${av(s,42)}<div><b>${esc(s.name)} ${s.verified?badge(14):""}</b><div class="note">${kind==="promo"?"Le offerte compaiono anche in Scopri, a tutti":"Lo vedono allievi e chi segue l'autoscuola"}</div></div></div>
    <div class="seg" id="pk2">${[["foto","Post"],["avviso","Avviso"],["promo","Offerta"]].map(([k,t])=>`<button class="${kind===k?"on":""}" data-k="${k}">${t}</button>`).join("")}</div>
    ${kind==="promo"?`<div class="field"><label>Titolo dell'offerta</label><input id="pti" value="${esc(F.pti||"")}" placeholder="Es. Patente B tutto compreso"></div>
      <div class="two"><div class="field"><label>Prezzo</label><input id="ppr" value="${esc(F.ppr||"")}" placeholder="Es. € 690"></div><div class="field"><label>Valida fino al</label><input id="pun" type="date" value="${esc(F.pun||"")}"></div></div>`:""}
    ${img?`<div class="preview"><img src="${img}" alt=""><button class="x" id="rmimg">×</button></div>`:""}
    <div class="field"><textarea id="pt" placeholder="${kind==="promo"?"Cosa comprende, a chi è rivolta…":img?"Scrivi una didascalia…":"Racconta qualcosa: un nuovo patentato, un esame, una novità…"}">${esc(F.pt||"")}</textarea></div>
    <div class="row" style="margin-bottom:14px"><button class="btn g sm" id="addimg">${IC.photo} ${img?"Cambia foto":"Aggiungi foto"}</button></div>
    <button class="btn y full" id="pub">Pubblica</button>`,()=>{
    $$("#pk2 button").forEach(b=>b.onclick=()=>{keep();kind=b.dataset.k;draw()});
    $("#addimg").onclick=()=>{keep();pickImage(d=>{img=d;draw()})};
    const r=$("#rmimg");if(r)r.onclick=()=>{keep();img="";draw()};
    $("#pub").onclick=()=>{keep();const t=(F.pt||"").trim();
      if(kind==="promo"&&!(F.pti||"").trim())return toast("Scrivi il titolo dell'offerta");
      if(kind!=="promo"&&!t&&!img)return toast("Scrivi qualcosa o aggiungi una foto");
      const p={id:uid(),school:s.id,by:u.id,kind,text:t,img,ts:Date.now(),bips:[],comments:[]};
      if(kind==="promo")Object.assign(p,{title:F.pti.trim(),price:(F.ppr||"").trim(),until:F.pun||""});
      db.posts.push(p);if(!save()){db.posts.pop();return}closeSheet();go(u.role==="allievo"?"home":"feed");toast(kind==="promo"?"Offerta pubblicata, anche in Scopri":"Pubblicato")};
  });
  draw();if(withPhoto)pickImage(d=>{img=d;draw()});
};
const _stories=storiesRow;
storiesRow=function(s){return db.app.feat.stories?_stories(s):""};

/* ================= AMICI ================= */
let FQ="";
function friendsView(){
  const u=me();const mine=friendsOf(u.id);
  const inc=db.friends.filter(f=>f.b===u.id&&f.status==="pending");
  const sent=db.friends.filter(f=>f.a===u.id&&f.status==="pending").map(f=>f.b);
  const s=mySchool(u);
  const cand=new Map();
  if(s)membersOf(s.id,"allievo").forEach(x=>{if(x.id!==u.id)cand.set(x.id,"In "+s.name)});
  mine.forEach(f=>friendsOf(f).forEach(x=>{if(x!==u.id&&!cand.has(x))cand.set(x,"")}));
  const sugg=[...cand.keys()].filter(x=>!frel(u.id,x)&&user(x)&&!user(x).blocked);
  const q=FQ.trim().toLowerCase();
  const found=q?db.users.filter(x=>x.id!==u.id&&!x.blocked&&fullname(x).toLowerCase().includes(q)):[];
  const btn=x=>{const f=frel(u.id,x.id);if(!f)return `<button class="btn y sm" data-add="${x.id}">${IC.addu} Aggiungi</button>`;if(f.status==="ok")return `<button class="ib g" data-msg="${x.id}">${IC.chat}</button>`;return f.a===u.id?`<span class="tag n">Inviata</span>`:`<button class="btn d sm" data-acc="${f.id}">Accetta</button>`};
  const row=(x,sub)=>{const m=mutual(u.id,x.id).length;const xs=mySchool(x);return `<div class="li click" data-pu="${x.id}">${av(x,50)}<div class="grow"><b class="ell">${esc(fullname(x))}</b><div class="s ell">${sub||((x.priv.showSchool&&xs?esc(xs.name):ROLE[x.role])+(x.role==="allievo"&&x.priv.showStep?" · "+STEP_IC[x.step]+" "+STEPS[x.step]:""))}${m?" · "+m+" amici in comune":""}</div></div>${btn(x)}</div>`};
  then(()=>{
    $$("[data-add]").forEach(b=>b.onclick=e=>{e.stopPropagation();addFriend(b.dataset.add);render();toast("Richiesta inviata")});
    $$("[data-acc]").forEach(b=>b.onclick=e=>{e.stopPropagation();db.friends.find(f=>f.id===b.dataset.acc).status="ok";save();render();toast("Ora siete amici")});
    $$("[data-rej]").forEach(b=>b.onclick=e=>{e.stopPropagation();db.friends=db.friends.filter(f=>f.id!==b.dataset.rej);save();render()});
    $$("[data-msg]").forEach(b=>b.onclick=e=>{e.stopPropagation();openThread(b.dataset.msg)});
    $$("[data-pu]").forEach(b=>b.onclick=()=>go({tab:"user",id:b.dataset.pu}));
    const i=$("#fq");i.oninput=e=>{FQ=e.target.value;const p=e.target.selectionStart;render();const n=$("#fq");n.focus();n.setSelectionRange(p,p)};
    const a=$("#meav");if(a)a.onclick=()=>go("me");
  });
  return `<div class="bar"><h1>Amici</h1>${u.role==="allievo"?`<button class="avbtn" id="meav">${av(u,34)}</button>`:""}</div><div class="wrap">
    <input class="inp glass" id="fq" placeholder="Cerca persone su DriveDar" value="${esc(FQ)}">
    ${q?`<div class="sec">Risultati</div>${found.length?`<div class="glass list">${found.map(x=>row(x)).join("")}</div>`:`<div class="glass card note">Nessuno con questo nome.</div>`}`:""}
    ${inc.length?`<div class="sec">Richieste di amicizia · ${inc.length}</div><div class="glass list">${inc.map(f=>{const x=user(f.a);if(!x)return"";const m=mutual(u.id,x.id).length;return `<div class="li click" data-pu="${x.id}">${av(x,50)}<div class="grow"><b class="ell">${esc(fullname(x))}</b><div class="s">${m?m+" amici in comune · ":""}${ago(f.ts)}</div></div><button class="btn d sm" data-acc="${f.id}">Accetta</button><button class="btn g sm" data-rej="${f.id}">No</button></div>`}).join("")}</div>`:""}
    <div class="sec">I tuoi amici · ${mine.length}</div>
    ${mine.length?`<div class="glass list">${mine.map(id=>row(user(id))).join("")}</div>`:`<div class="glass card empty" style="padding:24px"><div class="e">🤝</div><b>Ancora nessun amico</b>Aggiungi i compagni di corso o cerca chi conosci.</div>`}
    ${sugg.length?`<div class="sec">Persone che potresti conoscere</div><div class="glass list">${sugg.slice(0,12).map(x=>row(user(x),cand.get(x)?esc(cand.get(x))+(mutual(u.id,x).length?"":""):"")).join("")}</div>`:""}
    ${sent.length&&!q?`<p class="note" style="margin:12px 4px">${sent.length} richiest${sent.length===1?"a inviata":"e inviate"} in attesa.</p>`:""}
  </div>`;
}
function userProfile(){
  const u=me(),x=user(V.id);if(!x)return friendsView();
  const f=frel(u.id,x.id);const xs=mySchool(x);const m=mutual(u.id,x.id);
  then(()=>{
    $("#bk").onclick=()=>go(V.back||"amici");
    const a=$("#fa");if(a)a.onclick=()=>{addFriend(x.id);render();toast("Richiesta inviata")};
    const c=$("#fc");if(c)c.onclick=()=>{f.status="ok";save();render()};
    const r=$("#fr");if(r)r.onclick=()=>{if(r.dataset.c){db.friends=db.friends.filter(y=>y!==f);save();render()}else{r.dataset.c=1;r.textContent="Tocca di nuovo"}};
    const ms=$("#fm");if(ms)ms.onclick=()=>openThread(x.id);
    const cl=$("#fcl");if(cl)cl.onclick=()=>callScreen(x);
    const sc=$("#fsc");if(sc)sc.onclick=()=>go({tab:"schoolp",id:xs.id,back:"amici"});
  });
  const ok=f&&f.status==="ok";
  return `<div class="bar"><button class="ib g" id="bk">${IC.back}</button><h1 style="font-size:19px" class="ell">${esc(fullname(x))}</h1></div><div class="wrap">
    <div class="glass card" style="text-align:center;padding:24px 16px">${`<div style="width:max-content;margin:0 auto">${av(x,96)}</div>`}
      <div style="font-size:23px;font-weight:850;letter-spacing:-.7px;margin-top:12px">${esc(fullname(x))}</div>
      <div class="note">${ROLE[x.role]}${x.priv.showSchool&&xs?` · <span id="fsc" style="cursor:pointer;color:var(--ink);font-weight:650">${esc(xs.name)} ${xs.verified?badge(13):""}</span>`:""}</div>
      ${m.length?`<div class="sch-f" style="justify-content:center;margin-top:10px">${faces(m,22)}<span>${m.length} amici in comune</span></div>`:""}
      <div class="two" style="margin-top:16px">${!f?`<button class="btn y" id="fa">${IC.addu} Aggiungi</button>`:ok?`<button class="btn g" id="fr">✓ Amici</button>`:f.a===u.id?`<button class="btn g" id="fr">Richiesta inviata</button>`:`<button class="btn d" id="fc">Accetta richiesta</button>`}
        ${canChat(u,x)?`<button class="btn g" id="fm">${IC.chat} Messaggio</button>`:`<button class="btn g" disabled>${IC.chat} Messaggio</button>`}</div>
      ${ok?`<button class="btn g full" id="fcl" style="margin-top:10px">${IC.phone} Chiama su DriveDar</button>`:""}
    </div>
    ${x.role==="allievo"&&x.priv.showStep?`<div class="status" style="margin-top:12px"><div class="i">${STEP_IC[x.step]}</div><div class="grow"><small>STATO PATENTE ${esc(x.lic)}</small><b>${STEPS[x.step]}</b></div></div>`:""}
    ${!ok&&!canChat(u,x)?`<p class="note" style="margin:12px 4px">Diventate amici per scrivervi e chiamarvi.</p>`:""}
  </div>`;
}
/* scheda allievo: foglio rosa e amici */
const _sc=studentCard;
studentCard=function(){
  const x=user(V.id);let h=_sc();if(!x)return h;
  const fr=x.frExp?Math.round((parse(x.frExp)-parse(today()))/864e5):null;
  h=h.replace(`<div class="sec">Semaforo per l'esame</div>`,`<button class="glass card rulesbtn" id="frx" style="margin-top:10px"><div class="grow" style="text-align:left"><b>📄 Foglio rosa</b><div class="note">${x.frExp?(fr<0?"Scaduto il ":"Scade il ")+esc(longDate(x.frExp)):"Imposta la scadenza: ti avvisiamo prima"}</div></div>${fr!=null&&fr<=60?`<span class="tag ${fr<15?"r":"y"}">${fr<0?"scaduto":fr+" giorni"}</span>`:IC.right}</button><div class="sec">Semaforo per l'esame</div>`);
  then(()=>{const b=$("#frx");if(b)b.onclick=()=>sheet("Scadenza foglio rosa",`<div class="field"><label>Scade il</label><input type="date" id="frd" value="${esc(x.frExp||"")}"></div><button class="btn y full" id="frs">Salva</button>`,()=>$("#frs").onclick=()=>{x.frExp=$("#frd").value;save();closeSheet();render();toast("Salvato")})});
  return h;
};
const _sh=studentHome;
studentHome=function(){const u=me();return _sh().replace('<button class="ib g" id="hc"',`<button class="avbtn" data-go="me">${av(u,34)}</button><button class="ib g" id="hc"`)};
