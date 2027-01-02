import cv2,numpy as np,math
W,H=1920,1080; K=1.34; OX,OY=960-812*K/2,520-490*K/2+0
GI,BL,NE,NV=[np.float32(c[::-1]) for c in((255,201,6),(18,124,214),(17,18,22),(10,30,84))]
src=cv2.imread('/home/claude/adv/rin/logo-valenti.png',-1); big=cv2.resize(src,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4).astype(np.float32); big=np.clip(big,0,255)
A=src[...,3]>128; b,g,r=[src[...,i].astype(int) for i in range(3)]
def grande(m): m=cv2.resize(m.astype(np.float32),None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC); return cv2.GaussianBlur(m,(0,0),1.5)>.5
ne=A&(src[...,:3].max(2)<90); n,l,s,c=cv2.connectedComponentsWithStats(ne.astype(np.uint8)); LET=[]
for a in range(1,n):
    x,y,w,h,ar=s[a]
    if ar>3000 and w<200 and x>180: LET.append((x,l==a))
LET=[m for _,m in sorted(LET,key=lambda z:z[0])]
bl=A&(b>120)&(r<120)&(g>60)&(b>g); n,l,s,c=cv2.connectedComponentsWithStats(cv2.morphologyEx(bl.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))); bl=l==1+int(np.argmax(s[1:,4]))
ban=np.zeros_like(bl,np.uint8); cv2.fillPoly(ban,[np.array([[124,438],[293,481],[770,388],[803,298]])],1)
gia=A&(r>140)&(g>110)&(b<130); auto=np.zeros_like(gia); auto[40:188,118:306]=A[40:188,118:306]; auto&=~bl; auto=cv2.morphologyEx(auto.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(auto); auto=l==1+int(np.argmax(s[1:,4])); arco=gia.copy(); arco[:,:300]=0
PAD=60
def sdf(m):
    m=np.pad(grande(m),PAD).astype(np.uint8); return (cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5)).astype(np.float32)
SL=[sdf(m) for m in LET]; SB=sdf(bl); SN=sdf(ban); SA=sdf(auto); SR=sdf(arco); hh,ww=SB.shape; Y,X=np.mgrid[0:hh,0:ww].astype(np.float32)
P=lambda x,y:(x*K+PAD,y*K+PAD)
cen=lambda m:(lambda q:P(q[1].mean(),q[0].mean()))(np.where(m))
CL=[cen(m) for m in LET]
c01=lambda x:float(min(1,max(0,x))); ss=lambda x:(lambda t:t*t*(3-2*t))(c01(x)); eo=lambda x:1-(1-c01(x))**3
def back(x,s=1.7): x=c01(x)-1; return 1+x*x*((s+1)*x+s)
def lucido(f,sd,col,x0,y0,R=20,op=1,opaco=0):
    """vernice bombata: forma da distanza, luce dall'alto, riflesso vivo e ombra morbida sul bianco"""
    sd=sd.astype(np.float32); h,w=sd.shape; X0,Y0=int(round(x0)),int(round(y0)); a0,b0=max(0,-X0),max(0,-Y0); a1,b1=min(w,W-X0),min(h,H-Y0)
    if a1<=a0 or b1<=b0: return
    m=np.clip(sd/1.6+.5,0,1); q=np.clip(sd/R,0,1); z=np.sqrt(np.clip(1-(1-q)**2,0,1))*R; z=cv2.GaussianBlur(z,(0,0),1.8); gx=cv2.Sobel(z,cv2.CV_32F,1,0)/8; gy=cv2.Sobel(z,cv2.CV_32F,0,1)/8; n=1/np.sqrt(gx*gx+gy*gy+1); nx,ny=-gx*n,-gy*n
    dif=np.clip(nx*-.38+ny*-.62+n*.68,0,1); sp=np.clip(nx*-.42+ny*-.60+n*.68,0,1)**42; sp2=np.exp(-((ny+.62)/.10)**2)*np.clip(1-abs(nx)*1.3,0,1); rim=np.clip(ny,0,1)**2*(1-n)
    k=1-opaco; C=col if col.ndim==3 else col[None,None]; o=C*(opaco+k*(.52+.60*dif))[...,None]; o=o+(255-o)*np.clip(k*(.85*sp+.38*sp2+.26*rim),0,1)[...,None]
    sh=cv2.GaussianBlur(cv2.resize(m,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),5); sh=cv2.warpAffine(sh,np.float32([[1,0,1],[0,1,6]]),(sh.shape[1],sh.shape[0])); sh=cv2.resize(sh,(w,h))*.30*k*op
    G=f[Y0+b0:Y0+b1,X0+a0:X0+a1]; S=(slice(b0,b1),slice(a0,a1)); e=sh[S][...,None]*(1-m[S][...,None]); G*=1-e; G+=e*np.float32([96,64,40]); e=m[S][...,None]*op; G*=1-e; G+=o[S]*e
def ell(cx,cy,rx,ry,XX=None,YY=None): XX=X if XX is None else XX; YY=Y if YY is None else YY; d=np.sqrt(((XX-cx)/rx)**2+((YY-cy)/ry)**2); return ((1-d)*min(rx,ry)).astype(np.float32)
YF,XF=np.mgrid[0:H,0:W].astype(np.float32)
def goccia_cade(f,y,r,st,col=GI,x=960):
    """st>0 allungata come una goccia, st<0 schiacciata"""
    rx,ry=r*(1-.26*max(st,0)+.75*max(-st,0)),r*(1+.42*max(st,0)-.42*max(-st,0)); R=int(r*2.3); x0,y0=x-R,int(y-R); yy,xx=np.mgrid[0:2*R,0:2*R].astype(np.float32); t=(yy-R)/ry; dx=(xx-R)*(1+max(st,0)*.95*np.clip(-t,0,1)**1.3); lucido(f,ell(R,R,rx,ry,R+dx,yy),col,x0,y0,r*.62)
# posizioni di partenza delle gocce: una per pezzo
BA=[(P(28,262),BL,40)]+[(c,NE,33) for c in CL]+[(P(150,436),NV,32),(P(214,112),GI,38)]
CX,CY=P(406,245)
def flusso(f,u,ox,oy):
    """la goccia schiacciata si apre in tante gocce colorate che restano attaccate finche' possono"""
    e=eo(u); S=np.zeros((hh,ww),np.float32); Cc=np.zeros((hh,ww,3),np.float32); k=ss((u-.42)/.22)
    for (c,col,r) in BA:
        x,y=CX+(c[0]-CX)*e,CY+(c[1]-CY)*e; rr=r*(1+.9*(1-e)); w=(rr*rr)/((X-x)**2+(Y-y)**2+6); w=w**1.35; S+=w; Cc+=(w*w)[...,None]*(GI*(1-k)+col*k)
        Cc[...,0]+=0
    W2=np.zeros((hh,ww),np.float32)
    for (c,col,r) in BA: x,y=CX+(c[0]-CX)*e,CY+(c[1]-CY)*e; rr=r*(1+.9*(1-e)); W2+=((rr*rr)/((X-x)**2+(Y-y)**2+6))**2.7
    m=(S>1).astype(np.uint8); d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5); d=cv2.GaussianBlur(d.astype(np.float32),(0,0),1.1); lucido(f,d,Cc/np.maximum(W2,1e-9)[...,None],ox,oy,18)
VP=np.array([(28,262),(48,318),(70,380),(94,446),(118,392),(145,342),(180,290),(240,215),(320,145),(420,90),(540,52),(650,38),(752,40)],float); _d=np.r_[0,np.cumsum(np.hypot(*np.diff(VP,axis=0).T))]; LV=_d[-1]; _q=np.linspace(0,LV,220); VC=np.c_[np.interp(_q,_d,VP[:,0]),np.interp(_q,_d,VP[:,1])]*K+PAD
_b=np.full((hh,ww),1e9,np.float32); VT=np.zeros((hh,ww),np.float32)
for _i,(x_,y_) in enumerate(VC): _e=(X-x_)**2+(Y-y_)**2; _m=_e<_b; _b[_m]=_e[_m]; VT[_m]=_q[_i]*K
_z=(X>P(80,0)[0])&(Y<P(0,335)[1])&(X<P(300,0)[0]); VT[_z]=np.maximum(VT[_z],(245+np.clip((X[_z]-PAD)/K-80,0,300)*1.15)*K); VT=cv2.GaussianBlur(VT,(0,0),2)
RL=[max(1,float(np.sqrt((X-c[0])**2+(Y-c[1])**2)[s>0].max())) for c,s in zip(CL,SL)]
DL=[np.sqrt((X-c[0])**2+(Y-c[1])**2) for c in CL]
def liquida(i,u):   # la goccia si allunga dentro la forma della lettera
    c=CL[i]; e=1-(1-u)**2.2; fr=np.minimum(SL[i],18+(RL[i]+14)*e-DL[i]); r=33*(1-e); p=ell(c[0],c[1],max(r,.1),max(r,.1)); k=9*(1-e)+.01; h=np.clip(.5+.5*(fr-p)/k,0,1); m=p*(1-h)+fr*h+k*h*(1-h); return cv2.GaussianBlur(m,(0,0),max(.01,3.2*(1-u))) if u<.97 else SL[i]
def fondi(a,b,u):   # da pallina a forma: il profilo scorre dall'una all'altra
    return cv2.GaussianBlur(a*(1-u)+b*u,(0,0),max(.01,2.2*(1-u))) if u<1 else b
def gira(sd,c,a,k=1): return sd if abs(a)<.05 and abs(k-1)<.002 else cv2.warpAffine(sd,cv2.getRotationMatrix2D(c,a,k),(ww,hh),flags=cv2.INTER_LINEAR,borderValue=-60)*k
def logo(f,t,ox=0,oy=0):
    """t in secondi: la goccia tocca il centro a 0.42 e il logo e' pronto a 2.1"""
    bx,by=OX-PAD+ox,OY-PAD+oy; cy=by+CY
    if t<.42: u=t/.42; goccia_cade(f,-90+(cy+90)*u**1.7,74,.35+.65*u); return
    if t<.54: goccia_cade(f,cy+6*math.sin((t-.42)/.12*3.14),74,1-2.0*ss((t-.42)/.10)); return
    if t<.94: flusso(f,(t-.54)/.40,bx,by); return
    fl=ss((t-1.95)/.28)          # da lucido a piatto
    if fl<1:
        # V blu: scende, tocca, risale come una strada
        u=c01((t-.96)/.80); e=.5*u+.5*ss(u); L_=(LV+40)*K*e
        if u<1: Sx=np.minimum(SB,L_+6-VT); z=VC[min(219,int(e*219))]; k_=int(z[0]); sp=float(SB[max(0,int(z[1])-14):int(z[1])+14,max(0,min(ww-1,k_))].max()); rr=max(6,min(34,sp*1.25+4)); Sx=cv2.GaussianBlur(np.maximum(Sx,ell(z[0],z[1],rr,rr)),(0,0),1.6)
        else: Sx=SB
        lucido(f,Sx,BL,bx,by,19,1)
        # lettere, una dopo l'altra
        for i,s in enumerate(SL):
            q=(t-1.02-i*.085)/.40; c=CL[i]
            if q<=0: yb=-9*abs(math.sin(t*9+i)); lucido(f,ell(c[0],c[1]+yb,33,33),NE,bx,by,17); continue
            u=c01(q/.85); ro=13*math.sin(q*6.2)*math.exp(-q*2.6)*(1 if i%2 else -1); lucido(f,gira(liquida(i,u),c,ro,1+.10*math.sin(3.14*c01(q))),NE,bx,by,13,1)
        # fascia blu scura che si srotola, poi la scritta
        q=(t-1.34)/.42; c=P(150,436)
        if q<=0: lucido(f,ell(*c,32,32),NV,bx,by,16)
        else: xv=150+(830-150)*eo(q); s=np.minimum(SN,P(xv,0)[0]-X); s=np.maximum(s,ell(c[0],c[1],32*(1-c01(q*2))+.1,32*(1-c01(q*2))+.1)); lucido(f,cv2.GaussianBlur(s,(0,0),2.2) if q<1 else s,NV,bx,by,12,1)
        # goccia gialla: salta sulla strada e diventa l'auto
        q=(t-.94)/.62; c=P(214,112)
        if q<1: h=170*4*q*(1-q); st=math.cos(3.14*q); lucido(f,ell(c[0],c[1]-h,38*(1-.12*abs(st)),38*(1+.16*abs(st))),GI,bx,by,20)
        else:
            q=(t-1.56)/.34; u=ss(q); 
            if q>.25: s=np.minimum(SR,P(296+260*eo((q-.25)/.75),0)[0]-X); lucido(f,s,np.float32([44,190,226]),bx,by,9,1)
            au=ss((t-1.72)/.16); s=gira(fondi(ell(*c,38,38),SA,u),c,-10*math.sin(q*5)*math.exp(-q*2),1+.12*math.sin(3.14*c01(q))); lucido(f,s,GI,bx,by,14,1-au)
            if au>0: incolla(f,0,au,(auto,),ox,oy)
        tx=ss((t-1.66)/.22)
        if tx>0: bianca(f,255+505*tx,ox,oy)
    if fl>0:
        a=big[...,3:]/255*fl; y0,x0=int(round(OY+oy)),int(round(OX+ox)); G=f[y0:y0+big.shape[0],x0:x0+big.shape[1]]; o=big[...,:3]
        lu=(t-2.12)/.5
        if 0<lu<1: d=(X[PAD:PAD+big.shape[0],PAD:PAD+big.shape[1]]-PAD)+.45*(Y[PAD:PAD+big.shape[0],PAD:PAD+big.shape[1]]-PAD); w=np.exp(-((d-(-150+1650*lu))/70)**2)[...,None]*.55; o=o+(255-o)*w
        G*=1-a; G+=o*a; bianca(f,9999,ox,oy,fl)
SCR=cv2.GaussianBlur(cv2.resize(((ban>0)&((src[...,3]<150)|(src[...,:3].min(2)>120))).astype(np.float32),None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),1.1); _n=np.clip((SN[PAD:-PAD,PAD:-PAD]-7)/3,0,1); SCR=np.clip((SCR-.5)*2.4+.5,0,1)*_n[:SCR.shape[0],:SCR.shape[1]]
def bianca(f,x1,ox,oy,op=1):
    y0,x0=int(round(OY+oy)),int(round(OX+ox)); G=f[y0:y0+SCR.shape[0],x0:x0+SCR.shape[1]]; m=SCR*np.clip((x1*K-np.arange(SCR.shape[1]))/6,0,1)[None]; m=m[:G.shape[0],:G.shape[1],None]*op; G*=1-m; G+=255*m
def incolla(f,_,op,ms,ox,oy):
    m=cv2.GaussianBlur(cv2.resize(ms[0].astype(np.float32),None,fx=K,fy=K,interpolation=cv2.INTER_LINEAR),(0,0),.8)[...,None]*op; y0,x0=int(round(OY+oy)),int(round(OX+ox)); G=f[y0:y0+big.shape[0],x0:x0+big.shape[1]]; m=m[:G.shape[0],:G.shape[1]]*big[...,3:]/255; G*=1-m; G+=big[...,:3]*m
def palla(f,x,y,r,col=GI,ond=0,t=0):
    if r<2: return
    R=int(r*1.35)+8; yy,xx=np.mgrid[0:2*R,0:2*R].astype(np.float32); a=np.arctan2(yy-R,xx-R); rr=r*(1+ond*(.06*np.sin(3*a+t*9)+.04*np.sin(5*a-t*7))); lucido(f,(rr-np.hypot(xx-R,yy-R)).astype(np.float32),col,x-R,y-R,r*.62)
if __name__=='__main__':
    import time; v=[]; t0=time.time()
    for t in(.2,.4,.52,.62,.72,.9,1.05,1.2,1.35,1.5,1.62,1.75,1.88,2.05,2.35): f=np.full((H,W,3),246,np.float32); logo(f,t); v.append(cv2.resize(np.clip(f,0,255).astype(np.uint8),(640,360),interpolation=cv2.INTER_AREA))
    print('s/fot',(time.time()-t0)/15,len(SL)); cv2.imwrite('s/go.png',np.vstack([np.hstack(v[i:i+3]) for i in range(0,15,3)]))
