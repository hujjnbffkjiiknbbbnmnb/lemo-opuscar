/* ===== DriveDar · Giochi — "Segnali al volo": scorri a destra = VERO, a sinistra = FALSO.
   Modulo a sé: usa la banca dati dei quiz (../q/q.json) e salva gli errori in "I miei errori". ===== */
(()=>{
const K=typeof KEY!=="undefined"?KEY:"dd",RK=K+"_giochi",MK=K+"_d14_mem";
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const TIME=60,BONUS=2,LIVES=3;
let D=null,root=null,G=null,raf=0,wait=0;

const css=`
.gv{position:fixed;inset:0;z-index:100000;background:radial-gradient(120% 70% at 50% 0%,#1d4f9e 0%,#0d2557 45%,#06122e 100%);color:#fff;display:flex;flex-direction:column;align-items:center;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;user-select:none;-webkit-user-select:none}
.gv *{box-sizing:border-box}
.gv-w{width:100%;max-width:430px;height:100%;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) 18px max(18px,env(safe-area-inset-bottom));position:relative}
.gv-top{display:flex;align-items:center;gap:12px}
.gv-x{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:24px;line-height:1;flex:none;cursor:pointer}
.gv-bar{flex:1;height:12px;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}
.gv-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ffc800,#ffe766);transform-origin:left}
.gv-bar.low i{background:linear-gradient(90deg,#ff4d5e,#ff8a5c)}
.gv-sec{font-weight:800;font-size:18px;min-width:30px;text-align:right;font-variant-numeric:tabular-nums}
.gv-hud{display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px}
.gv-hud small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#9fc0f5}
.gv-pts{font-size:40px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
.gv-combo{font-weight:900;font-size:15px;padding:6px 12px;border-radius:30px;background:#ffc800;color:#0d2557;visibility:hidden}
.gv-combo.on{visibility:visible;animation:gvpop .35s}
.gv-lives{font-size:20px;letter-spacing:3px}
.gv-stage{flex:1;position:relative;margin:16px 0;min-height:0}
.gv-card{position:absolute;inset:0;background:#fff;color:#0d2557;border-radius:28px;box-shadow:0 24px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:22px;touch-action:none;cursor:grab;animation:gvin .25s ease-out}
.gv-card img{max-width:80%;max-height:52%;object-fit:contain;pointer-events:none}
.gv-card p{margin:0;font-size:20px;font-weight:750;line-height:1.3;text-align:center}
.gv-stamp{position:absolute;top:18px;font-size:30px;font-weight:900;padding:4px 14px;border:5px solid;border-radius:12px;opacity:0}
.gv-stamp.v{left:18px;color:#17a45b;transform:rotate(-12deg)}
.gv-stamp.f{right:18px;color:#e5384a;transform:rotate(12deg)}
.gv-card.ok{box-shadow:0 0 0 8px #2ee58a,0 24px 60px rgba(0,0,0,.45)}
.gv-card.no{box-shadow:0 0 0 8px #ff4d5e,0 24px 60px rgba(0,0,0,.45);animation:gvshake .35s}
.gv-ans{position:absolute;left:14px;right:14px;bottom:14px;border-radius:16px;background:#ff4d5e;color:#fff;font-weight:800;text-align:center;padding:12px}
.gv-btns{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.gv-b{border:0;border-radius:20px;padding:19px 0;font-size:19px;font-weight:900;color:#fff;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.28)}
.gv-b:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.28)}
.gv-b.f{background:#e5384a}.gv-b.v{background:#17a45b}
.gv-mid{flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:14px;min-height:0;overflow-y:auto}
.gv-mid h1{margin:0;font-size:38px;font-weight:900;line-height:1.05}
.gv-mid h1 em{font-style:normal;color:#ffc800;display:block}
.gv-mid p{margin:0;color:#c5d8fb;font-size:16px;line-height:1.45}
.gv-big{font-size:96px;font-weight:900;color:#ffc800;line-height:1}
.gv-go{border:0;border-radius:20px;padding:19px;font-size:19px;font-weight:900;background:linear-gradient(180deg,#ffe766,#ffc800);color:#0d2557;box-shadow:0 6px 0 #b98e00;cursor:pointer;margin-top:10px;width:100%}
.gv-err{display:flex;gap:12px;align-items:center;text-align:left;background:rgba(255,255,255,.1);border-radius:16px;padding:10px;font-size:14px;line-height:1.3}
.gv-err img{width:48px;height:48px;object-fit:contain;background:#fff;border-radius:10px;padding:3px;flex:none}
.gv-err b{display:block;color:#ffc800}
@keyframes gvin{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}
@keyframes gvpop{50%{transform:scale(1.25)}}
@keyframes gvshake{25%{transform:translateX(-12px)}75%{transform:translateX(12px)}}
@media (max-height:640px){.gv-card p{font-size:17px}.gv-b{padding:14px 0}.gv-mid h1{font-size:30px}.gv-big{font-size:72px}}`;

let AC=null;
function beep(f,d){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.08,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const img=r=>"../q/i/"+r[3]+".png";

function frame(html){
  if(!root){
    const st=document.createElement("style");st.id="gv-css";st.textContent=css;document.head.appendChild(st);
    root=document.createElement("div");root.className="gv";document.body.appendChild(root);
  }
  root.innerHTML=`<div class="gv-w">${html}</div>`;
}
function stop(){cancelAnimationFrame(raf);clearTimeout(wait);G=null}
function close(){stop();if(root){root.remove();root=null;const s=document.getElementById("gv-css");if(s)s.remove()}}
const topX=`<div class="gv-top"><button class="gv-x" aria-label="Indietro">×</button></div>`;
const bindX=()=>{root.querySelector(".gv-x").onclick=close};

function intro(){
  stop();
  const rec=(get(RK)||{}).rec||0;
  frame(`${topX}<div class="gv-mid"><h1>Segnali<em>al volo</em></h1>
    <p>Scorri la carta a <b>destra se è VERO</b>,<br>a <b>sinistra se è FALSO</b>.</p>
    <p>${TIME} secondi · ${LIVES} vite · ogni risposta giusta regala ${BONUS} secondi.<br>Più ne indovini di fila, più punti fai.</p>
    ${rec?`<p>Il tuo record: <b style="color:#ffc800;font-size:22px">${rec}</b></p>`:""}</div>
    <button class="gv-go">Parti</button>`);
  bindX();
  const b=root.querySelector(".gv-go");
  b.onclick=()=>{
    b.textContent="Carico…";b.disabled=true;
    (D?Promise.resolve(D):fetch("../q/q.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>D=j)).then(()=>{if(root)play()})
      .catch(()=>{b.textContent="Non riesco a caricare. Riprova";b.disabled=false});
  };
}
function play(){
  stop();
  const pool=[];D.d.forEach((r,i)=>{if(r[3]&&r[0]>=1&&r[0]<=9&&r[1].length<=105)pool.push(i)});
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  G={pool,n:0,pts:0,combo:0,lives:LIVES,left:TIME,last:performance.now(),lock:false,right:0,wrong:[]};
  frame(`<div class="gv-top"><button class="gv-x" aria-label="Esci">×</button><div class="gv-bar"><i></i></div><span class="gv-sec"></span></div>
    <div class="gv-hud"><div><small>Punti</small><div class="gv-pts">0</div></div><span class="gv-combo"></span><span class="gv-lives"></span></div>
    <div class="gv-stage"></div>
    <div class="gv-btns"><button class="gv-b f">← FALSO</button><button class="gv-b v">VERO →</button></div>`);
  bindX();
  root.querySelector(".gv-b.f").onclick=()=>answer(0);
  root.querySelector(".gv-b.v").onclick=()=>answer(1);
  hud();card();tick(G.last);
}
function hud(){
  root.querySelector(".gv-pts").textContent=G.pts;
  root.querySelector(".gv-lives").textContent="❤️".repeat(G.lives)+"🤍".repeat(LIVES-G.lives);
  const c=root.querySelector(".gv-combo"),m=mult();
  c.textContent="Di fila "+G.combo+" · x"+m;c.classList.remove("on");
  if(G.combo>=3){void c.offsetWidth;c.classList.add("on")}
}
const mult=()=>Math.min(5,1+Math.floor(G.combo/3));
function tick(t){
  if(!G)return;
  if(!G.lock)G.left-=Math.min(.25,Math.max(0,(t-G.last)/1000));
  G.last=t;
  const bar=root.querySelector(".gv-bar");
  bar.classList.toggle("low",G.left<10);
  bar.firstChild.style.transform=`scaleX(${Math.max(0,Math.min(1,G.left/TIME))})`;
  root.querySelector(".gv-sec").textContent=Math.max(0,Math.ceil(G.left));
  if(G.left<=0)return end();
  raf=requestAnimationFrame(tick);
}
function card(){
  if(G.n>=G.pool.length)G.n=0;
  const r=D.d[G.pool[G.n]],st=root.querySelector(".gv-stage");
  st.innerHTML=`<div class="gv-card"><span class="gv-stamp v">VERO</span><span class="gv-stamp f">FALSO</span><img src="${img(r)}" alt="Segnale"><p>${esc(r[1])}</p></div>`;
  const c=st.firstChild;let x0=null,dx=0;
  const show=()=>{c.style.transform=dx?`translateX(${dx}px) rotate(${dx/18}deg)`:"";c.querySelector(".gv-stamp.v").style.opacity=Math.max(0,dx/90);c.querySelector(".gv-stamp.f").style.opacity=Math.max(0,-dx/90)};
  c.onpointerdown=e=>{if(G&&!G.lock){x0=e.clientX;c.style.animation="none";c.setPointerCapture(e.pointerId)}};
  c.onpointermove=e=>{if(x0!==null){dx=e.clientX-x0;show()}};
  c.onpointerup=c.onpointercancel=e=>{if(x0===null)return;x0=null;if(e.type==="pointerup"&&Math.abs(dx)>80)answer(dx>0?1:0);else{dx=0;show()}};
}
function answer(a){
  if(!G||G.lock)return;
  G.lock=true;
  const i=G.pool[G.n],r=D.d[i],ok=r[2]===a,c=root.querySelector(".gv-card");
  c.style.animation="";c.style.transform="";
  if(ok){
    G.right++;G.combo++;G.pts+=10*mult();G.left=Math.min(TIME,G.left+BONUS);
    c.classList.add("ok");beep(620+Math.min(G.combo,12)*45,.14);buzz(20);
  }else{
    G.lives--;G.combo=0;G.wrong.push(i);
    c.classList.add("no");beep(150,.3);buzz([60,40,60]);
    c.insertAdjacentHTML("beforeend",`<div class="gv-ans">Sbagliato: era ${r[2]?"VERO":"FALSO"}</div>`);
  }
  hud();
  wait=setTimeout(()=>{if(!G)return;if(G.lives<=0)return end();G.n++;G.lock=false;card()},ok?280:1900);
}
function end(){
  const g=G;stop();
  const s=get(RK)||{},best=g.pts>(s.rec||0);
  if(best)s.rec=g.pts;s.played=(s.played||0)+1;put(RK,s);
  /* gli errori finiscono in "I miei errori" dei quiz */
  if(g.wrong.length){const m=get(MK)||{};m.errs=m.errs||{};const E=m.errs.B=m.errs.B||{};g.wrong.forEach(i=>E[i]=(E[i]||0)+1);put(MK,m)}
  frame(`${topX}<div class="gv-mid"><p>${best?"Nuovo record!":"Partita finita"}</p><div class="gv-big">${g.pts}</div>
    <p>${g.right} giuste · ${g.wrong.length} sbagliate · record ${s.rec||0}</p>
    ${g.wrong.map(i=>{const r=D.d[i];return`<div class="gv-err"><img src="${img(r)}" alt=""><span>${esc(r[1])}<b>Risposta giusta: ${r[2]?"VERO":"FALSO"}</b></span></div>`}).join("")}</div>
    <button class="gv-go">Rigioca</button>`);
  bindX();root.querySelector(".gv-go").onclick=play;
}

/* il tasto "indietro" del telefono chiude il gioco, non i quiz sotto */
window.addEventListener("popstate",e=>{if(!root)return;e.stopImmediatePropagation();close();try{history.pushState({d14:1},"")}catch(x){}},true);
/* tastiera (computer) */
window.addEventListener("keydown",e=>{if(!G)return;if(e.key==="ArrowRight")answer(1);if(e.key==="ArrowLeft")answer(0)});

/* la scheda del gioco in cima alla home dei quiz, prima della simulazione d'esame */
const addCard=()=>{
  const ref=document.querySelector('[data-a="exam"]');
  if(!ref||ref.parentNode.querySelector("#gv-open"))return;
  const b=document.createElement("button");
  b.id="gv-open";b.className="glass card c14 big";
  b.style.cssText="margin-top:12px;background:linear-gradient(135deg,#12397c,#0a1f4d);color:#fff;border:2px solid #ffc800";
  b.innerHTML='<b style="color:#ffc800">🎮 Gioco: Segnali al volo</b><small style="color:#dbe7ff">Scorri Vero o Falso contro il tempo. Batti il tuo record.</small>';
  b.onclick=intro;ref.parentNode.insertBefore(b,ref);
};
new MutationObserver(addCard).observe(document.body,{childList:true,subtree:true});
window.ddGioco=intro;
})();
