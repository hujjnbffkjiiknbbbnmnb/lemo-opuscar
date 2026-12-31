/* Suoni dell'autoscuola: solo tocchi leggeri, giusto e sbagliato. Nessun rumore di fondo */
(()=>{const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,en=window.AV_L==='en',mem=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
 let c,M,on=false;
 function crea(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A;M=c.createGain();M.gain.value=0;const k=c.createDynamicsCompressor();M.connect(k);k.connect(c.destination);
}
 const nota=(f,t,d,g,tp='sine',f2)=>{const o=c.createOscillator(),q=c.createGain();o.type=tp;o.frequency.setValueAtTime(f,t);f2&&o.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+.006);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(M);o.start(t);o.stop(t+d+.02)};
 /* scatto della freccia: rumore brevissimo dentro una scocca di plastica */
 const colpo=(t,f,g)=>{const s=c.createBufferSource(),n=c.sampleRate*.05|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(c.sampleRate*.0035));s.buffer=b;const q=c.createBiquadFilter(),h=c.createBiquadFilter(),k=c.createGain();q.type='bandpass';q.frequency.value=f;q.Q.value=5;h.type='peaking';h.frequency.value=620;h.gain.value=9;k.gain.value=g;s.connect(q);q.connect(h);h.connect(k);k.connect(M);s.start(t)};
 const S=window.SU={metti(x){on=x;if(x){if(!c)crea();if(!c)return on=false;c.resume();M.gain.setTargetAtTime(.2,c.currentTime,.2)}else if(c){M.gain.setTargetAtTime(0,c.currentTime,.08);setTimeout(()=>on||c.suspend(),500)}mem('av_su',x?1:0);const b=$('aud');b&&b.setAttribute('aria-pressed',on)},get on(){return on},
  tic(){if(!on)return;const t=c.currentTime;colpo(t,1900,.4)},si(){if(!on)return;const t=c.currentTime;[659,988].forEach((f,i)=>nota(f,t+i*.1,.38,.2,'triangle'))},no(){if(!on)return;const t=c.currentTime;nota(262,t,.32,.18);nota(220,t+.12,.4,.16)},
  via(){if(!on)return;const t=c.currentTime;[523,659,784].forEach((f,i)=>nota(f,t+i*.12,.5,.14))}};
 document.addEventListener('visibilitychange',()=>{if(c&&on)document.hidden?c.suspend():c.resume()});
 document.addEventListener('click',e=>{if(e.target.closest('button,a')&&!e.target.closest('#aud,#psi,#pno,#ab'))S.tic()});
 new MutationObserver(()=>{const x=$('guida').dataset.r;x=='si'?S.si():x=='no'&&S.no()}).observe($('guida'),{attributes:true,attributeFilter:['data-r']});
 new MutationObserver(()=>{const x=$('fb').textContent;/^Frena/.test(x)?S.no():/^Giusto|^Fatto/.test(x)&&S.si()}).observe($('fb'),{childList:true});
 /* tasto nel menu in alto */
 const m=$('mbtn');if(m){const b=document.createElement('button');b.id='aud';b.className='aud';b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3.500L12 18V6l-4.500 4z"/><path class="a" d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="z" d="M16 9.500l5 5M21 9.500l-5 5"/></svg><span>'+(window.AV_T&&AV_T.suono||(en?'Sound':'Suono'))+'</span>';b.onclick=()=>S.metti(!on);document.querySelector('.mpb').append(b)}
 /* si entra subito; il suono parte al primo tocco, a meno che non sia stato spento */
 if(mem('av_su')!='0'){const f=e=>{if(e.target.closest&&e.target.closest('#aud'))return;removeEventListener('pointerup',f);S.metti(true)};addEventListener('pointerup',f)}
 if(window.Scia)Scia(['255,255,255','226,236,255','255,246,214'],calm);
 const gi=()=>document.body.classList.toggle('giu',scrollY>innerHeight*.45);gi();addEventListener('scroll',gi,{passive:true});
 /* le sezioni in piu si aprono una alla volta, dall'elenco o dal menu */
 const EX=[...document.querySelectorAll('[data-ex]')],apri=(id,v)=>{const e=document.getElementById(id);if(!e||!e.hasAttribute('data-ex'))return false;EX.forEach(x=>x.classList.toggle('ap',x===e));document.querySelectorAll('.elx a').forEach(a=>a.setAttribute('aria-current',a.hash=='#'+id));requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo({top:e.getBoundingClientRect().top+scrollY-84,behavior:v?'smooth':'auto'})));return true};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&apri(a.hash.slice(1),1)){e.preventDefault();history.replaceState(null,'',a.hash)}});addEventListener('hashchange',()=>apri(location.hash.slice(1)));if(location.hash)apri(location.hash.slice(1));
 const pz=document.getElementById('pzg'),pr=document.getElementById('promossi'),vu=()=>pr.toggleAttribute('data-vuoto',!pz.querySelector('.gzc'));if(pz&&pr){vu();new MutationObserver(vu).observe(pz,{childList:true})}
})();
