# Rilievi: maschera -> argento cesellato (normali, altezza, sagoma); ritratti -> grigio + normali + altezza; ricamo del G7; capi. python mats.py [gruppo]
import cv2,sys,os,glob,numpy as np,onnxruntime as ort
from scipy import ndimage as nd
S="/tmp/claude-0/s/968278816548/scratchpad/"; U="comp/a/"; B=S+"filosofi/busti/"; g=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s)
def scrivi(n,nx,ny,h,a): cv2.imwrite(U+n+".png",(np.clip(np.dstack([h,ny*.5+.5,nx*.5+.5,a]),0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,4])   # R=nx G=ny B=altezza A
def cesello(m,smusso,bordo=0,tondo=.0):
    """m 0-1; bordi smussati come metallo tagliato, faccia piana appena bombata"""
    if bordo: m=np.pad(m,bordo)
    d=nd.distance_transform_edt(m>.5); h=np.clip(d/smusso,0,1); h=np.sin(h*np.pi/2); h=h*(1-tondo)+tondo*np.clip(d/(d.max()+1),0,1)**.6; h=g(h,1.6)
    gx,gy=np.gradient(h)[1],np.gradient(h)[0]; k=smusso*.85; nx,ny=-gx*k,gy*k; z=np.sqrt(1+nx*nx+ny*ny); return nx/z,ny/z,h,m
al=lambda f:cv2.imread(f,-1)[...,3].astype(np.float32)/255
def segni():
    x=al("mask-lupo.png"); im=cv2.imread("mask-lupo.png",-1); blu=((im[...,0].astype(int)-im[...,2]>50)&(im[...,3]>128)).astype(np.float32); scrivi("lupo",*cesello(x,15,24,.25)); cv2.imwrite(U+"lupo-occhi.png",(np.pad(g(blu,1.2),24)*255).astype(np.uint8)); ys,xs=np.nonzero(blu>.5); s=xs<xs.mean(); print("occhi lupo",xs[s].mean()+24,ys[s].mean()+24,xs[~s].mean()+24,ys[~s].mean()+24,x.shape)
    scrivi("g7",*cesello(al("mask-g7.png"),11,20)); [scrivi("g7-"+q,*cesello(al(f"mask-g7-{q}.png"),11,20)) for q in("g","7")]; scrivi("nome",*cesello(al("mask-nome.png"),5,14))
    for f in glob.glob("mask-p-*.png"): m=al(f); scrivi("p-"+f[7:-4],*cesello(m,13,10)); print(f,m.shape)
ses=None
def prof(b):
    global ses
    if ses is None: ses=ort.InferenceSession(S+"modelli/midas-small.onnx",providers=["CPUExecutionProvider"])
    def f(b): x=cv2.cvtColor(cv2.resize(b,(256,256),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)/255.; x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32); return ses.run(None,{ses.get_inputs()[0].name:x})[0].squeeze()
    d=(f(b)+f(b[:,::-1])[:,::-1])/2; d=cv2.resize(d,(b.shape[1],b.shape[0]),interpolation=cv2.INTER_CUBIC); a,z=np.percentile(d,[1,99.7]); return np.clip((d-a)/(z-a),0,1)
def ritratto(n,b,a,d,fine,grana):
    L=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; H=d*1.0; w=b.shape[1]; e=g(H,w/160)*w*.16; e+=(g(L,w/420)-g(L,w/45))*w*fine; e+=(L-g(L,w/420))*w*grana
    gy,gx=np.gradient(e); nx,ny=-gx,gy; z=np.sqrt(1+nx*nx+ny*ny); nx/=z; ny/=z
    cv2.imwrite(U+n+".png",(np.clip(np.dstack([ny*.5+.5,nx*.5+.5,L,a]),0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,4])   # R=grigio G=nx B=ny A
    cv2.imwrite(U+n+"-z.png",cv2.resize((g(H,w/200).clip(0,1)*255).astype(np.uint8),(w//2,b.shape[0]//2),interpolation=cv2.INTER_AREA)); print(n,b.shape)
def busti():
    for n in("aristotele","socrate"):
        i=cv2.imread(B+n+"-ok.png",-1); h,w=i.shape[:2]; a=i[...,3].astype(np.float32)/255; z=cv2.imread(S+f"filosofi/comp/assets/{n}-z.png",0).astype(np.float32)/255; ritratto(n,i[...,:3],a,cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC),.024,.014)
def quadri():
    f="rif/eraclito.jpg" if os.path.exists("rif/eraclito.jpg") else B+"eraclito-r.png"; i=cv2.imread(f); w=i.shape[1]; k=w/1103; i=i[int(16*k):int(892*k),int(100*k):int(940*k)]; i=(255*(i/255.)**.78).astype(np.uint8); ritratto("eraclito",i,np.ones(i.shape[:2],np.float32),prof(i),.05,.03)
    f="rif/epitteto.jpg" if os.path.exists("rif/epitteto.jpg") else B+"epitteto-r.png"; i=cv2.imread(f); k=i.shape[1]/1001; i=i[int(300*k):int(1500*k),int(24*k):int(975*k)]; i=cv2.fastNlMeansDenoising(i,None,6,5,15) if k<1.2 else i; ritratto("epitteto",i,np.ones(i.shape[:2],np.float32),prof(cv2.GaussianBlur(i,(0,0),4*k)),.010,.0)
def capi():
    for n in("tshirt","polo","maglione"):
        i=cv2.imread("/home/user/terranova-g7-sito/pipeline/galleria/sito/a/"+n+".webp",-1); cv2.imwrite(U+n+".png",i)
    # volume della maglietta: busto e maniche gonfi, pieghe ricavate dalla foto; R G = normale, B = profondità
    i=cv2.imread(U+"tshirt.png",-1).astype(np.float32)/255; a=i[...,3]; h,w=a.shape; L=i[...,:3].mean(2); d=nd.distance_transform_edt(np.pad(a>.5,2))[2:-2,2:-2]; b=np.sqrt(np.clip(1-(1-np.clip(d/235,0,1))**2,0,1)); H=g(b,16)*150
    p=g(L*(a>.5),5)/np.maximum(g((a>.5)*1.,5),.05); H+=np.clip(p-g(p,60),-.05,.05)*80*(d>20); yy,xx=np.mgrid[0:h,0:w].astype(np.float32); X=(xx-w/2)/w
    H+=(np.sin(X*19+yy*.0062+1.2)*np.sin(yy*.0051+X*3)*5+np.sin(X*31-yy*.0088)*2.6)*np.clip((yy-430)/420,0,1)*np.clip(d/90,0,1)
    gy,gx=np.gradient(g(H,2.5)); nx,ny=-gx,gy; z=np.sqrt(1+nx*nx+ny*ny); cv2.imwrite(U+"tshirt-n.png",(np.clip(np.dstack([H/170,ny/z*.5+.5,nx/z*.5+.5]),0,1)*255+.5).astype(np.uint8)); cv2.imwrite(U+"tshirt-z.png",(np.clip(g(H,5)/170,0,1)*255).astype(np.uint8))
    y0,x0=int(h/2-250),int(w/2+148); print("ricamo: profondita",H[y0-40:y0+40,x0-40:x0+40].mean(),"inclinazione",[(q[y0-40:y0+40,x0-40:x0+40]/z[y0-40:y0+40,x0-40:x0+40]).mean() for q in(nx,ny)])
    # ricamo del G7 finale: filo in diagonale, bordo bombato
    m=al("mask-g7.png"); m=cv2.dilate(m,np.ones((7,7)));m=np.pad(m,24); d=nd.distance_transform_edt(m>.5); h=np.sqrt(np.clip(1-(1-np.clip(d/17,0,1))**2,0,1)); yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]].astype(np.float32); R=np.random.default_rng(3); on=g(R.standard_normal(m.shape),22)*18; q=((xx*.62+yy+on)/9.5); f=np.abs(np.sin(q*np.pi)); fibra=g(R.standard_normal(m.shape),1)*.12
    e=(h*9+h*(f**.6*4.2+fibra*2)); gy,gx=np.gradient(g(e,.8)); nx,ny=-gx*1.1,gy*1.1; z=np.sqrt(1+nx*nx+ny*ny); scrivi("g7-filo",nx/z,ny/z,h*(.55+.45*f),np.clip(g(m,.8),0,1))
G=sys.argv[1:] or ["segni","busti","quadri","capi"]
for k in G: globals()[k]()
