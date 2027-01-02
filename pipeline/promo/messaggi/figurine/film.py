import sys
from motore import *
from motore import _x,_y
from persone import *
import motore
from tempi import V as VO,DUR,N,ini,fin,GIU,W0,BU
from scipy.interpolate import PchipInterpolator as PC
from functools import lru_cache
def ease(a,b,t):p=min(1,max(0,(t-a)/(b-a)));return p*p*(3-2*p)
def rush(a,b,t):return 1-(1-min(1,max(0,(t-a)/(b-a))))**3
def mix(a,b,p):return a+(b-a)*p
# ---- momenti
tDice=ini('Dice solo');tApri=ini('apri la porta');tCasa=ini('In casa');tG=ini('Mia sorella');tO=ini('Otto');tIo=ini('E io');tNon=ini('Non aspettiamo');tV=ini('Ventidue')
tToc=fin('Ventidue')+.30;tQ=ini('Qualcuno');tMi=ini('Mi avvicino');tMan=ini('La maniglia');tAbb=ini('si abbassa');tAll=ini('Allungo');tMor=ini('e Otto')+.30;tNL=ini('Non l');tChi=ini('Chi');tSp=ini('Dallo');tSta=ini('Sta rien');tFer=ini('Poi si');tFis=ini('e mi');tTel=ini('Il telefono');tHa=ini('Ha sba');tEra=ini('La porta era');tCome=ini('Come fa');tBu=ini('Bussano');tTu=ini('Tu...');tAp=ini('Apro...');tON=ini('o non');tFO=fin('o non');tUn=ini('Un altro');tNo=ini('Non guardare');tLa=W0+1.78
tChiude=GIU+2.45
S0=(1.75,1.28,3.55);YF=360-3
#    t, x,y,z, yaw,pitch,roll, f
CAM=[(0,10.9,1.40,.92,-270,1,0,1130),(1.3,11.2,1.38,.91,-270,1,0,1180),(2.50,11.3,1.38,.91,-269.9,1,0,1200),(3.20,1.75,1.30,3.64,-3.2,11.6,0,2200),(4.9,1.75,1.30,3.58,-3,11.6,0,2250),(ini('non ho'),1.78,1.20,3.10,-2,4.5,-1.5,1300),(tDice-.15,1.81,1.22,2.95,-1.2,4.5,0,1300),(tDice+.5,2.02,1.28,3.20,1,4,0,1300),
 (tApri+.35,4.02,1.50,3.55,16,0,1,1300),(tApri+1.25,4.42,1.55,3.52,20,0,0,1300),(tCasa-.15,4.46,1.60,3.52,21.3,0,0,1300),
 (tCasa+1.0,3.5,10.7,2.05,87,64,0,1300),(tG+.5,1.9,12.2,2.05,88.5,65,0,1300),(tIo,1.95,12.0,2.03,89.3,65,0,1320),(tNon+.3,2.3,11.6,2.3,89.7,65,-1,1330),(tV+.3,3.4,11.0,2.85,89.9,65,-2.5,1330),(tToc-.1,4.5,10.1,2.75,90,65,-4,1340),(tQ+.30,6.0,8.9,1.5,90.1,65.5,-4,1340),
 (tMi-.02,7.35,1.42,.93,90.3,3,0,1560),(tMi+.30,7.75,1.36,.94,90.4,2.5,0,1440),(tMan-.02,10.05,1.28,.97,90.6,2,-2,735),(tMan+.22,10.55,1.22,.93,90.7,2.5,-2,820),(tMan+.72,11.50,1.14,.66,91,3.5,-2.5,1300),(tAbb+.15,11.62,1.125,.63,91.1,3.2,-4,1340),(tAbb+1.0,11.92,1.10,.60,91.3,2.5,-7,1420),
 (tAll+.35,11.40,1.08,.62,91.5,3.5,-7,1300),(tMor-.05,11.33,1.075,.62,91.6,3.6,-7.5,1310),(tMor+.11,11.16,1.01,.68,91.8,8,6,1180),(tMor+.60,10.62,.90,.83,92,6,2.5,1300),(tNL+.1,10.38,.80,.88,92.1,2,1.5,1300),(tNL+1.0,10.26,.84,.90,92.2,1,0,1300),
 (tChi-.05,10.22,1.02,.90,92.25,1,-1,1300),(tChi+.40,10.45,1.28,.90,92.3,.5,-2,1300),(tChi+.85,11.45,1.49,.90,92.35,0,-3,1260),(tSp-.10,12.70,1.55,.90,92.4,0,0,1300),(tFis+.80,12.68,1.55,.90,92.6,0,0,1300),(tFis+1.14,11.75,1.42,.42,106,1,2,1250),
 (GIU+.02,11.66,1.26,-1.08,177,2,0,1300),(GIU+1.2,11.58,1.12,-.82,179.4,.5,-1.5,1330),(tChiude,11.50,1.02,-.55,181,-.5,-3,1360),(tChiude+.5,11.47,1.02,-.45,182,-.3,-3,1360),
 (tHa+.3,10.4,.92,.9,250,1,2,1300),(tHa+1.5,9.0,.90,.95,264,1,4,1300),(tEra+.55,7.25,.94,1.08,271,1.5,3.5,1300),(tCome+.5,4.9,1.08,2.05,294,2.5,2,1300),(tBu-.1,3.95,1.18,2.55,307,3,1,1300),(tTu+.1,3.42,1.24,2.82,317.5,3.5,-1,1300),(tFO+.2,3.22,1.25,2.72,320.5,3.5,-3,1330),(tUn-.45,3.10,1.26,2.60,322.5,3.5,-4.5,1390),
 (tNo,3.30,1.30,2.75,327,3,-2,1300),(W0-.05,3.55,1.40,2.80,333,2,0,1300),(W0+.90,3.98,1.55,2.62,350,1.5,3,1300),(tLa-.06,3.86,1.60,2.22,353,1,5,1350),(tLa+.12,3.80,1.62,1.74,353.6,.5,8,1450),(DUR-.72,3.76,1.62,1.52,354.2,.5,6,1500),(DUR-.44,10.9,1.40,.92,449.9,1,0,1125),(DUR,10.9,1.40,.92,450,1,0,1130)]
_k=np.array(CAM,float);_k[:,7]=np.log(_k[:,7]);_HZ=120;_M=int(round(DUR*_HZ))
def _percorso():
    """un solo percorso, ammorbidito per intero; morbido ovunque, secco solo nel morso"""
    from scipy.ndimage import gaussian_filter1d as gf
    a,b=_k[-12:-1].copy(),_k[1:10].copy();a[:,0]-=DUR;a[:,4]-=720;b[:,0]+=DUR;b[:,4]+=720
    K=np.vstack([a,_k,b]);tt=(np.arange(-4*_HZ,_M+4*_HZ))/_HZ;P=np.stack([PC(K[:,0],K[:,i])(tt) for i in range(1,8)],1)
    A=gf(P,.20*_HZ,axis=0);B=gf(P,.035*_HZ,axis=0);w=np.zeros(len(tt))
    for c0,r in((2.85,.45),(DUR-.58,.28),(tMor+.02,.22),(tSp-.12,.16),(tFis+.78,.10),(tLa+.03,.14)):w=np.maximum(w,np.clip(1.6-np.abs(tt-c0)/r,0,1))
    w=w*w*(3-2*w);P=A*(1-w[:,None])+B*w[:,None];P[:,3]=np.maximum.accumulate(P[:,3]);return tt,P
_tt,_PP=_percorso()
PUGNI=(.04,.34,.64)
def PORTA(t):return float(t<2.9 or t>DUR-.58)      # la porta dell'apertura
def tens(t):       # quanto trema la mano: sale con la paura, si blocca prima del colpo
    v=np.interp(t,[0,3,tCasa,tV,tMi,tMan,tAbb,tAbb+1,tAll+.2,tMor-.35,tMor,tMor+.1,tNL+.5,tChi,tSp,GIU,tChiude,tHa,tEra,tBu,tTu,tFO,tUn,tNo,W0,tLa-.5,tLa,tLa+.1,DUR-.6,DUR],[1,1,1,1.2,1.4,1.8,2.2,2.6,1.6,.15,.1,3.2,1.4,1.6,1,1,1.3,1,1.6,1.7,1,.6,1.2,1.6,1,.15,.1,3,1,1]);return v
def camera(t):
    x,y,z,a,p,r,f=[np.interp(t,_tt,_PP[:,i]) for i in range(7)];h=(.0075 if y<2.6 else .03)*tens(t)
    w=2*pi/DUR;x+=h*.6*sin(w*19*t);y+=h*(sin(w*27*t)+.4*sin(w*71*t));z+=h*(.8*sin(w*23*t)+.3*sin(w*59*t))*(y<2.6)
    sc=0
    if tMor<t<tMor+.9:sc=.07*exp(-4.5*(t-tMor))*sin(62*(t-tMor))
    for j in range(3):
        u=t-PUGNI[j]
        if 0<u<.35:sc+=.085*exp(-12*u)*sin(58*u)
    for j in range(3):
        u=t-(tToc+.30*j)
        if 0<u<.3:sc+=.055*exp(-14*u)*sin(60*u)
    for j in range(3):
        u=t-(BU+.30*j)
        if 0<u<.3:sc+=.045*exp(-14*u)*sin(60*u)
    if tLa<t<tLa+.8:sc+=.05*exp(-5*(t-tLa))*sin(66*(t-tLa))
    return cam(x+sc*.3,y+sc,z,a,p,r+.35*tens(t)*sin(w*33*t)+sc*22,exp(f))
def lampo(t):
    L=0
    for s,f in((.02,.9),(tApri+.1,.8),(tChi+.05,1.),(tLa,1.5)):
        u=t-s
        if 0<=u<.7:L+=f*(exp(-16*u)+.7*exp(-abs(u-.2)*22))
    return L
def luci(t):
    l=lampo(t);al=ease(tCasa+.1,tCasa+.9,t)*(1-ease(tQ+.7,tMi+.1,t))      # vista dall'alto: un po' piu' chiara
    lam=.50+.03*sin(7*t)
    u=t-tToc                                      # ai colpi la lampada muore
    if t>tToc-.02:lam*=max(0,(1-ease(.55,.60,u))*(.55+.45*(sin(55*u)>0)))if u<.6 else 0
    lam=max(lam,.5*ease(tEra,tCome+1,t)) if t>tTel else lam
    if t>W0-.2:lam*=max(ease(DUR-.5,DUR-.08,t),(1-ease(W0-.05,W0+.02,t))if t<W0+.1 or not W0+.1<t<W0+.17 else .7)
    pia=ease(tV+.1,tV+.16,t)*(.75+.25*(sin(60*t)>-.2 if t<tV+.6 else 1));pia*=1-.97*ease(tTel-.2,tTel+.1,t)
    g=porta_g(t);giu=.70*g if t>tChi else .62*al
    spi=ease(tSp-.35,tSp-.25,t)*(1-ease(tFis+1.0,tFis+1.2,t))
    pia=max(pia,.95*PORTA(t));al=max(al,.34*PORTA(t));l+=.30*sum(exp(-9*(t-p)) for p in PUGNI if 0<=t-p<.6)
    return np.array([.72,.95,.74,1.,1.05,.58,1.])*np.array([.15+.24*al+.10*spi+.10*ease(tApri-.2,tApri+.4,t)*(1-ease(tCasa,tCasa+.5,t)),.62+2.6*l,lam,pia*(.55-.10*spi),pia*1.3,giu,.16+.30*al+.14*l]),l
def porta_g(t):return rush(tFis+.95,GIU-.1,t)*(1-ease(tChiude,tChiude+.42,t)) if t>tChi else 0.
# ---- quad al volo
def volante(O,U,V,a,lum,emi=None,alpha=None,n='x'):
    q=O_();q.n=n;q.O,q.U,q.V=[np.array(z,float) for z in(O,U,V)];NN=np.cross(q.V,q.U);q.N=NN/np.linalg.norm(NN);q.two=True;q.emi=emi;q.alpha=alpha;q.h,q.w=a.shape[:2];q.a=a;q.L=np.broadcast_to(np.array(lum,'f'),(2,2,len(LUCI))).copy();return q
@lru_cache(None)
def anta():
    from mondo import porta as pp;return (np.clip(pp(615,270,(128,138,152),300),0,255)/255).astype('f')
def piano_skia(img,k,O,U,V,f,al=1.):
    """disegna vettori su un piano del mondo. coordinate 0..|U| , 0..|V| in metri"""
    O,U,V=[np.array(z,float) for z in(O,U,V)];lu,lv=np.linalg.norm(U),np.linalg.norm(V)
    if min((k.M@(O+a*U+b*V-k.p))[2] for a in(0,1) for b in(0,1))<.06:return
    M=omo(k,O,U/lu,V/lv);s=skia.Surface(W,H);q=s.getCanvas();q.clear(0);q.concat(skia.Matrix(list((M/M[2,2]).flatten())));f(q);a=s.toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
    m=a[:,:,3:]/255.*al;yy=np.where(m.max((1,2))>0)[0]
    if len(yy)==0:return
    r=slice(yy[0],yy[-1]+1);img[r]=np.clip(img[r]*(1-m[r])+a[r][:,:,:3]*m[r],0,255).astype(np.uint8)
TF=skia.Typeface.MakeFromFile('m900.ttf');TF7=skia.Typeface.MakeFromFile('m700.ttf')
def maniglia(img,k,t,lu):
    r=ease(tAbb,tAbb+.95,t)*(1-ease(tMor+.05,tMor+.25,t))*34+1.6*sin(50*t)*(tAbb<t<tAbb+1);b=lu
    def f(q):
        g=lambda *v:K(*[int(min(255,z*b)) for z in v])
        q.drawRoundRect(skia.Rect.MakeLTRB(.0,.0,.075,.27),.02,.02,P_(g(10,11,16),.012));q.drawRoundRect(skia.Rect.MakeLTRB(.0,.0,.075,.27),.02,.02,P_(g(118,108,86)));q.drawRoundRect(skia.Rect.MakeLTRB(.008,.008,.067,.262),.014,.014,P_(g(150,138,108)))
        q.drawCircle(.0375,.19,.011,P_(g(12,12,16)));q.drawRect(skia.Rect.MakeLTRB(.033,.19,.042,.218),P_(g(12,12,16)))
        q.save();q.translate(.0375,.075);q.rotate(r);q.drawLine(0,.012,.155,.016,P_(K(0,0,0,110),.038));q.drawLine(0,0,.155,0,P_(g(14,14,20),.040));q.drawLine(0,0,.155,0,P_(g(186,172,136),.028));q.drawLine(0,-.006,.15,-.006,P_(g(246,236,206),.006));q.drawCircle(0,0,.024,P_(g(14,14,20)));q.drawCircle(0,0,.018,P_(g(196,182,146)));q.restore()
    piano_skia(img,k,(12.905,1.13,.515),(0,0,.25),(0,-.27,0),f)
def spioncino(img,k,lu):
    def f(q):q.drawCircle(.05,.05,.030,P_(K(20,18,14)));q.drawCircle(.05,.05,.026,P_(K(int(190*lu),int(172*lu),int(120*lu))));q.drawCircle(.05,.05,.017,P_(K(8,10,10)));q.drawCircle(.05,.05,.013,P_(K(150,210,180)))
    piano_skia(img,k,(12.904,1.60,.85),(0,0,.1),(0,-.1,0),f)
def luca_luce(t):return None
SEDUTO=(1.75,0,.98)
_LX=PC([tQ,tMi-.30,tMi+.35,tMan+.25],[3.5,8.6,9.75,11.35])
def veloce(t):
    a,b=camera(t),camera(t+1/30);P=a.p+a.M[2]*2.2;q=[pr(b,P+a.M[0]*u) for u in(-.3,.3)];p=[pr(a,P+a.M[0]*u) for u in(-.3,.3)];return max(hypot(q[i][0]-p[i][0],q[i][1]-p[i][1]) for i in(0,1))
def quadro(t):
    v=veloce(t);n=1
    if tSp-.05<t<tFis+.8:n=7 if tFis-.06<t<tFis+.16 else 1
    elif v>26:n=min(9,4+int(v/16))
    if n==1:return quadro1(t)
    s=0
    for i in range(n):s=s+quadro1(t+(i/n-.5)*.55/30).astype('f')
    return (s/n).astype(np.uint8)
def quadro1(t):
    """il mondo senza telefono e scritte; gia' con la resa finale"""
    sp=ease(tSp-.42,tSp-.05,t)*(1-ease(tFis+.58,tFis+.90,t))      # spioncino
    a=None
    if sp<1:a=mondo(t,camera(t))
    if sp>0:
        v=ease(tFer+.25,tFis-.06,t);z=rush(tFis-.05,tFis+.17,t);l=ease(tFis+.1,tFis+1.1,t);u=max(0,t-tFis);sc=(.05*exp(-7*u)*sin(75*u) if u>0 else 0)
        cx=13.12+.30*ease(tSp,tFer,t)+.75*v+.45*z+.10*l;ff=exp(mix(mix(log(900),log(690),v),log(1750),z))
        k2=cam(cx,1.55+sc*.25+.004*sin(t*3.1),.9-.02*z,90,0,-1.5*sin(t*.9)-5*v+10*z+sc*30,ff)
        b=mondo(t,k2,True);b=c.remap(b,_bx,_by,c.INTER_LINEAR,borderMode=c.BORDER_REFLECT_101)
        R=10+560*sp**1.6;px,py,_=pr(camera(t),(12.904,1.55,.9));px,py=mix(px,540,sp**2),mix(py,960,sp**2);d=np.hypot(_x-px,_y-py);m=np.clip((R-d)/5,0,1)[:,:,None];om=np.clip(1-(d/R)**7*.9,0,1)[:,:,None]
        nero=max(0,min(1,sp*1.7)) ;ann=np.clip(1-np.abs(d-R-14)/14,0,1)[:,:,None]*np.array([70,86,96])*(.5+.5*np.clip((_y-_x+300)/1600,0,1)[:,:,None])
        fo=(a if a is not None else np.zeros((H,W,3)))*(1-nero)+ann*min(1,sp*2)
        a=np.clip(fo*(1-m)+b*om*m,0,255).astype(np.uint8)
    return a
_dx,_dy=(_x-540)/600,(_y-960)/600;_r2=_dx**2+_dy**2;_bx=(540+_dx*600*(.80+.20*np.minimum(_r2,2.4))).astype('f');_by=(960+_dy*600*(.80+.20*np.minimum(_r2,2.4))).astype('f')
def guarda(t):return ease(4.15,4.35,t)*(1-ease(4.95,5.2,t))+ease(tBu+.15,tBu+.5,t)*(1-ease(tUn-.45,tUn-.2,t))      # alza gli occhi verso chi guarda
def parla(t):
    for p in('Tu...','che faresti','Apro...','o non'):
        a,b=ini(p),fin(p)
        if a-.02<t<b+.04:return .25+.6*abs(sin(15*(t-a)))
    return 0
def mondo(t,k,fuori=False):
    u=t-W0;motore.FIG.update(s=min(1,.35*ease(.9,1.3,u)+.65*ease(1.7,1.8,u)) if t>W0 else 0,g=(ease(1.05,1.25,u)*.55+.45*ease(1.9,2.3,u)) if t>W0 else 0)
    w,l=luci(t);alto=k.p[1]>2.6;ex=[]
    g=porta_g(t)
    if not fuori:   # porta di Giulia: si apre verso la sua camera
        a=radians(mix(0,108,g)) if t>tChi else (radians(70) if alto or k.p[1]>2.2 else 0)
        y=GD[2];ex.append(volante((11.02,y,1.80),(.86*cos(a),0,.86*sin(a)),(0,-y+.01,0),anta(),[.10,0,0,0,0,.30*min(1,g+.3) ,.55],n='anta'))
    img,zb=rendi(k,w,t,l,extra=ex)
    fr=.16+.9*l;am=np.array([.34,.27,.22])*(1+2.2*l)
    am=am*(1+.9*ease(1.9,3.4,k.p[1]))
    if not fuori and 11.0<k.p[0]<13 and 60<k.yaw<178 and k.p[1]<2.2 or (not fuori and tMi-.2<t<tSp):
        b=float(np.clip(.30+.25*w[4]+1.2*l,.1,1.2));maniglia(img,k,t,b);spioncino(img,k,b)
    # Otto nella cuccia / Luca sul divano
    av=t>tTel
    if not fuori and (t<tMi+.2 or av):
        ombraterra(img,zb,k,(3.75,.02,.65),.5,.34,.5)
        if t<tMi or t>tEra:metti(img,zb,k,(3.80,.13,.66),otto_cuccia(t,1. if tEra<t<DUR-.4 else 0.),tinta=am*1.15+np.array([.16,.24,.38])*w[2]*.8,ombra=am*.9)
        lp=np.array([.95,.72,.42])*(.55+.1*sin(5*t));la=np.array([.25,.55,1.0])*w[2]
        if t<tQ or av:metti(img,zb,k,SEDUTO,z=max(.3,pr(k,SEDUTO)[2]-.75),f=luca_seduto(t,.62*sin(2*pi*1.9*(t-ini('non ho')))*ease(ini('non ho')-.1,ini('non ho')+.15,t)*(1-ease(ini('non ho')+.9,ini('non ho')+1.25,t)),-.5+.52*guarda(t),1.+.14*(ease(tEra,tEra+.3,t)-ease(DUR-.5,DUR-.2,t)),.8,parla(t),piedi=not BU+.2<t<DUR-.3),tinta=am*.75+la*.55+lp*.16,ombra=am*.75+lp*.17)
    if not fuori and tCasa-.3<t<tMi+.1:   # dall'alto: Giulia in camera
        metti(img,zb,k,(11.2,0,3.3),giulia(t),tinta=np.array([.5,.8,1.25]),ombra=np.array([.4,.6,1.]))
    if not fuori and tQ<t<tSp:      # Luca cammina verso la porta
        q=ease(tMi-.4,tMan+.25,t);x=float(_LX(min(t,tMan+.25)));do=ease(tMor+.05,tMor+.3,t)
        if tMor+.46<t:metti(img,zb,k,(12.35,0,.95),otto_fronte(t,1.,.22+.14*sin(23*t)),tinta=np.array([.52,.50,.48])*(1+1.5*l),ombra=np.array([.30,.27,.24])*(1+1.5*l))
        metti(img,zb,k,(x,0,mix(mix(1.15,.74,ease(4.5,8.5,x)),.30,ease(.15,1,q))-.22*ease(tAll,tAll+.3,t)*(1-ease(tMor+.10,tMor+.50,t))+.10*ease(tMor+.10,tMor+.50,t)),luca_dietro(t,(x-11.35)*1.9 if x<11.34 else 0,0,1 if t>tMor else 0),tinta=am*.75,ombra=am*.58+w[4]*.07)
    if not fuori and (tMi<t<tSp+.3 or tFis+.6<t<GIU):
        if tAll-.05<t<tMor+.5:
            q=rush(tAll-.05,tMor-.02,t);r=ease(tMor+.05,tMor+.42,t);P=(12.34,mix(.62,1.035,q)-.30*r,mix(.12,.50,q)-.42*r)
            metti(img,zb*0,k,P,luca_mano(t,.5),tinta=np.array([.36,.31,.27]),ombra=np.array([.26,.22,.18]),ang=-22+(8*sin(80*t) if t>tMor else 0))
        if tMor-.20<t<=tMor+.46:      # lo stesso cane: morde e ricade davanti alla porta
            q=rush(tMor-.20,tMor,t);r=ease(tMor+.14,tMor+.46,t);P=(mix(12.28,12.35,r),mix(mix(.20,1.03,q),.62,r)+.10*sin(pi*r),mix(mix(1.45,.585,q),.90,r))
            metti(img,zb*0,k,P,otto_morso(mix(mix(1.,.12,ease(tMor-.05,tMor+.02,t)),.25,r)),tinta=np.array([.55,.53,.51]),ombra=np.array([.42,.36,.32])*(1-.25*r),ang=(-14+10*q+6*sin(60*t)*(t>tMor))*(1-r),scala=1-.075*r)
    if fuori:
        gi=ease(tFis-.55,tFis-.02,t);ar=ease(tSp-.2,tSta+.15,t);px_=(mix(15.3,16.35,ar),0,mix(-.35,.9,ar));pz=ar*5*(ar<1);ombraterra(img,zb,k,(px_[0],.02,px_[2]),.45,.35,.6)
        le=ease(tFis+.1,tFis+.5,t)*.92
        metti(img,zb,k,px_,aldo(t,gi,ease(tSta+.2,tSta+.3,t)*(1-ease(tFer-.1,tFer+.05,t)),le,pz),tinta=np.array([.62,.66,.58]),ombra=np.array([.40,.44,.38]))
    if not fuori and t>tFis+.9 and t<tHa+.5:   # Giulia sulla porta
        bo=max(0,sin(13*t))*(GIU<t<GIU+1.04 or GIU+1.58<t<GIU+2.7)
        if g>.03:
            ombraterra(img,zb,k,(11.45,.02,2.02),.42,.2,.6);metti(img,zb,k,(11.45,0,2.02),giulia(t,-.55,-.75,bo*.8,.52),tinta=np.array([.19,.24,.30])*(.4+g),ombra=np.array([.15,.22,.33])*(.4+g))
        metti(img,zb,k,(12.16,0,1.05),otto_fronte(t,.1,0,0),tinta=am*1.05,ombra=am*.8+np.array([.05,.1,.2])*g)
    e=1.15
    a=fine(img,t,e,1.,3.2)
    if tMor<=t<tMor+.3 and not fuori:
        q=exp(-9*(t-tMor));a=np.clip(a*(1-.55*q)+np.array([20,10,215])*.55*q,0,255).astype(np.uint8)
    return a
