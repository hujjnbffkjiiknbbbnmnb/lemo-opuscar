/* ===== DriveDar · Autoscuola Valenti — i dettagli che si scoprono usandola =====
   doppio tocco con il Bip, tracciamento della guida (stile ordini), calendario,
   traguardi, quiz del giorno con serie, coriandoli, macchinina nascosta, copia dei messaggi */
if(typeof SINGLE!=="undefined"&&SINGLE){(()=>{
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const LW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const NS=(typeof KEY!=="undefined"?KEY:"dd")+"_d13_";
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const st=document.createElement("style");
st.textContent=`
.trk{margin-top:12px;padding:14px 16px}
.trk-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.trk-h b{font-size:15px}.trk-h span{font-size:12.5px;font-weight:700;color:var(--muted)}
.trk-l{display:grid;grid-template-columns:repeat(4,1fr);margin:16px 0 4px;position:relative}
.trk-l:before{content:"";position:absolute;left:12.5%;right:12.5%;top:9px;height:3px;border-radius:2px;background:rgba(127,127,127,.28)}
.trk-l u{position:absolute;left:12.5%;top:9px;height:3px;border-radius:2px;background:#FFC800;transition:width .8s cubic-bezier(.2,.8,.2,1);text-decoration:none}
.trk-s{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;text-align:center;font-size:11.5px;font-weight:700;color:var(--muted)}
.trk-s i{width:21px;height:21px;border-radius:50%;background:var(--bg,#fff);border:3px solid rgba(127,127,127,.35);box-sizing:border-box;display:block}
.trk-s.d{color:var(--ink)}.trk-s.d i{background:#FFC800;border-color:#FFC800}
.trk-s.n i{background:#FFC800;border-color:#FFC800;animation:trkp 1.6s ease-out infinite}
.trk-s.n{color:var(--ink)}
@keyframes trkp{0%{box-shadow:0 0 0 0 rgba(255,200,0,.65)}100%{box-shadow:0 0 0 11px rgba(255,200,0,0)}}
.trk-b{display:flex;gap:8px;margin-top:12px}
.trk-b button,.trk-b a{flex:1;text-align:center;text-decoration:none;font:inherit;font-size:13px;font-weight:700;padding:10px 8px;border-radius:12px;background:rgba(127,127,127,.14);color:var(--ink);border:0;cursor:pointer}
.bdgc{margin-top:12px;padding:14px 16px;cursor:pointer}
.bdgc-h{display:flex;justify-content:space-between;align-items:baseline}.bdgc-h b{font-size:15px}.bdgc-h span{font-size:12.5px;font-weight:700;color:var(--muted)}
.bdgr{display:flex;gap:9px;margin-top:12px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.bdgr::-webkit-scrollbar{display:none}
.bdg{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(127,127,127,.16);color:var(--muted);opacity:.7}
.bdg.on{background:linear-gradient(145deg,#FFD84A,#FFB800);color:#12294F;opacity:1;box-shadow:0 3px 10px rgba(255,184,0,.4)}
.bdg svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bdl{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(127,127,127,.16)}.bdl:last-child{border:0}
.bdl .bdg{width:46px;height:46px}.bdl b{display:block;font-size:15px}.bdl small{display:block;color:var(--muted);font-size:13px;margin-top:1px}
.qz{margin-top:12px;padding:14px 16px}
.qz-h{display:flex;justify-content:space-between;align-items:baseline}.qz-h small{font-size:11.5px;font-weight:800;letter-spacing:.6px;color:var(--muted)}
.qz-h span{font-size:12.5px;font-weight:800;color:#12294F;background:#FFC800;border-radius:20px;padding:3px 10px}
.qz p{margin:10px 0 8px;font-size:16px;font-weight:700;line-height:1.3}
.qz button.o{display:block;width:100%;text-align:left;font:inherit;font-size:14.5px;font-weight:600;padding:11px 13px;margin-top:7px;border-radius:12px;border:1.5px solid rgba(127,127,127,.28);background:transparent;color:var(--ink);cursor:pointer;transition:transform .12s}
.qz button.o:active{transform:scale(.98)}
.qz .o.ok{border-color:#2FB45A;background:rgba(47,180,90,.16)}.qz .o.no{border-color:#E5484D;background:rgba(229,72,77,.14)}
.qz .why{margin-top:10px;font-size:13.5px;line-height:1.4;color:var(--muted)}
.cf{position:fixed;top:-16px;width:8px;height:14px;z-index:9999;pointer-events:none;animation:cff 1.9s cubic-bezier(.3,.1,.5,1) forwards}
@keyframes cff{to{transform:translate(var(--dx),108vh) rotate(var(--r));opacity:.85}}
.bb{position:fixed;z-index:9998;pointer-events:none;width:116px;margin:-70px 0 0 -58px;text-align:center;animation:bbp .95s cubic-bezier(.2,.9,.3,1) forwards}
.bb .c{width:92px;height:92px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;background:rgba(18,41,79,.94);box-shadow:0 10px 26px rgba(0,0,0,.4)}
.bb svg{width:54px;height:54px;color:#FFC800}
.bb b{display:block;margin-top:6px;font-size:22px;font-weight:900;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.65)}
@keyframes bbp{0%{transform:scale(.3) rotate(-14deg);opacity:0}18%{transform:scale(1.18) rotate(6deg);opacity:1}32%{transform:scale(.96) rotate(-3deg)}70%{transform:scale(1) translateY(0);opacity:1}100%{transform:scale(1.05) translateY(-46px);opacity:0}}
.rcar{position:fixed;top:64px;left:-90px;z-index:9997;pointer-events:none;animation:rcr 2.6s cubic-bezier(.45,.05,.55,.95) forwards}
@keyframes rcr{0%{transform:translate(0,0)}25%{transform:translate(28vw,-4px)}50%{transform:translate(58vw,2px)}100%{transform:translate(calc(100vw + 120px),-2px)}}

.jr-c{margin-top:12px;padding-top:11px;border-top:1px solid rgba(127,127,127,.2)}
.jr-c small{display:block;font-size:11px;font-weight:800;letter-spacing:.6px;color:var(--muted)}
.jr-c span{display:block;font-size:14px;line-height:1.35;margin-top:3px;font-weight:600}
.trk-wx{display:none;align-items:center;gap:8px;margin-top:12px;font-size:13px;font-weight:600;line-height:1.3;color:var(--ink)}
.trk-wx.on{display:flex}.trk-wx svg{flex:none;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#E39B00}
.trk-wx.r svg{color:#4DB2E6}.trk-wx{flex-wrap:wrap}.trk-wx .wxh{flex-basis:100%;color:#B3261E}
.trk-n{margin-top:10px;font-size:13px;line-height:1.35;color:var(--muted);font-weight:600}
.logc{margin-top:12px;padding:14px 16px;cursor:pointer}
.logs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.logs div{background:rgba(127,127,127,.12);border-radius:12px;padding:9px 6px;text-align:center}
.logs b{display:block;font-size:20px;letter-spacing:-.5px}.logs small{font-size:11.5px;color:var(--muted);font-weight:700}
.logp{margin:12px 0 2px;font-size:13.5px;line-height:1.4;color:var(--ink)}
.logr{display:flex;gap:10px;align-items:baseline;padding:8px 0;border-top:1px solid rgba(127,127,127,.16);font-size:13.5px}
.logr span{flex:none;width:80px;white-space:nowrap;color:var(--muted);font-weight:700}.logr b{flex:1;font-weight:700}.logr i{font-style:normal;color:var(--muted)}
.logt{font-size:13px;line-height:1.35;color:var(--muted);margin:0 0 8px 90px}
.docc{margin-top:12px;padding:14px 16px}
.docc p{margin:4px 0 10px;font-size:13px;color:var(--muted);line-height:1.35}
.docr{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-size:14.5px;font-weight:600;color:var(--ink);background:transparent;border:0;padding:9px 0;cursor:pointer;border-top:1px solid rgba(127,127,127,.16)}
.docr i{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid rgba(127,127,127,.4);display:flex;align-items:center;justify-content:center;box-sizing:border-box}
.docr i svg{width:14px;height:14px;stroke:#12294F;stroke-width:3.4;fill:none;stroke-linecap:round;stroke-linejoin:round;opacity:0}
.docr.on i{background:#FFC800;border-color:#FFC800}.docr.on i svg{opacity:1}.docr.on{color:var(--muted);text-decoration:line-through}

/* ---- app ferma, come una vera app ---- */
html,body{overscroll-behavior:none;overflow-x:clip;max-width:100vw;touch-action:manipulation}
body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
input,textarea,select,[contenteditable],.lk-key code,.lk-rec code{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
.main.enter>*{animation:none!important}
.trk-s.n i{animation:trkp 1.6s ease-out 2}
@media (hover:none){.lesson:hover{transform:none}.btn:active,.sch:active{transform:none;opacity:.86}}
/* ---- spunta di conferma ---- */
.okm{position:fixed;inset:0;z-index:9997;display:flex;align-items:center;justify-content:center;background:rgba(14,22,40,.42);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .18s}
.okm.on{opacity:1}.okm.off{opacity:0}
.okc{width:min(78vw,290px);padding:30px 22px 24px;border-radius:30px;text-align:center;background:#fff;color:#12294F;box-shadow:0 24px 60px rgba(0,0,0,.28);transform:scale(.92);transition:transform .28s cubic-bezier(.2,.9,.3,1.1)}
.okm.on .okc{transform:scale(1)}
.okc svg{width:92px;height:92px;display:block;margin:0 auto 14px;overflow:visible}
.okc .ring{fill:none;stroke:#22C55E;stroke-width:5;stroke-linecap:round;stroke-dasharray:289;stroke-dashoffset:289;transform:rotate(-90deg);transform-origin:50% 50%}
.okc .fill{fill:#22C55E;opacity:0;transform:scale(.6);transform-origin:50% 50%}
.okc .tk{fill:none;stroke:#fff;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60}
.okm.on .ring{animation:okr .55s .12s cubic-bezier(.3,.7,.2,1) forwards}
.okm.on .fill{animation:okf .26s .62s cubic-bezier(.2,.9,.3,1.2) forwards}
.okm.on .tk{animation:okt .32s .7s cubic-bezier(.3,.7,.2,1) forwards}
@keyframes okr{to{stroke-dashoffset:0}}@keyframes okf{to{opacity:1;transform:scale(1)}}@keyframes okt{to{stroke-dashoffset:0}}
.okc b{display:block;font-size:21px;letter-spacing:-.4px;line-height:1.2}
.okc span{display:block;margin-top:6px;font-size:14px;color:#5B6577;line-height:1.35}
.okc i{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:6px 12px;border-radius:99px;background:rgba(34,197,94,.14);color:#15803D;font-style:normal;font-weight:800;font-size:12.5px}
.okc i svg{width:14px;height:14px;margin:0;stroke:#15803D;stroke-width:3.4;fill:none;stroke-linecap:round;stroke-linejoin:round}
/* ---- segno "valido" che resta ---- */
.lesson.guida.prog .top2::after,.lesson.teoria.prog .top2::after,.lesson.guida.fatta .top2::after{content:"";flex:none;width:21px;height:21px;border-radius:50%;background:#22C55E url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5.5 12.5l4.2 4.2 8.8-9.4'/%3E%3C/svg%3E") center/13px no-repeat}
.lesson.guida.fatta .top2::after{background-color:#16A34A}
.trk-s.d i{position:relative;background:#22C55E;border-color:#22C55E}
.trk-s.d i::after{content:"";position:absolute;left:3px;top:3.5px;width:9px;height:5px;border-left:2.6px solid #fff;border-bottom:2.6px solid #fff;transform:rotate(-45deg)}
/* ---- Wrapped ---- */
.wrc{margin-top:12px;padding:0;overflow:hidden;cursor:pointer;border:0;width:100%;text-align:left;display:block;color:#fff;position:relative;border-radius:var(--r,22px);background:linear-gradient(135deg,#12294F,#2A54C8 55%,#7A3CFF)}
.wrc.go{background:linear-gradient(135deg,#FF8A00,#FF3D77 55%,#7A3CFF)}
.wrc div.in{padding:18px 18px 16px;position:relative;z-index:1}
.wrc small{display:block;font-size:11px;font-weight:800;letter-spacing:.9px;opacity:.85}
.wrc b{display:block;font-size:24px;line-height:1.08;letter-spacing:-.8px;margin-top:5px}
.wrc p{margin:6px 0 0;font-size:13.5px;line-height:1.35;opacity:.92;max-width:78%}
.wrc .pl{position:absolute;right:16px;bottom:16px;width:44px;height:44px;border-radius:50%;background:#fff;color:#12294F;display:flex;align-items:center;justify-content:center;z-index:1}
.wrc .pl svg{width:20px;height:20px;fill:currentColor;margin-left:2px}
.wrc i.o1,.wrc i.o2{position:absolute;border-radius:50%;background:rgba(255,255,255,.12)}
.wrc i.o1{width:150px;height:150px;right:-40px;top:-50px}.wrc i.o2{width:90px;height:90px;right:60px;bottom:-45px;background:rgba(255,214,10,.28)}
.wr{position:fixed;inset:0;z-index:9996;display:flex;align-items:center;justify-content:center;background:#000;opacity:0;transition:opacity .25s;touch-action:none}
.wr.on{opacity:1}
.wr-in{position:relative;width:100%;max-width:480px;height:100%;overflow:hidden;color:#fff;font-family:inherit}
.wr-bg{position:absolute;inset:0;transition:background 0s}
.wr-bar{position:absolute;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));display:flex;gap:4px;z-index:4}
.wr-bar i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.3);overflow:hidden}.wr-bar i u{display:block;height:100%;width:0;background:#fff;text-decoration:none}
.wr-x{position:absolute;right:12px;top:calc(22px + env(safe-area-inset-top));z-index:5;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.28);color:#fff;display:flex;align-items:center;justify-content:center}
.wr-x svg{width:18px;height:18px;stroke:#fff;stroke-width:2.6;stroke-linecap:round;fill:none}
.wr-s{position:absolute;inset:0;padding:calc(84px + env(safe-area-inset-top)) 28px calc(40px + env(safe-area-inset-bottom));display:flex;flex-direction:column;justify-content:center;opacity:0;pointer-events:none;transition:opacity .25s}
.wr-s.on{opacity:1}
.wr-s .k{font-size:13px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;opacity:.85}
.wr-s .big{font-size:clamp(78px,26vw,118px);font-weight:900;letter-spacing:-5px;line-height:.95;margin:14px 0 8px}
.wr-s .h{font-size:clamp(34px,10.4vw,46px);font-weight:900;letter-spacing:-1.6px;line-height:1.02;margin:10px 0}
.wr-s .t{font-size:18px;line-height:1.35;font-weight:600;opacity:.95;max-width:92%}
.wr-s .sm{font-size:14px;opacity:.8;margin-top:14px;line-height:1.35}
.wr-s .rv{opacity:0;transform:translateY(22px)}
.wr-s.on .rv{animation:wrup .7s cubic-bezier(.2,.9,.3,1) forwards}
.wr-s.on .rv.d1{animation-delay:.12s}.wr-s.on .rv.d2{animation-delay:.3s}.wr-s.on .rv.d3{animation-delay:.55s}.wr-s.on .rv.d4{animation-delay:.8s}.wr-s.on .rv.d5{animation-delay:1.05s}
@keyframes wrup{to{opacity:1;transform:none}}
.wr-sh{position:absolute;border-radius:50%;pointer-events:none}
.wr-s.on .wr-sh{animation:wrdr 9s ease-in-out infinite alternate}
@keyframes wrdr{to{transform:translate(-18px,26px) scale(1.08)}}
.wr-mod{margin-top:20px;display:flex;flex-direction:column;gap:11px}
.wr-mod div{display:grid;grid-template-columns:96px 1fr 38px;gap:10px;align-items:center;font-size:14px;font-weight:700}
.wr-mod u{display:block;height:14px;border-radius:7px;background:rgba(255,255,255,.22);text-decoration:none;overflow:hidden}
.wr-mod u s{display:block;height:100%;width:0;border-radius:7px;background:#fff;text-decoration:none;transition:width 1.1s .5s cubic-bezier(.2,.9,.3,1)}
.wr-s.on .wr-mod u s{width:var(--w)}
.wr-bd{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:22px}
.wr-bd div{aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;opacity:.5}
.wr-bd div.on{background:#FFD60A;color:#12294F;opacity:1}
.wr-bd svg{width:46%;height:46%;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wr-fin{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);border-radius:26px;padding:22px 20px;margin-top:16px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.wr-fin .g{display:grid;grid-template-columns:1fr 1fr;gap:14px 10px;margin-top:16px}
.wr-fin .g b{display:block;font-size:34px;letter-spacing:-1.4px;line-height:1}.wr-fin .g span{font-size:12.5px;opacity:.85;font-weight:700}
.wr-btn{display:flex;gap:10px;margin-top:18px}.wr-btn button{flex:1;padding:15px 10px;border-radius:16px;font-weight:800;font-size:15px;background:#FFD60A;color:#12294F}.wr-btn button.g{background:rgba(255,255,255,.2);color:#fff}
.bk-alt{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 2px 0;font-size:13.5px;font-weight:700;color:var(--muted)}
.bk-alt input{font:inherit;font-size:14px;padding:8px 10px;border-radius:12px;border:1px solid rgba(127,127,127,.3);background:transparent;color:var(--ink)}
.ag-cal{position:relative;overflow:hidden}.ag-cal input{position:absolute;inset:0;opacity:0;width:100%;height:100%;font-size:16px}
/* ---- Scheda guida ---- */
.sg{position:fixed;inset:0;z-index:9994;background:#E4E7EE;overflow:auto;-webkit-overflow-scrolling:touch;opacity:0;transition:opacity .2s;color:#12294F}
.sg.on{opacity:1}
.sg-bar{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:rgba(228,231,238,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.sg-bar b{flex:1;font-size:17px;letter-spacing:-.3px}
.sg-bar button{height:38px;padding:0 14px;border-radius:19px;background:#fff;color:#12294F;font-weight:800;font-size:14px;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.sg-bar button.y{background:#FFD60A}
.sg-paper{max-width:680px;margin:6px auto calc(40px + env(safe-area-inset-bottom));background:#fff;border-radius:10px;box-shadow:0 6px 22px rgba(18,41,79,.16);padding:18px 16px 20px;font-size:12.5px;line-height:1.3}
.sg-h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;border-bottom:3px solid #12294F;padding-bottom:10px}
.sg-h .sc{font-size:11px;font-weight:900;letter-spacing:1.4px}.sg-h .sc i{display:block;height:3px;width:42px;background:#FFC800;margin:6px 0 0}
.sg-h h2{margin:2px 0 0;font-size:20px;letter-spacing:-.6px;line-height:1.05;text-align:right}
.sg-h small{display:block;text-align:right;font-weight:800;color:#5B6577;font-size:11px;margin-top:3px}
.sg-id{display:flex;gap:14px;margin-top:14px}
.sg-ph{flex:none;width:88px;height:112px;border:1.5px solid #12294F;border-radius:4px;background:#EEF1F6;display:flex;align-items:center;justify-content:center;overflow:hidden;font-weight:900;font-size:26px;color:#5B6577}
.sg-ph img{width:100%;height:100%;object-fit:cover}
.sg-f{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:9px 12px;align-content:start}
.sg-f div{border-bottom:1px solid #C9D0DC;padding-bottom:3px;min-width:0}.sg-f div.w{grid-column:1/-1}
.sg-f small{display:block;font-size:9.5px;font-weight:800;letter-spacing:.6px;color:#5B6577;text-transform:uppercase}.sg-f b{display:block;font-size:14px;margin-top:1px;overflow-wrap:anywhere}
.sg-o{margin-top:14px;border:1.5px solid #12294F;border-radius:8px;padding:10px 12px}
.sg-o .t{display:flex;justify-content:space-between;align-items:baseline;font-weight:900;font-size:13px}.sg-o .t span{font-size:20px;letter-spacing:-.6px}
.sg-o .b{height:9px;border-radius:5px;background:#E4E7EE;margin:8px 0 8px;overflow:hidden}.sg-o .b i{display:block;height:100%;background:#16A34A;border-radius:5px}
.sg-o .m{display:flex;gap:6px;flex-wrap:wrap}.sg-o .m em{font-style:normal;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:#EEF1F6;color:#5B6577}.sg-o .m em.ok{background:#DCFCE7;color:#15803D}
.sg-t{width:100%;border-collapse:collapse;margin-top:14px;font-size:11px;table-layout:fixed}
.sg-t th{background:#12294F;color:#fff;font-size:8.5px;letter-spacing:.5px;text-transform:uppercase;padding:6px 4px;text-align:left;font-weight:800}
.sg-t td{border:1px solid #C9D0DC;padding:4px;height:44px;vertical-align:middle}
.sg-t th:nth-child(1),.sg-t td.n{width:22px}.sg-t th:nth-child(2){width:14%}.sg-t th:nth-child(3){width:11%}.sg-t th:nth-child(4){width:21%}.sg-t th:nth-child(5){width:14%}.sg-t td{font-size:10.5px}.sg-t td.n{text-align:center;font-weight:800;color:#5B6577;padding:4px 0}.sg-t td{overflow:hidden;text-overflow:ellipsis}
.sg-t td.s{padding:0;text-align:center}
.sg-t td.s img{display:block;width:100%;height:42px;object-fit:contain}
.sg-t td.s button{width:100%;height:42px;font-size:10.5px;font-weight:800;color:#B8860B;background:rgba(255,214,10,.14)}
.sg-t td.s span{color:#B3BBCB}
.sg-t tr.e td{height:34px}
.sg-ft{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:56px}
.sg-ft div{border-top:1px solid #12294F;padding-top:4px;font-size:10px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:#5B6577;min-height:70px;position:relative}
.sg-ft img{position:absolute;left:0;top:-48px;height:46px;max-width:100%;object-fit:contain}
.sg-ft button{position:absolute;left:0;top:-44px;height:40px;padding:0 12px;border-radius:10px;background:rgba(255,214,10,.2);color:#B8860B;font-weight:800;font-size:12px;text-transform:none;letter-spacing:0}
.sg-note{margin-top:12px;font-size:10px;color:#7A8498}
.sgp{position:fixed;inset:0;z-index:9995;background:rgba(14,22,40,.5);display:flex;align-items:flex-end;justify-content:center}
.sgp>div{width:100%;max-width:520px;background:#fff;color:#12294F;border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))}
.sgp b{font-size:18px;display:block}.sgp p{margin:4px 0 12px;color:#5B6577;font-size:13px}
.sgp canvas{display:block;width:100%;height:170px;border:1.5px dashed #9AA5B8;border-radius:14px;background:#FAFBFD;touch-action:none}
.sgp .r{display:flex;gap:8px;margin-top:12px}.sgp .r button{flex:1;padding:14px 8px;border-radius:14px;font-weight:800;font-size:15px;background:#EEF1F6;color:#12294F}.sgp .r button.y{background:#FFD60A;flex:1.4}
@media print{body>*:not(.sg){display:none!important}html,body{overflow:visible!important}.sg{position:static!important;overflow:visible!important;background:#fff!important;opacity:1!important}.sg-bar{display:none!important}.sg-paper{box-shadow:none;margin:0;max-width:none;border-radius:0}.sg-t td.s button,.sg-ft button{display:none}}

/* ---- barra in basso: vetro liquido con pillola che scivola ---- */
html nav.tabs{border:1px solid rgba(255,255,255,.65);box-shadow:0 12px 34px rgba(20,30,60,.18),inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(255,255,255,.3),inset 1px 0 0 rgba(255,255,255,.35);-webkit-backdrop-filter:blur(26px) saturate(230%) brightness(1.08);backdrop-filter:blur(26px) saturate(230%) brightness(1.08);transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
html nav.tabs.prs{transform:scale(1.018)}
html nav.tabs button{position:relative;z-index:1;-webkit-tap-highlight-color:transparent}
html nav.tabs button.on{background:none!important;box-shadow:none!important}
html nav.tabs button svg{transition:transform .35s cubic-bezier(.3,1.5,.5,1)}
html nav.tabs button.on svg{transform:scale(1.08)}
.d13p{position:absolute;left:0;top:5px;bottom:5px;z-index:0;border-radius:22px;pointer-events:none;
 background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.55));-webkit-backdrop-filter:blur(10px) saturate(190%);backdrop-filter:blur(10px) saturate(190%);
 box-shadow:inset 0 1.5px 1px rgba(255,255,255,1),inset 0 -1px 1px rgba(255,255,255,.5),inset 0 0 0 .5px rgba(255,255,255,.7),0 5px 16px rgba(20,30,60,.16);
 transition:transform .5s cubic-bezier(.3,1.35,.45,1),width .3s}
nav.tabs.prs .d13p{box-shadow:inset 0 1.5px 1px #fff,inset 0 -1px 1px rgba(255,255,255,.5),0 8px 22px rgba(20,30,60,.22)}
html[data-theme=dark] nav.tabs{border-color:rgba(255,255,255,.16);box-shadow:0 14px 38px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.06)}
html[data-theme=dark] .d13p{background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.1));box-shadow:inset 0 1.5px 1px rgba(255,255,255,.4),inset 0 -1px 1px rgba(255,255,255,.08),0 5px 16px rgba(0,0,0,.35)}
.bub{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
`;
document.head.appendChild(st);

/* ---------- coriandoli ---------- */
function confetti(n){
  const C=["#FFC800","#12294F","#4DB2E6","#FFFFFF","#FFD84A"];
  for(let i=0;i<(n||46);i++){
    const e=document.createElement("i");e.className="cf";
    e.style.left=(Math.random()*100)+"vw";e.style.background=C[i%C.length];
    e.style.setProperty("--dx",((Math.random()-.5)*160)+"px");e.style.setProperty("--r",(Math.random()*900-450)+"deg");
    e.style.animationDelay=(Math.random()*.45)+"s";e.style.borderRadius=i%3?"2px":"50%";
    document.body.appendChild(e);setTimeout(()=>e.remove(),2800);
  }
}
window.ddConfetti=confetti;

/* ---------- doppio tocco sul post = Bip con la tromba ---------- */
let lc={t:0,a:null,x:0,y:0};
document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest("article.post");
  if(!a||e.target.closest("button,a,[data-cm],[data-sp],input,textarea"))return;
  const now=Date.now();
  if(lc.a===a&&now-lc.t<340&&Math.abs(e.clientX-lc.x)<40&&Math.abs(e.clientY-lc.y)<40){
    lc.t=0;
    const b=a.querySelector("[data-bip]");
    if(b&&!b.classList.contains("on"))b.click();
    const el=document.createElement("div");el.className="bb";el.style.left=e.clientX+"px";el.style.top=e.clientY+"px";
    el.innerHTML='<div class="c">'+(typeof IC!=="undefined"&&IC.horn?IC.horn:"")+'</div><b>Bip!</b>';document.body.appendChild(el);setTimeout(()=>el.remove(),1000);buzz(12);
  }else lc={t:now,a,x:e.clientX,y:e.clientY};
},true);

/* ---------- tieni premuto un messaggio = copia ---------- */
let lp=null;
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest&&e.target.closest(".bub");if(!b||b.querySelector("button,a,input"))return;
  const x0=e.clientX,y0=e.clientY;clearTimeout(lp);
  lp=setTimeout(()=>{
    const c=b.cloneNode(true);c.querySelectorAll(".meta").forEach(m=>m.remove());
    const t=(c.textContent||"").trim();if(!t)return;
    try{navigator.clipboard.writeText(t)}catch(x){}
    buzz(14);if(typeof toast==="function")toast("Messaggio copiato");
  },520);
  const mv=ev=>{if(Math.abs(ev.clientX-x0)>8||Math.abs(ev.clientY-y0)>8)clearTimeout(lp)};
  document.addEventListener("pointermove",mv,{once:true});
});
["pointerup","pointercancel","scroll"].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(lp),true));

/* ---------- la macchinina nascosta: tocca 7 volte "DriveDar" ---------- */
let egg={n:0,t:0};
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest(".bar .word")))return;
  const now=Date.now();egg.n=now-egg.t<1200?egg.n+1:1;egg.t=now;
  if(egg.n>=7){
    egg.n=0;
    const c=document.createElement("div");c.className="rcar";
    c.innerHTML='<svg width="84" height="42" viewBox="0 0 84 42" aria-hidden="true"><path d="M6 30l4-13c1-3 3-5 6-5h8l6-7c1-1 2-2 4-2h14c2 0 4 1 5 3l6 9h12c4 0 7 3 7 7v8c0 2-2 4-4 4H8c-2 0-4-2-4-4z" fill="#FFC800" stroke="#12294F" stroke-width="2.4" stroke-linejoin="round"/><path d="M27 12l-5 8h18V9H31c-2 0-3 1-4 3zM44 9v11h19l-6-9c-1-1-2-2-4-2z" fill="#CFEFFF" stroke="#12294F" stroke-width="2"/><circle cx="21" cy="35" r="6" fill="#12294F"/><circle cx="21" cy="35" r="2.4" fill="#fff"/><circle cx="62" cy="35" r="6" fill="#12294F"/><circle cx="62" cy="35" r="2.4" fill="#fff"/></svg>';
    document.body.appendChild(c);setTimeout(()=>c.remove(),2800);
    try{typeof honk==="function"&&honk()}catch(x){}buzz([30,60,30]);
    if(typeof toast==="function")toast("Bip bip! Hai trovato la macchinina");
  }
});

/* ---------- tracciamento della guida (come un ordine) + calendario ---------- */
const pad=n=>String(n).padStart(2,"0");
const icsT=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+pad(d.getHours())+pad(d.getMinutes())+"00";
function nextOf(u){
  if(typeof myLessons!=="function")return null;
  return myLessons(u).filter(l=>l.status==="prog"&&startOf(l).getTime()+l.dur*60000>Date.now()).sort((a,b)=>startOf(a)-startOf(b))[0]||null;
}
function icsFor(l){
  const s=startOf(l),e=new Date(s.getTime()+l.dur*60000),ins=l.instructor&&user(l.instructor);
  const T=l.type==="teoria"?"Lezione di teoria":"Guida patente "+(l.lic||"B");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Drivedar//Autoscuola Valenti//IT","BEGIN:VEVENT","UID:"+l.id+"@drivedar","DTSTAMP:"+icsT(new Date()),
    "DTSTART:"+icsT(s),"DTEND:"+icsT(e),"SUMMARY:"+T+" · "+SINGLE.name,"LOCATION:"+SINGLE.name+", "+SINGLE.city,
    "DESCRIPTION:"+(ins?"Istruttore: "+fullname(ins)+". ":"")+"Porta un documento e arriva qualche minuto prima.",
    "BEGIN:VALARM","TRIGGER:-PT1H","ACTION:DISPLAY","DESCRIPTION:"+T+" tra un'ora","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
}
function saveIcs(l){
  const blob=new Blob([icsFor(l)],{type:"text/calendar"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="guida-autoscuola-valenti.ics";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},1500);
  if(typeof toast==="function")toast("Aggiunta al calendario");
}
const MAPS="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(SINGLE.name+" "+SINGLE.city)+"&query_place_id=ChIJO3KanTPCGxMRZImvGpVnUD0";
function trackHtml(l){
  const ms=startOf(l).getTime()-Date.now();
  const k=ms<=0?3:ms<=3*36e5?2:1;
  const lab=["Prenotata","Confermata","Tra poco","In corso"],say=["","Confermata","Tra poco, preparati","In corso adesso"][k];
  return `<div class="trk glass card" data-d13="trk"><div class="trk-h"><b>${l.type==="teoria"?"Stato della lezione":"Stato della guida"}</b><span>${say}</span></div>
  <div class="trk-l"><u style="width:${k/3*75}%"></u>${lab.map((t,i)=>`<div class="trk-s ${i<k?"d":i===k?"n":""}"><i></i>${t}</div>`).join("")}</div>
  <div class="trk-wx" data-wx="${l.id}"></div>${k>=2?`<div class="trk-n">Oggi: arriva qualche minuto prima e porta un documento.</div>`:""}
  <div class="trk-b"><button data-d13-ics="${l.id}">Aggiungi al calendario</button><a href="${MAPS}" target="_blank" rel="noopener">Come arrivare</a></div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d13-ics]");if(!b)return;
  e.stopPropagation();const l=db.lessons.find(x=>x.id===b.dataset.d13Ics);if(l)saveIcs(l);
},true);

/* ---------- traguardi ---------- */
const P={
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 car:'<path d="M5 17l1.6-5.2A2 2 0 0 1 8.5 10.4h7a2 2 0 0 1 1.9 1.4L19 17M4 17h16v3h-2.5v-1.6h-11V20H4zM8 14h.01M16 14h.01"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6"/>',
 doc:'<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
 shield:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4"/>',
 cup:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a2 2 0 0 0 2 4M16 6h3a2 2 0 0 1-2 4M12 13v4M9 21h6"/>',
 five:'<path d="M5 12l4 4 10-10"/>'
};
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[p]}</svg>`;
function badges(u){
  const ls=db.lessons.filter(l=>l.student===u.id&&l.type==="guida");
  const done=ls.filter(l=>l.status==="fatta").length,dis=ls.filter(l=>l.status==="disdetta").length,step=+u.step||0;
  return [
   {k:"b0",t:"Benvenuto",d:"Sei iscritto all'Autoscuola Valenti.",i:"flag",on:true},
   {k:"b1",t:"Prima guida",d:"Fai la tua prima guida.",i:"car",on:done>=1},
   {k:"b2",t:"Cinque guide",d:"Arriva a 5 guide fatte.",i:"five",on:done>=5},
   {k:"b3",t:"Dieci guide",d:"Arriva a 10 guide fatte.",i:"star",on:done>=10},
   {k:"b4",t:"Teoria superata",d:"Supera l'esame di teoria.",i:"book",on:step>=3},
   {k:"b5",t:"Foglio rosa",d:"Ottieni il foglio rosa.",i:"doc",on:step>=4},
   {k:"b6",t:"Sempre puntuale",d:"5 guide fatte e nessuna disdetta.",i:"shield",on:done>=5&&dis===0},
   {k:"b7",t:"Patentato",d:"Prendi la patente.",i:"cup",on:step>=7}
  ];
}
function badgeCard(u){
  const B=badges(u),n=B.filter(x=>x.on).length;
  return `<div class="glass card bdgc" data-d13="bdg" data-d13-bdg="1"><div class="bdgc-h"><b>I tuoi traguardi</b><span>${n} su ${B.length}</span></div><div class="bdgr">${B.map(x=>`<div class="bdg ${x.on?"on":""}" title="${x.t}">${ic(x.i)}</div>`).join("")}</div></div>`;
}
function badgeSheet(u){
  const B=badges(u);
  sheet("I tuoi traguardi",B.map(x=>`<div class="bdl"><div class="bdg ${x.on?"on":""}">${ic(x.i)}</div><div><b>${x.t}</b><small>${x.on?"Sbloccato":x.d}</small></div></div>`).join(""));
}
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest("[data-d13-bdg]")))return;
  const u=me();if(u)badgeSheet(u);
});
function stepNote(u){
  const k=NS+"step_"+u.id,seen=LS(k),n=+u.step||0;LW(k,n);
  if(seen==null||n<=seen)return;
  if(n===7){setTimeout(()=>{okMark("Patentato!","Complimenti "+u.first+": hai la patente.","Esame superato");confetti(80)},450);setTimeout(()=>wrapped(u),3300)}
  else if(n===3)setTimeout(()=>okMark("Teoria superata","Ora si va verso il foglio rosa.","Teoria superata"),450);
}
function celebrate(u){stepNote(u);
  const k=NS+"seen_"+u.id,seen=LS(k),on=badges(u).filter(x=>x.on).map(x=>x.k);
  if(!seen){LW(k,on);return}
  const nw=badges(u).filter(x=>x.on&&!seen.includes(x.k));
  if(nw.length){LW(k,on);setTimeout(()=>{confetti(60);buzz([20,40,20]);if(typeof toast==="function")toast("Nuovo traguardo: "+nw[nw.length-1].t)},500)}
}

/* ---------- quiz del giorno ---------- */
const Q=[
 ["Un segnale triangolare con il bordo rosso è un segnale di…",["Divieto","Pericolo","Obbligo"],1,"I triangoli con il bordo rosso avvisano di un pericolo."],
 ["Un cartello rotondo con il bordo rosso indica in genere…",["Un divieto","Un obbligo","Un'indicazione"],0,"I cerchi con il bordo rosso vietano qualcosa."],
 ["Un cartello rotondo con il fondo blu indica…",["Un pericolo","Un obbligo","Un divieto"],1,"Il cerchio blu è un obbligo: si fa quello che dice."],
 ["A un incrocio senza segnali, chi ha la precedenza?",["Chi arriva da sinistra","Chi arriva da destra","Il veicolo più grande"],1,"Senza segnali si dà la precedenza a chi arriva da destra."],
 ["La cintura di sicurezza va allacciata…",["Solo dal conducente","Solo davanti","Da tutti gli occupanti"],2,"È obbligatoria per tutti gli occupanti, anche dietro."],
 ["Tenere il telefono in mano mentre si guida è…",["Consentito se breve","Vietato","Consentito in città"],1,"È vietato: puoi usare solo il vivavoce o l'auricolare."],
 ["In un centro abitato, senza altri cartelli, il limite è di…",["30 km/h","50 km/h","70 km/h"],1,"Il limite generale nei centri abitati è 50 km/h, salvo cartelli diversi."],
 ["Il sorpasso è vietato in prossimità di…",["Una curva senza visibilità","Un rettilineo libero","Una strada larga"],0,"Non si supera dove non si vede abbastanza strada davanti."],
 ["Prima di cambiare corsia bisogna…",["Suonare il clacson","Guardare lo specchietto e usare la freccia","Accelerare di colpo"],1,"Controlla gli specchietti e segnala con la freccia prima di muoverti."],
 ["A cosa serve la distanza di sicurezza?",["A fermarsi senza urtare chi ti precede","A consumare meno","A farsi vedere meglio"],0,"Ti dà il tempo di frenare se chi sta davanti si ferma di colpo."],
 ["Con l'asfalto bagnato la distanza di frenata…",["Diminuisce","Resta uguale","Aumenta"],2,"Sul bagnato i pneumatici aderiscono meno: serve più spazio per fermarsi."],
 ["Il semaforo giallo fisso significa…",["Passa più veloce","Fermati, se puoi farlo in sicurezza","Il semaforo è guasto"],1,"Il giallo avvisa che sta per scattare il rosso: ci si ferma, salvo che frenare sia pericoloso."],
 ["Per i neopatentati, l'alcol alla guida è…",["Consentito in piccole quantità","Vietato del tutto (tolleranza zero)","Consentito a cena"],1,"Nei primi 3 anni dalla patente vale la tolleranza zero."],
 ["Quando si usa il triangolo di emergenza?",["Quando l'auto è ferma e può essere un pericolo","Per parcheggiare","Quando piove"],0,"Si mette dietro l'auto ferma per avvisare chi arriva."]
];
const dayN=()=>{const d=parse(today()),s=new Date(d.getFullYear(),0,0);return Math.floor((d-s)/864e5)};
const prevDay=()=>{const d=parse(today());d.setDate(d.getDate()-1);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
function qzState(u){return LS(NS+"qz_"+u.id)||{last:"",streak:0,ans:{}}}
function quizCard(u){
  const S=qzState(u),q=Q[dayN()%Q.length],td=today(),a=S.ans[td];
  const hd=`<div class="qz-h"><small>QUIZ DEL GIORNO</small>${S.streak?`<span>Serie ${S.streak}</span>`:""}</div>`;
  if(a===undefined)return `<div class="glass card qz" data-d13="qz">${hd}<p>${q[0]}</p>${q[1].map((o,i)=>`<button class="o" data-d13-q="${i}">${o}</button>`).join("")}</div>`;
  return `<div class="glass card qz" data-d13="qz">${hd}<p>${q[0]}</p>${q[1].map((o,i)=>`<button class="o ${i===q[2]?"ok":i===a?"no":""}" disabled>${o}</button>`).join("")}<div class="why"><b>${a===q[2]?"Giusto.":"Quasi."}</b> ${q[3]} Torna domani per continuare la serie.</div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d13-q]");if(!b)return;
  const u=me();if(!u)return;const S=qzState(u),td=today(),i=+b.dataset.d13Q;if(S.ans[td]!==undefined)return;
  S.ans[td]=i;S.streak=S.last===prevDay()?S.streak+1:(S.last===td?S.streak:1);S.last=td;LW(NS+"qz_"+u.id,S);
  const card=b.closest(".qz"),q=Q[dayN()%Q.length];
  card.outerHTML=quizCard(u);
  if(i===q[2]){confetti(28);buzz(18)}else buzz([10,30,10]);
});


/* ---------- "cosa fare adesso" nel percorso ---------- */
const COACH=["Porta in segreteria i documenti per la pratica e fissa la visita medica.","Fai la visita medica: la segreteria ti dice dove e quando.","Segui le lezioni di teoria e fai i quiz ogni giorno: è il modo più sicuro per passare.","Teoria superata. Ora serve il foglio rosa: chiedi alla segreteria come procedere.","Con il foglio rosa puoi iniziare le guide: prenota le prime lezioni.","Completa le ore obbligatorie e chiedi all'istruttore quando sei pronto per l'esame.","All'esame presentati con il foglio rosa e un documento d'identità non scaduto.","Hai la patente. Guida con prudenza: per i primi anni valgono regole più severe."];
const coachHtml=u=>`<div class="jr-c" data-d13="coach"><small>COSA FARE ADESSO</small><span>${COACH[Math.max(0,Math.min(7,+u.step||0))]}</span></div>`;

/* ---------- libretto di guida ---------- */
const MODL={veicolo:"Conoscenza del veicolo",urbana:"Urbana",extra:"Extraurbana",notte:"Notturna",autostrada:"Autostrada"};
const nfmt=x=>(Math.round(x*10)/10).toString().replace(".",",");
function logData(u){
  const all=db.lessons.filter(l=>l.student===u.id&&l.type==="guida"&&l.status==="fatta").sort((a,b)=>startOf(b)-startOf(a));
  const hrs=all.reduce((a,l)=>a+(+l.dur||0),0)/60,now=Date.now(),D=864e5;
  const pace=all.filter(l=>now-startOf(l)<=28*D).length/4;let proj="";
  if(u.lic==="B"&&typeof obblHours==="function"){
    const sc=mySchool(u),tot=+((sc&&sc.regime)||"8"),d=Object.values(obblHours(u)).reduce((a,b)=>a+b,0);
    if(d>=tot)proj="Le ore obbligatorie sono complete.";
    else if(pace>0&&all.length){const avg=hrs/all.length||1,need=Math.ceil((tot-d)/avg),t=new Date(now+need/pace*7*D);
      proj="Stima: a questo ritmo ("+nfmt(pace)+" a settimana) finisci le ore obbligatorie verso il "+t.toLocaleDateString("it-IT",{day:"numeric",month:"long"})+"."}
  }
  return{all,hrs,pace,proj};
}
const logRow=l=>{const ins=l.instructor&&user(l.instructor);return `<div class="logr"><span>${esc(shortDate(l.date))}</span><b>${MODL[l.mod]||"Guida"}</b><i>${ins?esc(ins.first):""}</i></div>${l.tip?`<div class="logt">“${esc(l.tip)}”</div>`:""}`};
function logCard(u){
  const g=logData(u);if(!g.all.length)return "";
  return `<div class="glass card logc" data-d13="log" data-d13-log="1"><div class="bdgc-h"><b>Il tuo libretto di guida</b><span>${g.all.length} ${g.all.length===1?"guida":"guide"}</span></div>
  <div class="logs"><div><b>${g.all.length}</b><small>guide fatte</small></div><div><b>${nfmt(g.hrs)}</b><small>ore</small></div><div><b>${nfmt(g.pace)}</b><small>a settimana</small></div></div>
  ${g.proj?`<p class="logp">${g.proj}</p>`:""}${g.all.slice(0,3).map(logRow).join("")}<button class="btn g full" style="margin-top:12px" data-d13-sg="${u.id}">Apri la scheda guida</button></div>`;
}
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest("[data-d13-log]"))||e.target.closest("[data-d13-sg]"))return;
  const u=me();if(!u)return;const g=logData(u);
  sheet("Il tuo libretto di guida",(g.proj?`<p class="logp" style="margin-top:0">${g.proj}</p>`:"")+g.all.map(logRow).join(""));
});

/* ---------- cosa portare ---------- */
const DOCA=["Documento d'identità valido","Codice fiscale (tessera sanitaria)","2 foto tessera","Certificato medico, dopo la visita"];
const DOCB=["Foglio rosa","Documento d'identità non scaduto"];
function docsCard(u){
  const step=+u.step||0,k=step<=2?"a":step>=4&&step<=6?"b":"";if(!k)return "";
  const L=k==="a"?DOCA:DOCB,S=LS(NS+"docs_"+u.id)||{},n=L.filter((_,i)=>S[k+i]).length;
  return `<div class="glass card docc" data-d13="doc"><div class="bdgc-h"><b>${k==="a"?"Cosa portare in segreteria":"Per l'esame pratico"}</b><span>${n} su ${L.length}</span></div>
  <p>In genere servono questi documenti. Conferma sempre con la segreteria.</p>
  ${L.map((t,i)=>`<button class="docr ${S[k+i]?"on":""}" data-d13-doc="${k}${i}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>${t}</button>`).join("")}</div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-d13-doc]");if(!b)return;
  const u=me();if(!u)return;const S=LS(NS+"docs_"+u.id)||{},k=b.dataset.d13Doc;S[k]=!S[k];LW(NS+"docs_"+u.id,S);buzz(8);
  const card=b.closest(".docc");card.outerHTML=docsCard(u);
  const L=(+u.step||0)<=2?DOCA:DOCB,p=(+u.step||0)<=2?"a":"b";
  if(L.every((_,i)=>S[p+i]))confetti(24);
});

/* ---------- meteo della prossima guida ---------- */
const WX_URL="https://api.open-meteo.com/v1/forecast?latitude=37.7505&longitude=12.481&hourly=temperature_2m,weathercode&daily=sunset&timezone=Europe%2FRome&forecast_days=10";
const WXS={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',cloud:'<path d="M7 18a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 8.5 4.8 4.8 0 0 1 17 18z"/>',rain:'<path d="M7 14a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 4.5 4.8 4.8 0 0 1 17 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>'};
function wxDesc(c){
  if(c===0)return["sun","Sereno",""];if(c<=2)return["sun","Poco nuvoloso",""];if(c===3)return["cloud","Nuvoloso",""];
  if(c===45||c===48)return["cloud","Nebbia","fari accesi e velocità ridotta"];
  if(c>=51&&c<=67||c>=80&&c<=82)return["rain","Pioggia","asfalto bagnato: più spazio per frenare"];
  if(c>=71&&c<=77)return["cloud","Neve","guida con molta cautela"];
  if(c>=95)return["rain","Temporale","guida con molta cautela"];
  return["cloud","Variabile",""];
}
function wxGet(){
  const c=LS(NS+"wx");if(c&&Date.now()-c.t<36e5)return Promise.resolve(c.d);
  const ac=typeof AbortController!=="undefined"?new AbortController():null,tm=setTimeout(()=>ac&&ac.abort(),5000);
  return fetch(WX_URL,ac?{signal:ac.signal}:{}).then(r=>r.json()).then(d=>{clearTimeout(tm);if(d&&d.hourly){const h=Object.assign({},d.hourly,{sun:d.daily||null});LW(NS+"wx",{t:Date.now(),d:h});return h}return null}).catch(()=>c?c.d:null);
}
/* festività nazionali italiane, calcolate qui (niente servizi esterni, funzionano anche offline) */
function itHol(y){
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;
  const pq=new Date(y,mo-1,da),lu=new Date(y,mo-1,da+1),K=t=>pad(t.getMonth()+1)+"-"+pad(t.getDate());
  return {"01-01":"Capodanno","01-06":"Epifania",[K(pq)]:"Pasqua",[K(lu)]:"Lunedì dell'Angelo","04-25":"Festa della Liberazione","05-01":"Festa dei lavoratori","06-02":"Festa della Repubblica","08-15":"Ferragosto","11-01":"Ognissanti","12-08":"Immacolata","12-25":"Natale","12-26":"Santo Stefano"};
}
/* l'autoscuola è chiusa nei giorni festivi e nei ponti (il lunedì prima di un martedì festivo, il venerdì dopo un giovedì festivo) */
function dayClosed(x){
  const d=typeof x==="string"?new Date(+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8,10)):new Date(x.getFullYear(),x.getMonth(),x.getDate());
  if(isNaN(d))return"";
  const K=t=>pad(t.getMonth()+1)+"-"+pad(t.getDate()),H=t=>itHol(t.getFullYear())[K(t)],sh=n=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
  const h=H(d);if(h)return"festivo ("+h+")";
  const wd=d.getDay();
  if(wd===1&&H(sh(1)))return"ponte ("+H(sh(1))+" è domani)";
  if(wd===5&&H(sh(-1)))return"ponte ("+H(sh(-1))+" era ieri)";
  return"";
}
window.ddClosed=dayClosed;
function wxShow(l){
  const el=document.querySelector('[data-wx="'+l.id+'"]');if(!el||el.dataset.done)return;
  const s=startOf(l),day=s.getFullYear()+"-"+pad(s.getMonth()+1)+"-"+pad(s.getDate()),key=day+"T"+pad(s.getHours())+":00";
  const hol=dayClosed(s);
  const holNote=()=>hol?'<span class="wxh"><b>Autoscuola chiusa</b> · '+esc(hol)+': sposta la guida</span>':"";
  wxGet().then(h=>{
    const el2=document.querySelector('[data-wx="'+l.id+'"]');if(!el2)return;
    const i=h&&h.time?h.time.indexOf(key):-1;
    if(i<0){if(hol){el2.dataset.done="1";el2.classList.add("on");el2.innerHTML=holNote()}return}
    const [ic,t,tip]=wxDesc(h.weathercode[i]);
    let dark="";const di=h.sun&&h.sun.time?h.sun.time.indexOf(day):-1;
    if(di>=0&&h.sun.sunset&&h.sun.sunset[di]){const ss=h.sun.sunset[di],hm=ss.slice(11,16),sd=new Date(ss);
      if(!isNaN(sd)&&s.getTime()+(+l.dur||60)*6e4>sd.getTime())dark=" · buio dalle "+hm+": fari accesi"}
    el2.dataset.done="1";el2.classList.add("on");if(ic==="rain")el2.classList.add("r");
    el2.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+WXS[ic]+'</svg><span><b>'+Math.round(h.temperature_2m[i])+'°</b> · '+t+(tip?" — "+tip:"")+esc(dark)+'</span>'+holNote();
  });
}

/* ---------- invita un amico ---------- */
const SHARE_TXT="Ti consiglio l'"+SINGLE.name+" di "+SINGLE.city+": prenoti le guide e scrivi alla segreteria dall'app.";
const shareCard=()=>`<button class="glass card hubask" data-d13="shr" data-d13-shr="1"><span class="hubic" style="background:#FFC800;color:#12294F"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6M18 8v6M15 11h6"/></svg></span><div class="grow" style="text-align:left"><b>Invita un amico</b><div class="note">Mandagli l'app dell'autoscuola.</div></div></button>`;
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest("[data-d13-shr]")))return;
  const url=location.origin+location.pathname;
  if(navigator.share){navigator.share({title:SINGLE.name,text:SHARE_TXT,url}).catch(()=>{});return}
  try{navigator.clipboard.writeText(SHARE_TXT+" "+url);if(typeof toast==="function")toast("Link copiato: incollalo dove vuoi")}catch(x){}
});


/* ---------- spunta di conferma (cerchio + segno che si disegnano) ---------- */
let okT=0;
function okMark(title,sub,tag){
  const old=document.querySelector(".okm");if(old)old.remove();clearTimeout(okT);
  const d=document.createElement("div");d.className="okm";
  d.innerHTML=`<div class="okc"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="fill" cx="50" cy="50" r="46"/><circle class="ring" cx="50" cy="50" r="46"/><path class="tk" d="M30 52l14 14 27-30"/></svg><b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:""}${tag?`<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg>${esc(tag)}</i>`:""}</div>`;
  const close=()=>{d.classList.remove("on");d.classList.add("off");setTimeout(()=>d.remove(),220)};
  d.onclick=close;document.body.appendChild(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add("on")));
  try{buzz([14,40,22])}catch(e){}
  okT=setTimeout(close,2100);
}
// iOS: niente zoom con due dita
window.okMark=okMark;
["gesturestart","gesturechange"].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));


/* ---------- WRAPPED: il viaggio verso la patente, a storie ---------- */
const WD=["domenica","lunedì","martedì","mercoledì","giovedì","venerdì","sabato"];
const dnOf=ds=>{const d=parse(ds),y=new Date(d.getFullYear(),0,0);return Math.floor((d-y)/864e5)};
function wrData(u){
  const ls=db.lessons.filter(l=>l.student===u.id),g=ls.filter(l=>l.type==="guida"&&l.status==="fatta").sort((a,b)=>startOf(a)-startOf(b));
  const th=ls.filter(l=>l.type==="teoria"&&l.status==="fatta").length,hrs=g.reduce((a,l)=>a+(+l.dur||0),0)/60;
  const first=Math.min(...[u.created,...ls.map(l=>+l.created||Infinity)].filter(x=>x&&isFinite(x)),Date.now());
  const days=Math.max(1,Math.round((Date.now()-first)/864e5));
  const cnt=(arr,f)=>{const m={};arr.forEach(x=>{const k=f(x);if(k!=null)m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
  const ins=cnt(g,l=>l.instructor),topI=ins[0]&&{u:user(ins[0][0]),n:ins[0][1]};
  const wd=cnt(g,l=>parse(l.date).getDay())[0],hh=g.length?g.reduce((a,l)=>a+(+l.time.slice(0,2)),0)/g.length:0;
  const mod={};g.forEach(l=>{const m=l.mod||"";if(m)mod[m]=(mod[m]||0)+(+l.dur||0)/60});
  const S=qzState(u),ad=Object.keys(S.ans);let ok=0;ad.forEach(d=>{const q=Q[dnOf(d)%Q.length];if(q&&S.ans[d]===q[2])ok++});
  const dis=ls.filter(l=>l.type==="guida"&&l.status==="disdetta").length;
  return{g,th,hrs,days,first,topI,wd:wd&&{d:+wd[0],n:wd[1]},hh,mod,quiz:{n:ad.length,ok,streak:S.streak||0},dis,bd:badges(u),step:+u.step||0};
}
const wrPart=h=>h<12?"di mattina":h<18?"nel pomeriggio":"di sera";
function wrSlides(u,D){
  const L=[],pass=D.step>=7,lic=esc(u.lic||"B"),fn=esc(u.first),sh=(x,st)=>`<i class="wr-sh" style="${st}"></i>`;
  const n=(v,d)=>`<span data-n="${v}" data-d="${d||0}">0</span>`;
  L.push({bg:"linear-gradient(160deg,#0B1B3A,#1D4F9C 60%,#4B2BD9)",h:`${sh(0,"width:300px;height:300px;right:-110px;top:80px;background:rgba(255,214,10,.2)")}${sh(0,"width:200px;height:200px;left:-80px;bottom:90px;background:rgba(255,255,255,.1)")}
   <div class="k rv">Autoscuola ${esc(SINGLE.name.replace(/^Autoscuola\s*/i,""))}</div><div class="h rv d1" style="font-size:clamp(46px,14vw,66px)">Il tuo<br>DriveDar<br><span style="color:#FFD60A">Wrapped</span></div>
   <div class="t rv d3">${fn}, ${pass?"hai preso la patente "+lic+". Rivediamo insieme com'è andata.":"ecco il tuo viaggio verso la patente "+lic+" fino a oggi."}</div><div class="sm rv d5">Tocca per andare avanti</div>`});
  L.push({bg:"linear-gradient(160deg,#FFD60A,#FF9F0A)",ink:"#12294F",h:`${sh(0,"width:340px;height:340px;right:-140px;top:40px;background:rgba(255,255,255,.28)")}
   <div class="k rv">Il tuo percorso</div><div class="t rv d1" style="margin-top:12px">Ti sei iscritto ${D.days} giorni fa.</div><div class="big rv d2">${n(D.days)}</div><div class="h rv d3" style="font-size:34px">giorni di strada,<br>un passo alla volta.</div>`});
  if(D.g.length){
    const pa=Math.max(1,Math.round(D.hrs/1.3));
    L.push({bg:"linear-gradient(160deg,#1D8CF8,#0B3D91)",h:`${sh(0,"width:260px;height:260px;left:-90px;top:60px;background:rgba(255,255,255,.12)")}
     <div class="k rv">Al volante</div><div class="big rv d1">${n(D.g.length)}</div><div class="h rv d2" style="font-size:36px">${D.g.length===1?"guida":"guide"} fatte${D.hrs?`, ${n(Math.round(D.hrs*10)/10,Number.isInteger(Math.round(D.hrs*10)/10)?0:1)} ${Math.round(D.hrs*10)/10===1?"ora":"ore"}`:""}.</div>
     <div class="t rv d4">${D.hrs>=1.3?`Sono circa ${pa} ${pa===1?"viaggio":"viaggi"} da Marsala a Palermo, ma con l'istruttore accanto.`:"Ogni chilometro conta: si comincia così."}</div>`});
  }
  if(D.topI&&D.topI.u){
    const x=D.topI.u;
    L.push({bg:"linear-gradient(160deg,#FF3D77,#FF8A3D)",h:`${sh(0,"width:300px;height:300px;right:-120px;bottom:60px;background:rgba(255,255,255,.18)")}
     <div class="k rv">Il tuo istruttore</div><div class="rv d1" style="margin:18px 0 6px"><div class="av" style="width:104px;height:104px;font-size:38px;margin:0">${x.photo?`<img src="${x.photo}" alt="">`:ini(fullname(x))}</div></div>
     <div class="h rv d2">${esc(x.first)}</div><div class="t rv d3">Ti ha accompagnato in ${D.topI.n} ${D.topI.n===1?"guida":"guide"}. Con te ha visto crescere la sicurezza, curva dopo curva.</div>`});
  }
  if(D.wd){
    L.push({bg:"linear-gradient(160deg,#00B894,#0984E3)",h:`${sh(0,"width:280px;height:280px;left:-100px;bottom:80px;background:rgba(255,255,255,.14)")}
     <div class="k rv">La tua abitudine</div><div class="t rv d1" style="margin-top:12px">Il tuo giorno di guida preferito è stato</div><div class="h rv d2" style="font-size:clamp(44px,13vw,60px)">${WD[D.wd.d]}</div>
     <div class="t rv d3">Di solito ${wrPart(D.hh)}. ${D.dis===0?"E non hai mai disdetto una guida: puntualissimo.":"Anche con qualche imprevisto, sei sempre tornato in macchina."}</div>`});
  }
  const mk=Object.keys(D.mod);
  if(mk.length){
    const mx=Math.max(...Object.values(D.mod)),nm=k=>({veicolo:"Veicolo",urbana:"Città",extra:"Extraurbana",notte:"Di notte",autostrada:"Autostrada"})[k]||k;
    L.push({bg:"linear-gradient(160deg,#1B1F3B,#5B2EFF)",h:`<div class="k rv">Cosa hai imparato</div><div class="h rv d1" style="font-size:34px">Le ore sono andate qui.</div>
     <div class="wr-mod rv d2">${mk.sort((a,b)=>D.mod[b]-D.mod[a]).map(k=>`<div><span>${nm(k)}</span><u><s style="--w:${Math.max(8,Math.round(D.mod[k]/mx*100))}%"></s></u><b>${nfmt(D.mod[k])} h</b></div>`).join("")}</div>`});
  }
  if(D.quiz.n){
    L.push({bg:"linear-gradient(160deg,#7A3CFF,#C13CFF)",h:`${sh(0,"width:280px;height:280px;right:-100px;top:90px;background:rgba(255,214,10,.2)")}
     <div class="k rv">Quiz del giorno</div><div class="big rv d1">${n(D.quiz.ok)}</div><div class="h rv d2" style="font-size:32px">risposte giuste su ${D.quiz.n}.</div>
     <div class="t rv d3">${D.quiz.streak>1?"La tua serie è arrivata a "+D.quiz.streak+" giorni di fila.":"Un quiz al giorno toglie l'esame di torno."}</div>`});
  }
  const on=D.bd.filter(b=>b.on).length;
  L.push({bg:"linear-gradient(160deg,#B8860B,#FFD60A 70%,#FFF1A8)",ink:"#12294F",h:`<div class="k rv">I tuoi traguardi</div><div class="big rv d1" style="font-size:clamp(70px,22vw,100px)">${n(on)}<span style="font-size:.4em;letter-spacing:-1px"> / ${D.bd.length}</span></div>
   <div class="wr-bd rv d2">${D.bd.map(b=>`<div class="${b.on?"on":""}">${(typeof P!=="undefined"&&P[b.i])?`<svg viewBox="0 0 24 24">${P[b.i]}</svg>`:""}</div>`).join("")}</div>`});
  L.push({bg:"linear-gradient(160deg,#0B1B3A,#1D4F9C 55%,#7A3CFF)",fin:1,h:`<div class="k rv">${pass?"Patente "+lic+" conquistata":"Fin qui, patente "+lic}</div><div class="h rv d1" style="font-size:clamp(36px,11vw,50px)">${fn} ${esc(u.last||"")}</div>
   <div class="wr-fin rv d2"><div style="font-size:13px;font-weight:800;letter-spacing:1px;opacity:.85">AUTOSCUOLA ${esc(SINGLE.name.replace(/^Autoscuola\s*/i,"").toUpperCase())}</div>
   <div class="g"><div><b>${D.days}</b><span>giorni</span></div><div><b>${D.g.length}</b><span>guide</span></div><div><b>${nfmt(Math.round(D.hrs*10)/10)}</b><span>ore al volante</span></div><div><b>${on}/${D.bd.length}</b><span>traguardi</span></div></div></div>
   <div class="wr-btn rv d3"><button id="wr-sh">Condividi</button><button class="g" id="wr-re">Rivedi</button></div>`});
  return L;
}
function wrCard(u,D){
  const c=document.createElement("canvas");c.width=1080;c.height=1920;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,1080,1920);g.addColorStop(0,"#0B1B3A");g.addColorStop(.55,"#1D4F9C");g.addColorStop(1,"#7A3CFF");x.fillStyle=g;x.fillRect(0,0,1080,1920);
  x.fillStyle="rgba(255,214,10,.2)";x.beginPath();x.arc(930,330,330,0,7);x.fill();x.fillStyle="rgba(255,255,255,.08)";x.beginPath();x.arc(120,1560,280,0,7);x.fill();
  const F="-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",pass=D.step>=7;x.textBaseline="alphabetic";
  x.fillStyle="#FFD60A";x.font="800 40px "+F;x.fillText("DRIVEDAR WRAPPED",90,200);
  x.fillStyle="#fff";x.font="900 128px "+F;x.fillText(u.first,90,420);x.font="900 88px "+F;x.fillText(u.last||"",90,520);
  x.font="700 46px "+F;x.fillStyle="rgba(255,255,255,.88)";x.fillText(pass?"Patente "+(u.lic||"B")+" conquistata":"In viaggio verso la patente "+(u.lic||"B"),90,620);
  const items=[[D.days,"giorni di strada"],[D.g.length,"guide fatte"],[nfmt(Math.round(D.hrs*10)/10),"ore al volante"],[D.bd.filter(b=>b.on).length+"/"+D.bd.length,"traguardi"]];
  items.forEach((it,i)=>{const cx=90+(i%2)*470,cy=800+Math.floor(i/2)*380;x.fillStyle="rgba(255,255,255,.14)";x.beginPath();x.roundRect(cx,cy,430,330,40);x.fill();
    x.fillStyle="#fff";x.font="900 150px "+F;x.fillText(String(it[0]),cx+34,cy+190);x.font="700 40px "+F;x.fillStyle="rgba(255,255,255,.85)";x.fillText(it[1],cx+34,cy+270)});
  x.fillStyle="#FFD60A";x.font="900 54px "+F;x.fillText("Autoscuola "+SINGLE.name.replace(/^Autoscuola\s*/i,""),90,1740);
  x.fillStyle="rgba(255,255,255,.7)";x.font="600 38px "+F;x.fillText(SINGLE.city+" · app DriveDar",90,1805);
  return c;
}
function wrapped(u){
  u=u||me();if(!u)return;const D=wrData(u),S=wrSlides(u,D);let i=0,t0=0,held=false,acc=0,raf=0,dur=5600;
  const el=document.createElement("div");el.className="wr";
  el.innerHTML=`<div class="wr-in"><div class="wr-bg"></div><div class="wr-bar">${S.map(()=>"<i><u></u></i>").join("")}</div><button class="wr-x" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${S.map(s=>`<div class="wr-s" style="color:${s.ink||"#fff"}">${s.h}</div>`).join("")}</div>`;
  document.body.appendChild(el);document.documentElement.style.overflow="hidden";
  const bg=el.querySelector(".wr-bg"),sl=[...el.querySelectorAll(".wr-s")],bars=[...el.querySelectorAll(".wr-bar u")];
  const count=s=>s.querySelectorAll("[data-n]").forEach(e=>{const v=+e.dataset.n,d=+e.dataset.d,t=performance.now();const f=now=>{const p=Math.min(1,(now-t-300)/1100);const q=p<0?0:1-Math.pow(1-p,3);e.textContent=(v*q).toFixed(d).replace(".",",");if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
  const show=k=>{i=Math.max(0,Math.min(S.length-1,k));sl.forEach((e,j)=>e.classList.toggle("on",j===i));bg.style.background=S[i].bg;bars.forEach((b,j)=>b.style.width=j<i?"100%":"0");acc=0;t0=performance.now();count(sl[i]);buzz(8);
    el.querySelector(".wr-x svg").style.stroke=S[i].ink||"#fff";const fin=S[i].fin;if(fin&&!el._cel){el._cel=1;setTimeout(()=>confetti(70),500)}};
  const tick=now=>{if(!held&&i<S.length-1){const p=Math.min(1,(acc+now-t0)/dur);bars[i].style.width=p*100+"%";if(p>=1)show(i+1)}raf=requestAnimationFrame(tick)};
  const close=()=>{cancelAnimationFrame(raf);el.classList.remove("on");document.documentElement.style.overflow="";setTimeout(()=>el.remove(),260)};
  el.querySelector(".wr-x").onclick=e=>{e.stopPropagation();close()};
  let down=0,dx=0,dy=0,sx=0,sy=0;
  el.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;held=true;acc+=performance.now()-t0;down=performance.now();sx=e.clientX;sy=e.clientY});
  el.addEventListener("pointerup",e=>{if(!held)return;held=false;t0=performance.now();const dt=performance.now()-down,mx=e.clientX-sx,my=e.clientY-sy;
    if(my>90&&Math.abs(my)>Math.abs(mx)){close();return}
    if(dt<260&&Math.abs(mx)<20&&Math.abs(my)<20){const r=el.querySelector(".wr-in").getBoundingClientRect();(e.clientX-r.left<r.width*.32)?show(i-1):show(i+1)}});
  el.addEventListener("pointercancel",()=>{held=false;t0=performance.now()});
  el.addEventListener("click",e=>{
    if(e.target.closest("#wr-re")){show(0);return}
    if(e.target.closest("#wr-sh")){const c=wrCard(u,D);c.toBlob(async b=>{const f=new File([b],"drivedar-wrapped.png",{type:"image/png"});
      try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Il mio DriveDar Wrapped",text:"Il mio viaggio verso la patente con "+SINGLE.name});return}}catch(x){if(x&&x.name==="AbortError")return}
      const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="drivedar-wrapped.png";document.body.appendChild(a);a.click();a.remove();if(typeof toast==="function")toast("Immagine salvata")},"image/png")}});
  requestAnimationFrame(()=>{el.classList.add("on");show(0);raf=requestAnimationFrame(tick)});
}
window.wrapped=wrapped;
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-d13-wr]")){const u=me();if(u)wrapped(u)}});
function wrCardHtml(u){
  const pass=(+u.step||0)>=7;
  return `<button class="wrc ${pass?"go":""}" data-d13="wr" data-d13-wr="1"><i class="o1"></i><i class="o2"></i><div class="in"><small>${pass?"PRONTO PER TE":"ANTEPRIMA"}</small><b>Il tuo DriveDar Wrapped</b><p>${pass?"Il tuo viaggio verso la patente, in storie.":"Si completa quando prendi la patente. Intanto guarda com'è andata finora."}</p></div><span class="pl"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></button>`;
}


/* ---------- calendario senza fine ---------- */
(()=>{let sx=0,sy=0,on=false;
  document.addEventListener("touchstart",e=>{const w=e.target.closest&&e.target.closest(".week .days");on=!!w;if(w){sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:true});
  document.addEventListener("touchend",e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){const b=document.querySelector(dx<0?"#nw":"#pw");if(b){buzz(6);b.click()}}},{passive:true});
})();
function calEnh(){
  const td=document.querySelector("#td");if(!td||typeof cal==="undefined")return;
  if(!document.querySelector("#d13cal")){
    td.insertAdjacentHTML("beforebegin",`<button class="ib g ag-cal" id="d13cal" title="Vai a una data" aria-label="Vai a una data"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><input type="date" value="${cal.day||""}"></button>`);
    const i=document.querySelector("#d13cal input");i.onchange=()=>{if(i.value){cal.day=i.value;render()}};
  }
  const h=document.querySelector(".bar h1");
  if(h&&cal.day&&parse(cal.day).getFullYear()!==parse(today()).getFullYear()&&!/\d{4}$/.test(h.textContent.trim()))h.textContent=h.textContent.trim()+" "+parse(cal.day).getFullYear();
}


/* ---------- versione di prova: entra sempre da sola, senza schermate di accesso ---------- */
function demoIn(){
  if(typeof DD_DEMO==="undefined"||me())return false;
  const g=typeof DD_GEST!=="undefined"&&DD_GEST,u=db.users.find(x=>g?x.role==="titolare":(x.role==="allievo"&&x.first==="Luca"))||db.users.find(x=>x.role===(g?"titolare":"allievo"));
  if(!u)return false;db.session=u.id;if(!db.accounts.includes(u.id))db.accounts.push(u.id);save();return true;
}
try{if(demoIn()){R={};V={tab:"home"};setTimeout(()=>{try{render()}catch(e){}},0)}}catch(e){}
if(typeof DD_DEMO!=="undefined"){const _lo=logout;logout=function(){if(typeof toast==="function")toast("Nella versione di prova non serve uscire");};window.__lo=_lo}


/* ---------- SCHEDA GUIDA: il foglio di ogni allievo, con foto, firme e ore obbligatorie ---------- */
const dmy=d=>{const x=parse(d);return pad(x.getDate())+"/"+pad(x.getMonth()+1)+"/"+String(x.getFullYear()).slice(2)};
const hm=l=>{const a=startOf(l),b=new Date(+a+(+l.dur||60)*6e4);return pad(a.getHours())+":"+pad(a.getMinutes())+"–"+pad(b.getHours())+":"+pad(b.getMinutes())};
const MODN={veicolo:"Veicolo",urbana:"Urbana",extra:"Extraurbana",autostrada:"Autostrada",notte:"Notturna"};
function sgCan(kind,l){const m=me();if(!m)return false;if(kind==="S")return m.id===l.student||canManage(m)||m.id===l.instructor;return canManage(m)||m.id===l.instructor}
function sgPad(title,sub,done){
  const d=document.createElement("div");d.className="sgp";
  d.innerHTML=`<div><b>${esc(title)}</b><p>${esc(sub)}</p><canvas></canvas><div class="r"><button data-a="no">Annulla</button><button data-a="cl">Cancella</button><button class="y" data-a="ok">Conferma</button></div></div>`;
  document.body.appendChild(d);const c=d.querySelector("canvas"),r=c.getBoundingClientRect(),k=2;c.width=Math.round(r.width*k);c.height=Math.round(r.height*k);
  const x=c.getContext("2d");x.scale(k,k);x.lineWidth=2.6;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#0B1B3A";let dr=false,has=false,lx=0,ly=0;
  const pt=e=>{const b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  c.addEventListener("pointerdown",e=>{dr=true;has=true;[lx,ly]=pt(e);x.beginPath();x.arc(lx,ly,1.2,0,7);x.fill();try{c.setPointerCapture(e.pointerId)}catch(z){}});
  c.addEventListener("pointermove",e=>{if(!dr)return;const[px,py]=pt(e);x.beginPath();x.moveTo(lx,ly);x.lineTo(px,py);x.stroke();lx=px;ly=py});
  ["pointerup","pointercancel"].forEach(t=>c.addEventListener(t,()=>{dr=false}));
  d.onclick=e=>{const a=e.target.closest("[data-a]");if(e.target===d||(a&&a.dataset.a==="no")){d.remove();return}
    if(!a)return;if(a.dataset.a==="cl"){x.clearRect(0,0,c.width,c.height);has=false;return}
    if(a.dataset.a==="ok"){if(!has){if(typeof toast==="function")toast("Prima firma nel riquadro");return}
      const o=document.createElement("canvas");o.width=360;o.height=Math.round(360*c.height/c.width);o.getContext("2d").drawImage(c,0,0,o.width,o.height);
      done(o.toDataURL("image/png"));d.remove()}};
}
function sgHtml(u){
  const sc=mySchool(u)||{},rg=sc.regime||"6",tot=+rg,m=obblHours(u),done=Math.min(tot,Object.values(m).reduce((a,b)=>a+b,0));
  const g=db.lessons.filter(l=>l.student===u.id&&l.type==="guida"&&l.status==="fatta").sort((a,b)=>startOf(a)-startOf(b));
  const ic={};g.forEach(l=>{if(l.instructor)ic[l.instructor]=(ic[l.instructor]||0)+1});const top=Object.entries(ic).sort((a,b)=>b[1]-a[1])[0],ti=top&&user(top[0]);
  const fr=u.frIss?dmy(u.frIss)+" · scade "+dmy(addMonths(u.frIss,12)):"—";
  const rows=Math.max(g.length,12);let tr="";
  for(let i=0;i<rows;i++){const l=g[i];
    if(!l){tr+=`<tr class="e"><td class="n">${i+1}</td><td></td><td></td><td></td><td></td><td class="s"></td><td class="s"></td></tr>`;continue}
    const ins=l.instructor&&user(l.instructor),cell=(k,img)=>img?`<img src="${img}" alt="Firma">`:sgCan(k,l)?`<button data-sgs="${k}:${l.id}">Firma</button>`:"<span>—</span>";
    tr+=`<tr><td class="n">${i+1}</td><td>${dmy(l.date)}</td><td>${startOf(l).getHours()<10?"0":""}${startOf(l).getHours()}:${pad(startOf(l).getMinutes())}<br><small style="color:#7A8498">${+l.dur||60}'</small></td><td>${esc(MODN[l.mod]||"Guida")}</td><td>${ins?esc(ins.first):""}</td><td class="s">${cell("S",l.sigS)}</td><td class="s">${cell("I",l.sigI)}</td></tr>`}
  const canG=me()&&(me().id===u.id||canManage(me()));
  return `<div class="sg-paper" id="sgp"><div class="sg-h"><div class="sc">AUTOSCUOLA ${esc((SINGLE.name||"").replace(/^Autoscuola\s*/i,"").toUpperCase())}<i></i><div style="font-weight:700;letter-spacing:0;margin-top:5px;font-size:11px;color:#5B6577">${esc(SINGLE.city||"")}${sc.phone?" · "+esc(sc.phone):""}</div></div><div><h2>Scheda di guida</h2><small>PATENTE ${esc(u.lic||"B")} · ${esc(REG[rg]||"")}</small></div></div>
  <div class="sg-id"><div class="sg-ph">${u.photo?`<img src="${u.photo}" alt="">`:ini(fullname(u))}</div><div class="sg-f">
   <div class="w"><small>Cognome e nome</small><b>${esc(u.last||"")} ${esc(u.first||"")}</b></div>
   <div><small>Telefono</small><b>${esc(u.phone||"—")}</b></div><div><small>Iscritto dal</small><b>${u.created?dmy(iso(new Date(u.created))):"—"}</b></div>
   <div class="w"><small>Foglio rosa</small><b>${fr}</b></div><div class="w"><small>Istruttore principale</small><b>${ti?esc(fullname(ti)):"—"}</b></div></div></div>
  <div class="sg-o"><div class="t">GUIDE OBBLIGATORIE<span>${nfmt(done)} / ${tot} ore</span></div><div class="b"><i style="width:${Math.round(done/tot*100)}%"></i></div>
   <div class="m">${(MODS[rg]||[]).map(([k,t])=>`<em class="${m[k]?"ok":""}">${esc(t)}${m[k]?" · "+nfmt(m[k])+" h":""}</em>`).join("")}</div></div>
  <table class="sg-t"><thead><tr><th>N°</th><th>Data</th><th>Ora</th><th>Tipo</th><th>Istr.</th><th>Firma allievo</th><th>Firma istr.</th></tr></thead><tbody>${tr}</tbody></table>
  <div class="sg-ft"><div>${u.sigImg?`<img src="${u.sigImg}" alt="Firma">`:canG?`<button data-sgs="U:${u.id}">Firma qui</button>`:""}Firma dell'allievo</div><div>Timbro e firma dell'autoscuola</div></div>
  <div class="sg-note">Le ore di guida obbligatorie sono certificate dall'autoscuola. Ogni guida va firmata dall'allievo e dall'istruttore.</div></div>`;
}
function schedaGuida(id){
  const u=user(id);if(!u)return;const old=document.querySelector(".sg");if(old)old.remove();
  const el=document.createElement("div");el.className="sg";
  const draw=()=>{const sp=el.scrollTop;el.innerHTML=`<div class="sg-bar"><button id="sgx">Chiudi</button><b>Scheda guida</b><button class="y" id="sgpr">Stampa</button></div>`+(window.sgExtra?window.sgExtra(u):"")+sgHtml(u);el.scrollTop=sp};
  draw();document.body.appendChild(el);document.documentElement.style.overflow="hidden";requestAnimationFrame(()=>el.classList.add("on"));
  const close=()=>{el.classList.remove("on");document.documentElement.style.overflow="";setTimeout(()=>el.remove(),200)};
  el.addEventListener("click",e=>{
    if(e.target.closest("#sgx")){close();return}
    if(e.target.closest("#sgpr")){try{window.print()}catch(x){}return}
    const b=e.target.closest("[data-sgs]");if(!b)return;const[k,lid]=b.dataset.sgs.split(":");
    if(k==="U"){sgPad("Firma dell'allievo",fullname(u),img=>{u.sigImg=img;save();draw()});return}
    const l=db.lessons.find(x=>x.id===lid);if(!l)return;
    sgPad(k==="S"?"Firma dell'allievo":"Firma dell'istruttore",dmy(l.date)+" · "+hm(l)+" · "+fullname(u),img=>{l[k==="S"?"sigS":"sigI"]=img;save();draw();try{buzz(10)}catch(z){}});
  });
}
window.schedaGuida=schedaGuida;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-d13-sg]");if(b){e.stopPropagation();schedaGuida(b.dataset.d13Sg)}},true);
const _sc13=studentCard;
studentCard=function(){const x=user(V.id);const h=_sc13();if(!x||x.role!=="allievo")return h;
  const b=`<button class="glass card hubask" style="margin-top:12px" data-d13-sg="${x.id}"><span class="hubic" style="background:#12294F;color:#FFD60A"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h4"/></svg></span><div class="grow" style="text-align:left"><b>Scheda guida</b><div class="note">Foto, firme e ore obbligatorie dell'allievo.</div></div></button>`;
  return h.includes('<div class="sec">Semaforo')?h.replace('<div class="sec">Semaforo',b+'<div class="sec">Semaforo'):h+b};
/* nel nostro caso le ore obbligatorie sono 6 (DM 20/04/2012) */
if(SINGLE){const _fx13=fixDb;fixDb=function(){_fx13();db.schools.forEach(s=>{s.regime="6"})};try{db.schools.forEach(s=>{s.regime="6"})}catch(e){}}


/* ---------- pillola di vetro che scivola sulla barra in basso ---------- */
let pillI=-1;
function pillPlace(n,p,bs,i,anim){
  const b=bs[i];if(!b)return;const nr=n.getBoundingClientRect(),br=b.getBoundingClientRect();
  if(!anim){p.style.transition="none"}
  p.style.width=(br.width+4)+"px";p.style.transform="translateX("+(br.left-nr.left-3)+"px)";
  if(!anim){p.offsetWidth;p.style.transition=""}
}
function pillEnh(){
  const n=document.querySelector("nav.tabs");if(!n)return;
  const bs=[...n.querySelectorAll("button")],i=bs.findIndex(b=>b.classList.contains("on"));if(i<0)return;
  if(n.querySelector(".d13p"))return;
  const p=document.createElement("i");p.className="d13p";n.prepend(p);
  pillPlace(n,p,bs,pillI>=0?pillI:i,false);
  requestAnimationFrame(()=>requestAnimationFrame(()=>pillPlace(n,p,bs,i,true)));
  pillI=i;
  if(!n._d13){n._d13=1}
}
(()=>{const re=()=>{const n=document.querySelector("nav.tabs"),p=n&&n.querySelector(".d13p");if(!p)return;const bs=[...n.querySelectorAll("button")],i=bs.findIndex(b=>b.classList.contains("on"));pillPlace(n,p,bs,i,false)};
  window.addEventListener("resize",re);document.addEventListener("transitionend",e=>{if(e.target&&e.target.matches&&e.target.matches("nav.tabs")&&e.propertyName==="max-width")re()},true);
  const dn=e=>{const n=e.target.closest&&e.target.closest("nav.tabs");if(n)n.classList.add("prs")},up=()=>document.querySelectorAll("nav.tabs.prs").forEach(n=>n.classList.remove("prs"));
  document.addEventListener("pointerdown",dn,{passive:true});["pointerup","pointercancel","pointerleave"].forEach(t=>document.addEventListener(t,up,{passive:true}));
})();

/* ---------- inserisce i pezzi quando la home dell'allievo è sullo schermo ---------- */
function enh(){
  try{pillEnh()}catch(e){}
  try{if(demoIn()){render();return}}catch(e){}
  try{calEnh()}catch(e){}
  const nx=document.querySelector(".next#nl, .next");
  const hub=document.querySelector(".hub");
  if(hub&&!hub.querySelector('[data-d13="shr"]')){const q=hub.querySelector("#hfq");if(q)q.insertAdjacentHTML("afterend",shareCard())}
  if(!nx)return;
  const wrap=nx.closest(".wrap");if(!wrap)return;
  const u=me();if(!u||u.role!=="allievo")return;
  const l=nextOf(u),old=wrap.querySelector('[data-d13="trk"]');
  if(l&&!old&&nx.id==="nl"){nx.insertAdjacentHTML("afterend",trackHtml(l));wxShow(l)}
  else if(old&&(!l||!old.querySelector('[data-d13-ics="'+l.id+'"]'))){old.remove();if(l&&nx.id==="nl"){nx.insertAdjacentHTML("afterend",trackHtml(l));wxShow(l)}}
  const jr=wrap.querySelector(".jr");if(jr&&!jr.querySelector('[data-d13="coach"]'))jr.insertAdjacentHTML("beforeend",coachHtml(u));
  const wo=wrap.querySelector('[data-d13="wr"]');
  if(jr&&!wo)jr.insertAdjacentHTML("afterend",wrCardHtml(u));else if(wo&&wo.classList.contains("go")!==((+u.step||0)>=7)){wo.remove()}
  const sec=wrap.querySelector(".feedhead")||[...wrap.querySelectorAll(".sec")].find(x=>/Dalla tua autoscuola/.test(x.textContent));
  if(!sec)return;
  if(!wrap.querySelector('[data-d13="log"]')){const h=logCard(u);if(h)sec.insertAdjacentHTML("beforebegin",h)}
  if(!wrap.querySelector('[data-d13="doc"]')){const h=docsCard(u);if(h)sec.insertAdjacentHTML("beforebegin",h)}
  if(!wrap.querySelector('[data-d13="bdg"]')){sec.insertAdjacentHTML("beforebegin",badgeCard(u)+quizCard(u));celebrate(u)}
}
let tm=0;
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{enh()}catch(e){console.warn("d13",e)}},50)}).observe(document.body,{childList:true,subtree:true});
})()}
