import pickle
from mondo import *
class O_:pass
Q=[]
for d in pickle.load(open('mondo.pkl','rb')):
    o=O_();o.__dict__.update(d);Q.append(o)
NM={}
for q in Q:NM.setdefault(q.n,[]).append(q)
CL=np.array([(.34,.27,.20),(2.5,1.75,1.05),(.55,1.15,2.1),(.95,1.25,1.0),(.9,1.25,1.05),(.55,1.15,2.1),(.62,.45,.28)],'f')   # colore di ogni luce (BGR)
def cam(x,y,z,yaw,pitch=0,roll=0,f=F):
    a,p,r=radians(yaw),radians(pitch),radians(roll);Fw=np.array([sin(a)*cos(p),-sin(p),-cos(a)*cos(p)]);R=np.array([cos(a),0,sin(a)]);U=np.cross(R,Fw)
    R,U=R*cos(r)+U*sin(r),U*cos(r)-R*sin(r)
    k=O_();k.p=np.array([x,y,z],float);k.M=np.stack([R,-U,Fw]);k.f=f;k.yaw=yaw;k.pitch=pitch;return k
def pr(k,P):
    v=k.M@(np.asarray(P,float)-k.p);return W/2+k.f*v[0]/max(.01,v[2]),H/2+k.f*v[1]/max(.01,v[2]),v[2]
def omo(k,O,U,V):
    K=np.array([[k.f,0,W/2],[0,k.f,H/2],[0,0,1]]);return K@k.M@np.stack([U,V,O-k.p],1)     # (u,v,1) -> schermo omogeneo
def clip(C):
    o=[];n=.04
    for i in range(len(C)):
        a,b=C[i],C[(i+1)%len(C)]
        if a[2]>n:o.append(a)
        if (a[2]>n)!=(b[2]>n):o.append(a+(b-a)*(n-a[2])/(b[2]-a[2]))
    return o
_cache={}
def tex(q,w,rid):
    """luce x colore, in radice, 8 bit: si rifa' solo se le luci cambiano"""
    key=tuple(np.round(w*60).astype(int));kk=(id(q),rid)
    if kk in _cache and _cache[kk][0]==key:return _cache[kk][1]
    L=(q.L*w[None,None])@CL;h,ww=max(2,q.h//rid),max(2,q.w//rid)
    a=q.a if rid==1 else c.resize(q.a,(ww,h),interpolation=c.INTER_AREA)
    L=np.maximum(0,c.resize(L.astype('f'),(ww,h),interpolation=c.INTER_CUBIC));t=(np.sqrt(np.minimum(1,a*L/2.4))*255).astype(np.uint8);_cache[kk]=(key,t);return t
FIG=dict(s=0.,g=0.)        # s: sagoma dietro il vetro, g: riflesso di occhiali e telefono
def pioggia(q,t,lam):
    h,w=q.h,q.w;S=w/338;y=np.linspace(0,1,h)[:,None];a=np.zeros((h,w,3),'f');a[:]=(np.array([62,42,26.])*(.75+.5*y)[:,:,None])*(1+5*lam)
    r=np.random.default_rng(3)
    for i in range(26):
        x,yy,s=r.random(3);c.circle(a,(int(x*w),int((.55+.42*yy)*h)),int((5+9*s)*S),[(40,110,190),(70,150,210),(120,110,90)][i%3],-1)
    a=c.GaussianBlur(a,(0,0),6*S);g=np.zeros((h,w),'f')
    if FIG['s']>0 or FIG['g']>0:
        k=np.zeros((h,w),'f');X,Y,rr=int(.755*w),int(.27*h),int(.135*w)
        c.ellipse(k,(X,Y),(rr,int(rr*1.12)),0,0,360,1,-1,c.LINE_AA);c.ellipse(k,(X,int(Y+rr*.75)),(int(rr*.82),int(rr*.75)),0,0,360,1,-1);c.ellipse(k,(X,int(Y+rr*3.5)),(int(rr*1.95),int(rr*2.4)),0,0,360,1,-1);c.rectangle(k,(X-int(rr*1.95),int(Y+rr*3.5)),(X+int(rr*1.95),h),1,-1)
        hx,hy=int(.27*w),int(.50*h);c.line(k,(int(.16*w),h),(hx,hy+int(.05*h)),1,int(.085*w));c.ellipse(k,(hx,hy),(int(.050*w),int(.056*h)),0,0,360,1,-1)       # mano aperta sul vetro
        for an,l in((-142,.13),(-112,.165),(-90,.175),(-68,.16),(-28,.125)):c.line(k,(hx,hy),(int(hx+l*w*cos(radians(an))),int(hy+l*w*sin(radians(an)))),1,int(.025*w),c.LINE_AA)
        k=c.GaussianBlur(k,(0,0),1.3*S)[:,:,None]*FIG['s'];a=a*(1-k)+np.array([10,7,6.])*k
        if FIG['g']>0:
            e=np.zeros((h,w,3),'f')
            for sx in(-1,1):c.rectangle(e,(int(X+sx*rr*.44-rr*.30),int(Y-rr*.16)),(int(X+sx*rr*.44+rr*.30),int(Y+rr*.20)),(255,232,196),-1)
            a=a+(c.GaussianBlur(e,(0,0),1.6*S)*.95+c.GaussianBlur(e,(0,0),9*S)*.9)*FIG['g']
    for i in range(80):
        x,s,p,l=r.random(4);v=.25+.9*s;yy=((p+t*v)%1.25-.12)*h;c.line(g,(int(x*w+3*S*sin(yy/S*.05+i)),int(yy)),(int(x*w),int(yy+(14+46*l)*S)),.35+.5*s,max(1,int((1+(i%3==0))*S)),c.LINE_AA)
    for i in range(160):
        x,yy,s=r.random(3);c.circle(g,(int(x*w),int(yy*h)),max(1,int((1+int(2*s))*S*.8)),.5,-1,c.LINE_AA)
    return np.clip(a+g[:,:,None]*np.array([120,100,78.])*(1+2*lam),0,255).astype(np.uint8)
def rendi(k,w,t=0,lam=0,figure=(),senza=(),extra=()):
    """figure: (punto a terra, funzione(canvas), altezza, tinta) ; extra: quad aggiunti al volo"""
    img=np.zeros((H,W,3),np.uint8);zb=np.zeros((H,W),'f');w=np.asarray(w,'f')
    alto=k.p[1]>2.6
    for q in list(Q)+list(extra):
        if q.n in senza or (alto and q.n in('sof','sofp')):continue
        if not q.two and q.N@(k.p-q.O)<=.001:continue
        C=[k.M@(q.O+a*q.U+b*q.V-k.p) for a,b in((0,0),(1,0),(1,1),(0,1))];C=clip(C)
        if len(C)<3:continue
        P=np.array([[W/2+k.f*v[0]/v[2],H/2+k.f*v[1]/v[2]] for v in C])
        x0,y0=np.maximum(0,np.floor(P.min(0))).astype(int);x1,y1=min(W,int(np.ceil(P[:,0].max()))+1),min(H,int(np.ceil(P[:,1].max()))+1)
        if x1-x0<1 or y1-y0<1:continue
        m=np.zeros((y1-y0,x1-x0),np.uint8);c.fillConvexPoly(m,np.int32(np.clip((P-[x0,y0])*16,-2**29,2**29)),255,c.LINE_8,4)
        Hm=omo(k,q.O,q.U,q.V)
        # 1/z e' lineare sullo schermo
        I=np.linalg.inv(Hm);n=I[2]   # 1/z = riga 3 dell'inversa
        iz=(n[0]*(np.arange(x0,x1)+.5))[None]+(n[1]*(np.arange(y0,y1)+.5)+n[2])[:,None];iz=iz.astype('f')
        vis=(m>0)&(iz>zb[y0:y1,x0:x1])
        if not vis.any():continue
        zmin=min(v[2] for v in C);ppm=q.w/np.linalg.norm(q.U);rid=max(1,int(ppm*zmin/k.f*.9)) if zmin>.3 else 1;rid=min(rid,8)
        if q.emi=='pioggia':tx=pioggia(q,t,lam)
        else:tx=tex(q,w,rid)
        A=Hm@np.diag([1/tx.shape[1],1/tx.shape[0],1]);A=np.array([[1,0,-x0],[0,1,-y0],[0,0,1]])@A
        b=c.warpPerspective(tx,A,(x1-x0,y1-y0),flags=c.INTER_LINEAR,borderMode=c.BORDER_REPLICATE)
        if q.alpha=='disco':
            uu,vv=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);z_=I[2,0]*uu+I[2,1]*vv+I[2,2];vis&=((I[0,0]*uu+I[0,1]*vv+I[0,2])/z_-.5)**2+((I[1,0]*uu+I[1,1]*vv+I[1,2])/z_-.5)**2<.25
        if q.n=='sof':b=(b*np.clip((2.6-k.p[1])/.8,0,1)).astype(np.uint8)     # il soffitto non compare di colpo
        img[y0:y1,x0:x1][vis]=b[vis];zb[y0:y1,x0:x1][vis]=iz[vis]
    return img,zb
def tela(f,scala,cx,cy,ang=0):
    """disegna con skia in metri attorno a (cx,cy) sullo schermo; restituisce RGBA premoltiplicato a tutto schermo ritagliato"""
    s=skia.Surface(W,H);q=s.getCanvas();q.clear(0);q.translate(cx,cy);q.rotate(ang);q.scale(scala,-scala);f(q);return s.toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
def metti(img,zb,k,P,f,tinta=(1,1,1),ombra=None,z=None,ang=0,blur=0,scala=1):
    x,y,d=pr(k,P)
    if d<.12:return
    s=k.f/d*scala;a=tela(f,s,x,y,ang)
    ys,xs=np.where(a[:,:,3].max(1)>0)[0],np.where(a[:,:,3].max(0)>0)[0]
    if len(ys)==0:return
    sl=(slice(ys[0],ys[-1]+1),slice(xs[0],xs[-1]+1));a=a[sl].astype('f')
    if blur:a=c.GaussianBlur(a,(0,0),blur)
    al=a[:,:,3:]/255;al=al*((1/(z or d))+.0008>zb[sl])[:,:,None]
    T=np.array(tinta,'f')
    if ombra is not None:   # luce da un lato: gradiente orizzontale fra due tinte
        g=np.linspace(0,1,a.shape[1],dtype='f')[None,:,None];T=T*(1-g)+np.array(ombra,'f')*g
    o=img[sl].astype('f');m=al>0
    img[sl]=np.clip(o*(1-al)+np.sqrt(np.clip(a[:,:,:3]/255,0,1)**2*T)*255*al,0,255).astype(np.uint8)
    w=(al[:,:,0]>.5);zz=zb[sl];zz[w]=1/(z or d)
def ombraterra(img,zb,k,P,rx,rz,f):
    """ombra morbida appoggiata sul pavimento"""
    M=omo(k,np.array(P)-np.array([rx,-.004,rz]),np.array([2*rx,0,0]),np.array([0,0,2*rz]))
    n=64;y,x=np.mgrid[0:n,0:n]/(n-1)*2-1;g=(np.clip(1-np.hypot(x,y),0,1)**.8*255*f).astype(np.uint8)
    if min((k.M@(np.array(P)+np.array([a*rx,0,b*rz])-k.p))[2] for a in(-1,1) for b in(-1,1))<.1:return
    m=c.warpPerspective(g,M@np.diag([1/n,1/n,1]),(W,H));yy,xx=np.where(m>0)
    if len(yy)==0:return
    img[:]=(img*(1-m[:,:,None]/255.)).astype(np.uint8)
def fine(img,t,esp=1.,vig=1.,grana=3.2,tinta=(1.,1.,1.)):
    L=(img.astype('f')/255)**2*2.4*esp;L*=np.array(tinta,'f')
    b=c.resize(np.maximum(0,L-.55),(W//6,H//6),interpolation=c.INTER_AREA);b=c.GaussianBlur(b,(0,0),5)+.6*c.GaussianBlur(b,(0,0),18);L+=.75*c.resize(b,(W,H),interpolation=c.INTER_LINEAR)
    L*=VG**vig;a=1-np.exp(-1.55*L);a=np.power(a,1/1.9)
    g=np.random.default_rng(int(round(t*30))).normal(0,grana,(H//2,W//2)).astype('f');return np.clip(a*255+c.resize(g,(W,H))[:,:,None],0,255).astype(np.uint8)
_y,_x=np.mgrid[0:H,0:W].astype('f');VG=np.clip(1.06-.62*(np.hypot((_x-W/2)/820,(_y-H/2)/1320))**2.3,.05,1)[:,:,None]
# ---- casa vecchia: macchie, colature, angoli sporchi
def _sporca():
    r=np.random.default_rng(3)
    def rum(h,w,sx,sy):
        a=c.GaussianBlur(r.normal(size=(h+200,w+200)).astype('f'),(0,0),sigmaX=sx,sigmaY=sy)[100:100+h,100:100+w];return (a-a.mean())/(a.std()+1e-6)
    for n,z in(('fondo',1.),('sin',1.),('div7',1.),('div7b',1.),('cor',1.),('fine',1.),('pf',1.),('pa',1.),('pb',1.),('gs',.7),('gd',.7),('gf',.7),('sof',.8),('sofp',.8),('ing',.35),('pav',.45),('pav2',.45),('pavg',.3),('pianer',.5)):
        for q in NM.get(n,[]):
            h,w=q.a.shape[:2];m=1-z*(.16*np.clip(rum(h,w,26,30),-.6,2)+.13*np.clip(rum(h,w,3.5,60),-.5,2)+.05*rum(h,w,1.2,1.2));y=np.linspace(0,1,h)[:,None]
            if n not in('sof','sofp','pav','pav2','pavg','pianer'):m*=1-.35*z*(np.exp(-y*9)+.6*np.exp(-(1-y)*12))
            g=(q.a.mean(2,keepdims=True)*np.array([.96,1.04,1.0],'f'));q.a=(np.clip((q.a*(1-.35*z)+g*.35*z)*np.clip(m,.25,1.25)[:,:,None],0,1 if q.a.max()<=1.01 else 255)).astype(q.a.dtype)
_sporca()
