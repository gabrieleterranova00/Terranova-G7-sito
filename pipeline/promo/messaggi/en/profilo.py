import sys;sys.path.insert(0,'.')
import numpy as np,skia,cv2
from persone import *
import persone
N=1600
def strato(f):
    s=skia.Surface.MakeRasterN32Premul(N,N);s.getCanvas().clear(0);f(s.getCanvas());a=s.toarray(colorType=skia.kRGBA_8888_ColorType).astype('f')/255;a[...,:3]*=a[...,3:];return a
yy,xx=np.mgrid[0:N,0:N].astype('f')/N
def cane(k):
    k.save();k.translate(770,1040);k.scale(1,-1);S=2080;k.scale(S,S);r=.235
    p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.25,-.75,.25,-.06));forma(k,p,MAR);p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.13,-.75,.13,-.20));k.drawPath(p,P_(MUS))
    c=[(-.19,-.14),(0,-.245),(.19,-.14)];k.drawPath(curva(c),P_(INK,.095));k.drawPath(curva(c),P_(ROS,.062));k.drawCircle(0,-.235,.036,P_(INK));k.drawCircle(0,-.235,.026,P_(K(232,190,80)))
    muso(k,0,.03,r,0,0,gx=.12,gy=.1);k.restore()
a=strato(cane);al=a[...,3:];rgb=a[...,:3]/np.maximum(al,1e-4)
d=np.hypot(xx-.5,yy-.47);bg=np.array([.035,.07,.17])*(1-np.clip(d/.75,0,1))[...,None]**1.2*4.2+np.array([.01,.02,.055])
g=np.exp(-((xx-.5)**2/.10+(yy-.98)**2/.12))[...,None];bg=bg+g*np.array([.10,.30,.62])*.9
# luce fredda del telefono da sotto, filo caldo dall'alto a sinistra
freddo=np.clip((yy-.30)/.62,0,1)[...,None];luce=np.array([.62,.60,.72])*(1-freddo)+np.array([.86,1.10,1.42])*freddo
bordo=cv2.GaussianBlur(al[...,0],(0,0),16);filo=np.clip(al[...,0]-np.roll(bordo,(14,14),(0,1)),0,1)[...,None]
m=np.clip(rgb*luce,0,1)+filo*np.array([1.,.62,.25])*.55
om=cv2.GaussianBlur(al[...,0],(0,0),40)[...,None];out=bg*(1-.55*om);out=out*(1-al)+m*al
def bolla(k):
    k.translate(-75,25)
    R=skia.Rect.MakeXYWH(880,150,440,215);o=P_(K(70,150,255,170));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,45));k.drawRoundRect(R,70,70,o)
    for w,c in((26,INK),(0,K(238,244,255))):
        p=skia.Path();p.addRoundRect(R,70,70);q=skia.Path();q.moveTo(940,335);q.lineTo(900,440);q.lineTo(1055,355);q.close();p=skia.Op(p,q,skia.kUnion_PathOp);k.drawPath(p,P_(c))
        if w:k.drawPath(p,P_(c,w))
    F=skia.Font(skia.Typeface.MakeFromFile('m900.ttf'),136);F.setEdging(skia.Font.Edging.kAntiAlias);t='10:14';k.drawString(t,1100-F.measureText(t)/2,306,F,P_(K(226,40,60)))
b=strato(bolla);out=out*(1-b[...,3:])+b[...,:3]
out=np.clip(out+np.random.default_rng(1).normal(0,.006,(N,N,1)),0,1);im=(out[...,::-1]*255).astype('u1');cv2.imwrite('../consegna/profilo-last-seen-1014.png',cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA))
M=(np.hypot(xx-.5,yy-.5)<.5)[...,None];c=np.where(M,im,255).astype('u1');G=np.full((500,760,3),255,'u1');G[:,:500]=cv2.resize(c,(500,500),interpolation=cv2.INTER_AREA);G[50:210,550:710]=cv2.resize(c,(160,160),interpolation=cv2.INTER_AREA);G[280:328,600:648]=cv2.resize(c,(48,48),interpolation=cv2.INTER_AREA);cv2.imwrite('../en/prova.png',G)
