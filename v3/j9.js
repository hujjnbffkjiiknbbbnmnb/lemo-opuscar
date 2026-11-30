/* ================= V7: tre versioni ================= */
const OFFICIAL=typeof DD_OFFICIAL!=="undefined",MGMT=typeof DD_MGMT!=="undefined";
/* logo: tratteggio senza doppioni (19 trattini esatti, angoli vuoti) */
logo=function(s=40,theme){
  const t=THEMES[theme||db.app.theme]||THEMES.classico;const id="lg"+(++_lg);const sm=s<34;
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-label="Drivedar" style="flex:none;display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset="1" stop-color="${t.bg[1]}"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#${id})"/>${t.snow?'<g fill="#fff" opacity=".85"><circle cx="82" cy="14" r="2.4"/><circle cx="90" cy="28" r="1.6"/><circle cx="80" cy="88" r="2"/><circle cx="12" cy="12" r="1.5"/></g>':""}<path d="${DROAD}" fill="none" stroke="${t.d}" stroke-width="${sm?17:15}" stroke-linejoin="round"/><path d="${DROAD}" pathLength="190" fill="none" stroke="${t.dash||"#fff"}" stroke-width="${sm?3.4:2.4}" stroke-dasharray="${sm?"6 4":"5.5 4.5"}" stroke-dashoffset="${sm?8:7.75}"/></svg>`;
};
/* prova: niente password */
if(PROVA){
  const _av7=authView;
  authView=function(){_av7();$$("[data-sa]").forEach(b=>b.onclick=()=>{const u=user(b.dataset.sa);if(u){signIn(u);render()}});
    const l=$("#log");if(l&&!$("#provanote"))l.insertAdjacentHTML("afterend",`<p class="note" id="provanote" style="text-align:center">Versione prova: tocca un account per entrare, senza password.</p>`)};
}
/* ufficiale: l'area del creatore non esiste */
if(OFFICIAL||PROVA){
  bind5=function(){};
  consoleView=function(){V={tab:"home"};if(location.hash)history.replaceState(null,"",location.pathname+location.search);setTimeout(render,0)};
  const _pv7=profileView;
  profileView=function(){let h=_pv7();h=h.replace(/<div class="li click" id="crr">[\s\S]*?<\/div>/,"");then(()=>{});return h};
  if(location.hash==="#console")history.replaceState(null,"",location.pathname+location.search);
}
/* management: solo il pannello del creatore */
if(MGMT){
  document.title="Drivedar Management";
  if(!db.admin)db.admin={h:"mgmt",name:"Riccardo"};CS.in=true;
  const _cv8=consoleView;
  consoleView=function(){_cv8();const hd=$(".con header span");if(hd)hd.textContent="Area riservata · solo per te";
    const x=$("#cxit");if(x){x.textContent="Blocca";x.onclick=()=>mgLock()}const hb=$(".con header b");if(hb)hb.textContent="Drivedar Management";};
  const _r7=render;
  render=function(){if(V.tab!=="console"&&!me()){V={tab:"console"}}_r7();
    if(V.tab!=="console"&&!$("#mgback")){document.body.insertAdjacentHTML("beforeend",`<button id="mgback" class="mgback">${IC.shield} Torna al Management</button>`);$("#mgback").onclick=()=>{$("#mgback").remove();V={tab:"console"};render()}}
    if(V.tab==="console"){const b=$("#mgback");if(b)b.remove()}};
  V={tab:"console"};
}
