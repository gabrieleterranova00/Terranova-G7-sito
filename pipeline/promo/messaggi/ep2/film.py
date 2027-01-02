from utili import *
from motore import _x,_y
from tempi import V as VO,DUR,N,ini,fin,tSl,tG1,tAi,tG2
# ---- momenti
tAl=ini("c'è Aldo");tBal=ini('È sul');tPio=ini('Sotto');tPre=ini('Preme');tVib=ini('e il mio');tSal=ini('Lo saluto');tNie=ini('Niente');tMe=ini('Non sta');tCan=ini('Guarda');tToc=fin('Guarda')+.40
tDi=ini('Di nuovo');tMa=ini('Ma se');tChi=ini("chi c'è");tAld=ini('Aldo...');tVia=ini("non c'è più");tApr=ini('Stavolta');tMan=fin('Stavolta')+.45;tOp=tMan+.75;tNes=ini("Non c'è nessuno");tImp=ini('Solo imp');tArr=ini('Ma non arr');tPar=ini('Partono');tCas=ini('da casa');tGu=ini('E in fondo');tInv=ini("L'avevo");tEs=ini('Esco');tOt=ini('Otto viene');tNF=ini('Non fidarti')
fG=fin('E in fondo');tTor=DUR-.95
AX,AZ=3.93,-3.6                 # Aldo sul balcone
LEA=(15.05,.95)                 # il guinzaglio a terra
CAM=[(0,3.93,1.40,.42,0,-2.4,0,6900),(tAl+.5,3.93,1.40,.44,.05,-2.3,0,5900),(tBal+.25,3.91,1.37,.75,.2,-1.6,-.5,3600),(tPio+.1,3.56,1.47,2.95,.6,1.5,0,1300),(tPio+.95,3.54,1.46,3.02,.8,1.5,0,1290),
 (tPre+.35,3.86,1.37,.82,1.0,-.6,1,4700),(tPre+.75,3.84,1.37,.78,1.05,-.3,1,5000),(tVib+.55,3.50,1.44,2.85,1.5,1.2,0,1330),(tSal-.1,3.50,1.44,2.90,1.9,1.2,0,1270),(tNie-.1,3.52,1.46,2.60,2.3,1,-.6,1330),(tNie+.3,3.54,1.46,2.45,2.5,1,-1,1400),
 (tCan-.1,3.86,1.34,2.15,2.9,.8,-1.5,1500),(tToc-.05,3.88,1.32,1.80,3.2,.9,-2.2,1620),(tToc+.9,3.86,1.35,2.05,4.5,.8,-1,1450),
 (tDi+.55,2.6,10.9,1.0,84,63,0,1300),(tMa+.6,1.3,13.1,.25,87.5,65,0,1290),(tChi+.4,1.15,13.3,.20,88.3,65,0,1290),(tVia+.1,1.5,12.9,.05,89,65,-1,1320),(fin("non c'è più")+.25,2.2,12.2,.25,89.6,65,-2,1330),(tApr-.40,5.4,8.9,1.1,90,66,-3,1330),
 (tApr+.02,7.7,1.50,.93,90.2,4,0,1500),(tApr+.30,8.3,1.42,.94,90.3,3,0,1400),(tMan-.15,11.35,1.22,.72,90.6,2.5,-1.5,1200),(tMan+.45,11.66,1.15,.66,90.8,3,-3,1330),(tOp+.15,11.55,1.18,.68,90.9,2.5,-3,1300),(tOp+1.0,11.35,1.38,.86,91.1,1,0,1200),(tNes-.05,12.0,1.45,.90,91.3,2,0,1200),
 (tNes+.85,12.9,1.46,.90,92,9,0,1200),(tImp+.35,13.5,1.50,.92,93,27,1,1200),(fin('Solo')+.15,14.45,1.46,.90,96,30,2,1200),
 (tArr+.55,15.50,1.48,-.35,150,20,1,1200),(tPar-.10,15.05,1.50,-.90,177,18,0,1150),(fin('da casa')+.20,14.62,1.50,-.92,182.5,18,0,1180),
 (tGu-.25,16.35,1.05,.72,262,6,0,1200),(tGu+.45,16.50,.72,.94,269,8,0,1200),(fG,16.30,.66,.95,270,13,0,1250),(tInv+.6,15.95,.70,.95,270.4,31,-1,1300),(fin("L'avevo")+.1,15.90,.72,.95,270.6,33,-1.5,1330),
 (tEs+.55,16.70,1.18,.93,271,5,0,1180),(fin('Otto viene')+.2,16.74,1.22,.92,271.5,4,0,1200),(tNF-.2,16.70,1.30,.92,272,3,0,1230),(tSl-.35,16.60,1.32,.92,272.3,2.5,0,1230),(tSl-.02,16.55,1.32,.92,272.4,2.5,0,1230),(tSl+.14,16.20,1.34,.92,272.5,2,2,1300),
 (tG1+.5,15.90,1.36,.92,272.7,1.5,-1,1300),(tAi+.5,15.35,1.38,.94,273,1,-2.5,1350),(tAi+2.6,15.05,1.42,.95,273.4,.5,-4,1400),(tG2+.6,15.15,1.44,.95,273.7,.5,0,1300),(tG2+2.9,14.95,1.47,.93,274,0,3,1330),(tTor-.30,14.90,1.50,.90,274.3,-.2,3.5,1340),(tTor+.25,14.1,1.55,.84,272.9+2,0,1,1500),(DUR-.02,13.45,1.555,.895,275.2,0,0,2400),(DUR+.3,13.42,1.555,.895,275.3,0,0,2400)]
_k=np.array(CAM,float);assert (np.diff(_k[:,0])>0).all(),[(CAM[i],CAM[i+1]) for i in np.where(np.diff(_k[:,0])<=0)[0]]
_k[:,7]=np.log(_k[:,7]);_HZ=120;_M=int(round(DUR*_HZ))
def _percorso():
    from scipy.ndimage import gaussian_filter1d as gf
    K=_k;tt=np.arange(0,_M+37)/_HZ;P=np.stack([PC(K[:,0],K[:,i])(np.minimum(tt,K[-1,0])) for i in range(1,8)],1)
    A_=gf(P,.16*_HZ,axis=0,mode='nearest');B_=gf(P,.035*_HZ,axis=0,mode='nearest');w=np.zeros(len(tt))
    for c0,r in((tSl+.05,.20),(tToc+.05,.1),(DUR-.1,.3)):w=np.maximum(w,np.clip(1.6-np.abs(tt-c0)/r,0,1))
    w=w*w*(3-2*w);P=A_*(1-w[:,None])+B_*w[:,None];P[:,3]=np.maximum.accumulate(P[:,3]);return tt,P
_tt,_PP=_percorso()
BOT=[tAi+.95,tAi+1.25,tAi+1.55,tAi+2.3,tAi+2.6]+[tG2+.1+.27*i for i in range(int((tTor+.3-tG2)/.27))]      # pugni sulla porta
def scossa(t,L,a,d,w):
    s=0
    for u0 in L:
        u=t-u0
        if 0<u<.35:s+=a*exp(-d*u)*sin(w*u)
    return s
def tens(t):return float(np.interp(t,[0,tPre,tToc,tDi,tApr,tMan,tOp,tNes,tArr,tGu,tEs,tSl-.5,tSl-.05,tSl+.05,tAi,DUR-.8,DUR],[.35,.4,.8,1,1.3,1.9,2.2,1.1,1,.8,1,1.3,.2,3,2.4,2.6,.35]))
def camera(t):
    t=min(max(t,0),DUR+.2);x,y,z,a,p,r,f=[np.interp(t,_tt,_PP[:,i]) for i in range(7)];tele=1300/exp(f);h=(.0075*min(1,tele*1.1) if y<2.6 else .03)*tens(t)
    w=2*pi/DUR;x+=h*.6*sin(w*23*t);y+=h*(sin(w*33*t)+.4*sin(w*87*t));z+=h*(.8*sin(w*29*t)+.3*sin(w*71*t))*(y<2.6)
    sc=scossa(t,[tToc+.3*j for j in range(3)],.05,14,60)+scossa(t,[tSl],.16,7,70)+scossa(t,BOT,.030,15,64)*(1-ease(tTor-.1,tTor+.2,t))
    return cam(x+sc*.3,y+sc,z,a,p,r+.35*tens(t)*sin(w*41*t)*min(1,tele*1.2)+sc*18,exp(f))
def lampo(t):
    L=0
    for s,f in((.35,.9),(tVib-.05,.35),(tVia+.02,1.2),(tCas+.2,.5),(tSl+.02,1.1),(DUR+.35,.9)):
        u=t-s
        if 0<=u<.7:L+=f*(exp(-16*u)+.7*exp(-abs(u-.2)*22))
    return L
def porta_a(t):       # gradi di apertura della porta d'ingresso
    if t<tOp:return 0.
    if t<tSl-.55:return 96*ease(tOp,tOp+1.55,t)+1.2*sin(2*t)*(t>tOp+1.55)
    if t<tSl:u=(t-tSl+.55)/.55;return 96*(1-.16*min(1,u/.7)**2-.84*max(0,(u-.72)/.28)**2.2)
    return 1.6*abs(scossa(t,BOT,1,15,64))
def luci(t):
    l=lampo(t);al=ease(tDi+.1,tDi+.9,t)*(1-ease(tApr-.5,tApr-.05,t));lam=.50+.03*sin(7*t)
    for j in range(3):
        u=t-(tToc+.3*j)
        if 0<u<.3:lam*=.45+.55*(sin(70*u)>0)
    g=porta_a(t)/96;tv=abs(scossa(t,BOT+[tSl],1,10,40))
    pia=.62*ease(tChi-.2,tChi+.1,t)*al+ease(tOp-.05,tOp+.2,t)*(.80-.45*ease(tSl,tSl+.05,t))*(1-.75*min(1,tv));pia=max(pia,ease(tApr,tApr+.3,t)*.45*(t<tOp+.3))
    filo=.9*(t>tApr-.4)*(1-g)*(t<tSl);apr=pia*min(1,g*1.15)*(t>tOp)
    return np.array([.15+.24*al+.14*ease(tNes,tNes+.5,t)-.07*ease(tSl,tSl+.1,t),.62+2.6*l,lam,pia,filo,.62*al+.05,.16+.30*al+.14*l,apr]),l
# ================= fuori dalla finestra
r0=np.random.default_rng(3);LUM_=[(r0.uniform(-9,16),r0.uniform(-3.5,3.6),r0.uniform(.16,.42),[(190,110,40),(210,150,70),(90,110,125),(150,60,40)][i%4]) for i in range(34)]
PI_=[(r0.uniform(0,1),r0.uniform(0,1),round(r0.uniform(1.1,1.9)*DUR),r0.uniform(.05,.16)) for _ in range(230)]
def pian(q,k,O,U,V):
    O,U,V=[np.array(z,float) for z in(O,U,V)];M=omo(k,O,U/np.linalg.norm(U),V/np.linalg.norm(V));q.save();q.concat(skia.Matrix(list((M/M[2,2]).flatten())))
def aldo_c(t):return t<tVia+.03 or t>tTor-.2          # c'e' ancora?
def fuori(img,k,t,l):
    M=MASK.get('vetro')
    if M is None or not M.any():return
    ys,xs=np.where(M.any(1))[0],np.where(M.any(0))[0];s=skia.Surface(W,H);q=s.getCanvas();q.clear(K(int(14+70*l),int(22+80*l),int(36+105*l)));q.clipRect(skia.Rect.MakeLTRB(int(xs[0]),int(ys[0]),int(xs[-1])+1,int(ys[-1])+1))
    for x,y,r,cl in LUM_:
        X,Y,d=pr(k,(x,y+1.0,-16));R=r*k.f/d*.8;p=P_(K(*cl,150));p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,max(1,R*.5)));q.drawCircle(X,Y,R,p)
    # facciata, porta-finestra accesa, ringhiera
    pian(q,k,(.9,4.2,-4.6),(6.2,0,0),(0,-5.5,0));b=1+1.6*l;q.drawRect(skia.Rect.MakeWH(6.2,5.5),P_(K(int(25*b),int(30*b),int(40*b))))
    for i in range(16):
        for j in range(9):q.drawRect(skia.Rect.MakeXYWH(j*.75-(i%2)*.37+.02,i*.36+.02,.70,.32),P_(K(int((29+(i*7+j*5)%6)*b),int((35+(i*3+j)%5)*b),int((47+(j*3)%6)*b))))
    gl=P_(K(255,196,110,90));gl.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.22));q.drawRect(skia.Rect.MakeXYWH(2.42,2.0,1.22,2.2),gl);q.drawRect(skia.Rect.MakeXYWH(2.46,2.05,1.14,2.15),P_(K(92,84,76)));q.drawRect(skia.Rect.MakeXYWH(2.52,2.11,.48,2.1),P_(K(214,160,92)));q.drawRect(skia.Rect.MakeXYWH(3.06,2.11,.48,2.1),P_(K(214,160,92)));q.restore()
    if not aldo_c(t):pass
    else:
        X,Y,d=pr(k,(AX,0,AZ));S_=k.f/d;gi=1.;le=.80+.12*sin(2*pi*round(DUR*.4)*t/DUR)+.5*(tPre+.25<t<tPre+.45)
        q.save();q.translate(X,Y);q.rotate(0);q.scale(S_,-S_);aldo(0,gi,0,min(1,le),0)(q);q.restore()
        g=P_(K(150,215,255,int(70+110*(tPre+.2<t<tVib+.3))));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.10*S_));q.drawCircle(X-.335*S_,Y-1.14*S_,.13*S_,g)
        for sx in(-.087,.087):g=P_(K(170,222,255,120));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.035*S_));q.drawCircle(X+sx*S_,Y-1.57*S_,.07*S_,g)
    pian(q,k,(2.1,1.0,-3.05),(3.1,0,0),(0,-1.1,0));
    for i in range(23):q.drawLine(.05+i*.14,0,.05+i*.14,1.0,P_(K(10,13,20),.024));
    q.drawLine(0,0,3.1,0,P_(K(10,13,20),.06));q.drawLine(0,-.008,3.1,-.008,P_(K(int(60+120*l),int(74+120*l),int(98+120*l)),.012));q.drawLine(0,1.0,3.1,1.0,P_(K(10,13,20),.05));q.restore()
    # pioggia fra i due palazzi
    pp=skia.Path();D=max(.5,k.p[2]+1.6);sc=k.f/D;X0,Y0,_=pr(k,(3.6,1.6,-1.6));w_,h_=3.4,3.2
    for x,y,v,ln in PI_:
        yy=((y+v*t/DUR)%1.);a=X0+(x-.5)*w_*sc;b_=Y0+(yy-.5)*h_*sc;pp.moveTo(a,b_);pp.lineTo(a-.012*sc,b_+ln*1.3*sc)
    q.drawPath(pp,P_(K(178,206,236,int(64+70*l)),max(1.2,.0045*sc)))
    # gocce e riflessi sul vetro
    av=float(np.clip(1.5-k.f/max(.2,k.p[2])/2600,0,1))
    if av>0:
        pian(q,k,(2.95,2.25,.006),(1.3,0,0),(0,-1.25,0));r=np.random.default_rng(9)
        for i in range(190):
            x,y,z=r.random(3);q.drawCircle(x*1.3,y*1.25,.0028+.0035*z,P_(K(190,214,240,int(95*av))))
        for i in range(34):
            x,y,z,u=r.random(4);n=max(1,round((.10+.28*z)*DUR));yy=((y+n*t/DUR)%1.)*1.45-.1;q.drawLine(x*1.3+.006*sin(yy*19+i),yy,x*1.3,yy+.03+.10*u,P_(K(196,220,244,int(105*av)),.0045))
        q.restore()
        if t<tDi+.5:
            X,Y,d=pr(k,(3.97,0,-.34));S_=k.f/d;q.saveLayerAlpha(None,int(74*av));q.save();q.translate(X,Y);q.scale(S_,-S_);riflesso_otto(t)(q);q.restore();q.restore()
    a=s.toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)[:,:,:3];a=np.clip((a/255.)**1.15*255*.92,0,255).astype(np.uint8);img[M]=a[M]
# ================= porta d'ingresso che gira sul cardine (z=1.35)
@lru_cache(None)
def legnop(est):
    import cv2
    from mondo import porta as pp;h,w=1280,558;a=pp(h,w,(44,58,96),620)
    if est:cv2.circle(a,(int(.5*w),int(.255*h)),17,(20,26,34),-1);cv2.circle(a,(int(.5*w),int(.255*h)),13,(90,130,150),-1)
    return (np.clip(a,0,255)/255).astype('f')
CZ=1.35;PX=12.935
def cardine(a,s,y,d=0.):      # punto della porta: s = distanza dal cardine, d = verso il pianerottolo
    r=radians(a);return np.array([PX-s*sin(r)+d*cos(r),y,CZ-s*cos(r)-d*sin(r)])
def porte(t,w):
    a=porta_a(t);o=[];H_=2.062;r=radians(a)
    lu_i=[w[0]+.10,0,.16,0,w[4]*.25,0,.55,w[7]*.35*sin(r)];lu_e=[.35,0,.05*sin(r),w[3]*(.62 if a<20 else .30),0,0,.10,0]
    for est,d in((0,0.),(1,.045)):
        A_=cardine(a,.9,H_,d);B_=cardine(a,0,H_,d)
        if est:q=volante(B_,A_-B_,(0,-H_+.012,0),legnop(1),lu_e,n='ing')
        else:q=volante(A_,B_-A_,(0,-H_+.012,0),legnop(0),lu_i,n='ing')
        q.two=False;o.append(q)
    A_=cardine(a,.9,H_,0);o.append(volante(cardine(a,.9,H_,.045),A_-cardine(a,.9,H_,.045),(0,-H_+.012,0),legnop(0)[:,:40],lu_e,n='ing'));return o
def maniglia(img,k,t,lu,est=False):
    a=porta_a(t);r=34*ease(tMan+.15,tMan+.70,t)*(1-ease(tOp+.5,tOp+.8,t))+(1.5*sin(50*t)*(tMan+.1<t<tOp))+(12*abs(scossa(t,BOT,1,12,50)) if est else 0);b=lu
    def f(q):
        g=lambda *v:K(*[int(min(255,z*b)) for z in v])
        q.drawRoundRect(skia.Rect.MakeLTRB(0,0,.075,.27),.02,.02,P_(g(10,11,16),.012));q.drawRoundRect(skia.Rect.MakeLTRB(0,0,.075,.27),.02,.02,P_(g(118,108,86)));q.drawRoundRect(skia.Rect.MakeLTRB(.008,.008,.067,.262),.014,.014,P_(g(150,138,108)));q.drawCircle(.0375,.19,.011,P_(g(12,12,16)));q.drawRect(skia.Rect.MakeLTRB(.033,.19,.042,.218),P_(g(12,12,16)))
        q.save();q.translate(.0375,.075);q.rotate(r*(1 if not est else -1));L=.155*(1 if not est else -1);q.drawLine(0,.012,L,.016,P_(K(0,0,0,110),.038));q.drawLine(0,0,L,0,P_(g(14,14,20),.040));q.drawLine(0,0,L,0,P_(g(186,172,136),.028));q.drawLine(0,-.006,L,-.006,P_(g(246,236,206),.006));q.drawCircle(0,0,.024,P_(g(14,14,20)));q.drawCircle(0,0,.018,P_(g(196,182,146)));q.restore()
    if est:O=cardine(a,.76,1.13,.055);U=cardine(a,1.01,1.13,.055)-O
    else:O=cardine(a,.835,1.13,-.01);U=cardine(a,.585,1.13,-.01)-O
    n=cardine(a,0,0,1)-cardine(a,0,0,0);v=(k.p-O)@n
    if (v>.02)==est:piano_skia(img,k,O,U,(0,-.27,0),f,masc=MASK.get('porta'))
def spio(img,k,t,lu):
    def f(q):
        q.drawCircle(.05,.05,.030,P_(K(20,18,14)));q.drawCircle(.05,.05,.026,P_(K(int(190*lu),int(172*lu),int(120*lu))));q.drawCircle(.05,.05,.017,P_(K(8,10,10)));q.drawCircle(.05,.05,.013,P_(K(190,226,250)))
    a=porta_a(t);O=cardine(a,.40,1.605,.05);piano_skia(img,k,O,cardine(a,.50,1.605,.05)-O,(0,-.1,0),f)
def veloce(t):
    a,b=camera(t),camera(t+1/30);P=a.p+a.M[2]*(4.0 if t<tPio or tPre-.3<t<tVib+.2 else 2.2);q=[pr(b,P+a.M[0]*u) for u in(-.3,.3)];p=[pr(a,P+a.M[0]*u) for u in(-.3,.3)];return max(hypot(q[i][0]-p[i][0],q[i][1]-p[i][1]) for i in(0,1))
def quadro(t):
    v=veloce(t);n=min(9,4+int(v/16)) if v>26 else 1
    if n==1:return quadro1(t)
    s=0
    for i in range(n):s=s+quadro1(t+(i/n-.5)*.55/30).astype('f')
    return (s/n).astype(np.uint8)
def cerchio(a,b,px,py,R):
    d=np.hypot(_x-px,_y-py);m=np.clip((R-d)/5,0,1)[:,:,None];om=np.clip(1-(d/max(R,1))**7*.9,0,1)[:,:,None] if R<1150 else 1.;ann=np.clip(1-np.abs(d-R-R*.06)/(R*.07+2),0,1)[:,:,None]*np.array([70,86,96]);return np.clip(np.maximum(a*(1-m),ann*(1-m))+b*om*m,0,255).astype(np.uint8)
def quadro1(t):
    u=ease(tTor+.05,DUR-.05,t)
    if u<=0:return mondo(t,camera(t))
    k=camera(t);px,py,d=pr(k,(13.03,1.555,.90));R=mix(.014*k.f/max(.05,d),1300,u**2.6);q=ease(.1,.8,u);px,py=mix(px,540,q),mix(py,960,q)
    k0=camera(0);k0.f*=mix(.42,1,u**1.2);b=mondo(t,k0)
    return cerchio(mondo(t,k),b,px,py,R) if R<1290 else b
_LX=PC([tEs-.1,tEs+.35,fin('Otto viene')-.05,fin('Otto viene')+.3],[12.92,13.15,14.92,14.95]);_OX=PC([tOt-.15,tOt+.3,fin('Otto viene')+.5,fin('Otto viene')+.8],[12.80,13.0,14.45,14.47])
def mondo(t,k):
    w,l=luci(t);alto=k.p[1]>2.6;ex=porte(t,w);tel=k.p[0]<7 and not alto
    a=radians(70) if alto else 0;y=2.05;ex.append(volante((11.02,y,1.80),(.86*cos(a),0,.86*sin(a)),(0,-y+.01,0),anta(),[.10,0,0,0,0,.30,.55,0],n='anta'))
    if alto or k.p[1]>2.2:      # il balcone visto dall'alto
        ex.append(volante((2.5,0,-4.5),(2.3,0,0),(0,0,1.45),balc(),[.9+1.5*l,0,0,.55,0,0,0,0],n='balc'))
    img,zb=rendi(k,w,t,l,extra=ex);fuori(img,k,t,l);am=np.array([.34,.27,.22])*(1+2.2*l);am=am*(1+.9*ease(1.9,3.4,k.p[1]))
    pn=np.array([.62,.66,.58])*(.35+.75*w[3]);po=np.array([.40,.44,.38])*(.35+.75*w[3]);lp=np.array([.10,.24,.42])*w[2]*1.2
    if t>tOp and MASK.get('pianer') is not None:      # impronte e guinzaglio a terra
        mm=c.GaussianBlur(MASK['pianer'].astype('f'),(0,0),1.)
        def f(q):
            for i,x in enumerate(np.arange(.10,1.75,.29)):orma(q,x,.50+(.095 if i%2 else -.095),1 if i%2 else -1)
        piano_skia(img,k,(13.10,.016,.42),(3.0,0,0),(0,0,1.),f,masc=mm)
        if t<fin('Otto viene')+.28:piano_skia(img,k,(LEA[0]-.35,.018,LEA[1]-.45),(.95,0,0),(0,0,.8),guinzaglio,masc=mm)
    if not alto and tApr-.1<t and k.p[0]>7:
        b=float(np.clip(.30+.25*w[4]+.5*w[7]+1.2*l,.1,1.2));maniglia(img,k,t,b);
        if k.p[0]>13.1 and t>tSl-.1:maniglia(img,k,t,.35+.7*w[3],True);spio(img,k,t,.4+.7*w[3])
    if tel or alto:          # soggiorno: Luca e Otto alla finestra
        if t<tApr:
            o_=alto or k.p[2]>.75
            if t<tApr-.5 and (alto or k.p[2]>.70):metti(img,zb,k,(3.97,0,.34),otto_davanzale(t,.5 if t>tMe else 1),tinta=am*1.0+lp*.6+w[1]*.06,ombra=am*1.1+w[1]*.10)
            if o_:
                ombraterra(img,zb,k,(2.72,.02,.80),.42,.2,.5) if 0 else None
                metti(img,zb,k,(2.90,0,.80),luca_spalle(t,ease(tSal-.25,tSal+.05,t)*(1-ease(tMe-.1,tMe+.35,t))),tinta=am*.9+lp*1.2,ombra=am*.9+w[1]*.08)
    if alto:
        metti(img,zb,k,(11.2,0,3.3),giulia(t),tinta=np.array([.5,.8,1.25]),ombra=np.array([.4,.6,1.]))
        if t<tVia+.03:metti(img,zb,k,(AX,0,-3.8),aldo(t,1,0,.9),tinta=np.array([.95,.85,.75]),ombra=np.array([.7,.62,.55]))
    if tApr-.1<t<tNes+1.2 and not alto and k.p[0]>7:
        if tMan-.50<t<tOp+1.0:   # la mano di Luca: entra dal bordo ed esce dal bordo
            q=ease(tMan-.50,tMan+.05,t);r=ease(tOp+.25,tOp+.95,t);P=cardine(porta_a(t)*.5,.80,1.055,-.10)+np.array([0,-.50,-1.05])*max(1-q,r);metti(img,zb*0,k,P,luca_mano(t,.9),tinta=np.array([.40,.35,.31]),ombra=np.array([.30,.26,.22]),ang=-24+6*ease(tMan+.15,tMan+.7,t))
        metti(img,zb,k,(12.25,0,1.52),otto_quieto(t,0),tinta=am*1.1+np.array([.55,.60,.5])*w[7]*.7,ombra=am*.9)
    if t>tArr+.3 and k.p[0]>13:
        pn=pn*.74;po=po*.74;cor=np.array([.30,.28,.27])+pn*.5
        if t<tSl+.16:
            x=float(_LX(np.clip(t,tEs-.1,fin('Otto viene')+.3)));m=(x-13.05)*2.0 if 12.93<x<14.9 else 0;zz=mix(.72,1.28,ease(13.1,14.6,x));ch=ease(fin('Otto viene')-.05,fin('Otto viene')+.28,t)*(1-ease(fin('Otto viene')+.42,fin('Otto viene')+.78,t));g=1. if t>fin('Otto viene')+.28 else 0.;te=ease(tNF-.55,tNF-.25,t)
            gy=-.75 if ch>.3 else (-.65 if te>.5 and t<tSl-.45 else -.25);ombraterra(img,zb,k,(x,.02,zz),.34,.2,.55);metti(img,zb,k,(x,.035,zz),luca_fronte(t,m,0,gy,1.+.15*(t>tNF),.8,0,ch,g,te),tinta=mix(cor*.9,pn*.76,ease(13,13.6,x)),ombra=mix(cor*.7,po*.80,ease(13,13.6,x)))
            xo=float(_OX(np.clip(t,tOt-.15,fin('Otto viene')+.8)));mo=(xo-13.4)*3.2 if 12.81<xo<14.44 else 0;zo=mix(1.14,.42,ease(13.45,14.4,xo));ombraterra(img,zb,k,(xo,.02,zo),.3,.2,.5);metti(img,zb,k,(xo,.035,zo),otto_quieto(t,mo),tinta=pn*.90,ombra=po)
        else:
            q=ease(tSl+.20,tSl+.95,t);x=mix(14.95,13.36,q);zz=mix(1.28,1.13,q)+.5*ease(tTor-.25,tTor+.35,t);pu=ease(tAi+.55,tAi+.9,t);co=sum(exp(-16*(t-u))*(1 if i%2 else -1) for i,u in enumerate(BOT) if t>u and t-u<.3)
            ombraterra(img,zb,k,(x,.02,zz),.34,.2,.55);ombraterra(img,zb,k,(14.35,.02,.36),.3,.2,.5);metti(img,zb,k,(14.35,.035,.36),otto_quieto(t,0),tinta=pn*1.02,ombra=po)
            metti(img,zb,k,(x,.035,zz),luca_spalle(t,0,pu,(x-13.36)*2.2 if q<1 else 0,1,co),tinta=pn*1.0,ombra=po)
    a=fine(img,t,1.15,1.,3.2)
    return a
@lru_cache(None)
def balc():
    a=np.ones((145,230,3),'f')*np.array((.34,.33,.30));a[::24]*=.6;a[:,::24]*=.6;a[:7]=.16;a[-7:]=.16;a[:,:7]=.16;a[:,-7:]=.16;return a.astype('f')
