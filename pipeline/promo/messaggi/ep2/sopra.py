from film import *
import film
OROc,AZZ,BIA,ROSSO=K(255,196,84),K(110,196,255),K(244,244,248),K(255,62,58)
fnt=lambda z,b=True:skia.Font(TF if b else TF7,z)
def molla(u):return 0 if u<=0 else 1-exp(-9*u)*cos(13*u)

UW,UH=1000,1760;NUM='••• ••• 2214'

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

# =============== telefono
import utili
VE=(tVib-.28,tSal-.50);NO=(tNF-.72,tSl-1.0)       # quando si vede grande
def schermo(k,t):
    sec=t>tDi;P=(t<tSal) or (NO[0]<t<tNF-.16)
    k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,P_(K(8,9,14)));k.drawRoundRect(skia.Rect.MakeXYWH(5,5,UW-10,UH-10),106,106,P_(K(86,94,116),5))
    k.save();k.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(26,26,UW-52,UH-52),88,88),True)
    k.drawRect(skia.Rect.MakeWH(UW,UH),skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,0),skia.Point(0,UH)],[K(20,30,52),K(9,13,25)])))
    k.save();k.clipRect(skia.Rect.MakeLTRB(0,292,UW,UH))
    fumo(k,90,350,800,352,'Ha sbagliato\nil cane.','22:16',9);fumo(k,90,742,800,352,'Non guardare\nla finestra.','22:17',9)
    punti(k,90,1160,t,1 if not sec else 1-ease(tNF-.20,tNF-.10,t))
    if sec:fumo(k,90,1134,800,352,'Non fidarti\ndi lui.','22:19',t-tNF+.14)
    k.restore()
    k.drawRect(skia.Rect.MakeWH(UW,290),P_(K(26,37,62)));k.drawRect(skia.Rect.MakeXYWH(0,287,UW,3),P_(K(60,78,116)))
    k.save();k.translate(160,178);k.drawCircle(0,0,76,P_(K(58,112,214)));k.scale(260,-260);testa(k,0,0,.2);capelliL(k,0,0,.2);viso(k,0,-.02,.2,0,0,.8,.2,0);k.restore()
    k.drawString('Luca',268,172,fnt(80),P_(K(244,248,255)));k.drawString('sta scrivendo...' if P else NUM,270,232,fnt(46,False),P_(K(120,232,160) if P else K(126,200,255)))
    f=fnt(36);k.drawString('22:14',88,72,f,P_(K(210,220,240)));k.drawRoundRect(skia.Rect.MakeXYWH(842,46,58,28),8,8,P_(K(210,220,240),4));k.drawRect(skia.Rect.MakeXYWH(848,52,18,16),P_(ROSSO))
    k.restore();k.drawRoundRect(skia.Rect.MakeXYWH(410,48,180,34),17,17,P_(K(2,3,6)))
    if not sec:anello(k,436,224,205,42,tVib+.45,t,VE[1]-.15)
def rett(cx,cy,w,r):
    h=w*UH/UW;c_,s_=cos(radians(r)),sin(radians(r));return [(cx+u*w*c_-v*h*s_,cy+u*w*s_+v*h*c_) for u,v in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]
def pos_tel(t):
    if VE[0]<t<VE[1]+.55:          # il telefono di Aldo diventa il mio (F9)
        q=ease(VE[0],tVib+.22,t);k=camera(t);X,Y,d=pr(k,(AX-.335,1.14,AZ));z=.10*k.f/d;vi=(tVib+.05<t<tVib+.95)*sin(2*pi*26*t);x,y,w=540+11*vi,930,880*(1+.03*(t-tVib));r=1.2*vi
        b=rush(VE[1],VE[1]+.55,t)**2
        return rett(mix(X,x,q)-420*b,mix(Y,y,q)+2200*b,exp(mix(log(max(z,4)),log(w),q)),r*q-14*b),ease(VE[0],VE[0]+.14,t),q*(1-b)
    if NO[0]<t<NO[1]+.62:          # esce dalla mano di Luca, e ci ritorna
        k=camera(t);X,Y,d=pr(k,(14.95,1.23,1.18));z=.10*k.f/d;q=ease(NO[0],NO[0]+.52,t)*(1-ease(NO[1],NO[1]+.62,t));f2=ease(tNF-.35,tNF+.2,t);w=mix(880,1060,f2)*(1+.03*max(0,t-tNF));vi=(tNF-.12<t<tNF+.35)*sin(2*pi*26*t)
        if q<=.01:return None
        return rett(mix(X,540+8*vi,q),mix(Y,mix(930,640,f2),q),exp(mix(log(z),log(w),q)),6*sin(pi*q)),ease(.01,.10,q),q
    return None
def telefono(a,t):
    ps=pos_tel(t)
    if ps is None:return a
    mo,al,gr=ps
    if gr>.02:
        s=c.resize(a,(W//4,H//4),interpolation=c.INTER_AREA);s=c.GaussianBlur(s,(0,0),.3+7*gr);b=c.resize(s,(W,H),interpolation=c.INTER_LINEAR);m=min(1,gr*2.2);a=np.clip(a*(1-m)+b*m*(1-.30*gr),0,255).astype(np.uint8)
    sf=skia.Surface(W,H);k=sf.getCanvas();k.clear(0);M=skia.Matrix();M.setPolyToPoly([skia.Point(*p) for p in((0,0),(UW,0),(UW,UH),(0,UH))],[skia.Point(*p) for p in mo])
    k.save();k.concat(M);g=skia.Paint(AntiAlias=True,Color=K(70,130,220,int(120*al)),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,60));k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,g)
    k.saveLayerAlpha(None,int(255*al));schermo(k,t);k.restore();k.restore();return sopra(a,sf)
# =============== F3: freccia e frase sulla parete del pianerottolo (u = -x)
def frase(img,t):
    if not tPar-.5<t<tGu+.1:return
    k=camera(t);x=np.linspace(0,1,24);FR=((('PARTONO',.36,.86,tPar-.05,BIA)),('DA CASA MIA!',.36,1.27,tCas-.08,OROc))
    def f(q):
        p=rush(tPar-.28,tPar+.22,t);s=int(t/.35)%4
        if p>.02:
            pennello(q,[(.42+2.35*u,.36-.15*sin(pi*u)+.06*u) for u in x],.115,BIA,s,p)
            if p>.9:pennello(q,[(2.50,.18),(2.80,.42)],.10,BIA,s+9);pennello(q,[(2.80,.42),(2.47,.64)],.10,BIA,s+19)
        for tx,z,y,t0,col in FR:
            F=FM(z);x0=1.65-F.measureText(tx)/2
            for i,ch in enumerate(tx):
                u=rush(t0+.03*i,t0+.03*i+.4,t)
                if u>.01:
                    cx=x0+F.measureText(tx[:i])+F.measureText(ch)/2;X=1.65+(cx-1.65)*(1.35-.35*u);q.save();q.translate(X,y);q.scale(.34+.66*u,.34+.66*u);q.translate(-F.measureText(ch)/2,0)
                    o=P_(K(4,8,18,int(200*u)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.03));ds(q,ch,.012,.02,F,o);pp=P_(col);pp.setAlphaf(u);ds(q,ch,0,0,F,pp);q.restore()
    piano_skia(img,k,(16.45,2.42,2.77),(-3.3,0,0),(0,-1.75,0),f,1.)
# =============== F4: mappa a zone
def zone(img,t):
    if not tDi<t<tApr+.05:return
    k=camera(t);al=1-ease(tApr-.42,tApr-.05,t)
    def z(x0,z0,x1,z1,t0,col,nome,alt,nx,nz,pieno=.13,yy=.03,via=99,giu=0):
        if t<t0-.12:return
        p=ease(t0-.12,t0+.63,t);v=ease(via,via+.30,t)
        def f(q):
            w,h=z1-z0,x1-x0;r=skia.Rect.MakeWH(w,h);pa=skia.Path();pa.addRRect(skia.RRect.MakeRectXY(r,.16,.16));g=P_(col);g.setAlphaf(pieno*p*(1-v));q.drawPath(pa,g);m=skia.PathMeasure(pa,False);Lg=m.getLength();s=0
            while s<Lg*p:e=skia.Path();m.getSegment(s,min(s+.17,Lg*p),e,True);q.drawPath(e,P_(col if v<.5 else ROSSO,.065));s+=.29
        piano_skia(img,k,(x1,yy,z0),(0,0,z1-z0),(x0-x1,0,0),f,al)
        F=FM(alt)
        def g(q):
            x=0
            for i,ch in enumerate(nome):
                u=rush(t0+.04*i,t0+.04*i+.35,t);o_=ease(via+.03*i,via+.03*i+.25,t)
                if u>.01 and o_<1:
                    wd=F.measureText(ch);q.save();q.translate(x+wd/2,alt*.95-.5*o_);q.scale(.4+.6*u,.4+.6*u);o=P_(K(0,0,0,int(170*(1-o_))));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.05));ds(q,ch,-wd/2,.03,F,o);pp=P_(col);pp.setAlphaf(u*(1-o_));ds(q,ch,-wd/2,0,F,pp);q.restore()
                x+=F.measureText(ch)
        piano_skia(img,k,(nx,yy+.02,nz),(0,0,max(.5,F.measureText(nome))),(-alt*1.2,0,0),g,al)
    z(.45,.12,6.6,3.85,tDi+.62,AZZ,'IO',1.15,4.75,1.55);z(9.45,1.95,12.85,4.9,tDi+.85,OROc,'GIULIA',.74,10.72,1.98);z(2.4,-4.65,4.95,-2.85,tMa+.14,BIA,'ALDO',.66,7.0,-4.95,.20,.05,tVia)
    for j in range(3):
        for t1 in(tToc+.3*j,tChi+.02+.24*j):
            u=t-t1
            if 0<u<.75:
                def on(q):
                    for m in(0,.16):
                        if u>m:pp=P_(ROSSO,.07*(1-u/.75)+.01);pp.setAlphaf(max(0,1-(u)/.75));q.drawCircle(1.5,1.5,.25+1.25*rush(0,.75,u-m),pp)
                piano_skia(img,k,(14.6,.04,-.6),(0,0,3),(-3,0,0),on,al)
    if t>tChi-.05:z(13.25,-.85,16.8,2.65,tChi,ROSSO,'CHI?',1.05,15.6,-.42,.16,2.61)
# =============== scritta finale
def mipiace(sf,t):
    z=1-ease(tTor+.05,tTor+.38,t);u=molla(t-tMP)
    if t<tMP or z<=.05 or u<=0:return
    k=sf.getCanvas();k.save();k.translate(540,430);k.scale(u*z,u*z);k.translate(-540,-430);RO=K(255,62,84)
    o=P_(K(0,0,0,165));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,26));R_=skia.Rect.MakeXYWH(70,255,940,330);k.drawRoundRect(R_.makeOffset(0,14),70,70,o);k.drawRoundRect(R_,70,70,P_(K(248,249,252)));k.drawRoundRect(R_.makeInset(6,6),64,64,P_(RO,11))
    tp=tMP+.75;pi_=ease(tp,tp+.10,t);bt=1-.16*sin(pi*min(1,max(0,(t-tp)/.2)))+.11*max(0,sin(2*pi*1.5*(t-tp-.2)))**2*(t>tp+.2)
    k.save();k.translate(228,418);k.scale(1.72*bt,1.72*bt);p=skia.Path();p.moveTo(0,52);p.cubicTo(-88,-8,-58,-66,-22,-56);p.cubicTo(-8,-52,0,-38,0,-30);p.cubicTo(0,-38,8,-52,22,-56);p.cubicTo(58,-66,88,-8,0,52);p.close()
    if pi_>0:k.save();k.clipPath(p,True);k.drawCircle(0,0,90*pi_,P_(RO));k.restore()
    k.drawPath(p,P_(RO,8));k.restore()
    for j in range(8):       # schizzi quando si riempie
        v=(t-tp-.06)/.45
        if 0<v<1:an=j*pi/4+.3;r=95+70*rush(0,1,v);k.drawCircle(228+r*cos(an),418+r*sin(an),9*(1-v),P_(RO if j%2 else OROc))
    f=fnt(68);k.drawString('METTI MI PIACE',358,398,f,P_(K(14,20,38)));g=fnt(66);k.drawString('per la ',358,500,fnt(58,False),P_(K(60,70,96)));k.drawString('PARTE 3',358+fnt(58,False).measureText('per la '),502,g,P_(RO));k.restore()
tMP=tG2+.55
def titolo(sf,t):
    a=ease(tPio+.35,tPio+.7,t)*(1-ease(tVib-.55,tVib-.3,t))
    if a<=0:return
    k=sf.getCanvas()
    for s,z,y,col in(('12 MESSAGGI',74,188,BIA),('DAL FUTURO',74,262,BIA),('EPISODIO 2',44,326,OROc)):
        f=fnt(z);x=540-f.measureText(s)/2+30*(1-a);o=P_(K(0,0,0,int(235*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,14));k.drawString(s,x,y+4,f,o);k.drawString(s,x,y,f,o);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
def _gruppi():
    g=[];cur=[]
    def chiudi():
        nonlocal cur
        if cur:g.append(cur);cur=[]
    for a,b,w,_,_,_ in VO:
        L=[sum(ch.isalpha() for ch in x)+1 for x in w];T=a
        for x,l in zip(w,L):
            if x=='da' or x=='Partono...':chiudi()
            cur.append((T,x));T+=(b-a)*l/sum(L)
            n=sum(len(q)+1 for _,q in cur)
            if x[-1] in '.!?' and not(x.endswith('...') and n<16) or n>24 and x[-1] in ',:' or n>38:chiudi()
    chiudi();g.append([(tAi+.05,'Aiuto!'),(tAi+.92,'Aiuto!'),(tAi+1.62,"C'è"),(tAi+1.85,'qualcuno!')]);g.sort(key=lambda v:v[0][0]);return g
GR=_gruppi()
def sottotitoli(sf,t):
    for i,g in enumerate(GR):
        a,z=g[0][0]-.05,(GR[i+1][0][0]-.05 if i+1<len(GR) else DUR);z=min(z,g[-1][0]+1.5,DUR-.10)
        if not a<=t<z:continue
        s=' '.join(x for _,x in g)
        if s.startswith(('Partono','da casa','Non fidarti')):return
        k=sf.getCanvas();F=fnt(64);R=[];cur=[]
        for T,x in g:
            if cur and F.measureText(' '.join(q for _,q in cur)+' '+x)>860:R.append(cur);cur=[]
            cur.append((T,x))
        R.append(cur);gi=s.startswith('Aiuto');y=1478-(len(R)-1)*38
        for r in R:
            x=540-F.measureText(' '.join(q for _,q in r))/2
            for T,q in r:
                if t>=T-.05:
                    u=rush(T-.05,T+.12,t);p=P_(K(4,6,14),15);p.setAlphaf(u*.92);k.drawString(q,x,y+14*(1-u),F,p);p=P_(OROc if gi else skia.ColorWHITE);p.setAlphaf(u);k.drawString(q,x,y+14*(1-u),F,p)
                x+=F.measureText(q+' ')
            y+=78
        return
def fotogramma(t):
    a=quadro(t);frase(a,t);zone(a,t);a=telefono(a,t);sf=skia.Surface(W,H);sf.getCanvas().clear(0);mipiace(sf,t);titolo(sf,t);sottotitoli(sf,t);return sopra(a,sf)
