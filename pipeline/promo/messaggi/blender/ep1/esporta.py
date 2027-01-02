# telecamera e stato di ogni fotogramma -> stato.json per Blender
import json,film as F,numpy as np,sopra as S,cv2
from math import *
def R(v):return {k:R(x) for k,x in v.items()} if isinstance(v,dict) else [R(x) for x in v] if isinstance(v,(list,tuple)) else round(v,5)
T={k:float(v) for k,v in vars(F).items() if k[0]=='t' and len(k)<8 and isinstance(v,(int,float))};T.update(W0=F.W0,BU=F.BU,GIU=F.GIU,DUR=F.DUR,nonho=F.ini('non ho'))
O=[]
def kk(k):return [float(v) for v in(*k.p,k.yaw,k.pitch if hasattr(k,'pitch') else 0,k.roll if hasattr(k,'roll') else 0,k.f)]
for i in range(F.N):
    t=i/30;k=F.camera(t);w,l=F.luci(t);sp=F.ease(F.tSp-.42,F.tSp-.05,t)*(1-F.ease(F.tFis+.58,F.tFis+.90,t));d=dict(M=k.M.tolist(),p=list(map(float,k.p)),f=float(k.f),w=[float(v) for v in w],l=float(l),sp=float(sp),g=float(F.porta_g(t)),parla=float(F.parla(t)),guarda=float(F.guarda(t)),lx=float(F._LX(min(t,F.tMan+.25))))
    if sp>0:
        v=F.ease(F.tFer+.25,F.tFis-.06,t);z=F.rush(F.tFis-.05,F.tFis+.17,t);ll=F.ease(F.tFis+.1,F.tFis+1.1,t);u=max(0,t-F.tFis);sc=(.05*exp(-7*u)*sin(75*u) if u>0 else 0)
        cx=13.12+.30*F.ease(F.tSp,F.tFer,t)+.75*v+.45*z+.10*ll;ff=exp(F.mix(F.mix(log(900),log(690),v),log(1750),z));q=F.cam(cx,1.55+sc*.25+.004*sin(t*3.1),.9-.02*z,90,0,-1.5*sin(t*.9)-5*v+10*z+sc*30,ff);d['k2']=dict(M=q.M.tolist(),p=list(map(float,q.p)),f=float(q.f))
    # quanto si vede il mondo dietro il telefono
    ps=S.pos_tel(t);d['tel']=float(ps[2]) if ps else 0;d['cop']=int(bool(ps) and abs(ps[3])<1 and ps[0]-ps[2]/2<-20 and ps[0]+ps[2]/2>1100 and ps[1]-ps[2]*.88<-60 and ps[1]+ps[2]*.88>1980);d['tely']=float(ps[1]) if ps else 0;O.append(R(d))
T.update({'pugno%d'%i:p for i,p in enumerate(F.PUGNI)});json.dump(dict(T=T,N=F.N,Q=O),open('stato.json','w'),separators=(',',':'))
import mondo as M
for n,f,h,w,b in(('cal',M.cal,488,370,(232,228,216)),('oro',M.oro,400,400,(64,80,104)),('piatto',M.piatto,300,300,(128,88,60))):cv2.imwrite(n+'.png',M.testo(h,w,f,b)[:,:,:3].astype('uint8'))
print(F.N,[ (k,round(v,2)) for k,v in sorted(T.items(),key=lambda z:z[1])])
