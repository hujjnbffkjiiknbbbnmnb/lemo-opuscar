/* La strada: tramonto sulle saline di Marsala, disegnato dalla scheda grafica */
(()=>{
const FS=`precision highp float;
uniform vec2 R;uniform float T,D,S,M,H;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1)*.3+ns(p*4.3)*.2;}
vec3 cielo(vec2 p){ // p.y = altezza sopra l'orizzonte
  float y=max(p.y,0.);
  vec3 c=mix(vec3(1.,.66,.16),vec3(.98,.45,.27),smoothstep(0.,.13,y));
  c=mix(c,vec3(.45,.36,.62),smoothstep(.08,.33,y));
  c=mix(c,vec3(.09,.24,.56),smoothstep(.2,.58,y));
  c=mix(c,vec3(.035,.1,.3),smoothstep(.5,1.1,y));
  float d=length((p-vec2(0.,.035))*vec2(1.,1.05));
  c+=vec3(1.,.62,.15)*exp(-d*5.)*.55;
  c=mix(c,vec3(1.,.93,.66),smoothstep(.062,.056,d));
  float n=fb(vec2(p.x*1.6+T*.006,p.y*9.));
  float b=smoothstep(.52,.78,n)*smoothstep(.05,.2,y)*smoothstep(.75,.3,y);
  c=mix(c,mix(vec3(1.,.6,.36),vec3(.62,.38,.55),smoothstep(.1,.4,y)),b*.6);
  return c;}
float seg(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,r=b-a;float t=clamp(dot(q,r)/dot(r,r),0.,1.);return length(q-r*t)-w;}
float mulino(vec2 p){ // sagoma: torre, tetto, pale
  float w=mix(.30,.20,clamp(p.y,0.,1.));
  float a=max(abs(p.x)-w,max(-p.y,p.y-1.));
  float b=max(abs(p.x)-(1.42-p.y)*.56,1.-p.y);
  float m=min(a,b);vec2 c=p-vec2(0.,1.12);float an=T*.28;
  for(int i=0;i<3;i++){float g=an+float(i)*1.0472;vec2 d=vec2(cos(g),sin(g));
    m=min(m,seg(c,-d*.95,d*.95,.016));vec2 e=vec2(-d.y,d.x);
    vec2 l=vec2(dot(c,d),dot(c,e));float s=sign(l.x);
    m=min(m,max(abs(abs(l.x)-.62)-.3,abs(l.y*s-.07)-.065));}
  return m;}
void main(){
  vec2 u=(gl_FragCoord.xy-.5*R)/R.y;u.y+=.5;            // y 0..1
  float hz=H;vec2 p=vec2(u.x,u.y-hz);vec3 c;
  float px=1.3/R.y;
  if(p.y>=0.){
    c=cielo(p);
    float ri=.012+.02*fb(vec2(p.x*3.+4.,1.))*smoothstep(.1,.6,abs(p.x));
    c=mix(c,vec3(.33,.2,.36),smoothstep(ri+px,ri-px,p.y)*.85);
    float as=R.x/R.y,k=as<1.?as*.40:.4;
    float s=as<1.?.058:.085;vec2 q=(p-vec2(-k*.95,-.002))/s;
    if(abs(q.x)<2.2&&q.y<2.6)c=mix(c,vec3(.12,.09,.2),smoothstep(px/s,-px/s,mulino(q)));
    s*=.6;q=(p-vec2(k*.98,0.))/s;
    if(abs(q.x)<2.2&&q.y<2.6)c=mix(c,vec3(.2,.13,.26),smoothstep(px/s,-px/s,mulino(q)));
  }else{
    float z=.13/(-p.y+.0015);                              // profondita'
    float cu=sin(D*.02)*.0016*z*z*.25;                     // curva dolce
    float x=(p.x-cu*.02)*z*7.7;float w=z+D;
    float fw=z*z*px*7.;                                    // sfocatura per la distanza
    // saline ai lati: specchiano il cielo
    float rp=(fb(vec2(x*.35,w*1.6))-.5);
    vec2 m=vec2(p.x+rp*.05/(1.+z*.2),-p.y*1.05+rp*.06/(1.+z*.15));
    vec3 wa=cielo(m)*vec3(.84,.8,.86);
    wa=mix(wa,vec3(.95,.52,.5),.22);
    float ar=min(abs(fract(w*.07)-.5),abs(fract(abs(x)*.085+.1)-.5));  // argini
    wa=mix(wa,vec3(.27,.18,.25),smoothstep(.035+fw*.01,.015,ar)*exp(-z*.05));
    // asfalto
    float g=fb(vec2(x*5.,w*3.))*.45+ns(vec2(x*70.,w*26.))*.55;
    float gg=mix(g,.5,smoothstep(.8,6.,z));
    vec3 as=mix(vec3(.10,.115,.17),vec3(.19,.2,.27),gg);
    float lu=exp(-p.x*p.x*(26.-16.*exp(-z*.2)))*(.28+.72*smoothstep(1.,14.,z));
    as+=vec3(1.,.56,.17)*lu*(.34+.55*gg*smoothstep(8.,1.,z));
    as+=cielo(vec2(p.x,-p.y*.8))*.13*smoothstep(1.,12.,z);
    float ro=smoothstep(3.45+fw,3.45-fw,abs(x));
    float ci=smoothstep(4.1+fw,4.1-fw,abs(x));
    vec3 te=mix(vec3(.34,.25,.27),vec3(.5,.36,.31),fb(vec2(x*6.,w*6.)));
    c=mix(wa,te+vec3(1.,.5,.15)*lu*.25,ci);c=mix(c,as,ro);
    float us=.78+.22*gg;
    float la=smoothstep(.075+fw,.075-fw*.5,abs(abs(x)-3.05));
    float ds=smoothstep(.5,.46,abs(fract(w*.16)-.5)*1.6);
    float ce=smoothstep(.085+fw,.085-fw*.5,abs(x))*mix(ds,.55,smoothstep(8.,26.,z));
    vec3 bi=mix(vec3(.93,.91,.9),vec3(1.,.84,.5),lu);
    c=mix(c,bi*us,la*.9);c=mix(c,mix(bi,vec3(1.,.79,.05),.0)*us,ce*.95);
    // luce della risposta: verde o rossa sull'asfalto
    vec3 mc=M>0.?vec3(.15,.95,.5):vec3(1.,.16,.12);
    c+=mc*abs(M)*ro*exp(-z*.16)*.5;
    c=mix(c,cielo(vec2(p.x,.012)),smoothstep(10.,90.,z)*.72);
  }
  // catarifrangenti ai bordi
  for(int i=0;i<7;i++){float o=float(i);float zz=(o+1.-fract(D/5.))*5.;if(zz<.5)continue;
    float yy=-.13/zz;
    for(int s=0;s<2;s++){float sd=s==0?-1.:1.;
      float cu=sin(D*.02)*.0016*zz*zz*.25;
      vec2 b=vec2(sd*3.75/(zz*7.7)+cu*.02,yy);vec2 q=(p-b)*zz*7.7;
      float pl=max(abs(q.x)-.055,max(-q.y,q.y-1.));float aa=zz*7.7*px;
      if(p.y<.2){c=mix(c,vec3(.9,.86,.86)*(.55+.45*exp(-abs(b.x)*3.)),smoothstep(aa,-aa,pl));
      float rr=max(abs(q.x)-.056,abs(q.y-.78)-.11);vec3 rc=sd<0.?vec3(1.,.95,.8):vec3(1.,.25,.1);
      c=mix(c,rc,smoothstep(aa,-aa,rr));c+=rc*exp(-length(q-vec2(0.,.78))*3.2)*.5;}}}
  // scia di velocita'
  float v=clamp(S-1.,0.,3.);if(v>.01){float a=atan(p.x,p.y+.02);float r=length(p);
    float st=smoothstep(.86,1.,ns(vec2(a*34.,r*2.2-D*.22)));c+=mix(vec3(1.,.78,.2),vec3(.35,.62,1.),step(.5,ns(vec2(a*9.,1.))))*st*v*.4*smoothstep(.12,.75,r);}
  c*=1.-.28*pow(length((u-vec2(0.,.5))*vec2(.9,1.)),2.);
  c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.018;
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.94)),1.);
}`;
window.Strada=function(cv,o={}){
  const g=cv.getContext("webgl",{antialias:false,alpha:false,powerPreference:"low-power",preserveDrawingBuffer:!!o.ferma});
  const st={d:0,s:.5,v:.5,m:0,mm:0,h:.56,hh:.56,on:true};
  const nul={vai(){},giusto(){},sbagliato(){},orizzonte(){},pausa(){}};
  if(!g){cv.style.background="linear-gradient(#091B4D,#2A5AA8 22%,#F98D46 40%,#FFC906 46%,#2B2F45 47%,#1C2033)";return nul}
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};
  const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);
  if(!g.getProgramParameter(P,g.LINK_STATUS))return nul;
  g.useProgram(P);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,"a");g.vertexAttribPointer(g.getAttribLocation(P,"a"),2,g.FLOAT,false,0,0);
  const U={};for(const k of["R","T","D","S","M","H"])U[k]=g.getUniformLocation(P,k);
  let q=o.q||Math.min(devicePixelRatio||1,1.25),t0=performance.now(),last=0,lenti=0;
  const taglia=()=>{const w=Math.round(cv.clientWidth*q),h=Math.round(cv.clientHeight*q);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;g.viewport(0,0,w,h)}};
  const quadro=(t)=>{taglia();g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.T,t);g.uniform1f(U.D,st.d);g.uniform1f(U.S,st.s);g.uniform1f(U.M,st.m);g.uniform1f(U.H,st.h);g.drawArrays(g.TRIANGLES,0,3)};
  const calmo=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const giro=n=>{if(o.ferma)return;requestAnimationFrame(giro);if(document.hidden||!st.on||n-last<31)return;
    const dt=Math.min(.1,(n-last)/1000);if(last&&n-last>60){if(++lenti>25&&q>.5){q*=.8;lenti=0}}else lenti=Math.max(0,lenti-1);last=n;
    st.s+=(st.v-st.s)*Math.min(1,dt*3);st.v+=(.5-st.v)*Math.min(1,dt*.9);st.m*=Math.exp(-dt*2.2);st.h+=(st.hh-st.h)*Math.min(1,dt*5);
    if(!calmo)st.d+=dt*st.s*7;quadro(calmo?8:(n-t0)/1000)};
  requestAnimationFrame(giro);
  return {vai(v){st.v=v},giusto(){st.v=3.4;st.m=.9},sbagliato(){st.v=.05;st.m=-1},orizzonte(h){st.hh=h},pausa(x){st.on=!x},
    disegna(p){Object.assign(st,p);quadro(p.t||0)}};
};
})();
