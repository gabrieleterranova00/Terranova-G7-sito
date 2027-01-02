import sys
from motore import *
from motore import _x,_y
from persone import *
import motore
from scipy.interpolate import PchipInterpolator as PC
from functools import lru_cache
def ease(a,b,t):p=min(1,max(0,(t-a)/(b-a)));return p*p*(3-2*p)
def rush(a,b,t):return 1-(1-min(1,max(0,(t-a)/(b-a))))**3
def mix(a,b,p):return a+(b-a)*p
def volante(O,U,V,a,lum,emi=None,alpha=None,n='x'):
    q=O_();q.n=n;q.O,q.U,q.V=[np.array(z,float) for z in(O,U,V)];NN=np.cross(q.V,q.U);q.N=NN/np.linalg.norm(NN);q.two=True;q.emi=emi;q.alpha=alpha;q.h,q.w=a.shape[:2];q.a=a;q.L=np.broadcast_to(np.array(lum,'f'),(2,2,len(LUCI))).copy();return q
@lru_cache(None)
def anta():
    from mondo import porta as pp;return (np.clip(pp(615,270,(128,138,152),300),0,255)/255).astype('f')
def piano_skia(img,k,O,U,V,f,al=1.,masc=None):
    """disegna vettori su un piano del mondo. coordinate 0..|U| , 0..|V| in metri"""
    O,U,V=[np.array(z,float) for z in(O,U,V)];lu,lv=np.linalg.norm(U),np.linalg.norm(V)
    zz=[(k.M@(O+a*U+b*V-k.p))[2] for a in(0,1) for b in(0,1)]
    if (min(zz)<.06 and masc is None) or max(zz)<.1:return
    M=omo(k,O,U/lu,V/lv);s=skia.Surface(W,H);q=s.getCanvas();q.clear(0);q.concat(skia.Matrix(list((M/abs(M[2,2])).flatten())));f(q);a=s.toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
    m=a[:,:,3:]/255.*al
    if masc is not None:m=m*masc[:,:,None];a=(a*masc[:,:,None])
    yy=np.where(m.max((1,2))>0)[0]
    if len(yy)==0:return
    r=slice(yy[0],yy[-1]+1);img[r]=np.clip(img[r]*(1-m[r])+a[r][:,:,:3]*m[r],0,255).astype(np.uint8)
TF=skia.Typeface.MakeFromFile('m900.ttf');TF7=skia.Typeface.MakeFromFile('m700.ttf')
