# cielo, foschia e colore sopra ai render: python finisci.py <nome> <altezza finale>
import cv2,numpy as np,sys,os
from scipy import ndimage as nd
n,H=sys.argv[1],int(sys.argv[2]); Q=os.path.dirname(os.path.abspath(__file__)); W=round(H*.75); R=np.random.default_rng(3)
im=np.load(f"{Q}/{n}.npy"); d=np.load(f"{Q}/{n}-d.npy"); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); d=cv2.resize(d,(W,H),interpolation=cv2.INTER_AREA); a=np.clip(im[...,3:],0,1); c=im[...,:3].copy(); D=d[...,0]
y=1-(np.arange(H)+.5)/H; x=(np.arange(W)+.5)/W; X,Y=np.meshgrid(x,y); O=.43
def misto(T):   # sfumatura del cielo: (altezza, colore)
    k=[t for t,_ in T]; return np.dstack([np.interp(Y,k,[v[j] for _,v in T]) for j in range(3)])
def nuvole(sx,sy,s):
    g=sum(nd.gaussian_filter(R.standard_normal((H,W)),(sy*H/2**o,sx*H/2**o))/nd.gaussian_filter(R.standard_normal((H,W)),(sy*H/2**o,sx*H/2**o)).std()*.55**o for o in range(5)); g/=g.std(); return np.clip((g-s)/1.6,0,1)
def bagliore(cx,cy,r,p=1): return np.exp(-(((X-cx)*.75)**2+(Y-cy)**2)/r**2)**p
if n=="alba":
    cielo=misto([(0,(1.0,.42,.14)),(.43,(1.05,.44,.15)),(.55,(.62,.26,.15)),(.70,(.20,.13,.17)),(.86,(.055,.065,.13)),(1,(.018,.030,.075))]); s=bagliore(.70,.60,.055); s1=bagliore(.70,.60,.16); s2=bagliore(.70,.58,.40); cielo=cielo+s[...,None]*np.array([5,3.2,1.5])+s1[...,None]*np.array([1.5,.72,.22])+s2[...,None]*np.array([.50,.20,.05]); nu=nuvole(.20,.016,.25)*np.clip((Y-.60)/.2,0,1); cielo=cielo*(1-nu[...,None]*.45)+nu[...,None]*np.array([.85,.32,.15])*(.12+1.1*s2[...,None])
    neb=np.array([.48,.21,.11])*(.45+1.5*s2[...,None]); k=.0034; esp=.82
elif n=="pista":
    cielo=misto([(0,(.10,.22,.44)),(.43,(.13,.28,.55)),(.62,(.045,.11,.26)),(1,(.010,.022,.06))]); neb=np.array([.105,.24,.50]); k=.013; esp=.86
else:
    cielo=misto([(0,(.030,.075,.19)),(.43,(.050,.120,.30)),(.62,(.022,.058,.16)),(1,(.005,.012,.040))]); st=(R.random((H,W))>.9992)*R.random((H,W))**3; st=nd.gaussian_filter(st,.55*H/1152)*5*np.clip((Y-.60)/.2,0,1); cielo=cielo+st[...,None]*np.array([.8,.9,1.1]); neb=np.array([.030,.075,.19]); k=.0060; esp=1.0; c=c*np.array([.78,.95,1.16])*(1-np.clip(c[...,:1]-c[...,2:],0,.2)*0)
f=1-np.exp(-np.maximum(D-6,0)*k); f=f[...,None]*a; c=c*(1-f)+neb*f*a+cielo*(1-a)
lu=np.maximum(c-1.0,0); kb={'alba':.7,'pista':.62,'discesa':.55}[n]; bl=kb*sum(np.dstack([nd.gaussian_filter(lu[...,j],r*H/1152) for j in range(3)])*g for r,g in ((5,.30),(18,.30),(60,.45),(150,.35))); c=np.minimum(c,3)+bl
c=c*esp; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); c=np.clip(c,0,1)**(1/2.2); c=np.clip(c+(.5-.5*np.cos(np.pi*c)-c)*.45,0,1); c=c*(1-.30*np.clip(((X-.5)*1.5)**2+((Y-.5)*1.25)**2-.18,0,1))[...,None]; c+=(R.random(c.shape)-.5)/255; o=(np.clip(c,0,1)*255).round().astype("u1")[...,::-1]
cv2.imwrite(f"{Q}/../sito/a/scena-{dict(alba='oro',pista='spalle',discesa='verticale')[n]}.webp",o,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(f"{Q}/{n}.png",o)
