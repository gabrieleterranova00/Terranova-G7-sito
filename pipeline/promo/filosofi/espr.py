# Rende piu' espressiva una voce gia' registrata: intonazione, durate, forza e pause frase per frase, con lo stesso timbro (TD-PSOLA). python espr.py piano.json uscita.wav
import json,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,medfilt,resample_poly
from scipy.ndimage import gaussian_filter1d as gau
PI=json.load(open(sys.argv[1])); SR=48000; cache={}
def carica(f):
    if f not in cache:
        a,sr=sf.read(f); a=a if a.ndim==1 else a.mean(1); assert sr==SR; cache[f]=(a,altezza(a))
    return cache[f]
def altezza(a):  # F0 ogni 5 ms: correlazione normalizzata su 2 periodi + percorso ottimo
    b=resample_poly(a,1,4); sr=SR//4; b=sosfiltfilt(butter(4,900,fs=sr,output="sos"),b); H=60; W=300; lo,hi=sr//360,sr//68; n=(len(b)-W-hi-H)//H; C=np.zeros((n,hi-lo)); E=np.zeros(n)
    for i in range(n):
        x=b[i*H:i*H+W+hi]; q=np.concatenate([[0],np.cumsum(x**2)]); r=np.correlate(x,x[:W],"valid"); e=q[W:]-q[:-W]; r=r[:hi]; e=e[:hi]; C[i]=(r/np.sqrt(e*e[0]+1e-8))[lo:hi]; E[i]=np.sqrt(e[0]/W)
    L=np.arange(lo,hi); T=12*np.log2(L/L[0]); G=-np.minimum(.12*np.abs(T[:,None]-T[None]),.8); S=C-.0009*(L-lo); D=S[0].copy(); B=np.zeros((n,len(L)),int)
    for i in range(1,n): M=D[None]+G; B[i]=M.argmax(1); D=M[np.arange(len(L)),B[i]]+S[i]; D-=D.max()
    k=int(D.argmax()); p=np.zeros(n,int)
    for i in range(n-1,-1,-1): p[i]=k; k=B[i][k]
    v=(C[np.arange(n),p]>.6)&(E>.006); v=medfilt(v.astype(float),5)>.5; f0=np.where(v,sr/L[p],np.nan); return (np.arange(n)*H+(W+L[p])/2)/sr,f0,v,E
def segno(a,t0,t1,T,f0,v):  # tacche di periodo nei tratti sonori, ogni 6 ms altrove
    s=int(t0*SR); e=int(t1*SR); lp=sosfiltfilt(butter(3,[60,900],"band",fs=SR,output="sos"),a[max(0,s-4000):e+4000]); o=max(0,s-4000); M=[]; per=lambda x:np.interp(x/SR,T,np.where(np.isnan(f0),0,f0)); son=lambda x:v[min(len(v)-1,int(np.searchsorted(T,x/SR)))]
    pol=1 if np.abs(lp.max())>=np.abs(lp.min()) else -1; lp=lp*pol; x=s; prec=False
    while x<e:
        if son(x) and per(x)>50:
            p=SR/f0[min(len(f0)-1,int(np.searchsorted(T,x/SR)))]
            if not np.isfinite(p): x+=288; prec=False; continue
            if not prec: i=x-o; j=i+int(np.argmax(lp[i:i+int(p)])); M.append((j+o,p,1)); x=j+o; prec=True
            else: i=int(M[-1][0]+p*.8)-o; k=int(M[-1][0]+p*1.2)-o; w=lp[i:k]; 
            if prec and M[-1][0]!=x or prec and len(M)>1 and x==M[-1][0]: pass
            i=int(M[-1][0]+p*.82)-o; k=int(M[-1][0]+p*1.18)-o; z=lp[i:k]
            if len(z)<4: break
            pes=1-.25*np.abs(np.linspace(-1,1,len(z))); y=int(np.argmax(z*pes+(z.min()<0)*0))+i+o
            if y>=e: break
            M.append((y,p,1)); x=y+1
        else: x=max(x,M[-1][0]+288 if M else x); M.append((x,288,0)); x+=288; prec=False
    return M
def frase(q):
    a,(T,f0,v,E)=carica(q["f"]); t0,t1=q["da"],q["a"]; M=segno(a,t0,t1,T,f0,v); d=t1-t0; z=(T>=t0)&(T<=t1)&v
    med=np.exp(np.nanmedian(np.log(f0[z]))); lf=np.where(v,f0,np.nan); idx=np.arange(len(T)); ok=~np.isnan(lf); st=12*np.log2(np.interp(idx,idx[ok],lf[ok])/med); st=np.clip(st,-7,9); piano=gau(st,3)
    amp=q.get("amp",1.3); su=q.get("su",0); G=q.get("gesti",[])   # gesti: [centro 0-1, larghezza, semitoni]; forza: [centro, larghezza, dB]; lento: [centro, larghezza, fattore]
    camp=lambda u,c:sum(h*np.exp(-.5*((u-m)/w)**2) for m,w,h in c) if c else 0
    def rap(x): u=(x/SR-t0)/d; s=np.interp(x/SR,T,piano); t=su+(amp-1)*s+camp(u,G)+(q["coda"]*max(0,(u-q.get("codada",.72))/(1-q.get("codada",.72)))**1.6 if "coda" in q else 0); lim=np.clip(s+t,-8,12)-s; return 2**(lim/12)
    vel=lambda x:q.get("dur",1)*(1+camp((x/SR-t0)/d,q.get("lento",[])))
    m=np.array([x[0] for x in M]); 
    # mappa dei tempi
    g=np.linspace(t0*SR,t1*SR,400); w=np.array([vel(x) for x in g]); out=np.concatenate([[0],np.cumsum((w[1:]+w[:-1])/2*np.diff(g))]); n=int(out[-1])+2400; y=np.zeros(n+4800); k=np.zeros_like(y); inv=lambda o:np.interp(o,out,g); o=0.
    while o<out[-1]:
        x=inv(o); i=int(np.abs(m-x).argmin()); c,p,s=M[i]; p1=(M[i+1][0]-c) if i+1<len(M) and M[i+1][2]==s else p; p0=(c-M[i-1][0]) if i and M[i-1][2]==s else p; r=rap(x) if s else 1; L=int(np.clip(p0,40,900)); R=int(np.clip(p1,40,900))
        if s: h=(L+R)/2/r
        else: h=288
        W=np.concatenate([.5-.5*np.cos(np.pi*np.arange(L)/L),.5+.5*np.cos(np.pi*np.arange(R)/R)]); b=c-L; pz=a[max(0,b):c+R]; 
        if len(pz)<len(W): W=W[-len(pz):] if b<0 else W[:len(pz)]
        ce=int(o)+1200-L; 
        if ce<0: o+=h; continue
        y[ce:ce+len(pz)]+=pz*W; k[ce:ce+len(pz)]+=W; o+=h
    y=y/np.maximum(k,.45); u=(np.interp(np.arange(len(y))-1200,out,g)/SR-t0)/d; y*=10**((q.get("db",0)+camp(u,q.get("forza",[])))/20); f=int(.012*SR); e=int(out[-1])+1200; y=y[1200-f:e+f]; y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y
if __name__=="__main__":
    Y=[np.zeros(int(.05*SR))]; t=.05; R=[]
    for q in PI["frasi"]:
        y=frase(q); R.append([q["id"],q["testo"],round(t,3),round(len(y)/SR,3)]); z=np.zeros(int(q["pausa"]*SR)); Y+=[y,z]; t+=(len(y)+len(z))/SR
    y=np.concatenate(Y); y/=np.abs(y).max()*1.05; sf.write(sys.argv[2],y,SR); json.dump(R,open(sys.argv[2][:-4]+".json","w"),ensure_ascii=False,indent=0); print(round(len(y)/SR,2))
