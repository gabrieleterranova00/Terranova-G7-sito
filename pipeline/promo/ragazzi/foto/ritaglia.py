import cv2,numpy as np,json
P="/tmp/claude-0/s/968278816548/scratchpad/ragazzi/foto/"
def sfondo(a,m,k=6):   # stima lo sfondo liscio (senza oggetto) con una superficie quadratica
    h,w=a.shape[:2]; ys,xs=np.mgrid[0:h:12,0:w:12]; ok=m[::12,::12]==0; X=lambda x,y:np.stack([np.ones_like(x),x,y,x*y,x*x,y*y],-1); x,y=xs/w,ys/h; L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)[::12,::12].astype(float)
    ok&=L>np.percentile(L[ok],35); c=np.linalg.lstsq(X(x[ok],y[ok]),L[ok],rcond=None)[0]; yy,xx=np.mgrid[0:h,0:w]; return (X(xx/w,yy/h)@c).astype(np.float32)
def salva(nome,a,m,ombra,scala=1.0,togli=None):   # m = oggetto (0..1 morbido), ombra = scurezza 0..1 fuori
    al=np.clip(m+(1-m)*ombra,0,1); col=a.astype(np.float32)*(m/np.maximum(al,1e-3))[...,None]+np.array([38,21,10],np.float32)*(1-m/np.maximum(al,1e-3))[...,None]
    o=np.dstack([np.clip(col,0,255),al*255]).astype(np.uint8)
    if scala!=1: o=cv2.resize(o,None,fx=scala,fy=scala,interpolation=cv2.INTER_AREA)
    cv2.imwrite(P+nome,o); print(nome,o.shape); return o
def grab(a,poly,banda=14,giri=4):
    h,w=a.shape[:2]; z=np.zeros((h,w),np.uint8); cv2.fillPoly(z,[np.int32(poly)],1); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*banda+1,)*2); d,e=cv2.dilate(z,k),cv2.erode(z,k); g=np.where(e>0,1,np.where(d>0,np.where(z>0,3,2),0)).astype(np.uint8); cv2.grabCut(a,g,None,np.zeros((1,65)),np.zeros((1,65)),giri,cv2.GC_INIT_WITH_MASK); return ((g==1)|(g==3)).astype(np.uint8)
dolce=lambda m,s=1.4:cv2.GaussianBlur(cv2.erode(m.astype(np.float32),np.ones((3,3))),(0,0),s)
# papillon
a=cv2.imread(P+"pap4.png"); hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); m=((L<62)|((a[...,0].astype(int)-a[...,2]>14)&(L<150))|((a[...,0].astype(int)-a[...,2]>34)&(L<250))).astype(np.uint8); m[1255:]=0
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(m); m=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
inv,lab,st,_=cv2.connectedComponentsWithStats(1-m); 
for i in range(1,inv):
    if st[i,4]<9000 and not(st[i,0]<3): 
        x,y,w,h=st[i,:4]
        if not (1150<x+w/2<1640 and abs(y+h/2-680)>180): m[lab==i]=1
b=sfondo(a,cv2.dilate(m,np.ones((61,61)))); sh=np.clip(1-L/np.maximum(b,1),0,1); sh[sh<.012]=0; sh=cv2.GaussianBlur(np.where(m>0,0,sh).astype(np.float32),(0,0),7)/np.maximum(cv2.GaussianBlur((1-m).astype(np.float32),(0,0),7),.05); sh=np.clip(sh*1.1,0,.6)
f=np.ones(L.shape,np.float32); h,w=L.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); f=np.clip(np.minimum.reduce([xx/60,(w-xx)/60,yy/60,(1250-yy)/240]),0,1); sh*=f*f*(3-2*f)
salva("papillon.png",a[:1300],dolce(m)[:1300],sh[:1300],.62)
c,hh=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); s=1642/2920; tr=[]
for i,q in enumerate(c):
    if cv2.contourArea(q)>4000: tr.append([[round(x*s,1),round(y*s,1)] for x,y in cv2.approxPolyDP(q,3,True)[:,0]])
json.dump(tr,open(P+"papillon.json","w")); print([len(t) for t in tr])
# pizza
a=cv2.imread(P+"pizza4.png"); k=872/900; poly=[(1728,205),(2170,63),(2195,95),(2215,385),(2375,735),(2370,770),(1920,899),(1905,899),(1795,520)]; ox=1665; poly=[((x-ox)*k,y*k) for x,y in poly]; m=grab(a,poly,12); 
z=np.zeros_like(m); cv2.fillPoly(z,[np.int32(poly)],1); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(m); m=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
pad=cv2.copyMakeBorder(a,0,60,0,60,cv2.BORDER_REPLICATE); mm=cv2.copyMakeBorder(m,0,60,0,60,cv2.BORDER_CONSTANT); d=cv2.GaussianBlur(np.roll(np.roll(mm.astype(np.float32),26,0),30,1),(0,0),16)*.34; P3=[((x-ox)*k,y*k) for x,y in [(1735,212),(2168,72),(2188,98),(2208,388),(2366,738),(2364,764),(1914,902),(1800,520)]]; zz=np.zeros_like(mm); cv2.fillPoly(zz,[np.int32(P3)],1); buco=((zz>0)&(np.mgrid[0:zz.shape[0],0:zz.shape[1]][0]>868)).astype(np.uint8); pad=cv2.inpaint(pad,cv2.dilate(buco,np.ones((5,5))),5,cv2.INPAINT_TELEA); mm=mm|zz; salva("pizza.png",pad,dolce(mm),d)
# garage chiuso
a=cv2.imread(P+"chiuso4.png"); k=1472/900; poly=[(45,272),(470,95),(583,48),(607,56),(947,205),(960,318),(951,357),(922,347),(915,846),(840,838),(822,838),(822,828),(187,765),(187,774),(163,774),(163,768),(101,766),(101,714),(93,712),(95,300),(57,312),(45,285)]; poly=[(x*k,y*k) for x,y in poly]
m=grab(a,poly,7,3); z=np.zeros_like(m); cv2.fillPoly(z,[np.int32(poly)],1); m=m&cv2.dilate(z,np.ones((3,3))); m|=cv2.erode(z,np.ones((9,9),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
porta=np.float32([(187,369),(820,402),(819,826),(189,764)])*k; Z=np.zeros(m.shape,np.float32); cv2.fillPoly(Z,[np.int32(porta*16)],1.,cv2.LINE_AA,4)
mm=cv2.copyMakeBorder(m,0,120,0,120,cv2.BORDER_CONSTANT); pad=cv2.copyMakeBorder(a,0,120,0,120,cv2.BORDER_REPLICATE); d=cv2.GaussianBlur(np.roll(np.roll(mm.astype(np.float32),34,0),42,1),(0,0),26)*.30; ZZ=cv2.copyMakeBorder(Z,0,120,0,120,cv2.BORDER_CONSTANT)
al=dolce(mm); o=salva("garage-buco.png",pad,al*(1-ZZ),d*(1-ZZ))
pt=a.copy(); r=np.dstack([pt,(cv2.dilate(Z,np.ones((3,3)))*255).astype(np.uint8)]); x0,y0=np.int32(porta.min(0)); x1,y1=np.int32(porta.max(0))+1; cv2.imwrite(P+"porta.png",r[y0:y1,x0:x1])
# interno, portato nella prospettiva della porta
b=cv2.imread(P+"aperto4.png"); q=2080/900; ap=np.float32([(77,303),(647,303),(647,677),(77,677)])*q; mz=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(mz,[np.int32(np.float32([(-9,370),(160,336),(188,350),(228,578),(330,745),(330,790),(40,890),(-9,890)])*q)],255)
picc=cv2.resize(b,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); mp=cv2.resize(mz,(picc.shape[1],picc.shape[0])); rip=cv2.resize(cv2.inpaint(picc,mp,9,cv2.INPAINT_TELEA),(b.shape[1],b.shape[0]),interpolation=cv2.INTER_CUBIC); f=cv2.GaussianBlur(mz.astype(np.float32)/255,(0,0),5)[...,None]; b=(b*(1-f)+rip*f).astype(np.uint8)
M=cv2.getPerspectiveTransform(ap+np.float32([(12,16),(-20,16),(-20,-10),(12,-10)]),porta+np.float32([(-10,-10),(10,-10),(10,10),(-10,10)])); I=cv2.warpPerspective(b,M,(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
cv2.imwrite(P+"interno.png",I[y0-12:y1+12,x0-12:x1+12]); json.dump({"porta":porta.tolist(),"x0":int(x0),"y0":int(y0),"x1":int(x1),"y1":int(y1),"w":mm.shape[1],"h":mm.shape[0]},open(P+"garage.json","w")); print(open(P+"garage.json").read())
def su(c,n): 
    o=cv2.imread(P+n,-1).astype(np.float32); A=o[...,3:]/255; return (o[...,:3]*A+np.array(c)*(1-A)).astype(np.uint8)
g=lambda a,h:cv2.resize(a,(int(a.shape[1]*h/a.shape[0]),h),interpolation=cv2.INTER_AREA)
cv2.imwrite(P+"../m/f3.png",np.hstack([g(su((120,190,120),"garage-buco.png"),700),g(su((250,251,251),"pizza.png"),700),g(cv2.imread(P+"interno.png"),700)])); cv2.imwrite(P+"../m/f4.png",g(su((250,251,251),"papillon.png"),600))
