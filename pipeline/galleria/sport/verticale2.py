# Verticale: foto del sito ingrandita, stampe rifatte con i loghi vettoriali, etichetta FROST7 vera
import cv2,numpy as np
from scipy import ndimage as nd
S=1664; K=S/1200
a=cv2.imread("/home/user/terranova-g7-sito/public/assets/img/prodotti/sport-05-verticale-bianca-oro-fronte-1200.webp"); a=cv2.resize(a,(S,S),interpolation=cv2.INTER_CUBIC).astype("f4")
zv=np.zeros((S,S),"u1"); cv2.fillPoly(zv,[(np.array([(842,236),(866,272),(890,345),(872,345),(846,280)])*S/1024).astype(int)],1); scu=(zv>0)&(a.mean(2)<135); a=cv2.inpaint(np.clip(a,0,255).astype("u1"),nd.binary_dilation(scu,iterations=4).astype("u1"),7,cv2.INPAINT_TELEA).astype("f4")
m=cv2.imread("sport/verticale-0.png",-1)[...,3]; m=cv2.resize(m,(S,S),interpolation=cv2.INTER_CUBIC).astype("f4")/255
m=nd.gaussian_filter(m,4); al=np.clip((m-.62)/.16,0,1); al=nd.gaussian_filter(al,.7)
oro=((a[...,2]-a[...,0])>38)&(m>.6); oro=nd.binary_opening(oro,iterations=1); H,W=oro.shape
def zona(x0,x1,y0,y1):
    q=np.zeros_like(oro); s=(slice(int(y0*S),int(y1*S)),slice(int(x0*S),int(x1*S))); q[s]=oro[s]; ys,xs=np.nonzero(q); return q,(xs.min(),xs.max()+1,ys.min(),ys.max()+1)
z1,b1=zona(.58,.70,.24,.36); z2,b2=zona(.28,.42,.52,.91); print(b1,b2)
sotto=nd.binary_dilation(z1|z2,iterations=7); q=cv2.inpaint(np.clip(a,0,255).astype("u1"),nd.binary_dilation(sotto,iterations=1).astype("u1"),9,cv2.INPAINT_TELEA).astype("f4")
# la trama continua sotto la stampa: prendo il dettaglio fine da una zona vicina
fine=a-np.dstack([nd.gaussian_filter(a[...,c],6) for c in range(3)]); lontano=np.where((np.arange(S)<S*.5)[None,:,None],np.roll(fine,-210,1),np.roll(fine,210,1)); q=np.where(sotto[...,None],q+lontano*.8,q)
def logo(n,rot):
    i=cv2.imread(f"sport/{n}.png",-1); g=np.clip((i[...,2].astype("f4")-40)/(200-40),0,1)*(i[...,3]/255.); 
    if n=="asse-oro": g=np.clip((i[...,2].astype("f4")-70)/(150-70),0,1)*(i[...,3]/255.)
    ys,xs=np.nonzero(g>.5); g=g[ys.min():ys.max()+1,xs.min():xs.max()+1]; return np.rot90(g,1) if rot else g
def lume(q0): L=nd.gaussian_filter(q0.mean(2),10); return L
L=lume(q); L=L/np.percentile(L[al>.9],80)
for z,b,n,rot in ((z1,b1,"asse-oro",0),(z2,b2,"scritta-sport-barra",1)):
    g=logo(n,rot); w,h=b[1]-b[0],b[3]-b[2]; print(n,"rapporto foto",round(w/h,3),"vettore",round(g.shape[1]/g.shape[0],3))
    s=np.sqrt(w*h/(g.shape[0]*g.shape[1])); gw,gh=round(g.shape[1]*s),round(g.shape[0]*s); g=cv2.resize(g.astype("f4"),(gw,gh),interpolation=cv2.INTER_AREA); x=(b[0]+b[1])//2-gw//2; y=(b[2]+b[3])//2-gh//2
    G=np.zeros((S,S),"f4"); G[y:y+gh,x:x+gw]=g; col=np.array([101.,152,187])   # oro un po' più pieno della foto, si legge anche da lontano
    q=q*(1-G[...,None])+(col*np.clip(L,.55,1.12)[...,None]+fine*.6)*G[...,None]
# etichetta: quella della maglia grigia
s=cv2.imread("../v5/capi/spalle.png",-1); ys,xs=np.nonzero(s[...,3]>20); s=s[ys.min():,xs.min():]; e=s[34:80,535:645,:3]; d=e.max(2)<70; yy,xx=np.nonzero(nd.binary_opening(d,iterations=3)); e=e[yy.min():yy.max()+1,xx.min():xx.max()+1]; print("etichetta",e.shape)
sc=a.max(2)<60; y0,y1,x0,x1=int(.08*S),int(.12*S),int(.46*S),int(.55*S); yy,xx=np.nonzero(nd.binary_opening(sc[y0:y1,x0:x1],iterations=3)); X0,X1,Y0,Y1=x0+xx.min(),x0+xx.max()+1,y0+yy.min(),y0+yy.max()+1; print("posto",X0,X1,Y0,Y1); q[Y0:Y1,X0:X1]=cv2.resize(e,(X1-X0,Y1-Y0),interpolation=cv2.INTER_CUBIC)
o=np.dstack([np.clip(q,0,255),al*255]).round().astype("u1"); ys,xs=np.nonzero(al>.05); p=8; o=o[ys.min()-p:ys.max()+p,xs.min()-p:xs.max()+p]; cv2.imwrite("sport/verticale.png",o); print(o.shape)
A=o[...,3:]/255.; v=(o[...,:3]*A+np.array([110,70,40])*(1-A)).astype("u1"); cv2.imwrite("sport/verticale-vista.png",np.hstack([cv2.resize(v,(800,round(800*v.shape[0]/v.shape[1])),interpolation=3)[:940],cv2.resize(v[250:600,700:1000],(806,940),interpolation=3)]))
