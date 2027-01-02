from film import *
import film
OROc,AZZ,BIA,ROSSO=K(255,196,84),K(110,196,255),K(244,244,248),K(255,62,58)
fnt=lambda z,b=True:skia.Font(TF if b else TF7,z)
def molla(u):return 0 if u<=0 else 1-exp(-9*u)*cos(13*u)
# =============== telefono
UW,UH=1000,1760
tSt=ini('Stesso numero');tSn=ini('Stesso nome');tMa=ini('Ma la');tEq=ini('è quella');tDom=ini('Domani');tMel=ini('me lo')
def fuoco(u,v,w,sx=540,sy=900):return sx-(u-UW/2)*w/UW,sy-(v-UH/2)*w/UW,w
A_=[(0,)+(540,960,1000),(tMel-.35,)+(540,968,985),(tMel+.75,540,345,318),(tDom-.25,540,340,328),(tDom+.30,)+fuoco(500,455,1420,540,640),(tSt-.25,)+fuoco(500,440,1440,540,620),(tSt+.30,)+fuoco(540,175,1300,540,480),(tMa-.10,)+fuoco(540,170,1340,540,480),(tMa+.45,)+fuoco(500,455,1380,540,640),(tDice-.15,)+fuoco(500,458,1480,540,640),(tDice+.50,)+fuoco(470,760,1120,540,800),(tApri-.12,)+fuoco(470,760,1160,540,800)]
_a=np.array(A_);_pa=[PC(_a[:,0],_a[:,1]),PC(_a[:,0],_a[:,2]),PC(_a[:,0],np.log(_a[:,3]))]
def mano(t):
    k=camera(t);x,y,d=pr(k,(1.75,.78,1.0));return x,y,(.13*k.f/d if d>.2 else 0)
def pos_tel(t):
    """cx,cy,w,rot  oppure None"""
    if t<tApri+.75:
        u=min(t,tApri-.12);x,y,w=[float(s(u)) for s in _pa];w=exp(w);r=-5*ease(tMel-.3,tMel+.6,t)*(1-ease(tDom-.2,tDom+.3,t));q=ease(tApri-.12,tApri+.55,t)
        if q>0:
            X,Y,Z=mano(t)
            if Z<=0 or t>tApri+.6:return None
            x,y,w=mix(x,X,q),mix(y,Y,q),exp(mix(log(w),log(Z),q));r=-10*sin(pi*q)
        return x,y,w,r
    if t<tTel+.1:return None
    a=ease(tTel+.1,tHa-.25,t);b=ease(tHa-.25,tHa+.25,t);f1=(540,930,900);f2=fuoco(470,1130,1100,540,1000);x,y,w=[mix(p,q,b) for p,q in zip(f1,f2)];w*=1+.03*(t-tHa)
    q=ease(tHa+1.35,tEra+.45,t);p=ease(tE-.25,DUR-.35,t)
    if q<=0:return x,y,w,0
    X,Y,Z=mano(t);Z=max(Z,8);x,y,w=mix(x,X,q),mix(y,Y,q),exp(mix(log(w),log(Z),q));r=8*sin(pi*q)
    if p>0:
        x,y,w=mix(X,540,p),mix(Y,960,p),exp(mix(log(Z),log(1000),p));r=-4*sin(pi*p)
    elif q>=1:return None
    return x,y,w,r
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
def schermo(k,t):
    k.drawRoundRect(skia.Rect.MakeWH(UW,UH),110,110,P_(K(8,9,14)));k.drawRoundRect(skia.Rect.MakeXYWH(5,5,UW-10,UH-10),106,106,P_(K(86,94,116),5))
    k.save();k.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(26,26,UW-52,UH-52),88,88),True)
    p=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,0),skia.Point(0,UH)],[K(20,30,52),K(9,13,25)]));k.drawRect(skia.Rect.MakeWH(UW,UH),p)
    sec=t>tTel-.5
    # messaggi
    k.save();k.clipRect(skia.Rect.MakeLTRB(0,292,UW,UH))
    fin_=ease(tE+.1,DUR-.5,t);k.translate(0,-1070*fin_)
    def chip(y,hl=0):
        f=fnt(62);w=f.measureText('DOMANI');g=P_(K(255,176,60));k.drawRoundRect(skia.Rect.MakeXYWH(500-w/2-48,y-58,w+96,112),56,56,g);k.drawString('DOMANI',500-w/2,y+21,f,P_(K(30,18,4)))
    chip(455)
    if not sec:
        fumo(k,90,620,760,250,'Apri la porta','22:14',t-.42);punti(k,90,620,t,1-ease(.34,.44,t))
    else:
        fumo(k,90,620,760,250,'Apri la porta','22:14',9);punti(k,90,960,t,ease(tTel+.45,tTel+.6,t)*(1-ease(tHa-.12,tHa-.02,t)));fumo(k,90,960,800,352,'Ha sbagliato\nil cane.','22:16',t-tHa+.04)
        k.translate(0,1070);k.saveLayerAlpha(None,int(255*ease(tE,tE+.25,t)));chip(455);k.restore();punti(k,90,620,t,ease(tE+.1,tE+.5,t))
    k.restore()
    # testata
    k.drawRect(skia.Rect.MakeWH(UW,290),P_(K(26,37,62)));k.drawRect(skia.Rect.MakeXYWH(0,287,UW,3),P_(K(60,78,116)))
    k.save();k.translate(160,178);k.drawCircle(0,0,76,P_(K(58,112,214)));k.scale(260,-260);testa(k,0,0,.2);capelliL(k,0,0,.2);viso(k,0,-.02,.2,0,0,.8,.2,0);k.restore()
    k.drawString('Luca',268,172,fnt(80),P_(K(244,248,255)));k.drawString('il tuo numero',270,232,fnt(46,False),P_(K(126,200,255)))
    f=fnt(36);k.drawString('22:14',88,72,f,P_(K(210,220,240)));k.drawRoundRect(skia.Rect.MakeXYWH(842,46,58,28),8,8,P_(K(210,220,240),4));k.drawRect(skia.Rect.MakeXYWH(848,52,18,16),P_(ROSSO))
    k.restore();k.drawRoundRect(skia.Rect.MakeXYWH(410,48,180,34),17,17,P_(K(2,3,6)))
    anello(k,500,455,250,98,tDom,t,tSt-.3);anello(k,440,218,200,48,tSt+.02,t,tSn-.1);anello(k,362,145,136,66,tSn+.02,t,tMa-.1);anello(k,500,455,255,100,tEq,t,tDice-.1)
def telefono(a,t):
    ps=pos_tel(t);mo=None
    if tTel-.28<t<=tTel+.1 or (ps and tTel+.1<t<tTel+.55):   # la porta di Giulia diventa lo schermo
        k=camera(t);y=GD[2];C=[pr(k,p)[:2] for p in((11.9,y,1.73),(11.0,y,1.73),(11.0,0,1.73),(11.9,0,1.73))]
        q=ease(tTel-.05,tTel+.55,t);x0,y0,w0=540,930,900;h0=w0*UH/UW;B=[(x0-w0/2,y0-h0/2),(x0+w0/2,y0-h0/2),(x0+w0/2,y0+h0/2),(x0-w0/2,y0+h0/2)]
        mo=[(mix(p[0],r[0],q),mix(p[1],r[1],q)) for p,r in zip(C,B)];al=ease(tTel-.28,tTel+.06,t);gr=q
    elif ps is None:return a
    else:
        x,y,w,r=ps;h=w*UH/UW;c_,s_=cos(radians(r)),sin(radians(r));mo=[(x+u*w*c_-v*h*s_,y+u*w*s_+v*h*c_) for u,v in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))];al=1.;gr=ease(150,700,w)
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
        for r,(tx,z,y,t0,col) in enumerate((('APRI',.50,1.12,tApri-.05,BIA),('LA PORTA',.50,1.62,tApri+.28,OROc))):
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
    z(9.45,1.95,12.85,4.9,tG,OROc,'GIULIA',.74,10.72,1.98);z(3.1,.12,4.45,1.22,tO,BIA,'OTTO',.60,5.15,.12);z(.45,.12,3.0,2.9,tIo,AZZ,'IO',1.05,2.2,1.45)
    if t>tV-.05:
        def num(q):
            F=FM(.74);tx='22:14';s=.5+.5*rush(tV-.05,tV+.35,t);a=ease(tV-.05,tV+.2,t);q.translate(1.05,.75);q.scale(s,s)
            g=P_(K(255,40,40,int(170*a)));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.12));ds(q,tx,-F.measureText(tx)/2,0,F,g);ds(q,tx,-F.measureText(tx)/2,0,F,P_(K(255,92,84,int(255*a))))
        piano_skia(img,k,(7.3,.03,4.22),(0,0,2.1),(-1.0,0,0),num,al)
    for j in range(3):        # i colpi alla porta
        u=t-(tToc+.30*j)
        if 0<u<.75:
            def on(q):
                for m in(0,.16):
                    if u>m:pp=P_(ROSSO,.07*(1-u/.75)+.01);pp.setAlphaf(max(0,1-(u)/.75));q.drawCircle(1.5,1.5,.25+1.25*rush(0,.75,u-m),pp)
            piano_skia(img,k,(14.6,.04,-.6),(0,0,3),(-3,0,0),on,al)
    if t>tQ-.05:z(13.25,-.85,16.8,2.65,tQ,ROSSO,'QUALCUNO',.60,15.3,-.80,.16,2.61)
def titolo(sf,t):
    a=ease(tCasa+.5,tCasa+.9,t)*(1-ease(tNon-.25,tNon+.1,t))
    if a<=0:return
    k=sf.getCanvas()
    for s,z,y,col in(('12 MESSAGGI',74,188,BIA),('DAL FUTURO',74,262,BIA),('EPISODIO 1',40,322,OROc)):
        f=fnt(z);x=540-f.measureText(s)/2+30*(1-a);o=P_(K(0,0,0,int(220*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,12));k.drawString(s,x,y+4,f,o);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
# =============== sottotitoli: parola per parola, a gruppi
def _gruppi():
    g=[];cur=[]
    def chiudi():
        nonlocal cur
        if cur:g.append(cur);cur=[]
    for a,b,w,_,_ in VO:
        L=[sum(ch.isalpha() for ch in x)+1 for x in w];T=a
        for x,l in zip(w,L):
            if x=='apri':chiudi()
            cur.append((T,x));T+=(b-a)*l/sum(L)
            n=sum(len(q)+1 for _,q in cur)
            if x[-1] in '.!?' and not(x.endswith('...') and n<16) or n>24 and x[-1] in ',:' or n>30:chiudi()
    chiudi();g.append([(GIU+.02,'Nessuno.')]);g.append([(GIU+1.62,'Torna'),(GIU+1.95,'a'),(GIU+2.05,'dormire.')]);g.sort(key=lambda v:v[0][0]);return g
GR=_gruppi()
def sottotitoli(sf,t):
    for i,g in enumerate(GR):
        a,z=g[0][0]-.05,(GR[i+1][0][0]-.05 if i+1<len(GR) else DUR);z=min(z,g[-1][0]+1.5,DUR-.10)
        if not a<=t<z:continue
        s=' '.join(x for _,x in g)
        if 'porta!' in s and 'Dice' not in s or s.startswith(('apri','Ha sbagliato')):return
        k=sf.getCanvas();F=fnt(64);R=[];cur=[]
        for T,x in g:
            if cur and F.measureText(' '.join(q for _,q in cur)+' '+x)>860:R.append(cur);cur=[]
            cur.append((T,x))
        R.append(cur);gi=abs(g[0][0]-GIU)<2.3 and g[0][0]>=GIU;y=1478-(len(R)-1)*38
        for r in R:
            x=540-F.measureText(' '.join(q for _,q in r))/2
            for T,q in r:
                if t>=T-.05:
                    u=rush(T-.05,T+.12,t);p=P_(K(4,6,14),15);p.setAlphaf(u*.92);k.drawString(q,x,y+14*(1-u),F,p);p=P_(OROc if gi else skia.ColorWHITE);p.setAlphaf(u);k.drawString(q,x,y+14*(1-u),F,p)
                x+=F.measureText(q+' ')
            y+=78
        return
def fotogramma(t):
    a=quadro(t);frase(a,t);zone(a,t);a=telefono(a,t)
    sf=skia.Surface(W,H);sf.getCanvas().clear(0);titolo(sf,t);sottotitoli(sf,t);a=sopra(a,sf)
    return a
