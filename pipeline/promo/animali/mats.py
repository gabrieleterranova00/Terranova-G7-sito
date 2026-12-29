# materiali degli animali: colore pulito, sagoma, disparità, volume, fondale senza animale, maschera delle luci. python mats.py <n>
import sys,json,numpy as np,cv2,onnxruntime as o
from scipy import ndimage as nd
S="/tmp/claude-0/s/968278816548/scratchpad/";so=o.SessionOptions();so.intra_op_num_threads=2;g=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s)
F={"tardi":"1-tardigrado","polpo":"2-polpo","corvo":"3-corvo","giard":"4-giardiniere","lupo":"5-lupo"};W,H=2160,3840;w,h=1080,1920
# orizzonte e piedi in frazioni dell'altezza
OR={"tardi":(.40,.66),"polpo":(None,.5),"corvo":(.60,.69),"giard":(.50,.72),"lupo":(.575,.715)}
def ritaglia(a,box):
    x0,y0,x1,y1=box;c=a[y0:y1,x0:x1];s=o.InferenceSession(S+"modelli/isnet-general-use.onnx",so);q=cv2.resize(c,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255-.5
    m=s.run(None,{s.get_inputs()[0].name:q.transpose(2,0,1)[None]})[0][0,0];m=((m-m.min())/(m.max()-m.min())).clip(0,1);r=np.zeros(a.shape[:2],np.float32);r[y0:y1,x0:x1]=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC).clip(0,1);return r
def specchio(b,buco,y0=0,y1=None):
    """riempie il buco riga per riga con ciò che sta ai lati, ribaltato, sfumando al centro"""
    r=b.copy();n=b.shape[1];buco=nd.binary_dilation(buco,iterations=6)
    lo=np.full(b.shape[0],-1);hi=lo.copy()
    for y in range(b.shape[0]):
        x=np.nonzero(buco[y])[0]
        if len(x):lo[y],hi[y]=x[0],x[-1]
    ok=lo>=0
    if ok.any(): # bordi regolari da una riga all'altra
        i=np.nonzero(ok)[0];lo[i]=nd.minimum_filter1d(lo[i],41);hi[i]=nd.maximum_filter1d(hi[i],41);lo[i]=g(lo[i][None].astype(np.float32),9)[0];hi[i]=g(hi[i][None].astype(np.float32),9)[0]+2
        for y in i:
            a,z=max(1,int(lo[y])),min(n-2,int(hi[y]));x=np.arange(a,z+1);tri=lambda k,m:np.abs((k+m)%(2*m)-m) if m>0 else k*0;L=(a-tri(x-a,a)).clip(0,n-1) if a>2 else x*0;q=n-1-z;R=(z+tri(z-x,q)).clip(0,n-1) if q>2 else x*0+n-1;p=(x-a)/max(1,z-a)
            wl=a/(a+(n-z)+1e-3)
            p=np.clip((p-(.5-.18))/.36,0,1) if .2<wl<.8 else (np.zeros_like(p) if wl>=.8 else np.ones_like(p));p=p*p*(3-2*p);r[y,x]=b[y,L]*(1-p)[:,None]+b[y,R]*p[:,None]
    m=g(buco,3)[...,None].clip(0,1);m=np.maximum(m,buco[...,None]);return r*m+b*(1-m)
def fai(n):
    a4=cv2.imread(f"mat/{F[n]}-x4.png");a=cv2.resize(a4,(W,H),interpolation=cv2.INTER_AREA);del a4
    m0=cv2.resize(cv2.imread(f"mat/{F[n]}-m.png",0),(W,H)).astype(np.float32)/255
    if n=="giard":m0[:, int(.605*W):]=0
    ys,xs=np.nonzero(m0>.5);k=90;box=(max(0,xs.min()-k),max(0,ys.min()-k),min(W,xs.max()+k),min(H,ys.max()+k));m=ritaglia(a,box)
    if n=="giard":m[:, int(.605*W):]=0
    L=a.max(2).astype(np.float32)/255
    if n=="polpo":yy=np.arange(H)[:,None]/H;m=np.maximum(m,np.clip((g(L,1.5)-.085)/.09,0,1)*cv2.dilate((m0>.3).astype(np.uint8),np.ones((141,141)))*np.clip((yy-.46)/.05,0,1))
    lab,k=nd.label(m>.35);z=nd.sum(m>.35,lab,range(1,k+1));v=lab==1+int(np.argmax(z));m*=g(nd.binary_dilation(v,iterations=6),2)
    if n=="tardi": # terzo occhietto via
        q=np.zeros((H,W),np.uint8)
        for (x,y,r) in((341,543,17),(140,518,12)):cv2.circle(q,(int(x*3),int(y*3)),r*3,255,-1)
        s=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);t=cv2.resize(q,(w,h));f=cv2.resize(cv2.inpaint(s,t,7,cv2.INPAINT_TELEA),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32);e=g(q/255.,5)[...,None];gr=a.astype(np.float32);det=np.roll(gr-np.dstack([g(gr[...,c],9) for c in range(3)]),(150,-20),(0,1));a=(gr*(1-e)+(f+det*.8)*e).clip(0,255).astype(np.uint8)
    cv2.imwrite(f"comp/a/{n}.jpg",a,[1,93])
    s=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);ms=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA);buco=ms>.04
    # luci: schegge, pezzi blu, occhi
    lu=np.zeros((h,w),np.float32);B,G,R=[s[...,i].astype(np.float32)/255 for i in range(3)]
    if n=="corvo":
        Q=[[(145,175),(300,170),(383,175),(378,260),(345,300),(268,290)],[(50,315),(110,283),(272,305),(272,378),(148,435),(95,395)],[(228,440),(295,352),(400,365),(512,405),(505,450),(348,537),(232,490)],[(452,527),(640,475),(652,510),(585,605),(515,612),(470,585)],[(693,575),(785,480),(838,483),(908,590),(908,640),(818,672),(715,612)],[(935,480),(965,450),(1055,460),(1190,565),(1185,603),(1003,637),(945,560)],[(1098,440),(1130,393),(1340,415),(1350,480),(1345,528),(1255,535),(1110,478)],[(1125,295),(1320,238),(1405,305),(1395,340),(1275,390),(1125,325)],[(1033,180),(1100,137),(1165,133),(1265,178),(1262,210),(1130,275),(1035,215)],[(928,80),(950,53),(1055,62),(1058,120),(1010,143),(940,95)],[(870,178),(990,168),(1003,205),(985,240),(930,243)],[(915,340),(960,320),(1010,345),(1037,385),(1035,415),(915,385)],[(160,855),(250,600),(435,705),(437,748),(170,855)],[(975,735),(1105,712),(1090,783),(1035,770)],[(1168,730),(1245,645),(1290,655),(1292,735),(1243,773)],[(460,235),(478,232),(530,290),(533,320),(485,318)],[(838,140),(850,105),(888,98),(885,150),(850,178)]]
        P=[{"p":[[round((70+x/2.4)/720,5),round((860+y/2.4)/1280,5)] for x,y in q]} for q in Q]
        json.dump(P,open("mat/schegge.json","w"));lu=np.zeros((h,w),np.uint8);[cv2.fillConvexPoly(lu,(np.array(q["p"])*[w,h]).astype(np.int32),255) for q in P];print("schegge",len(P));sp=nd.binary_dilation(lu>0,iterations=7);s=cv2.inpaint(s,(sp*255).astype(np.uint8),9,cv2.INPAINT_TELEA);gr=np.random.default_rng(2).standard_normal((h,w,1))*7;s=np.where(sp[...,None],(s*.92+g(gr[...,0],1.1)[...,None]*2.2).clip(0,255),s).astype(np.uint8);lu=lu/255.
    if n=="giard":lu=np.clip((B-R-.22)/.25,0,1)*(ms<.3);lu[:int(.55*h)]=0
    if n=="polpo":lu=np.clip((B-R-.08)/.28,0,1)
    if n=="lupo":
        for x,y in((323,447),(397,447)):yy,xx=np.mgrid[0:h,0:w];lu=np.maximum(lu,np.clip(1.6-np.hypot(xx-x*1.5,(yy-y*1.5)*1.15)/11,0,1)*np.clip((B-R-.06)/.15,0,1))
    cv2.imwrite(f"comp/a/{n}-l.png",(g(lu,1)*255).clip(0,255).astype(np.uint8))
    b=s.astype(np.float32)
    if n=="polpo":
        lo=cv2.resize(s,(108,192),interpolation=cv2.INTER_AREA);q=nd.binary_dilation(cv2.resize(ms,(108,192))>.03,iterations=4);lo=cv2.inpaint(lo,(q*255).astype(np.uint8),5,cv2.INPAINT_NS);p=np.dstack([g(cv2.resize(lo,(w,h),interpolation=cv2.INTER_CUBIC)[...,c],22) for c in range(3)]);e=g(nd.binary_dilation(buco,iterations=14),8)[...,None];b=b*(1-e)+p*e
    elif n=="giard":
        c=b.copy();yo=int(.505*h);up=np.arange(h);sotto=np.minimum(h-1,up+int(.215*h));c=b[sotto];rb=np.array([b[y,20:60].mean(0) if y<int(.6*h) else b[y,60:].mean(0)*0+1 for y in range(h)])
        lm=g(b.mean(2),40);rif=lm[:, 30:31];rif=np.where(np.arange(h)[:,None]>int(.56*h),np.interp(np.arange(h),[.56*h,.735*h],[lm[int(.56*h),30],lm[int(.735*h),300]])[:,None],rif);lc=g(c.mean(2),40);c=c*(rif/np.maximum(lc,1))[...,None];e=g(nd.binary_dilation(buco,iterations=7),4)[...,None].clip(0,1);b=b*(1-e)+c*e
    else:b=specchio(b,buco)
    cv2.imwrite(f"comp/a/{n}-b.jpg",b.clip(0,255).astype(np.uint8),[1,93])
    y=np.arange(h)/h;yh,yf=OR[n];d=np.zeros((h,w),np.float32) if yh is None else np.repeat(((y-yh)/(1-yh)).clip(0,1)[:,None],w,1).astype(np.float32)
    if n=="giard":pass
    dt=nd.distance_transform_edt(ms>.5);rel=np.sqrt(np.clip(dt/ (dt.max()*.8),0,1));rel=g(rel,14);l=cv2.cvtColor(cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA),6).astype(np.float32)/255;rel=(rel*.8+.2*g(l,6)/max(.2,g(l,6).max())).clip(0,1)
    cv2.imwrite(f"comp/a/{n}-m.png",(np.dstack([rel,d,ms.clip(0,1)])*255+.5).astype(np.uint8));mm=cv2.resize(m,(1620,2880),interpolation=cv2.INTER_AREA);mm=np.clip((mm-.06)/.9,0,1);cv2.imwrite(f"comp/a/{n}-s.png",(mm*255).astype(np.uint8))
    v=(b*.0+np.array([90,20,160]))*(1-ms[...,None])+cv2.resize(a,(w,h))*ms[...,None];cv2.imwrite(f"mat/{n}-v.jpg",np.hstack([cv2.resize(x.astype(np.uint8),(360,640),interpolation=cv2.INTER_AREA) for x in(v,b.clip(0,255),cv2.merge([(lu*255).clip(0,255).astype(np.uint8)]*3))]))
for n in sys.argv[1:]:fai(n);print(n,flush=True)
