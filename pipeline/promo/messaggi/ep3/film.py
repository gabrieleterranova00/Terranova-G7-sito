from utili import *
from motore import _x,_y
from tempi import V as VO,DUR,N,ini,fin,ZA,BOT
motore.NFOT=N
# ---- momenti
tAp=ini('Si apre');tGi=ini('Giulia!');tAb=ini('Ma abbraccia');tNm=ini('Non mi ha');tCh=ini("Chi c'era");tNe=ini('Nessuno');tNn=ini("non c'è nessuno");tMn=ini("Non c'è mai");tCo=ini('Controllo');tCr=ini('Corridoio');tCm=ini('Camera');tSa=ini('Salone');tVu=ini('Vuoti')
tOt=ini('Otto ha');tAn=ini("nell'angolo");tFo=ini('Una foto');tAl=ini("C'è Aldo");tDv=ini('seduto');tBr=ini('Con Otto');tLe=ini('E in mano');tMs=ini('Ma se');tSc=ini("chi l'ha");tBa=fin('Nel riflesso')-.94;tIc=ini('È ancora');tEo=ini('E Otto');tSd=ini('scodinzola');tDt=ini('Dietro');tQu=ini("c'è qualcuno");tPp=ini('La tenda')
tGiu=fin('Non mi ha')+.15          # Giulia si rialza
tTor=tPp+2.06           # dalla tenda alla porta: il giro ricomincia
tFe=tPp+.75                        # la tenda comincia ad aprirsi
GAP=.51                            # z della fessura della porta
CZT,CXT=3.25,6.52                  # la tenda: fessura e piano
GX0,GZ0=12.33,GAP+.082             # Giulia dietro la porta
NX,NZ=6.74,CZT-.082                # dietro la tenda
OCG=1.50-.03+.205*.05;OCN=.98-.03+.205*.05      # altezza degli occhi
F0_=3700.;X0_=13.70;PX0=13.585;FE_=F0_/(X0_-GX0)*(NX-5.45)  # stessa grandezza dell'occhio all'inizio e alla fine
FOT=dict(O=(.16,.66,3.78),U=(0,0,-.56),V=(.20,-.655,0))      # la foto appoggiata nell'angolo
CAM=[(-1.2,PX0+.004,1.555,.90,270,0,0,2300),(.03,PX0,1.555,.90,270,0,0,2300),(.55,14.75,1.45,.93,270,0,-2.2,1420),(1.5,15.20,1.40,.94,270,.8,-2.5,1350),(3.3,14.95,1.44,.94,270,.5,1.5,1400),(4.75,14.65,1.47,.90,270,0,2.5,1420),(ZA-.42,14.45,1.48,.74,270,0,1,1650),
 (ZA-.04,X0_+.03,OCG,GAP,270,0,0,F0_),(ZA+.16,X0_,OCG,GAP,270,0,0,F0_),(ZA+.55,14.10,1.49,.55,270,.3,.6,2500),(tGi+.25,15.55,1.36,.92,270,1.2,0,1230),(tAb-.15,15.60,1.34,.95,270,1.5,0,1220),
 (tAb+.9,14.55,1.02,.86,270,3,-.8,1330),(fin('Ma abb')+.15,14.40,.98,.85,270,3,-.8,1350),(tNm+.45,15.45,1.38,1.06,270,2,.6,1200),(fin('Non mi ha')-.05,15.50,1.40,1.07,270,2,.6,1190),
 (tCh-.10,13.95,1.43,.84,270,1.5,0,1200),(tNe-.15,13.70,1.44,.80,270,1.5,0,1210),(tNn+.1,13.00,1.42,.68,270,1,-.6,1230),(tMn+.1,12.90,1.41,.66,270,.8,-1,1240),(fin("Non c'è mai")-.1,12.78,1.41,.64,270,.5,-1.3,1260),
 (tCo+.30,14.5,12.2,2.15,270,65,0,1330),(tCr,14.75,12.8,2.3,270,65,0,1340),(tVu+.45,14.3,12.2,2.35,270,65,0,1340),(tOt+.55,11.0,11.0,2.3,270,65,.5,1330),(tAn-.25,7.2,6.9,2.75,270,56,1,1330),
 (tAn+.55,2.95,1.22,3.18,270.5,19,1,1230),(tFo-.1,2.62,1.05,3.28,271,19,.6,1250),(tFo+1.,2.45,1.00,3.30,273,17,0,1250),(tBa+.4,2.30,1.05,3.35,277,14,0,1250),
 (tBa+1.3,2.35,1.25,3.60,292,8,0,1220),(fin('È ancora')+.15,2.60,1.42,3.74,331,3,0,1180),(tEo-.25,2.66,1.43,3.74,338,3.5,0,1180),(tSd-.10,2.85,1.30,3.72,357,12,0,1200),(fin('scodinzola')-.05,2.95,1.28,3.70,361,12,-.6,1230),
 (tDt-.10,2.75,1.50,3.66,393.5,-2.5,0,1480),(tQu-.28,2.85,1.50,3.62,397.5,-2.5,0,1500),(tQu+.42,3.10,1.28,3.32,446.5,2.5,0,1170),(fin("c'è")-.05,3.35,1.20,3.29,448.5,3,0,1170),
 (fin("c'è")+.80,5.22,.44,3.24,449.3,7,-.8,1480),(fin("c'è")+1.45,5.27,.42,3.24,449.5,7,-.8,1500),(tPp-.05,4.02,1.16,3.26,449.8,2.5,0,1250),(tFe+.05,4.25,1.08,CZT,450,1,0,1400),(tTor+.05,5.25,OCN,CZT,450,0,0,2500),(DUR-.25,5.45,OCN,CZT,450,0,0,FE_*.985),(DUR+.4,5.452,OCN,CZT,450,0,0,FE_)]
_k=np.array(CAM,float);assert (np.diff(_k[:,0])>0).all(),[(CAM[i],CAM[i+1]) for i in np.where(np.diff(_k[:,0])<=0)[0]]
_k[:,7]=np.log(_k[:,7]);_HZ=120;_TI=-1.2;_M=int(round((DUR-_TI)*_HZ))
def _percorso():
    from scipy.ndimage import gaussian_filter1d as gf
    K=_k;tt=_TI+np.arange(0,_M+49)/_HZ;P=np.stack([PC(K[:,0],K[:,i])(np.minimum(tt,K[-1,0])) for i in range(1,8)],1)
    A_=gf(P,.16*_HZ,axis=0,mode='nearest');B_=gf(P,.03*_HZ,axis=0,mode='nearest');w=np.zeros(len(tt))
    for c0,r in((0.,.25),(ZA+.05,.25),(DUR-.1,.4)):w=np.maximum(w,np.clip(1.6-np.abs(tt-c0)/r,0,1))
    w=w*w*(3-2*w);P=A_*(1-w[:,None])+B_*w[:,None];P[:,3]=np.maximum.accumulate(P[:,3]);return tt,P
_tt,_PP=_percorso()
def scossa(t,L,a,d,w):
    s=0
    for u0 in L:
        u=t-u0
        if 0<u<.35:s+=a*exp(-d*u)*sin(w*u)
    return s
def tens(t):return float(np.interp(t,[0,.3,4.7,5.0,ZA+.2,ZA+.4,tGi+.3,tAb,tNm,tCh,tMn,tCo+.3,tOt,tFo,tBa+1,tIc,tEo,tSd,tDt,tQu,fin("c'è"),tPp,DUR-.5,DUR],[.5,2.3,2.3,.5,.5,1.6,1,.7,.9,1.1,1.3,.7,.9,1.1,1.5,1.9,1,1.1,1.3,1.8,2.2,1.9,.9,.5]))
def camera(t):
    t=min(max(t,_TI),DUR+.35);x,y,z,a,p,r,f=[np.interp(t,_tt,_PP[:,i]) for i in range(7)];tele=1300/exp(f);h=(.0075*min(1,tele*1.1) if y<2.6 else .03)*tens(t)
    w=2*pi/DUR;h*=min(1,tele**1.5);x+=h*.6*sin(w*23*t);y+=h*(sin(w*33*t)+.4*sin(w*87*t));z+=h*(.8*sin(w*29*t)+.3*sin(w*71*t))*(y<2.6)
    sc=scossa(t,BOT,.030,15,64)+scossa(t,[tVu+.02+.16*j for j in range(3)],.05,14,60)+scossa(t,[tIc-.30],.014,8,60)+scossa(t,[tQu+.05],.03,9,55)
    return cam(x+sc*.3,y+sc,z,a,p,r+.35*tens(t)*sin(w*41*t)*min(1,tele*1.2)+sc*18,exp(f))
def lampo(t):
    L=0
    for s,f in((tMn+1.9,.4),(tFo-.35,.35),(tDt-.45,.9),(fin("c'è")+.35,.7)):
        u=t-s
        if 0<=u<.7:L+=f*(exp(-16*u)+.7*exp(-abs(u-.2)*22))
    return L
def porta_a(t):       # gradi di apertura della porta d'ingresso
    if t<ZA+.20:return 30*ease(ZA-.40,ZA-.06,t)+.5*sin(9*t)*ease(ZA-.1,ZA,t)
    return 30+.5*sin(9*(ZA+.2))+66*ease(ZA+.20,ZA+1.15,t)+1.2*sin(2*t)*ease(ZA+1.1,ZA+1.6,t)
def luci(t):
    l=lampo(t);al=ease(tCo-.35,tCo+.25,t)*(1-ease(tAn-.15,tAn+.35,t));liv=ease(tAn-.2,tAn+.3,t);lam=.52+.03*sin(7*t)
    u=t-(tQu-.15);lam*=1-.55*(0<u<.5)*(sin(64*u)>.1)            # la lampada trema quando si scopre
    lam*=1-.30*ease(fin("c'è"),tPp,t)
    pia=.50*(1-liv);apr=pia*min(1,porta_a(t)/96*1.1)*(1-ease(tCo-.3,tCo+.2,t)*.5)
    return np.array([.22+.17*al+.10*liv,.62+2.6*l,lam*(1+.25*liv),pia,0.,.42+.25*al,.24+.22*al+.10*liv+.14*l,apr]),l
# ================= fuori dalla finestra
r0=np.random.default_rng(3);LUM_=[(r0.uniform(-9,16),r0.uniform(-3.5,3.6),r0.uniform(.16,.42),[(190,110,40),(210,150,70),(90,110,125),(150,60,40)][i%4]) for i in range(34)]
PI_=[(r0.uniform(0,1),r0.uniform(0,1),round(r0.uniform(1.1,1.9)*DUR),r0.uniform(.05,.16)) for _ in range(230)]
def pian(q,k,O,U,V):
    O,U,V=[np.array(z,float) for z in(O,U,V)];M=omo(k,O,U/np.linalg.norm(U),V/np.linalg.norm(V));q.save();q.concat(skia.Matrix(list((M/M[2,2]).flatten())))
def aldo_c(t):return False          # il balcone e' vuoto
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
        X,Y,d=pr(k,(3.93,0,-3.6));S_=k.f/d;gi=1.;le=.8
        q.save();q.translate(X,Y);q.rotate(0);q.scale(S_,-S_);aldo(0,gi,0,min(1,le),0)(q);q.restore()
        g=P_(K(150,215,255,70));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.10*S_));q.drawCircle(X-.335*S_,Y-1.14*S_,.13*S_,g)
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
        if False:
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
    a=porta_a(t);r=32*ease(ZA-.62,ZA-.44,t)*(1-ease(ZA+.25,ZA+.7,t))+(12*abs(scossa(t,BOT,1,12,50)) if est and t<5.1 else 0);b=lu
    def f(q):
        g=lambda *v:K(*[int(min(255,z*b)) for z in v])
        q.drawRoundRect(skia.Rect.MakeLTRB(0,0,.075,.27),.02,.02,P_(g(10,11,16),.012));q.drawRoundRect(skia.Rect.MakeLTRB(0,0,.075,.27),.02,.02,P_(g(118,108,86)));q.drawRoundRect(skia.Rect.MakeLTRB(.008,.008,.067,.262),.014,.014,P_(g(150,138,108)));q.drawCircle(.0375,.19,.011,P_(g(12,12,16)));q.drawRect(skia.Rect.MakeLTRB(.033,.19,.042,.218),P_(g(12,12,16)))
        q.save();q.translate(.0375,.075);q.rotate(r*(1 if not est else -1));L=.155*(1 if not est else -1);q.drawLine(0,.012,L,.016,P_(K(0,0,0,110),.038));q.drawLine(0,0,L,0,P_(g(14,14,20),.040));q.drawLine(0,0,L,0,P_(g(186,172,136),.028));q.drawLine(0,-.006,L,-.006,P_(g(246,236,206),.006));q.drawCircle(0,0,.024,P_(g(14,14,20)));q.drawCircle(0,0,.018,P_(g(196,182,146)));q.restore()
    if est:O=cardine(a,.76,1.13,.055);U=cardine(a,1.01,1.13,.055)-O
    else:O=cardine(a,.835,1.13,-.01);U=cardine(a,.585,1.13,-.01)-O
    n=cardine(a,0,0,1)-cardine(a,0,0,0);v=(k.p-O)@n
    if (v>.02)==est:piano_skia(img,k,O,U,(0,-.27,0),f,masc=MASK.get('porta'))
def spio(img,k,t,lu):       # spioncino: anello d'ottone, vetro chiaro, un punto scuro in mezzo
    a=porta_a(t)
    if a>40 or k.p[0]<13.1:return
    def f(q):
        g=lambda *v:K(*[int(min(255,z*lu)) for z in v]);o=P_(K(0,0,0,150));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.006));q.drawCircle(.05,.055,.040,o)
        q.drawCircle(.05,.05,.039,P_(g(14,12,12)));q.drawCircle(.05,.05,.0365,P_(g(176,150,98)));q.drawCircle(.05,.05,.0325,P_(g(232,208,150),.0022));q.drawCircle(.05,.05,.029,P_(g(16,14,14)));q.drawCircle(.05,.05,.0258,P_(g(238,232,214)));q.drawCircle(.05,.05,.0150,P_(g(26,26,32)));q.drawCircle(.0455,.0445,.0042,P_(g(255,255,250)))
    O=cardine(a,.40,1.605,.05);piano_skia(img,k,O,cardine(a,.50,1.605,.05)-O,(0,-.1,0),f)
def veloce(t):
    a,b=camera(t),camera(t+1/30);P=a.p+a.M[2]*(1.3 if t<.15 or abs(t-ZA-.05)<.25 or t>tTor else 2.2);q=[pr(b,P+a.M[0]*u) for u in(-.3,.3)];p=[pr(a,P+a.M[0]*u) for u in(-.3,.3)];return max(hypot(q[i][0]-p[i][0],q[i][1]-p[i][1]) for i in(0,1))
def quadro(t):
    v=veloce(t);n=min(9,4+int(v/16)) if v>26 else 1
    if n==1:return quadro1(t)
    s=0
    for i in range(n):s=s+quadro1(t+(i/n-.5)*.55/30).astype('f')
    return (s/n).astype(np.uint8)
def apertura(t):       # mezza larghezza della fessura della tenda, in metri
    return .030*ease(tFe,tFe+.9,t)+.075*ease(tTor-.35,tTor+.25,t)+.33*ease(tTor+.15,DUR-.06,t)**1.6
def quadro1(t):
    k=camera(t);a=mondo(t,k);s=float(t>tTor+.02)*1.;u=(t-tTor-.02)/.20;buio=1-.93*max(0,1-abs(u))**.8 if abs(u)<1 else 1.
    if t<tTor-.19:return a
    b=mondo(t-DUR,camera(t-DUR)) if s>0 or u>-1 else a;g=apertura(t);xl=pr(k,(CXT,1,CZT-g))[0];xr=pr(k,(CXT,1,CZT+g))[0];bo=5*np.sin(_y/140+2)+3*np.sin(_y/47);m=np.clip((_x-xl-bo)/3,0,1)*np.clip((xr+bo-_x)/3,0,1)
    om=1-.55*np.clip(1-np.minimum(_x-xl,xr-_x)/90,0,1)*(1-ease(DUR-.30,DUR-.05,t));m=m[:,:,None]
    oc=np.clip(1.5-np.hypot((_x-540)/105,(_y-960)/150),0,1);oc=(oc*oc*(3-2*oc))[:,:,None];q=ease(-1,1,u);d=a*(1-s)+b*s;d=d*buio;e=a*(1-q)+b*q;d=d*(1-oc)+e*oc*(1-.25*(1-buio));return np.clip(a*(1-m)+d*om[:,:,None]*m,0,255).astype(np.uint8)
def via(P):       # percorso a tappe: [(t,x,z)]
    P=np.array(P,float);return PC(P[:,0],P[:,1]),PC(P[:,0],P[:,2]),P[0,0],P[-1,0]
def dove(v,t):t=min(max(t,v[2]),v[3]);x,z=float(v[0](t)),float(v[1](t));x1,z1=float(v[0](min(t+.03,v[3]))),float(v[1](min(t+.03,v[3])));return x,z,hypot(x1-x,z1-z)/.03
vG=via([(-9,GX0,GZ0),(ZA+.30,GX0,GZ0),(ZA+1.15,12.66,1.10),(tGiu,12.66,1.10),(tCh-.15,11.72,.46),(tCo+9,11.72,.46)])
vO=via([(-9,13.95,1.52),(4.9,13.95,1.52),(ZA-.05,14.05,1.22),(ZA+.45,14.05,1.22),(ZA+1.45,12.72,.74),(tGiu,12.72,.74),(tCh+.1,11.95,1.02),(tCo-.2,11.95,1.02),(tCr+.3,9.2,.9),(tSa+.2,5.0,1.9),(tVu+.3,1.05,2.95),(tEo-1.2,1.05,2.95),(tEo-.3,2.85,2.15),(fin('scodinzola')+.05,2.95,2.12),(tDt+.3,4.3,3.0),(tQu,6.02,3.74),(DUR+1,6.02,3.74)])
vL=via([(-9,13.40,1.66),(.02,13.40,1.66),(.42,13.42,1.02),(4.80,13.42,1.02),(ZA-.12,14.15,1.66),(tGiu+.05,14.15,1.66),(tGiu+.62,13.25,1.02),(tCh-.05,12.52,1.28),(tCo-.1,12.45,1.30),(tCr,11.1,.95),(tCm-.25,11.45,1.9),(tCm+.1,11.0,3.0),(tSa-.38,11.45,1.9),(tSa-.2,10.8,.95),(tSa+.35,6.2,1.1),(tVu,4.3,2.5),(tVu+.6,4.1,2.6)])
def tenda(t):
    """due teli con le pieghe; si gonfia dove c'e' qualcuno e si apre a fessura"""
    o=[];g=apertura(t);zi,zf=2.12,3.97;y0,y1=.20,2.33;h,w=430,360
    for lato in(0,1):
        a,b=(zi,CZT-g) if lato==0 else (CZT+g,zf)
        if b-a<.02:continue
        L0=(CZT-zi) if lato==0 else (zf-CZT);u=(np.arange(w)+.5)/w;z=a+(b-a)*u;n=L0/.155;fi=2*pi*n*(u if lato==0 else u)+(0 if lato==0 else .6);r=.5+.5*np.cos(fi);r=r**.8
        s=(.50+.62*r)[None,:]*np.ones((h,1),'f');yy=np.linspace(0,1,h)[:,None]
        q=.5+.5*sin(2*pi*.42*t);re=ease(tQu-.2,tQu+.6,t);bz=np.exp(-((z[None]-NZ-.02)/.24)**2)*np.exp(-((yy-.62)/.30)**2);s=s*(1+.30*bz*re*(.55+.45*q))+.05*bz*re
        s*=(.78+.22*np.clip(yy*6,0,1))*(1-.28*yy**3);s*=1-.42*np.clip(1-(np.abs((CZT-z) if lato==0 else (z-CZT))[None])/.05,0,1)*(g>.002)
        tx=np.clip(s[:,:,None]*np.array((.30,.20,.47),'f'),0,1).astype('f');dx=.012*sin(1.3*t+lato)
        o.append(volante((CXT+dx,y1,a),(0,0,b-a),(0,y0-y1,0),tx,[.95,.05,0,0,0,0,.95,0],n='tenda'))
    return o
_yb=2.33*(1-(np.arange(64)+.5)/64);BUIO=(np.full((64,8,3),.018,'f')+(.55*np.clip(1-_yb/.45,0,1)**1.2)[:,None,None]*np.array((.42,.62,1.),'f')).astype('f')
def sotto(t):return (.85+.10*sin(2.3*t)+.05*sin(7.1*t))*(1-ease(tFe-.35,tFe+.10,t))     # luce fredda che filtra sotto la tenda, poi si spegne
def luce_sotto(img,zb,k,t,f):
    if f<.02:return
    x0,x1,z0,z1=5.35,6.88,2.14,3.95;O=np.array([x0,.012,z0]);M=omo(k,O,np.array([x1-x0,0,0]),np.array([0,0,z1-z0]))
    if min((k.M@(np.array([x,.012,z])-k.p))[2] for x in(x0,x1) for z in(z0,z1))<.1:return
    n=256;u=(np.arange(n)+.5)/n;X=(x0+(x1-x0)*u)[None,:]*np.ones((n,1));Z=(z0+(z1-z0)*u)[:,None]*np.ones((1,n));I=np.clip((X-x0)/(6.50-x0),0,1)**2.6;d=np.clip(6.74-X,0,2);w=.060+.05*d
    for s_ in(-1,1):I=I*(1-.94*np.exp(-np.abs((Z-NZ-s_*(.110+.03*d))/w)**4)*np.exp(-.35*d))
    I*=np.clip((Z-z0)/.25,0,1)*np.clip((z1-Z)/.25,0,1);T_=np.dstack([I,X,Z]).astype('f');m=c.warpPerspective(T_,M@np.diag([1/n,1/n,1]),(W,H),flags=c.INTER_LINEAR,borderValue=(0,0,0));ok=m[:,:,1]>1
    P=np.dstack([m[:,:,1],np.full((H,W),.012,'f'),m[:,:,2]])-k.p.astype('f');inv=1/np.maximum(.05,P@k.M[2].astype('f'));v=m[:,:,0]*ok*(inv+.004>zb);img[:]=np.clip(img+v[:,:,None]*np.array([.34,.50,.80])*150*f,0,255).astype(np.uint8)
def torcia(img,k,P,r0,r1,f):       # alone morbido attorno a un punto: il resto va in ombra
    x,y,d=pr(k,P);s=k.f/max(.2,d);m=np.clip(1-(np.hypot(_x-x,_y-y)/s-r0)/(r1-r0),0,1);m=m*m*(3-2*m);return (img*((1-f)+f*m)[:,:,None]).astype(np.uint8)
def foto_mondo(img,k,t,zb):
    if tOt-.2<t<tFo+.10 and k.p[1]<2.6:
        O,U,V=[np.array(FOT[q],float) for q in'OUV'];g=O+.5*U+V;ombraterra(img,zb,k,(.40,.02,3.50),.34,.42,.6)
        def f(q):q.save();z=np.linalg.norm(U)/FW;q.scale(z,z*(np.linalg.norm(V)/(FH*z)));foto_dis(q,t,0);q.drawRoundRect(skia.Rect.MakeWH(FW,FH),14,14,P_(K(8,12,26,int(150-60*ease(tFo-.5,tFo,t)))));q.restore()
        piano_skia(img,k,O,U,V,f)
def mondo(t,k):
    w,l=luci(t);alto=k.p[1]>2.6;ex=[];sal=k.p[0]<7 and not alto
    if k.p[0]>7 or alto:ex+=porte(t,w)
    a=radians(70);y=2.05;ex.append(volante((11.02,y,1.80),(.86*cos(a),0,.86*sin(a)),(0,-y+.01,0),anta(),[.10,0,0,0,0,.30,.55,0],n='anta'))
    if k.p[1]>2.2:ex.append(volante((2.5,0,-4.5),(2.3,0,0),(0,0,1.45),balc(),[.9+1.5*l,0,0,.55,0,0,0,0],n='balc'))
    if sal and t>tIc-.5:ex+=tenda(t);ex.append(volante((6.90,2.33,2.12),(0,0,1.85),(0,-2.33,0),BUIO,[.1+.9*sotto(t),0,0,0,0,0,0,0],n='buio'));ex.append(volante((CXT,2.33,2.12),(.4,0,0),(0,-2.33,0),BUIO,[.1+.9*sotto(t),0,0,0,0,0,0,0],n='buio'))
    img,zb=rendi(k,w,t,l,extra=ex);fuori(img,k,t,l);am=np.array([.34,.27,.22])*(1+2.2*l);am=am*(1+.9*ease(1.9,3.4,k.p[1]));lp=np.array([.10,.24,.42])*w[2]*1.2;cal_=np.array([.42,.52,.66])
    pn=np.array([.44,.47,.415])*(.35+.75*w[3]);po=np.array([.29,.32,.275])*(.35+.75*w[3]);inn=np.array([.31,.32,.335]);ins=np.array([.20,.21,.235])
    lu=float(np.clip(.34+.5*w[7]+1.2*l,.1,1.2));
    if k.p[0]>7 and not alto:maniglia(img,k,t,lu);maniglia(img,k,t,.35+.7*w[3],True);spio(img,k,t,.35+.7*w[3])
    gx,gz,gv=dove(vG,t);ox,oz,ov=dove(vO,t);lx,lz,lv=dove(vL,t);ing=ease(ZA+.95,ZA+1.65,t)*(1-ease(tGiu,tGiu+.55,t));abb=ease(ZA+1.30,ZA+1.95,t)*(1-ease(tGiu-.05,tGiu+.30,t))
    if k.p[0]>7 or alto:
        gd=(k.p[0]>12.9)*0+ease(12.45,12.75,gx);tg=mix(inn,pn*1.05,gd);og=mix(ins,po,gd)
        if t<ZA+1.0:tg=mix(np.array([.215,.235,.23]),tg,ease(ZA+.25,ZA+.9,t));og=tg*.85
        if alto:tg,og=np.array([.42,.46,.50]),np.array([.33,.37,.41])
        ins_=abb>.02 or (ZA+1.45<t<tGiu+.2)
        t>ZA-.30 and ombraterra(img,zb,k,(gx,.02,gz),.34,.24,.55);ombraterra(img,zb,k,(ox,.02,oz),.3,.2,.5)
        passo_g=(gx-11)*2.1 if gv>.25 else 0;sg=(0,0)
        qg=ease(ZA+.38,ZA+.85,t);g1=ease(ZA+.08,ZA+.20,t)
        if t<ZA+.94:g_=giulia3(t,0,0,.55*qg,-.55*qg,mix(1.18,.95,qg),mix(.75,.85,qg),0,False,(gx-11)*2.1*ease(ZA+.4,ZA+.6,t) if gv>.05 else 0,pup=mix(.34,.42,qg),sguardo=(mix(.25*g1,.55,qg),mix(-.75*g1,-.55,qg)))
        elif ins_:g_=None
        else:g_=giulia3(t,ing,0,.55,-.55,.95+.1*(tMn<t),.85,.55*(tNe<t<fin("Non c'è mai"))*max(0,sin(21*t)),False,passo_g)
        ot=lambda:metti(img,zb,k,(ox,.03,oz),(otto_dietro(t,0,1,.15) if tVu+.35<t else otto_dietro(t,(ox-9)*3.2,0,0) if (tCo<t or t<ZA+1.5) and ov>.3 else otto_quieto(t,(ox-9)*3.2 if ov>.3 else 0)),tinta=mix(inn,pn,ease(12.5,13.2,ox)) if not alto else np.array([.48,.46,.44]),ombra=mix(ins,po,ease(12.5,13.2,ox)) if not alto else np.array([.38,.37,.36]))
        if g_ is not None:
            metti(img,zb,k,(gx,0,gz),g_,tinta=tg,ombra=og);ot()
        else:metti(img,zb,k,(gx,0,gz),abbraccio(t,ing,abb),tinta=tg,ombra=og)
        if t<tCo+8:
            pl=(lx*2.0-lz) if lv>.3 else 0;tl=mix(inn*.95,pn,ease(12.7,13.3,lx)) if not alto else np.array([.50,.45,.40]);metti(img,zb,k,(lx,0 if lx<12.9 else .02,lz),luca_spalle(t,0,1-ease(4.74,4.98,t),pl,0,sum(exp(-16*(t-u))*(1 if i%2 else -1) for i,u in enumerate(BOT) if 0<t-u<.3)),tinta=tl,ombra=tl*.72)
    elif sal:
        cn=am*1.05+lp*1.35;an=1. if t<tFo+.2 else 0.;cn=cn*.85;ca=ease(tEo-.25,tEo+.1,t)
        if t<tEo-.9:ombraterra(img,zb,k,(1.05,.02,2.95),.3,.2,.5);metti(img,zb,k,(1.05,.01,2.95),otto_dietro(t,0,an,.15),tinta=cn,ombra=cn*.75);foto_mondo(img,k,t,zb)
        else:
            fa=ox>3.05 or t>tDt-.5;lo=cn*(1.0-.25*ease(3,5.5,ox))+np.array([.05,.05,.06])
            if t>fin('È ancora')+.05 and t<tDt+.4:metti(img,zb,k,(1.72,0,1.75),luca_fronte(t,0,.35*ease(tEo-.1,tEo+.3,t),-.55*(1-ease(tEo-.1,tEo+.25,t)),1.1,.85,0,0,0,1-ease(tEo+.1,tEo+.6,t)),tinta=cn*.66,ombra=cn*.46)
            if t>tQu-.6:       # dietro la tenda
                luce_sotto(img,zb,k,t,sotto(t))
                if t<tFe+.1:metti(img,zb,k,(NX,0,NZ),piedi_ombra(t))
                oa=ease(tFe+.35,tFe+.60,t)*(1-.95*max(0,1-abs(t-tFe-.98)/.07));
                if oa>.02:metti(img,zb,k,(NX,0,NZ),occhio_buio(t,1.18*oa),tinta=np.array([.215,.235,.23])*1.1)
            if t<tTor+.2:ombraterra(img,zb,k,(ox,.02,oz),.3,.2,.55);metti(img,zb,k,(ox,.01,oz),otto_dietro(t,(ox+oz)*3.2 if ov>.3 else 0,0,ca),tinta=lo*1.1,ombra=lo*.8)
        if t>tQu-.3:
            f=.42*ease(tQu+.1,tQu+.9,t)*(1-ease(tTor-.3,tTor+.1,t));
            if f>0:img=torcia(img,k,(CXT,1.05-.6*ease(fin("c'è")+.1,fin("c'è")+.7,t)*(1-ease(tPp-.5,tPp-.05,t)),CZT),.55,1.5,f)
    return fine(img,t,1.15,1.,3.2)
@lru_cache(None)
def balc():
    a=np.ones((145,230,3),'f')*np.array((.34,.33,.30));a[::24]*=.6;a[:,::24]*=.6;a[:7]=.16;a[-7:]=.16;a[:,:7]=.16;a[:,-7:]=.16;return a.astype('f')
