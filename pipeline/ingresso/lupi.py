import cv2,numpy as np
S="./"   # qui serve linea/loghi/lupo-filo.png, il ricamo grande
m={k:cv2.imread(f"st/m-{k}.png",0).astype("f4")/255 for k in("testa","tratti","occhi","orlo","segni")}; H,W=m["testa"].shape; print(W,H); q=1.7
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s*q)
def salva(n,rgb,a):
    a=np.clip(a,0,1); o=np.dstack([np.clip(rgb,0,1)[...,::-1]*255,a*255]).round().astype("uint8"); cv2.imwrite(f"st/{n}.png",o); w=cv2.resize(o,(780,int(round(780*H/W))),interpolation=3); cv2.imwrite(f"st/{n}.webp",w,[cv2.IMWRITE_WEBP_QUALITY,84])
# 1 il lupo di luce, liscio: stesso colore del primo lupo del video
t=np.clip(m["tratti"]+m["occhi"],0,1); f=cv2.imread("f/0186.jpg")[...,::-1].astype("f4")/255; print("colori primo lupo",[f[y-4:y+4,x-4:x+4].mean((0,1)).round(3).tolist() for x,y in((540,700),(450,960),(640,960),(540,1200),(350,1000))])
yy=np.linspace(0,1,H)[:,None]; base=np.array([.65,.695,.825])*np.ones((H,W,1)); base=base*(1.05-.16*yy[...,None])
d=cv2.distanceTransform((t>.5).astype("uint8"),cv2.DIST_L2,5)/q
h=np.clip(d/7,0,1); h=G(1-(1-h)**2,1.0); gx,gy=cv2.Sobel(h,5,1,0,ksize=3)*q,cv2.Sobel(h,5,0,1,ksize=3)*q; l=(-gx*.45-gy*.9); col=base*(1+np.clip(l,-1,1)*.30)[...,None]+np.exp(-((d-1.3)/1.1)**2)[...,None]*np.array([.15,.16,.21])*.6
luce=col; a=t; om=np.clip(G(m["testa"],1.2),0,1)*.55   # dentro i solchi, notte
A=a+(1-a)*om; rgb=(luce*a[...,None]+np.array([.028,.042,.085])*((1-a)*om)[...,None])/np.maximum(A,1e-4)[...,None]; salva("lupo-luce",rgb,A)
# 2 il contorno al neon e i segni sottili
o=m["orlo"]; n=np.clip(o*1.0+G(o,1.6)*.85+G(o,4.5)*1.0+G(o,12)*1.15+G(o,26)*.9,0,1.6); core=np.clip(o+G(o,1)*.5,0,1); c=np.array([.62,.68,1.])*(1-core[...,None])+np.array([.93,.95,1.])*core[...,None]; salva("lupo-orlo",c,n)
s=m["segni"]*(1-np.clip(G(o,1.5)*3,0,1)); salva("lupo-segni",np.ones((H,W,3))*np.array([.72,.77,.98]),np.clip(s*.75+G(s,2)*.55,0,1))
# 3 il ricamo vero, con la sua ombra sul tessuto
F=cv2.imread(S+"linea/loghi/lupo-filo.png",-1).astype("f4")/255; M=np.array([[473.8/801*q,0,(5+70)*q],[0,565.5/956*q,(5+70)*q]],"f4"); P=F.copy(); P[...,:3]*=P[...,3:]; P=cv2.warpAffine(P,M,(W,H),flags=cv2.INTER_AREA if 0 else cv2.INTER_CUBIC); fa=np.clip(P[...,3],0,1); fc=np.clip(P[...,:3][...,::-1],0,1)
om=np.clip(.62*G(m["testa"],1.0)+.5*np.roll(G(t,5),int(5*q),0),0,.9)*(1-fa); A=fa+om; rgb=(fc+np.array([.02,.032,.066])*om[...,None])/np.maximum(A,1e-4)[...,None]; salva("lupo-filo",rgb,A)
bg=np.ones((H,W,3))*np.array([.06,.09,.16]); R=[]
for k in("lupo-orlo","lupo-segni","lupo-luce","lupo-filo"):
    i=cv2.imread(f"st/{k}.png",-1).astype("f4")/255; R.append(bg*(1-i[...,3:])+i[...,:3][...,::-1]*i[...,3:])
r=cv2.resize(f[470:1360,140:940],(int(800*H/890),H)); cv2.imwrite("t1.png",cv2.resize((np.hstack([R[0],R[2],r,R[3]])[...,::-1]*255).astype("uint8"),None,fx=.5,fy=.5,interpolation=3))
d=np.abs(t-fa); print("sagome luce/ricamo: scarto",d.mean())
# 4 l'alone attorno alla sagoma: resta dietro al lupo pieno, spento solo ben dentro
c=cv2.morphologyEx((m["testa"]>.5).astype("uint8"),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(56*q)|1,)*2)).astype("f4")
T=(m["testa"]>.5).astype("f4"); est=np.clip(G(T,2.2)*.75+G(T,7)*.42+G(T,18)*.4,0,1.2)*.62*(1-G(cv2.erode(c,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(76*q)|1,)*2)),12))
i=np.dstack([np.ones((H,W,3))*np.array([.58,.65,1.]),np.clip(est,0,1)]); o=(i[...,[2,1,0,3]]*255).round().astype("uint8"); cv2.imwrite("st/lupo-alone.png",o); cv2.imwrite("st/lupo-alone.webp",cv2.resize(o,(390,int(round(390*H/W))),interpolation=3),[cv2.IMWRITE_WEBP_QUALITY,80])
