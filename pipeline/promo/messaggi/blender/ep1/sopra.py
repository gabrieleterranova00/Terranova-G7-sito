from film import *
import film,os
PIA=os.environ.get('PIASTRE','piastre')
AV=skia.Image.open('avatar.png')
def avatar(k,r):
    k.save();p=skia.Path();p.addCircle(0,0,r);k.clipPath(p,True);k.drawImageRect(AV,skia.Rect.MakeXYWH(-r,-r,2*r,2*r),skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear));k.restore();k.drawCircle(0,0,r-2,P_(K(120,170,240),5))
@lru_cache(6)
def piastra(c_,i):
    """fotogramma di Blender; se manca (coperto dal telefono) il piu' vicino"""
    for d in range(0,90):
        for j in(i-d,i+d):
            f='%s/%s%04d.jpg'%(PIA,c_,j)
            if os.path.exists(f):
                a=c.imread(f);return a if a.shape[0]==H else c.resize(a,(W,H),interpolation=c.INTER_CUBIC)
    return np.zeros((H,W,3),np.uint8)
def quadro(t):
    """il mondo di Blender, con spioncino, bagliore, grana e vignettatura"""
    i=int(round(t*30))%N;sp=ease(tSp-.42,tSp-.05,t)*(1-ease(tFis+.58,tFis+.90,t));a=piastra('a',i) if sp<.6 else np.zeros((H,W,3),np.uint8)
    if sp>0:
        b=c.remap(piastra('b',i),film._bx,film._by,c.INTER_LINEAR,borderMode=c.BORDER_REFLECT_101)
        R=10+560*sp**1.6;px,py,_=pr(camera(t),(12.904,1.55,.9));px,py=mix(px,540,sp**2),mix(py,960,sp**2);d=np.hypot(film._x-px,film._y-py);m=np.clip((R-d)/5,0,1)[:,:,None];om=np.clip(1-(d/R)**7*.9,0,1)[:,:,None]
        nero=max(0,min(1,sp*1.7));ann=np.clip(1-np.abs(d-R-14)/14,0,1)[:,:,None]*np.array([60,76,86])*(.5+.5*np.clip((film._y-film._x+300)/1600,0,1)[:,:,None])
        a=np.clip((a*(1-nero)+ann*min(1,sp*2))*(1-m)+b*om*m,0,255)
    L=a.astype('f')/255;h=c.resize(np.maximum(0,L-.58),(W//6,H//6),interpolation=c.INTER_AREA);h=c.GaussianBlur(h,(0,0),4)*.55+.55*c.GaussianBlur(h,(0,0),16);L=L+.8*c.resize(h,(W,H),interpolation=c.INTER_LINEAR);L*=.30+.70*motore.VG
    if tMor<=t<tMor+.3:q=exp(-9*(t-tMor));L=L*(1-.5*q)+np.array([.07,.03,.80])*.5*q
    g=np.random.default_rng(i).normal(0,2.4,(H//2,W//2)).astype('f');return np.clip(L*255+c.resize(g,(W,H))[:,:,None],0,255).astype(np.uint8)
OROc,AZZ,BIA,ROSSO=K(255,196,84),K(110,196,255),K(244,244,248),K(255,62,58)
fnt=lambda z,b=True:skia.Font(TF if b else TF7,z)
def molla(u):return 0 if u<=0 else 1-exp(-9*u)*cos(13*u)
# =============== telefono
UW,UH=1000,1760;NUM='••• ••• 1014'
tDa=ini('Da...');tMe=ini('me!');tSn=ini('Stesso nome');tSt=ini('Stesso numero');tIoN=ini('Ma io');tNi=ini('non ho');tDat=ini('E la data');tEq=ini('è quella')
VOLTO=(540,1365,640)
def fuoco(u,v,w,sx=540,sy=900):return sx-(u-UW/2)*w/UW,sy-(v-UH/2)*w/UW,w
A_=[(0,540,3000,700),(.95,540,3000,700),(1.42,540,1330,780),(1.80,540,1325,790),(2.28,)+fuoco(470,760,1300,540,800),(3.42,)+fuoco(470,760,1400,540,800),(3.84,)+fuoco(540,150,1250,540,560),(4.05,)+fuoco(540,150,1270,540,560),(4.45,)+VOLTO,(4.95,540,1360,648),(tSt+.20,)+fuoco(540,150,1180,540,480),(tDat-.22,)+fuoco(540,150,1240,540,480),(tDat+.24,)+fuoco(500,500,1300,540,700),(tApri-.12,)+fuoco(500,500,1360,540,700)]
_a=np.array(A_);_pa=[PC(_a[:,0],_a[:,1]),PC(_a[:,0],_a[:,2]),PC(_a[:,0],np.log(_a[:,3]))]
def mano(t):
    k=camera(t);x,y,d=pr(k,(1.75,0,.98));y-=.78*k.f/max(d,.2);return x,y,(.13*k.f/d if d>.2 else 0)
def pos_tel(t):
    """cx,cy,w,rot  oppure None"""
    if t<tApri+.75:
        u=min(t,tApri-.12);x,y,w=[float(s(u)) for s in _pa];w=exp(w);r=-4*(ease(1.,1.4,t)*(1-ease(1.8,2.2,t))+ease(4.1,4.5,t)*(1-ease(4.95,5.25,t)));x+=10*sin(2*pi*24*t)*(1.5<t<1.9);q=ease(tApri-.12,tApri+.55,t)
        if q>0:
            X,Y,Z=mano(t)
            if Z<=0 or t>tApri+.6:return None
            x,y,w=mix(x,X,q),mix(y,Y,q),exp(mix(log(w),log(Z),q));r=-10*sin(pi*q)
        return x,y,w,r
    if t<tTel+.1:return None
    a=ease(tTel+.1,tHa-.25,t);b=ease(tHa-.25,tHa+.25,t);f1=(540,930,900);f2=fuoco(470,1130,1100,540,1000);x,y,w=[mix(p,q,b) for p,q in zip(f1,f2)];w*=1+.03*(t-tHa)
    q=ease(tHa+1.35,tEra+.45,t)
    if q<=0:return x,y,w,0
    X,Y,Z=mano(t);Z=max(Z,8)
    if t<tUn-.5:
        if q>=1:return None
        return mix(x,X,q),mix(y,Y,q),exp(mix(log(w),log(Z),q)),8*sin(pi*q)
    if t>W0+.75:return None
    p=ease(tUn-.45,tUn+.20,t);b=ease(tNo-.45,tNo+.05,t);f1=(540,900,860);f2=fuoco(470,1135,1120,540,900);x,y,w=[mix(u,v,b) for u,v in zip(f1,f2)];w*=1+.035*max(0,t-tNo);g=max(0,(t-W0-.08)/.6)
    return mix(X,x,p)-260*g*g,mix(Y,y,p)+2300*g*g,exp(mix(log(Z),log(w),p)),-5*sin(pi*p)-16*g*g
def anello(k,x,y,rx,ry,t0,t,fine_,col=ROSSO):
    """cerchio a pennello attorno a una cosa"""
    if not t0<t<fine_+.3:return
    p=rush(t0,t0+.35,t);a=1-ease(fine_,fine_+.3,t);s=int((t-t0)/.33)%3;r=np.random.default_rng(s+3).normal(0,1,40);pa=skia.Path()
    n=40
    for i in range(int(n*p*1.08)+1):
        an=-2.5+2*pi*i/n;g=1+.03*sin(an*2+r[1])+.05*i/n;X,Y=x+rx*g*cos(an),y+ry*g*sin(an);pa.moveTo(X,Y) if i==0 else pa.lineTo(X,Y)
    q=P_(col,11);q.setAlphaf(a);k.drawPath(pa,q)
def fumo(k,x,y,w,h,txt,ora,u,acc=True):
    """fumetto che scatta fuori. u = secondi da quando arriva"""
    if u<=0:return
    s=molla(u);k.save();k.translate(x,y+h);k.scale(s,s);k.translate(-x,-y-h)
    p=skia.Path();p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x,y,w,h),46,46));cf_=P_(K(226,236,250));k.drawPath(p,cf_);p=skia.Path();p.moveTo(x+4,y+h-80);p.quadTo(x-2,y+h-14,x-34,y+h+2);p.quadTo(x+30,y+h+4,x+74,y+h-10);p.close();k.drawPath(p,cf_);f=fnt(92);f=fnt(92*min(1,(w-96)/max(f.measureText(r) for r in txt.split('\n'))));yy=y+118
    for r in txt.split('\n'):k.drawString(r,x+52,yy,f,P_(K(12,18,34)));yy+=104
    f=fnt(36,False);k.drawString(ora,x+w-52-f.measureText(ora),y+h-28,f,P_(K(92,108,138)));k.restore()
def punti(k,x,y,t,a=1.):
    if a<=.01:return
    k.saveLayerAlpha(None,int(255*a));k.drawRoundRect(skia.Rect.MakeXYWH(x,y,230,112),50,50,P_(K(52,62,86)))
    for i in range(3):
        s=max(0,sin(2*pi*round(DUR*1.25)*t/DUR-i*.9));k.drawCircle(x+62+i*53,y+56-16*s,15,P_(K(150+int(90*s),170+int(70*s),205+int(50*s))))
    k.restore()
def schermo(k,t):
    if t>W0+1:t0_=t;t=0.
    else:t0_=t
    k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,P_(K(8,9,14)));k.drawRoundRect(skia.Rect.MakeXYWH(5,5,UW-10,UH-10),106,106,P_(K(86,94,116),5))
    k.save();k.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(26,26,UW-52,UH-52),88,88),True)
    p=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,0),skia.Point(0,UH)],[K(20,30,52),K(9,13,25)]));k.drawRect(skia.Rect.MakeWH(UW,UH),p)
    sec=t>tTel-.5
    # messaggi
    k.save();k.clipRect(skia.Rect.MakeLTRB(0,292,UW,UH))
    k.translate(0,-392*ease(tNo-.5,tNo-.18,t))
    def chip(y,hl=0):
        f=fnt(62);w=f.measureText('TOMORROW');g=P_(K(255,176,60));k.drawRoundRect(skia.Rect.MakeXYWH(500-w/2-48,y-58,w+96,112),56,56,g);k.drawString('TOMORROW',500-w/2,y+21,f,P_(K(30,18,4)))
    sc_=molla(t-tDat-.02) if t<tCasa else 1
    if sc_>0:k.save();k.translate(500,455);k.scale(sc_,sc_);k.translate(-500,-455);chip(455);k.restore()
    if not sec:
        fumo(k,90,620,800,250,'Open the door','10:14 PM',t-1.5);punti(k,90,620,t0_,1-ease(1.42,1.5,t))
    else:
        fumo(k,90,620,800,250,'Open the door','10:14 PM',9);punti(k,90,960,t,ease(tTel+.45,tTel+.6,t)*(1-ease(tHa-.12,tHa-.02,t)));fumo(k,90,960,800,352,'The dog\nwas wrong.','10:16 PM',t-tHa+.04);punti(k,90,1352,t,ease(tUn,tUn+.15,t)*(1-ease(tNo-.25,tNo-.17,t)));fumo(k,90,1352,800,352,'Don\'t look\nat the window.','10:17 PM',t-tNo+.18)
    k.restore()
    # testata
    k.drawRect(skia.Rect.MakeWH(UW,290),P_(K(26,37,62)));k.drawRect(skia.Rect.MakeXYWH(0,287,UW,3),P_(K(60,78,116)))
    k.save();k.translate(160,178);avatar(k,76);k.restore()
    k.drawString('Luca',268,172,fnt(80),P_(K(244,248,255)));scr=t<1.5 or tTel+.5<t<tHa or tUn<t<tNo-.18;k.drawString('typing...' if scr else NUM,270,232,fnt(46,False),P_(K(120,232,160) if scr else K(126,200,255)))
    f=fnt(36);k.drawString('10:14',88,72,f,P_(K(210,220,240)));k.drawRoundRect(skia.Rect.MakeXYWH(842,46,58,28),8,8,P_(K(210,220,240),4));k.drawRect(skia.Rect.MakeXYWH(848,52,18,16),P_(ROSSO))
    k.restore();k.drawRoundRect(skia.Rect.MakeXYWH(410,48,180,34),17,17,P_(K(2,3,6)))
    anello(k,392,218,160,44,tSt,t,tDat-.4);anello(k,500,455,300,104,tDat+.20,t,tApri+.2)
def telefono(a,t):
    ps=pos_tel(t);mo=None
    if t>DUR-1.35:      # la finestra diventa lo schermo del telefono
        k=camera(t);C=[pr(k,p)[:2] for p in((2.95,2.25,.03),(4.25,2.25,.03),(4.25,1.0,.03),(2.95,1.0,.03))]
        q=ease(DUR-1.30,DUR-.74,t);w0=1290;h0=w0*UH/UW;y0=960+2500*max(0,(t-DUR+.42)/.40)**2;B=[(540-w0/2,y0-h0/2),(540+w0/2,y0-h0/2),(540+w0/2,y0+h0/2),(540-w0/2,y0+h0/2)];mo=[(mix(p[0],r[0],q),mix(p[1],r[1],q)) for p,r in zip(C,B)];al=ease(DUR-1.35,DUR-1.0,t);gr=q*(1-ease(DUR-.40,DUR-.12,t))
    elif tTel-.28<t<=tTel+.1 or (ps and tTel+.1<t<tTel+.55):   # la porta di Giulia diventa lo schermo
        k=camera(t);y=GD[2];C=[pr(k,p)[:2] for p in((11.9,y,1.73),(11.0,y,1.73),(11.0,0,1.73),(11.9,0,1.73))]
        q=ease(tTel-.05,tTel+.55,t);x0,y0,w0=540,930,900;h0=w0*UH/UW;B=[(x0-w0/2,y0-h0/2),(x0+w0/2,y0-h0/2),(x0+w0/2,y0+h0/2),(x0-w0/2,y0+h0/2)]
        mo=[(mix(p[0],r[0],q),mix(p[1],r[1],q)) for p,r in zip(C,B)];al=ease(tTel-.28,tTel+.06,t);gr=q
    elif ps is None:return a
    else:
        x,y,w,r=ps;h=w*UH/UW;c_,s_=cos(radians(r)),sin(radians(r));mo=[(x+u*w*c_-v*h*s_,y+u*w*s_+v*h*c_) for u,v in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))];al=1.;gr=ease(340,760,w)*(1-ease(W0+.02,W0+.74,t))*(1-ease(3.95,4.3,t)*(1-ease(4.95,5.25,t)))*ease(1.05,1.7,t)
        if w<90 and t>tApri:al=ease(40,90,w)
    if gr>.02:   # il resto va fuori fuoco
        s=c.resize(a,(W//4,H//4),interpolation=c.INTER_AREA);s=c.GaussianBlur(s,(0,0),.3+7*gr);b=c.resize(s,(W,H),interpolation=c.INTER_LINEAR);m=min(1,gr*2.2);a=np.clip(a*(1-m)+b*m*(1-.30*gr),0,255).astype(np.uint8)
    sf=skia.Surface(W,H);k=sf.getCanvas();k.clear(0);M=skia.Matrix();M.setPolyToPoly([skia.Point(*p) for p in((0,0),(UW,0),(UW,UH),(0,UH))],[skia.Point(*p) for p in mo])
    k.save();k.concat(M);g=skia.Paint(AntiAlias=True,Color=K(70,130,220,int(120*al)),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,60));k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,g)
    k.saveLayerAlpha(None,int(255*al));schermo(k,t);k.restore();k.restore()
    return sopra(a,sf)
def sopra(a,sf):
    o=sf.toarray(colorType=skia.ColorType.kBGRA_8888_ColorType);m=o[:,:,3];yy=np.where(m.max(1)>0)[0]
    if len(yy)==0:return a
    r=slice(yy[0],yy[-1]+1);q=m[r][:,:,None]/255.;a=a.copy();a[r]=np.clip(a[r]*(1-q)+o[r][:,:,:3].astype('f')*(q if PREM is False else 1),0,255).astype(np.uint8);return a
PREM=False
class FM:
    def __init__(s,z):s.f=fnt(z*100);s.f.setSubpixel(True)
    def measureText(s,t):return s.f.measureText(t)/100
def ds(q,t,x,y,F,p):
    q.save();q.translate(x,y);q.scale(.01,.01);mf=p.getMaskFilter()
    if mf:p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,5))
    q.drawString(t,0,0,F.f,p);q.restore()
# =============== nel mondo: freccia, frase, zone
def pennello(k,pts,w,col,seme,p=1.):
    r=np.random.default_rng(seme);P=np.array(pts,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];n=70;s=np.linspace(0,L[-1]*p,max(2,int(n*p)));X=np.interp(s,L,P[:,0]);Y=np.interp(s,L,P[:,1])
    for j in range(7):
        o=(j-3)/3*w*.42;d=r.uniform(0,.06);e=r.uniform(.93,1);a,b=int(len(s)*d),max(2,int(len(s)*e));dx,dy=np.gradient(X),np.gradient(Y);nn=np.hypot(dx,dy)+1e-9;wb=.006*np.sin(s*3+r.uniform(0,6));pa=skia.Path()
        for i in range(a,b):
            x,y=X[i]-dy[i]/nn[i]*(o+wb[i]),Y[i]+dx[i]/nn[i]*(o+wb[i]);pa.moveTo(x,y) if i==a else pa.lineTo(x,y)
        k.drawPath(pa,P_(col,w*r.uniform(.24,.36)))
def frase(img,t):
    if not tApri-.3<t<tCasa+.9:return
    k=camera(t);al=1-ease(tCasa+.35,tCasa+.85,t)
    def f(q):
        p=rush(tApri-.15,tApri+.35,t);s=int(t/.35)%4;x=np.linspace(0,1,24)
        if p>.02:
            pennello(q,[(.10+2.15*u,.42-.16*sin(pi*u)+.05*u) for u in x],.115,BIA,s,p)
            if p>.9:pennello(q,[(1.98,.20),(2.30,.46)],.10,BIA,s+9);pennello(q,[(2.30,.46),(1.97,.70)],.10,BIA,s+19)
        for r,(tx,z,y,t0,col) in enumerate((('SENT',.50,1.12,tApri-.05,BIA),('TOMORROW',.40,1.62,tApri+.28,OROc))):
            F=FM(z);tot=F.measureText(tx);x0=1.25-tot/2
            for i,ch in enumerate(tx):
                u=rush(t0+.03*i,t0+.03*i+.4,t)
                if u>.01:
                    cx=x0+F.measureText(tx[:i])+F.measureText(ch)/2;X=1.25+(cx-1.25)*(1.35-.35*u);q.save();q.translate(X,y);q.scale(.34+.66*u,.34+.66*u);q.translate(-F.measureText(ch)/2,0)
                    o=P_(K(4,8,18,int(200*u)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.03));ds(q,ch,.012,.02,F,o);pp=P_(col);pp.setAlphaf(u);ds(q,ch,0,0,F,pp);q.restore()
    piano_skia(img,k,(4.42,2.42,.03),(2.5,0,0),(0,-1.75,0),f,al)
def zone(img,t):
    if not tCasa<t<tMi:return
    k=camera(t);al=1-ease(tQ+.55,tQ+1.0,t)
    def z(x0,z0,x1,z1,t0,col,nome,alt,nx,nz,pieno=.13,yy=.03):
        if t<t0-.12:return
        p=ease(t0-.12,t0+.63,t)
        def f(q):       # u = +z (destra), v = -x (basso)
            w,h=z1-z0,x1-x0;r=skia.Rect.MakeWH(w,h);pa=skia.Path();pa.addRRect(skia.RRect.MakeRectXY(r,.16,.16));g=P_(col);g.setAlphaf(pieno*p);q.drawPath(pa,g)
            m=skia.PathMeasure(pa,False);Lg=m.getLength();s=0
            while s<Lg*p:
                e=skia.Path();m.getSegment(s,min(s+.17,Lg*p),e,True);q.drawPath(e,P_(col,.065));s+=.29
        piano_skia(img,k,(x1,yy,z0),(0,0,z1-z0),(x0-x1,0,0),f,al)
        F=FM(alt)
        def g(q):
            x=0
            for i,ch in enumerate(nome):
                u=rush(t0+.04*i,t0+.04*i+.35,t)
                if u>.01:
                    wd=F.measureText(ch);q.save();q.translate(x+wd/2,alt*.95);q.scale(.4+.6*u,.4+.6*u);o=P_(K(0,0,0,170));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.05));ds(q,ch,-wd/2,.03,F,o);pp=P_(col);pp.setAlphaf(u);ds(q,ch,-wd/2,0,F,pp);q.restore()
                x+=F.measureText(ch)
        piano_skia(img,k,(nx,yy+.02,nz),(0,0,max(.5,F.measureText(nome))),(-alt*1.2,0,0),g,al)
    z(9.45,1.95,12.85,4.9,tG,OROc,'GIULIA',.74,10.72,1.98);z(3.1,.12,4.45,1.22,tO,BIA,'OTTO',.60,5.15,.12);z(.45,.12,3.0,2.9,tIo,AZZ,'ME',1.0,2.2,.72)
    if t>tV-.05:
        def num(q):
            F=FM(.74);tx='10:14';s=.5+.5*rush(tV-.05,tV+.35,t);a=ease(tV-.05,tV+.2,t);q.translate(1.05,.75);q.scale(s,s)
            g=P_(K(255,40,40,int(170*a)));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.12));ds(q,tx,-F.measureText(tx)/2,0,F,g);ds(q,tx,-F.measureText(tx)/2,0,F,P_(K(255,92,84,int(255*a))))
        piano_skia(img,k,(7.3,.03,4.22),(0,0,2.1),(-1.0,0,0),num,al)
    for j in range(3):        # i colpi alla porta
        u=t-(tToc+.30*j)
        if 0<u<.75:
            def on(q):
                for m in(0,.16):
                    if u>m:pp=P_(ROSSO,.07*(1-u/.75)+.01);pp.setAlphaf(max(0,1-(u)/.75));q.drawCircle(1.5,1.5,.25+1.25*rush(0,.75,u-m),pp)
            piano_skia(img,k,(14.6,.04,-.6),(0,0,3),(-3,0,0),on,al)
    if t>tQ-.05:z(13.25,-.85,16.8,2.65,tQ,ROSSO,'SOMEONE',.60,15.3,-.80,.16,2.61)
def scelta(sf,t):
    """apro -> mi piace ; non apro -> commenti (solo scritto)"""
    z=1-ease(tUn-.62,tUn-.42,t)
    if not tAp-.1<t or z<=.08:return
    k=sf.getCanvas()
    for i,(t0,x,tx,sz,sub) in enumerate(((tAp-.05,50,'OPEN IT',88,'LIKE'),(tON-.05,560,'DON\'T OPEN',58,'COMMENT'))):
        u=molla(t-t0)
        if u<=0:continue
        col=(K(255,70,84),K(70,150,255))[i];k.save();k.translate(x+235,400);k.scale(u*z,u*z);k.translate(-235,-190)
        o=P_(K(0,0,0,150));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,22));k.drawRoundRect(skia.Rect.MakeXYWH(0,12,470,380),54,54,o);k.drawRoundRect(skia.Rect.MakeWH(470,380),54,54,P_(K(246,248,252)));k.drawRoundRect(skia.Rect.MakeXYWH(5,5,460,370),50,50,P_(col,10))
        f=fnt(sz);k.drawString(tx,235-f.measureText(tx)/2,128,f,P_(K(14,20,38)))
        b=1+.13*max(0,sin(2*pi*1.5*(t-t0)-i*pi))**2;k.save();k.translate(235,225);k.scale(b,b)
        if i==0:
            p=skia.Path();p.moveTo(0,50);p.cubicTo(-88,-8,-58,-66,-22,-56);p.cubicTo(-8,-52,0,-38,0,-30);p.cubicTo(0,-38,8,-52,22,-56);p.cubicTo(58,-66,88,-8,0,50);p.close();k.drawPath(p,P_(col))
        else:
            k.drawRoundRect(skia.Rect.MakeLTRB(-66,-52,66,30),34,34,P_(col));p=skia.Path();p.moveTo(-34,20);p.lineTo(-44,58);p.lineTo(4,26);p.close();k.drawPath(p,P_(col))
            for d in(-30,0,30):k.drawCircle(d,-11,8,P_(skia.ColorWHITE))
        k.restore();f=fnt(50);k.drawString(sub,235-f.measureText(sub)/2,340,f,P_(col));k.restore()
    q=min(1,max(0,(t-tFO)/(tUn-.6-tFO)))        # il tempo scade
    if t>tFO-.1:k.drawRoundRect(skia.Rect.MakeXYWH(50,630,980,16),8,8,P_(K(255,255,255,int(60*z))));k.drawRoundRect(skia.Rect.MakeXYWH(50,630,980*(1-q)+1,16),8,8,P_(K(255,196,84,int(255*z))))
def seconda(sf,t):
    a=ease(W0+1.25,W0+1.55,t)*(1-ease(DUR-1.02,DUR-.8,t))
    if a<=0:return
    k=sf.getCanvas()
    for s_,z_,y,col in(('PART 2',130,330,OROc),('on my profile',62,412,BIA)):
        f=fnt(z_);x=540-f.measureText(s_)/2;o=P_(K(0,0,0,int(235*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16));k.drawString(s_,x,y+4,f,o);k.drawString(s_,x,y,f,o);p=P_(col);p.setAlphaf(a);k.drawString(s_,x,y,f,p)
def confronto(sf,t):
    """chi scrive e chi legge: stesso nome, stesso numero"""
    k=sf.getCanvas()
    a=0      # il ragazzo ha un nome
    if a>0:
        p=rush(tMe-.05,tMe+.3,t);x=np.linspace(0,1,20);s=int(t/.35)%4;k.saveLayerAlpha(None,int(255*a));f=fnt(92);o=P_(K(0,0,0,210));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,12));k.drawString('LUCA',745,1000,f,o);k.drawString('LUCA',745,1000,f,P_(OROc))
        pennello(k,[(850-150*u,900-70*sin(u*1.5)) for u in x],15,BIA,s,p)
        if p>.8:pennello(k,[(742,800),(698,830)],14,BIA,s+5);pennello(k,[(698,830),(748,860)],14,BIA,s+9)
        k.restore()
    u=rush(tSn-.28,tSn+.12,t)*(1-ease(tDat-.10,tDat+.15,t))
    if u<=0:return
    y=860+(1-u)*1100;g=skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0,y-170),skia.Point(0,y+40)],[K(8,12,24,0),K(8,12,24,245)]));k.drawRect(skia.Rect.MakeLTRB(0,y-170,W,H),g)
    R_=skia.Rect.MakeXYWH(50,y+70,980,380);k.drawRoundRect(R_,60,60,P_(K(232,240,252)));k.drawRoundRect(skia.Rect.MakeXYWH(90,y+28,170,88),44,44,P_(OROc));f=fnt(58);k.drawString('ME',175-f.measureText('ME')/2,y+93,f,P_(K(30,18,4)))
    k.save();k.translate(215,y+282);avatar(k,112);k.restore()
    k.drawString('Luca',375,y+262,fnt(112),P_(K(14,22,42)));k.drawString(NUM,378,y+360,fnt(70,False),P_(K(44,92,170)))
    f=fnt(50);tw=f.measureText('WHO\'S TEXTING ME');k.drawRoundRect(skia.Rect.MakeXYWH(90,215-(1-u)*500,tw+72,82),41,41,P_(ROSSO));k.drawString('WHO\'S TEXTING ME',126,274-(1-u)*500,f,P_(skia.ColorWHITE))
    anello(k,528,y+336,196,60,tSt+.10,t,tDat-.4)
def titolo(sf,t):
    a=ease(tCasa+.5,tCasa+.9,t)*(1-ease(tNon-.25,tNon+.1,t))
    if a<=0:return
    k=sf.getCanvas()
    for s,z,y,col in(('12 MESSAGES',74,188,BIA),('FROM THE FUTURE',74,262,BIA),('EPISODE 1',40,322,OROc)):
        f=fnt(z);x=540-f.measureText(s)/2+30*(1-a);o=P_(K(0,0,0,int(220*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,12));k.drawString(s,x,y+4,f,o);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
# =============== sottotitoli: parola per parola, a gruppi
from tempi import VE as VX,monta
STACCA,SALTA,PRE,LIM=('open the door!', 'The dog was', "Don't look"),('open the door!', 'The dog was', "Don't look", 'at the window'),[],DUR-.10
def _gruppi():return monta.gruppi(VX,stacca=STACCA)
GR=[(g[0][2],[(a,b) for a,b,_ in g]) for g in _gruppi()+PRE]
GR.sort(key=lambda v:v[1][0][0])
def sottotitoli(sf,t):
    for i,(chi,g) in enumerate(GR):
        a,z=g[0][0]-.05,(GR[i+1][1][0][0]-.05 if i+1<len(GR) else DUR);z=min(z,g[-1][0]+1.5,LIM)
        if not a<=t<z:continue
        s=' '.join(x for _,x in g)
        if s.startswith(SALTA):return
        k=sf.getCanvas();F=fnt(64);R=[];cur=[]
        for T,x in g:
            if cur and F.measureText(' '.join(q for _,q in cur)+' '+x)>860:R.append(cur);cur=[]
            cur.append((T,x))
        R.append(cur);y=1478-(len(R)-1)*38
        for r in R:
            x=540-F.measureText(' '.join(q for _,q in r))/2
            for T,q in r:
                if t>=T-.05:
                    u=rush(T-.05,T+.12,t);p=P_(K(4,6,14),15);p.setAlphaf(u*.92);k.drawString(q,x,y+14*(1-u),F,p);p=P_(OROc if chi=='G' else skia.ColorWHITE);p.setAlphaf(u);k.drawString(q,x,y+14*(1-u),F,p)
                x+=F.measureText(q+' ')
            y+=78
        return
def bordi(img,t):
    """la luce del pianerottolo filtra attorno alla porta e scatta a ogni pugno"""
    if not PORTA(t):return
    k=camera(t);c_=sum(exp(-7*(t-p)) for p in PUGNI if 0<=t-p<.8)
    def f(q):
        for w,a,col in((.34,14+60*c_,K(255,140,50)),(.11,26+80*c_,K(255,176,86)),(.018,110+120*c_,K(255,222,170))):
            p=P_(col,w);p.setAlphaf(min(1,a/255));p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,w*.35));pa=skia.Path();pa.moveTo(.45,2.615);pa.lineTo(.45,.545);pa.lineTo(1.35,.545);pa.lineTo(1.35,2.615);pa.close();q.drawPath(pa,p)
    piano_skia(img,k,(12.93,2.62,0),(0,0,1.9),(0,-2.9,0),f)
def bam(sf,t):
    k=sf.getCanvas()
    for p0,x,y,r,z in zip(PUGNI,(390,690,540),(760,960,1200),(-12,9,-5),(190,220,290)):
        u=t-p0
        if not 0<=u<.75:continue
        s=1+.55*exp(-22*u);a=1-ease(.42,.75,u);f=fnt(z);w=f.measureText('BAM!');k.save();k.translate(x+7*sin(90*u)*exp(-6*u),y);k.rotate(r);k.scale(s,s)
        for j in range(12):
            an=2*pi*j/12+.2;p=P_(K(255,255,255),10);p.setAlphaf(a*max(0,1-u/.35));k.drawLine(w*.62*cos(an),z*.75*sin(an)-z*.3,w*(.72+.25*u/.35)*cos(an),z*(.95+.5*u/.35)*sin(an)-z*.3,p)
        p=P_(K(4,6,14),34);p.setAlphaf(a);k.drawString('BAM!',-w/2,0,f,p);p=P_(ROSSO if p0==PUGNI[2] else BIA);p.setAlphaf(a);k.drawString('BAM!',-w/2,0,f,p);k.restore()
def gancio(sf,t):
    """scritte forti: frase del primo fotogramma (torna alla fine, per il loop) e scoperta del mittente"""
    for a,righe in((max(1-ease(1.95,2.2,t),ease(DUR-.34,DUR-.04,t)),(("SOMEONE'S AT MY DOOR",74,205,BIA),('THEN I GET THIS TEXT',76,300,OROc))),(ease(4.15,4.35,t)*(1-ease(4.9,5.1,t)),(('THIS TEXT',92,215,BIA),('IS FROM ME',112,330,OROc)))):
        if a<=0:continue
        k=sf.getCanvas()
        for s,z,y,col in righe:
            f=fnt(z);x=540-f.measureText(s)/2;o=P_(K(0,0,0,int(240*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16));k.drawString(s,x,y+5,f,o);k.drawString(s,x,y,f,o);p=P_(K(4,6,14),14);p.setAlphaf(a);k.drawString(s,x,y,f,p);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
def fotogramma(t):
    a=quadro(t);bordi(a,t);frase(a,t);zone(a,t);a=telefono(a,t)
    sf=skia.Surface(W,H);sf.getCanvas().clear(0);confronto(sf,t);scelta(sf,t);seconda(sf,t);titolo(sf,t);bam(sf,t);gancio(sf,t);sottotitoli(sf,t);a=sopra(a,sf)
    return a
