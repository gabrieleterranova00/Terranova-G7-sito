from film import *
import film
from tempi import PRO
OROc,AZZ,BIA,ROSSO=K(255,196,84),K(110,196,255),K(244,244,248),K(255,62,58)
fnt=lambda z,b=True:skia.Font(TF if b else TF7,z)
def molla(u):return 0 if u<=0 else 1-exp(-9*u)*cos(13*u)
UW,UH=1000,1760;NUM='••• ••• 2214'
def fumo(k,x,y,w,h,txt,ora,u,acc=True):
    """fumetto che scatta fuori. u = secondi da quando arriva"""
    if u<=0:return
    s=molla(u);k.save();k.translate(x,y+h);k.scale(s,s);k.translate(-x,-y-h)
    p=skia.Path();p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x,y,w,h),46,46));cf_=P_(K(226,236,250));k.drawPath(p,cf_);p=skia.Path();p.moveTo(x+4,y+h-80);p.quadTo(x-2,y+h-14,x-34,y+h+2);p.quadTo(x+30,y+h+4,x+74,y+h-10);p.close();k.drawPath(p,cf_);f=fnt(92);yy=y+118
    for r in txt.split('\n'):k.drawString(r,x+52,yy,f,P_(K(12,18,34)));yy+=104
    f=fnt(36,False);k.drawString(ora,x+w-52-f.measureText(ora),y+h-28,f,P_(K(92,108,138)));k.restore()
def punti(k,x,y,t,a=1.):
    if a<=.01:return
    k.saveLayerAlpha(None,int(255*a));k.drawRoundRect(skia.Rect.MakeXYWH(x,y,230,112),50,50,P_(K(52,62,86)))
    for i in range(3):
        s=max(0,sin(2*pi*round(DUR*1.25)*t/DUR-i*.9));k.drawCircle(x+62+i*53,y+56-16*s,15,P_(K(150+int(90*s),170+int(70*s),205+int(50*s))))
    k.restore()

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

def pennello(k,pts,w,col,seme,p=1.):
    r=np.random.default_rng(seme);P=np.array(pts,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];n=70;s=np.linspace(0,L[-1]*p,max(2,int(n*p)));X=np.interp(s,L,P[:,0]);Y=np.interp(s,L,P[:,1])
    for j in range(7):
        o=(j-3)/3*w*.42;d=r.uniform(0,.06);e=r.uniform(.93,1);a,b=int(len(s)*d),max(2,int(len(s)*e));dx,dy=np.gradient(X),np.gradient(Y);nn=np.hypot(dx,dy)+1e-9;wb=.006*np.sin(s*3+r.uniform(0,6));pa=skia.Path()
        for i in range(a,b):
            x,y=X[i]-dy[i]/nn[i]*(o+wb[i]),Y[i]+dx[i]/nn[i]*(o+wb[i]);pa.moveTo(x,y) if i==a else pa.lineTo(x,y)
        k.drawPath(pa,P_(col,w*r.uniform(.24,.36)))

# =============== scelta finale: scopro chi e' -> mi piace ; scappo -> commenti (solo scritto, mai doppiato)
tMP=fin("c'è")+.15;tM2=tMP+.60;tMF=tTor-.58
def mipiace(sf,t):
    z=1-ease(tMF,tMF+.24,t)
    if not tMP-.1<t or z<=.08:return
    k=sf.getCanvas();a=ease(tMP-.05,tMP+.2,t)*z;f=fnt(84);x=540-f.measureText('PARTE 4')/2;o=P_(K(0,0,0,int(235*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16))
    for _ in(0,1):k.drawString('PARTE 4',x,214,f,o)
    p=P_(OROc);p.setAlphaf(a);k.drawString('PARTE 4',x,210,f,p)
    for i,(t0,x,tx,sub) in enumerate(((tMP,50,('SCOPRO','CHI È'),'MI PIACE'),(tM2,560,('SCAPPO',),'COMMENTA'))):
        u=molla(t-t0)
        if u<=0:continue
        col=(K(255,70,84),K(70,150,255))[i];k.save();k.translate(x+235,470);k.scale(u*z,u*z);k.translate(-235,-220)
        o=P_(K(0,0,0,150));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,22));k.drawRoundRect(skia.Rect.MakeXYWH(0,12,470,440),54,54,o);k.drawRoundRect(skia.Rect.MakeWH(470,440),54,54,P_(K(246,248,252)));k.drawRoundRect(skia.Rect.MakeXYWH(5,5,460,430),50,50,P_(col,10))
        f=fnt(84 if i==0 else 92)
        for r,w in enumerate(tx):k.drawString(w,235-f.measureText(w)/2,(104+84*r) if i==0 else 150,f,P_(K(14,20,38)))
        b=1+.13*max(0,sin(2*pi*1.5*(t-t0)-i*pi))**2;k.save();k.translate(235,280);k.scale(b,b)
        if i==0:
            p=skia.Path();p.moveTo(0,50);p.cubicTo(-88,-8,-58,-66,-22,-56);p.cubicTo(-8,-52,0,-38,0,-30);p.cubicTo(0,-38,8,-52,22,-56);p.cubicTo(58,-66,88,-8,0,50);p.close();k.drawPath(p,P_(col))
        else:
            k.drawRoundRect(skia.Rect.MakeLTRB(-66,-52,66,30),34,34,P_(col));p=skia.Path();p.moveTo(-34,20);p.lineTo(-44,58);p.lineTo(4,26);p.close();k.drawPath(p,P_(col))
            for d in(-30,0,30):k.drawCircle(d,-11,8,P_(skia.ColorWHITE))
        k.restore();f=fnt(54);k.drawString(sub,235-f.measureText(sub)/2,400,f,P_(col));k.restore()
    q=min(1,max(0,(t-tM2-.3)/(tMF-tM2-.3)))        # il tempo scade
    if t>tM2+.1:g=ease(tM2+.1,tM2+.35,t)*z;k.drawRoundRect(skia.Rect.MakeXYWH(50,728,980,16),8,8,P_(K(255,255,255,int(60*g))));k.drawRoundRect(skia.Rect.MakeXYWH(50,728,980*(1-q)+1,16),8,8,P_(K(255,196,84,int(255*g))))
def aggancio(sf,t):        # per chi non ha visto gli altri episodi
    a=ease(.40,.62,t)*(1-ease(4.72,4.95,t))
    if a<=0:return
    k=sf.getCanvas()
    for tx,z,y,col,t0 in(('MIA SORELLA È CHIUSA',70,212,BIA,.40),('IN CASA CON QUALCUNO',70,296,OROc,.62)):
        u=rush(t0,t0+.35,t)
        if u<=.01:continue
        f=fnt(z);x=540-f.measureText(tx)/2;o=P_(K(0,0,0,int(235*a*u)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16));dy=22*(1-u)
        for _ in(0,1):k.drawString(tx,x,y+4+dy,f,o)
        p=P_(col);p.setAlphaf(a*u);k.drawString(tx,x,y+dy,f,p)
def titolo(sf,t):
    a=ease(tGi+.75,tGi+1.1,t)*(1-ease(tGiu-.1,tGiu+.2,t))
    if a<=0:return
    k=sf.getCanvas()
    for s,z,y,col in(('12 MESSAGGI',74,188,BIA),('DAL FUTURO',74,262,BIA),('EPISODIO 3',44,326,OROc)):
        f=fnt(z);x=540-f.measureText(s)/2+30*(1-a);o=P_(K(0,0,0,int(235*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,14));k.drawString(s,x,y+4,f,o);k.drawString(s,x,y,f,o);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
def _gruppi():
    g=[];cur=[]
    def chiudi():
        nonlocal cur
        if cur:g.append(cur);cur=[]
    for a,b,w,_,_,fl in VO:
        L=[sum(ch.isalpha() for ch in x)+1 for x in w];T=a
        for x,l in zip(w,L):
            cur.append((T,x));T+=(b-a)*l/sum(L)
            n=sum(len(q)+1 for _,q in cur)
            if x[-1] in '.!?' and not(x.endswith('...') and n<16) or n>24 and x[-1] in ',:' or n>38:chiudi()
        if fl=='G3.wav' or w[-1]=='dentro?':chiudi()
    chiudi();return PRO+g
GR=_gruppi()
def sottotitoli(sf,t):
    for i,g in enumerate(GR):
        a,z=g[0][0]-.05,(GR[i+1][0][0]-.05 if i+1<len(GR) else DUR);z=min(z,g[-1][0]+1.5,tPp+1.95)
        if not a<=t<z:continue
        s=' '.join(x for _,x in g)
        if s.startswith(('È ancora','Dietro')):return
        k=sf.getCanvas();F=fnt(64);R=[];cur=[]
        for T,x in g:
            if cur and F.measureText(' '.join(q for _,q in cur)+' '+x)>860:R.append(cur);cur=[]
            cur.append((T,x))
        R.append(cur);gi=s.startswith(('Nessuno','non c','Non c','Aiuto'));y=1478-(len(R)-1)*38
        for r in R:
            x=540-F.measureText(' '.join(q for _,q in r))/2
            for T,q in r:
                if t>=T-.05:
                    u=rush(T-.05,T+.12,t);p=P_(K(4,6,14),15);p.setAlphaf(u*.92);k.drawString(q,x,y+14*(1-u),F,p);p=P_(OROc if gi else skia.ColorWHITE);p.setAlphaf(u);k.drawString(q,x,y+14*(1-u),F,p)
                x+=F.measureText(q+' ')
            y+=78
        return

# =============== la foto: dall'angolo allo schermo, poi dentro gli occhiali
LX,LY=FO[0]+.205*.42*FS,FO[1]-(1.22+.205*.05)*FS       # lente destra
# (t, x, y della foto al centro dello schermo, ingrandimento)
FK=[(tFo+.75,500,640,.96),(tAl,500,620,1.0),(fin('seduto'),500,600,1.05),(tBr+.30,560,560,1.62),(fin('Con Otto'),565,565,1.70),(tLe+.95,370,700,1.95),(tLe+1.85,345,705,2.15),(tMs+.55,500,600,1.02),(tSc-.15,500,590,1.06),(tSc+.45,520,400,1.9),(fin("chi l'ha")+.55,LX,LY+4,7.0),(tBa-.15,LX,LY+6,13.6),(tBa+1.2,LX,LY+6,14.6)]
_f=np.array(FK,float);_fp=[PC(_f[:,0],_f[:,i] if i<3 else np.log(_f[:,3])) for i in(1,2,3)]
PH0=tBa+1.00;PHM=tIc-.30;PHZ=fin('È ancora')+.50          # telefono: nasce, messaggio, se ne va
def quadfoto(t):
    """angoli della foto sullo schermo"""
    tt=min(max(t,_f[0,0]),_f[-1,0]);x,y,z=float(_fp[0](tt)),float(_fp[1](tt)),exp(float(_fp[2](tt)));cx,cy=540,880;r=.9*sin(.9*t)/max(1,z)
    b=ease(PH0+.30,PH0+.85,t)
    if b>0:z=exp(mix(log(z),log(.55),b));x,y=mix(x,500,b),mix(y,590,b);cy+=1900*max(0,b-.35)**1.5*1.9;r+=-14*b
    co,si=cos(radians(r)),sin(radians(r));P=[]
    for u,v in((0,0),(FW,0),(FW,FH),(0,FH)):dx,dy=(u-x)*z,(v-y)*z;P.append((cx+dx*co-dy*si,cy+dx*si+dy*co))
    q=ease(tFo+.06,tFo+.75,t)
    if q<1:
        k=camera(t);O,U,V=[np.array(FOT[c_],float) for c_ in'OUV'];A=[pr(k,O+a*U+b_*V)[:2] for a,b_ in((0,0),(1,0),(1,1),(0,1))];al=-130*sin(pi*q);P=[(mix(a[0],p[0],q),mix(a[1],p[1],q)+al) for a,p in zip(A,P)]
    return P,q,z
def sfoca(a,gr,scuro=.30):
    s=c.resize(a,(W//4,H//4),interpolation=c.INTER_AREA);s=c.GaussianBlur(s,(0,0),.3+7*gr);b=c.resize(s,(W,H),interpolation=c.INTER_LINEAR);m=min(1,gr*2.2);return np.clip(a*(1-m)+b*m*(1-scuro*gr),0,255).astype(np.uint8)
def foto(a,t):
    if not tFo+.06<t<PH0+.92:return a
    P,q,z=quadfoto(t);gr=q*(1-.0*t);a=sfoca(a,max(.02,gr),.45);sf=skia.Surface(W,H);k=sf.getCanvas();k.clear(0);M=skia.Matrix();M.setPolyToPoly([skia.Point(*p) for p in((0,0),(FW,0),(FW,FH),(0,FH))],[skia.Point(*p) for p in P]);k.save();k.concat(M)
    if z<4:o=P_(K(0,0,0,int(150*q)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,30));k.drawRect(skia.Rect.MakeXYWH(10,26,FW-20,FH-10),o)
    le=ease(tSc+.1,fin("chi l'ha")+.5,t);foto_dis(k,t,le)
    if z<6:k.drawRoundRect(skia.Rect.MakeWH(FW,FH),14,14,P_(K(8,12,26,int(90*(1-q)+26))))
    # cerchio a pennello attorno al guinzaglio
    t0,t1=ini('E in mano')+.75,tMs-.10
    if t0<t<t1+.3:
        p=rush(t0,t0+.35,t);al=1-ease(t1,t1+.3,t);r=np.random.default_rng(int((t-t0)/.33)%3+3).normal(0,1,40);pa=skia.Path();n=40
        for i in range(int(n*p*1.08)+1):an=-2.5+2*pi*i/n;g=1+.03*sin(an*2+r[1])+.05*i/n;X,Y=FO[0]-.40*FS+52*g*cos(an),FO[1]-.37*FS+150*g*sin(an);pa.moveTo(X,Y) if i==0 else pa.lineTo(X,Y)
        g=P_(ROSSO,9);g.setAlphaf(al);k.drawPath(pa,g)
    k.restore();a=sopra(a,sf)
    if z>5:a=np.clip(a*film.VG**(.55*min(1,(z-5)/5)),0,255).astype(np.uint8)
    return a
# =============== telefono: e' quello riflesso, diventa il mio (F9)
def schermo(k,t):
    sec=t>PHM;P=not sec
    k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,P_(K(8,9,14)));k.drawRoundRect(skia.Rect.MakeXYWH(5,5,UW-10,UH-10),106,106,P_(K(86,94,116),5))
    k.save();k.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(26,26,UW-52,UH-52),88,88),True)
    k.drawRect(skia.Rect.MakeWH(UW,UH),skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,0),skia.Point(0,UH)],[K(20,30,52),K(9,13,25)])))
    k.save();k.clipRect(skia.Rect.MakeLTRB(0,292,UW,UH))
    fumo(k,90,350,800,352,'Non guardare\nla finestra.','22:17',9);fumo(k,90,742,800,352,'Non fidarti\ndi lui.','22:19',9)
    punti(k,90,1160,t,1 if not sec else 0)
    if sec:fumo(k,90,1134,800,352,'È ancora\nin casa.','22:21',t-PHM)
    k.restore()
    k.drawRect(skia.Rect.MakeWH(UW,290),P_(K(26,37,62)));k.drawRect(skia.Rect.MakeXYWH(0,287,UW,3),P_(K(60,78,116)))
    k.save();k.translate(160,178);k.drawCircle(0,0,76,P_(K(58,112,214)));k.scale(260,-260);testa(k,0,0,.2);capelliL(k,0,0,.2);viso(k,0,-.02,.2,0,0,.8,.2,0);k.restore()
    k.drawString('Luca',268,172,fnt(80),P_(K(244,248,255)));k.drawString('sta scrivendo...' if P else NUM,270,232,fnt(46,False),P_(K(120,232,160) if P else K(126,200,255)))
    f=fnt(36);k.drawString('22:14',88,72,f,P_(K(210,220,240)));k.drawRoundRect(skia.Rect.MakeXYWH(842,46,58,28),8,8,P_(K(210,220,240),4));k.drawRect(skia.Rect.MakeXYWH(848,52,18,16),P_(ROSSO))
    k.restore();k.drawRoundRect(skia.Rect.MakeXYWH(410,48,180,34),17,17,P_(K(2,3,6)))
def rett(cx,cy,w,r):
    h=w*UH/UW;c_,s_=cos(radians(r)),sin(radians(r));return [(cx+u*w*c_-v*h*s_,cy+u*w*s_+v*h*c_) for u,v in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]
def pos_tel(t):
    if not PH0-.20<t<PHZ+.64:return None
    f2=ease(PHM-.15,PHM+.35,t);vi=(PHM+.02<t<PHM+.50)*sin(2*pi*26*t);w=mix(880,1060,f2)*(1+.03*max(0,t-PHM));y=mix(930,640,f2)
    if t<PHZ:
        P,_,z=quadfoto(min(t,PH0));z0=14.6*FS*.0865*.124;(x0,y0)=P[0];zz=exp(float(_fp[2](min(t,PH0))));X=x0+LX*zz;Y=y0+(LY+.205*.25*FS-.915*.0865*FS)*zz;q=ease(PH0-.05,PH0+.60,t)
        return rett(mix(X,540+8*vi,q),mix(Y,y,q),exp(mix(log(z0),log(w),q)),1.2*vi),ease(PH0-.20,PH0-.02,t),q
    k=camera(t);X,Y,d=pr(k,(1.72+.10,1.23,1.75));z=.10*k.f/d;q=1-ease(PHZ,PHZ+.62,t)
    if q<=.01:return None
    return rett(mix(X,540,q),mix(Y,y,q),exp(mix(log(z),log(w),q)),6*sin(pi*q)),ease(.01,.10,q),q
def telefono(a,t):
    ps=pos_tel(t)
    if ps is None:return a
    mo,al,gr=ps
    if gr>.02:a=sfoca(a,gr)
    sf=skia.Surface(W,H);k=sf.getCanvas();k.clear(0);M=skia.Matrix();M.setPolyToPoly([skia.Point(*p) for p in((0,0),(UW,0),(UW,UH),(0,UH))],[skia.Point(*p) for p in mo])
    k.save();k.concat(M);g=skia.Paint(AntiAlias=True,Color=K(70,130,220,int(120*al)),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,60));k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,g)
    k.saveLayerAlpha(None,int(255*al));schermo(k,t);k.restore();k.restore();return sopra(a,sf)
# =============== F3: freccia e frase sulla parete fra la finestra e la tenda
def frase(img,t):
    if not tSd-.1<t<tQu+.7:return
    k=camera(t);x=np.linspace(0,1,24);tf=fin('scodinzola')+.10;FR=(('DIETRO',.50,1.02,tDt-.05,BIA),('LA TENDA',.50,1.52,tDt+.28,OROc))
    def f(q):
        p=rush(tf,tf+.5,t);s=int(t/.35)%4
        if p>.02:
            pennello(q,[(.10+2.10*u,.42-.17*sin(pi*u)+.05*u) for u in x],.115,BIA,s,p)
            if p>.9:pennello(q,[(1.92,.20),(2.24,.46)],.10,BIA,s+9);pennello(q,[(2.24,.46),(1.90,.70)],.10,BIA,s+19)
        for tx,z,y,t0,col in FR:
            F=FM(z);x0=1.22-F.measureText(tx)/2
            for i,ch in enumerate(tx):
                u=rush(t0+.03*i,t0+.03*i+.4,t)
                if u>.01:
                    cx=x0+F.measureText(tx[:i])+F.measureText(ch)/2;X=1.22+(cx-1.22)*(1.35-.35*u);q.save();q.translate(X,y);q.scale(.34+.66*u,.34+.66*u);q.translate(-F.measureText(ch)/2,0)
                    o=P_(K(4,8,18,int(200*u)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.03));ds(q,ch,.012,.02,F,o);pp=P_(col);pp.setAlphaf(u);ds(q,ch,0,0,F,pp);q.restore()
    piano_skia(img,k,(4.46,2.52,.02),(2.5,0,0),(0,-1.7,0),f,1.)
# =============== F4: mappa a zone (si guarda verso x-: destra = z-, su = x-)
def zone(img,t):
    if not tCo-.1<t<tAn+.1:return
    k=camera(t);al=1-ease(tOt+.45,tOt+.95,t)
    def z(x0,z0,x1,z1,t0,col,nome,alt,Og,vert=False,via=99):
        if t<t0-.12:return
        p=ease(t0-.12,t0+.63,t);v=ease(via,via+.18,t)
        def f(q):
            w,h=z1-z0,x1-x0;r=skia.Rect.MakeWH(w,h);pa=skia.Path();pa.addRRect(skia.RRect.MakeRectXY(r,.16,.16));g=P_(col if v<.5 else ROSSO);g.setAlphaf(.13*p+.07*v);q.drawPath(pa,g);m=skia.PathMeasure(pa,False);Lg=m.getLength();s=0
            while s<Lg*p:e=skia.Path();m.getSegment(s,min(s+.17,Lg*p),e,True);q.drawPath(e,P_(col if v<.5 else ROSSO,.065));s+=.29
        piano_skia(img,k,(x0,.03,z1),(0,0,z0-z1),(x1-x0,0,0),f,al)
        F=FM(alt);tot=F.measureText(nome)
        def g(q):
            x=0
            for i,ch in enumerate(nome):
                u=rush(t0+.03*i,t0+.03*i+.35,t);wd=F.measureText(ch)
                if u>.01:q.save();q.translate(x+wd/2,alt*.95);q.scale(.4+.6*u,.4+.6*u);o=P_(K(0,0,0,170));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.05));ds(q,ch,-wd/2,.03,F,o);pp=P_(col);pp.setAlphaf(u*(1-.35*v));ds(q,ch,-wd/2,0,F,pp);q.restore()
                x+=wd
            if t>via:pennello(q,[(-.12+(tot+.24)*u,alt*.60+.05*sin(5*u)) for u in np.linspace(0,1,14)],alt*.16,ROSSO,5,rush(via,via+.22,t))
        piano_skia(img,k,Og,(-max(.5,tot),0,0) if vert else (0,0,-max(.5,tot)),(0,0,-alt*1.2) if vert else (alt*1.2,0,0),g,al)
    z(7.15,.12,12.85,1.70,tCr,BIA,'CORRIDOIO',.86,(12.45,.05,1.42),True,tVu);z(8.62,1.95,12.85,4.9,tCm,OROc,'CAMERA',.66,(10.9,.05,4.80),False,tVu+.16);z(.15,.12,6.85,3.88,tSa,AZZ,'SALONE',.86,(3.55,.05,3.78),False,tVu+.32)
    # Otto ha trovato qualcosa: l'angolo pulsa
    for j in range(4):
        u=t-(tOt-.25+.42*j)
        if 0<u<.8:
            def on(q):
                for m in(0,.16):
                    if u>m:pp=P_(OROc,.08*(1-u/.8)+.01);pp.setAlphaf(max(0,1-u/.8));q.drawCircle(1.4,1.4,.25+1.15*rush(0,.8,u-m),pp)
            piano_skia(img,k,(-.5,.04,4.75),(0,0,-2.8),(2.8,0,0),on,1)
def fotogramma(t):
    a=quadro(t);frase(a,t);zone(a,t);a=foto(a,t);a=telefono(a,t);sf=skia.Surface(W,H);sf.getCanvas().clear(0);mipiace(sf,t);aggancio(sf,t);titolo(sf,t);sottotitoli(sf,t);return sopra(a,sf)
