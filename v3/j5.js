/* ================= CONSOLE DEL CREATORE ================= */
let CS={in:false,tab:"home"};
function consoleExit(){CS.in=false;V={tab:"home"};try{if(location.hash)history.replaceState(null,"",location.pathname+location.search)}catch(e){}_enter=true;render()}
function conFrame(inner,nav=true){
  const tabs=[["home","Panoramica"],["rev","Revisione"],["ver","Verifiche"],["sch","Autoscuole"],["usr","Utenti"],["look","Aspetto"],["set","Impostazioni"]];
  const pend=db.schools.filter(s=>s.verify?.status==="pending").length;
  $("#app").innerHTML=`<div class="con"><header>${logo(34)}<div class="grow"><b>Drivedar Console</b><span>Area riservata al creatore</span></div><button class="btn g sm" id="cxit">Esci</button></header>
    ${nav?`<nav>${tabs.map(([k,t])=>`<button class="${CS.tab===k?"on":""}" data-ct="${k}">${t}${k==="ver"&&pend?` <i>${pend}</i>`:""}</button>`).join("")}</nav>`:""}<section>${inner}</section></div>`;
  $("#cxit").onclick=consoleExit;$$("[data-ct]").forEach(b=>b.onclick=()=>{CS.tab=b.dataset.ct;consoleView()});
}
async function sha(t){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("dd|"+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return "p:"+t}}
function consoleView(){
  if(!db.admin){
    conFrame(`<div class="cbox"><h2>Prima configurazione</h2><p class="note">Crea la password del creatore. Solo chi la conosce entra qui.</p>
      <div class="field"><label>Nome</label><input id="an" value="Riccardo"></div><div class="field"><label>Password</label><input id="ap" type="password" placeholder="Almeno 8 caratteri"></div><div class="field"><label>Ripeti la password</label><input id="ap2" type="password"></div><div class="err" id="ae"></div><button class="btn y full" id="ac">Crea l'accesso</button></div>`,false);
    $("#ac").onclick=async()=>{const p=$("#ap").value;if(p.length<8)return $("#ae").textContent="Almeno 8 caratteri.";if(p!==$("#ap2").value)return $("#ae").textContent="Le password non coincidono.";db.admin={name:$("#an").value.trim()||"Creatore",h:await sha(p)};save();CS.in=true;consoleView()};return;
  }
  if(!CS.in){
    conFrame(`<div class="cbox"><h2>Ciao ${esc(db.admin.name)}</h2><p class="note">Inserisci la password del creatore.</p><div class="field"><input id="ap" type="password" placeholder="Password"></div><div class="err" id="ae"></div><button class="btn y full" id="al">Entra</button></div>`,false);
    const t=async()=>{if(await sha($("#ap").value)===db.admin.h){CS.in=true;consoleView()}else $("#ae").textContent="Password sbagliata."};$("#al").onclick=t;$("#ap").onkeydown=e=>{if(e.key==="Enter")t()};$("#ap").focus();return;
  }
  const T=CS.tab;
  if(T==="home"){
    const c=r=>db.users.filter(u=>u.role===r).length;
    const st=[["Utenti",db.users.length],["Autoscuole",db.schools.length],["Verificate",db.schools.filter(s=>s.verified).length],["Allievi",c("allievo")],["Ospiti",c("ospite")],["Staff",db.users.length-c("allievo")-c("ospite")],["Post",db.posts.length],["Offerte attive",activePromos().length],["Messaggi",db.msgs.length],["Amicizie",db.friends.filter(f=>f.status==="ok").length],["Chiamate",db.calls.length],["Guide",db.lessons.length]];
    conFrame(`<div class="cgrid">${st.map(([t,n])=>`<div><b>${n}</b><span>${t}</span></div>`).join("")}</div>
      <p class="note" style="margin-top:16px">Numeri di questo dispositivo. Con il server diventano i numeri veri di tutta l'app.</p>`);return;
  }
  if(T==="ver"){
    const L=db.schools.filter(s=>s.verify&&s.verify.status!=="none").sort((a,b)=>(a.verify.status==="pending"?-1:1)-(b.verify.status==="pending"?-1:1));
    conFrame(L.length?L.map(s=>`<div class="crow">${av(s,46)}<div class="grow"><b>${esc(s.name)} ${s.verified?badge(14):""}</b><div class="note">${esc(s.city)}${s.addr?", "+esc(s.addr):""} · titolare ${esc(fullname(user(s.owner)))}</div><div class="note">Codice: <b>${esc(s.verify.code||"—")}</b> · <a href="${esc(s.verify.link||"#")}" target="_blank" rel="noopener" style="text-decoration:underline">apri il link</a> · ${s.verify.ts?ago(s.verify.ts):""}</div></div>
      ${s.verify.status==="pending"?`<button class="btn y sm" data-vok="${s.id}">Approva</button><button class="btn g sm" data-vno="${s.id}">Rifiuta</button>`:`<span class="tag ${s.verify.status==="ok"?"g":"r"}">${s.verify.status==="ok"?"Approvata":"Rifiutata"}</span>`}</div>`).join(""):`<div class="cbox note">Nessuna richiesta di spunta blu.</div>`);
    $$("[data-vok]").forEach(b=>b.onclick=()=>{const s=school(b.dataset.vok);s.verified=true;s.verify.status="ok";s.verify.seen=0;save();consoleView()});
    $$("[data-vno]").forEach(b=>b.onclick=()=>{const s=school(b.dataset.vno);sheet("Rifiuta la spunta",`<div class="field"><label>Motivo (lo vede il titolare)</label><input id="vw" value="I dati non corrispondono a un'autoscuola esistente"></div><button class="btn r full" id="vwo">Rifiuta</button>`,()=>$("#vwo").onclick=()=>{s.verified=false;s.verify.status="no";s.verify.why=$("#vw").value.trim();save();closeSheet();consoleView()})});return;
  }
  if(T==="sch"){
    conFrame(db.schools.length?db.schools.map(s=>`<div class="crow">${av(s,46)}<div class="grow"><b>${esc(s.name)} ${s.verified?badge(14):""}</b><div class="note">${esc(s.city)} · ${membersOf(s.id,"allievo").length} allievi · ${db.views[s.id]||0} visite</div></div>
      <button class="btn g sm" data-hid="${s.id}">${s.hidden?"Mostra in Scopri":"Nascondi da Scopri"}</button><button class="btn ${s.suspended?"y":"r"} sm" data-sus="${s.id}">${s.suspended?"Riattiva":"Sospendi"}</button></div>`).join(""):`<div class="cbox note">Ancora nessuna autoscuola.</div>`);
    $$("[data-hid]").forEach(b=>b.onclick=()=>{const s=school(b.dataset.hid);s.hidden=!s.hidden;save();consoleView()});
    $$("[data-sus]").forEach(b=>b.onclick=()=>{const s=school(b.dataset.sus);s.suspended=!s.suspended;s.hidden=s.suspended||s.hidden;save();consoleView()});return;
  }
  if(T==="usr"){
    conFrame(db.users.length?db.users.slice().sort((a,b)=>b.created-a.created).map(u=>{const s=mySchool(u);return `<div class="crow">${av(u,42)}<div class="grow"><b>${esc(fullname(u))}</b><div class="note">${ROLE[u.role]}${s?" · "+esc(s.name):""} · ${esc(u.login)} · ${u.age||""}${u.parent?" · consenso genitore":""}</div></div><button class="btn ${u.blocked?"y":"r"} sm" data-blk="${u.id}">${u.blocked?"Sblocca":"Blocca"}</button></div>`}).join(""):`<div class="cbox note">Ancora nessun utente.</div>`);
    $$("[data-blk]").forEach(b=>b.onclick=()=>{const u=user(b.dataset.blk);u.blocked=!u.blocked;save();consoleView()});return;
  }
  if(T==="look"){
    conFrame(`<div class="cbox"><h3>Logo dell'app</h3><p class="note">Cambia in tutta l'app, per tutti.</p><div class="themes"><button class="${(db.app.theme||"auto")==="auto"?"on":""}" data-th="auto">${logo(72,curTheme())}<span>Automatico</span></button>${Object.entries(THEMES).map(([k,t])=>`<button class="${db.app.theme===k?"on":""}" data-th="${k}">${logo(72,k)}<span>${t.n}</span></button>`).join("")}</div><p class="note" style="margin-top:8px">Automatico: da solo Natale dall'1 dicembre al 6 gennaio, Estate dal 15 giugno al 15 settembre, negli altri periodi Classico.</p></div>
      <div class="cbox"><h3>Slogan</h3><div class="field"><input id="sl" value="${esc(db.app.slogan)}"></div><button class="btn y" id="sls">Salva</button></div>`);
    $$("[data-th]").forEach(b=>b.onclick=()=>{db.app.theme=b.dataset.th;save();consoleView()});
    $("#sls").onclick=()=>{db.app.slogan=$("#sl").value.trim()||APP_DEF.slogan;save();toast("Slogan salvato")};return;
  }
  if(T==="set"){
    const F=db.app.feat;
    conFrame(`<div class="cbox"><h3>Avviso per tutti</h3><p class="note">Una riga in cima all'app. Vuoto = nessun avviso.</p><div class="field"><input id="bn" value="${esc(db.app.banner)}" placeholder="Es. Novità: ora puoi disdire le guide dall'app"></div><button class="btn y" id="bns">Pubblica</button></div>
            <div class="cbox"><h3>Abbonamento autoscuole</h3><div class="row"><span class="grow">Prezzo al mese (0 = gratis)</span><input id="sp3" type="number" min="0" value="${db.app.subPrice}" style="width:100px" class="inp"></div></div>
      <div class="cbox"><h3>Funzioni</h3>${[["stories","Storie in bacheca"],["friends","Amici"],["stickers","Adesivi in chat"]].map(([k,t])=>`<div class="row" style="justify-content:space-between;padding:8px 0"><b>${t}</b><button class="sw ${F[k]?"on":""}" data-ft="${k}"></button></div>`).join("")}</div>
      <button class="btn y full" id="sets">Salva impostazioni</button>`);
    $("#bns").onclick=()=>{db.app.banner=$("#bn").value.trim();save();toast(db.app.banner?"Avviso pubblicato":"Avviso tolto")};
    $$("[data-ft]").forEach(b=>b.onclick=()=>{F[b.dataset.ft]=!F[b.dataset.ft];save();consoleView()});
    $("#sets").onclick=()=>{db.app.subPrice=Math.max(0,+$("#sp3").value||0);save();toast("Impostazioni salvate")};return;
  }
}

/* ================= AVVIO ================= */
window.addEventListener("hashchange",()=>{if(location.hash==="#console"){V={tab:"console"};render()}});
