import numpy as np,cv2 as c,skia,os
from math import *
c.setNumThreads(1)
W,H=1080,1920;F=1300.
rg=np.random.default_rng(5)
# ---------- geometria: scatole che fanno ombra (x0,y0,z0,x1,y1,z1)
T=.07
WIN=(2.95,1.0,4.25,2.25)      # finestra nel muro di fondo
GD=(11.0,11.9,2.05)           # porta di Giulia nel muro z=1.8
FD=(.45,1.35,2.08)            # porta d'ingresso nel muro x=13
muri=[(7-T,0,1.8,7+T,2.6,4),(7,0,1.8-T,GD[0],2.6,1.8+T),(GD[1],0,1.8-T,13,2.6,1.8+T),(GD[0],GD[2],1.8-T,GD[1],2.6,1.8+T),
 (13-T,0,-1.1,13+T,2.6,.45),(13-T,0,1.35,13+T,2.6,1.9),(13-T,2.08,.45,13+T,2.6,1.35),(8.5-T,0,1.8,8.5+T,2.6,5),(13-T,0,1.8,13+T,2.6,5)]
mob=dict(
 div=(.75,.0,.25,2.75,.42,1.15),schien=(.75,.42,.12,2.75,.95,.38),brs=(.58,0,.2,.78,.62,1.15),brd=(2.72,0,.2,2.92,.62,1.15),
 tav=(4.9,.72,1.5,6.3,.78,2.4),g1=(4.95,0,1.55,5.02,.72,1.62),g2=(6.18,0,1.55,6.25,.72,1.62),g3=(4.95,0,2.28,5.02,.72,2.35),g4=(6.18,0,2.28,6.25,.72,2.35),
 sed=(5.35,.0,2.55,5.8,.45,2.95),seds=(5.35,.45,2.88,5.8,.95,2.95),
 cuccia=(3.35,0,.35,4.2,.13,.95),
 letto=(8.8,0,3.1,10.0,.5,4.9),como=(12.3,0,2.3,12.85,.8,3.1),
 mobile=(7.5,0,.02,8.6,.85,.36))
col=dict(div=(95,62,50),schien=(105,70,56),brs=(85,56,46),brd=(85,56,46),tav=(60,88,128),sed=(50,74,108),seds=(50,74,108),cuccia=(66,52,120),letto=(150,120,120),como=(70,90,120),mobile=(52,70,98))
OCC=np.array(muri+list(mob.values())+[(13-T,0,.45,13+T,2.08,1.35)],float)
def libero(P,Q,aperta=False):
    """True se fra P e Q non c'e' nulla. P,Q: n x 3"""
    D=Q-P;ok=np.ones(len(P),bool);D=np.where(np.abs(D)<1e-7,1e-7,D)
    for b in (OCC[:-1] if aperta else OCC):
        a=(b[:3]-P)/D;z=(b[3:]-P)/D;t0=np.minimum(a,z).max(1);t1=np.maximum(a,z).min(1)
        ok&=~((t0<t1)&(t1>.004)&(t0<.996))
    return ok
LUCI=['amb','luna','lamp','piane','filo','giu','notte','apr']
def luce(P,N):
    n=len(P);r=np.random.default_rng(1);o=np.zeros((n,len(LUCI)),'f');P=P+N*.012
    k=14;ao=np.zeros(n)
    for _ in range(k):
        d=r.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];d=d+N*1.02;d/=np.linalg.norm(d,axis=1)[:,None];ao+=libero(P,P+d*.9)
    o[:,0]=(ao/k)**1.3
    k=10
    for _ in range(k):   # luna dalla finestra
        d=np.array([-.10,.70,-.72])+r.normal(size=3)*.018;cs=np.clip(N@d,0,1);s=P[:,2]/-d[2];X=P+d*s[:,None]
        m=(X[:,0]>WIN[0])&(X[:,0]<WIN[2])&(X[:,1]>WIN[1])&(X[:,1]<WIN[3])&(s>0)&(np.abs(X[:,0]-(WIN[0]+WIN[2])/2)>.035)&(np.abs(X[:,1]-1.66)>.03)
        o[:,1]+=cs*m*np.where(m,libero(P,X),0)/k
    def punto(j,C,rad,k,I,cond=None,ap=False):
        for _ in range(k):
            Q=np.array(C)+r.normal(size=3)*rad;v=Q-P;d2=(v**2).sum(1);cs=np.clip((v*N).sum(1)/np.sqrt(d2),0,1);m=libero(P,np.broadcast_to(Q,P.shape).copy(),ap)
            if cond is not None:m=m&cond
            o[:,j]+=I*cs*m/(d2+.15)/k
    punto(2,(.38,1.62,.55),.06,8,1.6,P[:,0]<13.05)
    punto(3,(15.,2.45,.9),.05,6,2.2,P[:,0]>12.95)
    punto(7,(14.6,2.3,.9),.08,10,4.2,P[:,0]<13.05,True)
    for z in np.linspace(FD[0]+.03,FD[1]-.03,10):   # lama di luce sotto la porta
        v=np.array([12.97,.02,z])-P;d2=(v**2).sum(1);o[:,4]+=.05*(.25+np.clip((v*N).sum(1)/np.sqrt(d2),0,1))/(d2+.012)*(P[:,0]<12.95)*np.where(N[:,1]>.5,1,.35)*(P[:,2]<1.8)/3
    punto(5,(10.3,1.75,3.7),.07,8,3.2)
    punto(6,(9.6,2.3,.9),.25,8,.55,P[:,0]<12.95);punto(6,(2.2,2.3,3.0),.3,8,.75,P[:,0]<12.95)
    return o
# ---------- texture
def rum(h,w,k,a):
    g=np.zeros((h,w),'f')
    for j in k:g+=c.resize(rg.standard_normal((max(2,h//j+2),max(2,w//j+2))).astype('f'),(w,h),interpolation=c.INTER_CUBIC)
    return g[:,:,None]*a
def legno(h,w,base,asse,ppm):
    a=np.zeros((h,w,3),'f');lar=int(.16*ppm)
    for i,y in enumerate(range(0,h,lar)):
        x=-int(rg.integers(0,int(1.3*ppm)))
        while x<w:
            l=int(rg.uniform(.9,1.6)*ppm);t=rg.uniform(.78,1.12);a[y:y+lar,max(0,x):max(0,x+l)]=np.array(base)*t
            a[y:y+lar,max(0,x):max(0,x+2)]*=.5;x+=l
        a[y:y+2]*=.45
    v=c.resize(rg.standard_normal((h//2+1,w//34+2)).astype('f'),(w,h),interpolation=c.INTER_CUBIC);return a*(1+.07*v[:,:,None])+rum(h,w,(3,),2)
def parete(h,w,base,ppm,zocc=True):
    a=np.ones((h,w,3),'f')*np.array(base);x=np.arange(w);a*=(1+.05*((x//int(.11*ppm))%2))[None,:,None];a+=rum(h,w,(90,30),1.7)+rum(h,w,(2,),1.3)
    if zocc:
        z=int(.95*ppm);b=np.array([92,76,62.]);a[h-z:]=b*(1+.03*rg.standard_normal((z,w,1)));
        a[h-z:h-z+int(.05*ppm)]=b*1.5;a[h-z+int(.05*ppm):h-z+int(.06*ppm)]*=.4
        for x0 in range(0,w,int(.62*ppm)):
            p,q=x0+int(.08*ppm),x0+int(.54*ppm);y0,y1=h-z+int(.16*ppm),h-int(.24*ppm)
            c.rectangle(a,(p,y0),(q,y1),(48,40,34),2);c.rectangle(a,(p+3,y0+3),(q+3,y1+3),(122,104,88),1)
        a[h-int(.13*ppm):]=b*1.35;a[h-int(.13*ppm):h-int(.12*ppm)]*=.45
    return a
def porta(h,w,base,ppm,n=''):
    a=np.ones((h,w,3),'f')*np.array(base);v=c.resize(rg.standard_normal((h//60+2,w//2)).astype('f'),(w,h),interpolation=c.INTER_CUBIC);a*=(1+.06*v[:,:,None])
    for y0,y1 in((.08,.42),(.50,.93)):
        for x0,x1 in((.11,.46),(.54,.89)):
            p,q=(int(x0*w),int(y0*h)),(int(x1*w),int(y1*h));s=max(3,int(.016*ppm))
            c.rectangle(a,p,q,tuple(.45*np.array(base)),s);c.rectangle(a,(p[0]+s,p[1]+s),(q[0]+s,q[1]+s),tuple(1.45*np.array(base)),max(1,s//2));c.rectangle(a,(p[0]+3*s,p[1]+3*s),(q[0]-3*s,q[1]-3*s),tuple(1.13*np.array(base)),-1)
    return a
Q=[]
class Q_:pass
def quad(n,O,U,V,ppm,f,two=False,emi=None,lppm=36,alpha=None):
    q=Q_();q.n=n;q.O,q.U,q.V=[np.array(z,float) for z in(O,U,V)];q.w,q.h=[max(2,int(round(np.linalg.norm(z)*ppm))) for z in(U,V)]
    N=np.cross(q.V,q.U);q.N=N/np.linalg.norm(N);q.two=two;q.emi=emi;q.alpha=alpha
    a=f(q.h,q.w) if callable(f) else np.ones((q.h,q.w,3),'f')*np.array(f,'f')+rum(q.h,q.w,(3,20),2.)
    q.a=np.clip(a,0,255).astype('f')/255
    lw,lh=[max(2,int(np.linalg.norm(z)*lppm)) for z in(U,V)];u,v=np.meshgrid((np.arange(lw)+.5)/lw,(np.arange(lh)+.5)/lh)
    P=q.O+u.reshape(-1,1)*q.U+v.reshape(-1,1)*q.V;L=luce(P,np.broadcast_to(q.N,P.shape).copy()).reshape(lh,lw,-1)
    q.L=np.stack([c.GaussianBlur(L[:,:,i],(0,0),.8) for i in range(L.shape[2])],2);Q.append(q);return q
def scatola(n,b,cl,ppm=60):
    x0,y0,z0,x1,y1,z1=b;k=lambda s:tuple(s*np.array(cl,float))
    quad(n,(x0,y1,z0),(x1-x0,0,0),(0,0,z1-z0),ppm,k(1.1));quad(n,(x0,y1,z1),(x1-x0,0,0),(0,y0-y1,0),ppm,k(1))
    quad(n,(x0,y1,z0),(0,0,z1-z0),(0,y0-y1,0),ppm,k(.9));quad(n,(x1,y1,z1),(0,0,z0-z1),(0,y0-y1,0),ppm,k(.9))
    quad(n,(x1,y1,z0),(x0-x1,0,0),(0,y0-y1,0),ppm,k(.9))
def testo(h,w,f,base):
    s=skia.Surface(w,h);k=s.getCanvas();k.clear(skia.Color(*base));f(k,w,h);return s.toarray()[:,:,:3].astype('f')
FN=lambda z,w=900:skia.Font(skia.Typeface.MakeFromFile('m%d.ttf'%w),z)
def cal(k,w,h):
    p=skia.Paint(AntiAlias=True,Color=skia.Color(170,40,40));k.drawRect(skia.Rect(0,0,w,h*.24),p);p.setColor(skia.ColorWHITE);f=FN(h*.13);t='GENNAIO';k.drawString(t,(w-f.measureText(t))/2,h*.17,f,p)
    p.setColor(skia.Color(60,60,66));f=FN(h*.075,700)
    for i in range(31):k.drawString(str(i+1),w*(.07+.13*((i+3)%7)),h*(.36+.125*((i+3)//7)),f,p)
    p.setColor(skia.Color(190,30,30));p.setStyle(skia.Paint.kStroke_Style);p.setStrokeWidth(h*.016);k.drawCircle(w*(.07+.13*3+.045),h*(.36+.125*2-.025),h*.062,p)
def oro(k,w,h):
    p=skia.Paint(AntiAlias=True,Color=skia.Color(214,208,192));k.drawCircle(w/2,h/2,w*.46,p);p.setColor(skia.Color(30,28,30));p.setStyle(skia.Paint.kStroke_Style);p.setStrokeWidth(w*.05);k.drawCircle(w/2,h/2,w*.45,p)
    for i in range(12):
        a=i*pi/6;k.drawLine(w/2+w*.36*sin(a),h/2-w*.36*cos(a),w/2+w*.40*sin(a),h/2-w*.40*cos(a),p)
    for a,l,g in((2*pi*(10+14/60)/12,.22,.055),(2*pi*14/60,.34,.035)):p.setStrokeWidth(w*g);k.drawLine(w/2,h/2,w/2+w*l*sin(a),h/2-w*l*cos(a),p)
def piatto(k,w,h):
    p=skia.Paint(AntiAlias=True,Color=skia.Color(225,225,228));k.drawCircle(w/2,h/2,w*.48,p);p.setColor(skia.Color(180,182,190));k.drawCircle(w/2,h/2,w*.33,p);p.setColor(skia.Color(214,215,220));k.drawCircle(w/2,h/2,w*.31,p)
def build():
    quad('pav',(0,0,0),(7,0,0),(0,0,4),150,lambda h,w:legno(h,w,(62,84,122),0,150))
    quad('pav2',(7,0,0),(6,0,0),(0,0,1.8),170,lambda h,w:legno(h,w,(62,84,122),0,170))
    quad('pavg',(8.5,0,1.8),(4.5,0,0),(0,0,3.2),110,lambda h,w:legno(h,w,(70,92,128),0,110))
    def pia(h,w):
        a=np.ones((h,w,3),'f')*np.array((120,124,120));s=33
        for i in range(0,h,s):
            for j in range(0,w,s):a[i:i+s,j:j+s]*=1.0 if (i//s+j//s)%2 else .62
        return a+rum(h,w,(3,40),2)
    quad('pianer',(13,0,-1),(4,0,0),(0,0,3.8),110,pia)
    quad('tapp',(.9,.012,1.25),(2.6,0,0),(0,0,1.5),90,lambda h,w:np.where(((np.minimum(np.minimum(np.arange(h)[:,None],h-1-np.arange(h)[:,None]),np.minimum(np.arange(w)[None],w-1-np.arange(w)[None]))//9)%5==1)[:,:,None],np.array((150,140,170.)),np.array((62,44,112.)))+rum(h,w,(2,),6))
    ver=(112,86,58);gr=(96,98,92)
    quad('fondo',(0,2.6,0),(13,0,0),(0,-2.6,0),150,lambda h,w:parete(h,w,ver,150))
    quad('sin',(0,2.6,4),(0,0,-4),(0,-2.6,0),120,lambda h,w:parete(h,w,ver,120))
    quad('div7',(7-T,2.6,1.8),(0,0,2.2),(0,-2.6,0),120,lambda h,w:parete(h,w,ver,120))
    quad('div7b',(7-T,2.6,1.8-T),(2*T,0,0),(0,-2.6,0),100,ver)
    z=1.8-T
    for a,b,y0,y1,s in((GD[0],7,0,2.6,1),(13,GD[1],0,2.6,1),(GD[1],GD[0],GD[2],2.6,0)):
        quad('cor',(a,y1,z),(b-a,0,0),(0,y0-y1,0),150,(lambda h,w:parete(h,w,ver,150)) if s else ver)
    # stipiti porta di Giulia
    for x,d in((GD[0],1),(GD[1],-1)):quad('stip',(x,GD[2],z if d<0 else 1.8+T),(0,0,2*T*(1 if d<0 else -1)),(0,-GD[2],0),100,(150,160,170))
    cor=lambda h,w:np.ones((h,w,3),'f')*np.array((120,132,146))
    for x0 in(GD[0]-.09,GD[1]):quad('corn',(x0+.09,GD[2]+.09,z-.02),(-.09,0,0),(0,-GD[2]-.09,0),100,cor)
    quad('corn',(GD[1]+.09,GD[2]+.09,z-.021),(-1.08,0,0),(0,-.09,0),100,cor)
    x=13-T
    for z0,z1,y1,y0 in((0,FD[0],2.6,0),(FD[1],1.8,2.6,0)):quad('fine',(x,y1,z0),(0,0,z1-z0),(0,y0-y1,0),150,lambda h,w:parete(h,w,ver,150))
    quad('fine',(x,2.6,FD[0]),(0,0,FD[1]-FD[0]),(0,FD[2]-2.6,0),150,ver)
    X=13+T      # lo stesso muro visto dal pianerottolo
    for z0,z1 in((FD[0],-1),(2.8,FD[1])):quad('pmu',(X,2.6,z0),(0,0,z1-z0),(0,-2.6,0),150,lambda h,w:parete(h,w,gr,150))
    quad('pmu',(X,2.6,FD[1]),(0,0,FD[0]-FD[1]),(0,FD[2]-2.6,0),150,gr)
    quad('stipi',(x,FD[2],FD[0]),(2*T,0,0),(0,-FD[2],0),100,(120,132,146));quad('stipi',(X,FD[2],FD[1]),(-2*T,0,0),(0,-FD[2],0),100,(120,132,146));quad('stipi',(x,FD[2],FD[1]),(2*T,0,0),(0,0,FD[0]-FD[1]),100,(120,132,146));quad('soglia',(x,.004,FD[0]),(2*T,0,0),(0,0,FD[1]-FD[0]),100,(70,80,92))
    for a in(FD[0]-.1,FD[1]):quad('corn',(X+.03,FD[2]+.1,a+.1),(0,0,-.1),(0,-FD[2]-.1,0),100,cor)
    quad('corn',(X+.031,FD[2]+.1,FD[1]+.1),(0,0,-1.1),(0,-.1,0),100,cor)
    quad('zerbL',(13.25,.01,.45),(.55,0,0),(0,0,.9),100,(52,60,82))
    for a in(FD[0]-.1,FD[1]):quad('corn',(x-.03,FD[2]+.1,a),(0,0,.1),(0,-FD[2]-.1,0),100,cor)
    quad('corn',(x-.031,FD[2]+.1,FD[0]-.1),(0,0,1.1),(0,-.1,0),100,cor)
    # camera di Giulia
    roz=(132,120,140)
    quad('gs',(8.5+T,2.6,5),(0,0,-3.2),(0,-2.6,0),80,lambda h,w:parete(h,w,roz,80,False));quad('gd',(13-T,2.6,1.8),(0,0,3.2),(0,-2.6,0),80,lambda h,w:parete(h,w,roz,80,False));quad('gf',(13,2.6,5),(-4.5,0,0),(0,-2.6,0),110,lambda h,w:parete(h,w,roz,110,False))
    # pianerottolo
    quad('pf',(17,2.6,-1),(0,0,3.8),(0,-2.6,0),120,lambda h,w:parete(h,w,gr,120));quad('pa',(13,2.6,-1),(4,0,0),(0,-2.6,0),100,lambda h,w:parete(h,w,gr,100));quad('pb',(17,2.6,2.8),(-4,0,0),(0,-2.6,0),100,lambda h,w:parete(h,w,gr,100))
    quad('aldo',(16.985,FD[2],FD[0]),(0,0,.9),(0,-FD[2],0),300,lambda h,w:porta(h,w,(66,92,70),300))
    for a in(FD[0]-.1,FD[1]):quad('corn',(16.97,FD[2]+.1,a),(0,0,.1),(0,-FD[2]-.1,0),100,cor)
    quad('corn',(16.969,FD[2]+.1,FD[0]-.1),(0,0,1.1),(0,-.1,0),100,cor)
    quad('zerb',(16.1,.01,.5),(.6,0,0),(0,0,.8),100,(52,70,92))
    # soffitti
    for n,a,b,d,e in(('sof',0,7,0,4),('sof',7,13,0,1.8),('sof',8.5,13,1.8,5),('sofp',13,17,-1,2.8)):quad(n,(a,2.6,e),(b-a,0,0),(0,0,d-e),60,(104,104,104))
    # spessore dei muri visto dall'alto
    top=(96,76,58)
    for a,b,d,e in((-.14,13,-.14,0),(-.14,0,0,4),(7-T,7+T,1.8,4),(7,13,1.8-T,1.8+T),(13-T,13+T,-1,5),(8.5-T,8.5+T,1.8,5),(8.5,13,5,5.14),(13,17,-1.14,-1),(13,17,2.8,2.94),(17,17.14,-1.14,2.94)):quad('cima',(a,2.601,d),(b-a,0,0),(0,0,e-d),40,top)
    quad('cima',(7.07,2.598,1.87),(1.36,0,0),(0,0,3.2),30,(40,32,26))
    for n,b in mob.items():scatola(n,b,col.get(n,(56,80,118)))
    quad('cusc',(3.42,.135,.42),(.7,0,0),(0,0,.45),90,(120,110,170));quad('lenz',(8.85,.51,3.15),(1.1,0,0),(0,0,1.2),60,(190,170,165))
    quad('cal',(7.75,1.92,.01),(.44,0,0),(0,-.58,0),420,lambda h,w:testo(h,w,cal,(232,228,216)));quad('oro',(12.15,2.35,.012),(.36,0,0),(0,-.36,0),420,lambda h,w:testo(h,w,oro,(64,80,104)),alpha='disco')
    quad('piat',(5.35,.785,1.9),(.34,0,0),(0,0,.34),300,lambda h,w:testo(h,w,piatto,(128,88,60)),alpha='disco')
    fr=(150,138,124);x0,y0,x1,y1=WIN
    quad('vetro',(x0,y1,.006),(x1-x0,0,0),(0,y0-y1,0),200,(30,30,30),emi='vetro')
    for a in((x0-.08,y1+.08,x1+.08,y1),(x0-.14,y0,x1+.14,y0-.08),(x0-.08,y1,x0,y0),(x1,y1,x1+.08,y0),((x0+x1)/2-.03,y1,(x0+x1)/2+.03,y0),(x0,1.69,x1,1.63)):quad('tel',(a[0],a[1],.03),(a[2]-a[0],0,0),(0,a[3]-a[1],0),120,fr)
if __name__=='__main__':
    import time,pickle;t=time.time();build();pickle.dump([q.__dict__ for q in Q],open('mondo.pkl','wb'),4);print(len(Q),round(time.time()-t,1),'s',os.path.getsize('mondo.pkl')>>20,'MB')
