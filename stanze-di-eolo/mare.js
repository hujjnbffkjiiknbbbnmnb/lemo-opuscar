/* Mare in tempo reale: cielo, sole (lo stemma) e acqua che lo riflette davvero */
window.Mare=function(cv,calm){
const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
const VS='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;varying vec2 v;uniform sampler2D W,E;uniform vec2 r,m;uniform vec3 s;uniform float t,d,o,al,e;
vec3 g3(vec3 a,vec3 b,vec3 c,float x){return x<.5?mix(a,b,x*2.):mix(b,c,x*2.-1.);}
vec3 cielo(vec2 q){float y=max(q.y,0.);
 vec3 z=g3(vec3(.02,.42,.80),vec3(.07,.42,.74),vec3(.05,.15,.36),d),k=g3(vec3(.24,.71,.94),vec3(.52,.74,.86),vec3(.42,.31,.50),d),h=g3(vec3(1.,.84,.62),vec3(1.,.70,.32),vec3(1.,.47,.17),d);
 float a=mix(.13,.24,d);vec3 c=mix(h,k,smoothstep(0.,a,y));c=mix(c,z,smoothstep(a*.6,a+.75,y));
 float b=length((q-s.xy)*vec2(1.,1.12));vec3 l=mix(vec3(1.,.93,.76),vec3(1.,.72,.34),d);c+=l*(.42*exp(-b*b/(s.z*s.z*3.4))+.20*exp(-b*2.4))*(1.-.15*d);
 float w=texture2D(W,vec2(q.x*.21+t*.0012,y*1.25+.13)).b*.6+texture2D(W,vec2(q.x*.5-t*.001,y*3.1)).b*.4;c+=(l*.95-c*.3)*smoothstep(.54,.86,w)*smoothstep(.02,.12,y)*(1.-smoothstep(.25,.8,y))*.34;return c;}
vec4 sole(vec2 q,float k){vec2 u=(q-s.xy)/s.z;if(dot(u,u)>1.)return vec4(0.);vec4 c=texture2D(E,vec2(u.x,-u.y)*.5+.5,k);float a=smoothstep(1.,.985,length(u));return vec4(c.rgb,a);}
void main(){vec2 u=v*r/min(r.x,r.y*1.05);u.x+=m.x*.03;float y=u.y-o;vec3 c;
 if(y>=0.){vec2 q=vec2(u.x,y);c=cielo(q);vec4 b=sole(q,-.4);c=mix(c,b.rgb,b.a);}
 else{float H=al,z=H/(-y+.0004);vec2 p=vec2(u.x*z*.62,z);float f=1./(1.+z*.16);
  vec2 n=(texture2D(W,p*.045+vec2(t*.006,t*.017)).rg-.5)*1.1+(texture2D(W,p*vec2(.12,.15)+vec2(-t*.013,t*.03)).rg-.5)*.85+(texture2D(W,p*.41+vec2(t*.035,t*.06)).rg-.5)*.55*f+(texture2D(W,p*1.5+vec2(-t*.05,t*.11)).rg-.5)*.42*f;
  float D=-y;vec2 q=vec2(u.x+n.x*(.05+D*.62),abs(D*(1.-.12*D)+n.y*(.045+D*1.05)));
  vec3 R=cielo(q);vec4 b=sole(q,4.2);R=mix(R,b.rgb,b.a*.9);
  float F=clamp(.10+.92*exp(-D*2.5)+n.y*.62,.05,.97);
  vec3 dp=g3(vec3(.0,.33,.50),vec3(.01,.27,.44),vec3(.03,.10,.25),d),sh=g3(vec3(.05,.66,.74),vec3(.06,.52,.62),vec3(.10,.22,.40),d);
  vec3 a=mix(dp,sh,clamp(.42+n.x*1.1+n.y*1.4,0.,1.)*mix(.95,.55,D));c=mix(a,R,F);
  float sx=(q.x-s.x)/(s.z*1.05);float gl=exp(-sx*sx)*smoothstep(.17,.62,n.y+n.x*.5+.22)*exp(-D*.75);c+=mix(vec3(1.,.88,.66),vec3(1.,.60,.24),d)*gl*.62;
  c=mix(c,cielo(vec2(u.x,.004)),exp(-D*26.)*.72);}
 c*=1.-.10*dot(v,v)*.5;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/200.;gl_FragColor=vec4(mix(vec3(1.),c,e),1.);}`;
const S=(y,s)=>{const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();gl.attachShader(pr,S(gl.VERTEX_SHADER,VS));gl.attachShader(pr,S(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
const U={};['W','E','r','m','s','t','d','o','al','e'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));gl.uniform1i(U.W,0);gl.uniform1i(U.E,1);
/* onde: somma di sinusoidi che si ripetono senza giunte */
const N=256,D=new Uint8Array(N*N*4),wv=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const k=2+rn()*26,a=(rn()-.5)*2.3+Math.PI/2;const kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k)||1;wv.push([kx,ky,rn()*6.28,1/Math.pow(Math.hypot(kx,ky),1.15)])}
const cl=[];for(let i=0;i<30;i++){const k=1+rn()*8;cl.push([Math.round((rn()-.5)*2*k),Math.round((rn()-.5)*2*k)||1,rn()*6.28,1/(1+k)])}
const gx=new Float32Array(N*N),gy=new Float32Array(N*N),cc=new Float32Array(N*N);let mg=0,mc=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=0,b=0,c=0;const X=x/N*6.28318,Y=y/N*6.28318;for(const w of wv){const q=Math.cos(w[0]*X+w[1]*Y+w[2])*w[3];a+=q*w[0]*.2;b+=q*w[1]*.2}for(const w of cl)c+=Math.sin(w[0]*X+w[1]*Y+w[2])*w[3];const i=y*N+x;gx[i]=a;gy[i]=b;cc[i]=c;mg=Math.max(mg,Math.abs(a),Math.abs(b));mc=Math.max(mc,Math.abs(c))}
for(let i=0;i<N*N;i++){D[i*4]=127.5+gx[i]/mg*127;D[i*4+1]=127.5+gy[i]/mg*127;D[i*4+2]=127.5+cc[i]/mc*127;D[i*4+3]=255}
const T=(u,w)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,x);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an&&!u)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return x};
T(0,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);
T(1,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,236,190,255]));let ok=false;
fetch('img/sole.webp').then(r=>r.blob()).then(b=>{const i=new Image;i.onload=()=>{gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);ok=true;M.pronto&&M.pronto()};i.src=URL.createObjectURL(b)}).catch(()=>{});
let q=1.5,lt=0,sl=0;const M={d:.35,sx:0,sy:.5,sz:.4,o:0,al:1.6,e:1,mx:0,my:0,get ok(){return ok},
 mis(){const w=cv.clientWidth,h=cv.clientHeight,k=Math.min(devicePixelRatio||1,q);cv.width=Math.max(2,w*k|0);cv.height=Math.max(2,h*k|0);gl.viewport(0,0,cv.width,cv.height)},
 draw(t){const dt=t-lt;lt=t;if(dt>0&&dt<300){sl=sl*.95+dt*.05;if(sl>30&&q>.75){q-=.25;sl=16;M.mis()}}
 gl.uniform2f(U.r,cv.width,cv.height);gl.uniform2f(U.m,M.mx,M.my);gl.uniform3f(U.s,M.sx,M.sy,M.sz);gl.uniform1f(U.t,calm?12:t*.001);gl.uniform1f(U.d,M.d);gl.uniform1f(U.o,M.o);gl.uniform1f(U.al,M.al);gl.uniform1f(U.e,M.e);gl.drawArrays(gl.TRIANGLES,0,3)}};M.mis();return M};
