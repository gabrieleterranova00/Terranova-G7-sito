# Uso: python suoni.py <voce.wav> <parole.json> <uscita.wav>. Musica e suoni originali, tutti sintetizzati qui.
import sys, json, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; J=json.load(open(sys.argv[2])); T,FINE=J["T"],J["FINE"]; N=int(SR*FINE); rng=np.random.default_rng(7)
mus,fx,riv=(np.zeros((N,2)) for _ in range(3)); tt=lambda d:np.arange(int(SR*d))/SR; hz=lambda m:440*2**((m-69)/12)
def flt(x,f,k="low",o=2): return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),k,output="sos"),x)
def metti(b,x,at,g=1,pan=0,r=0):
    i=int(at*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; s=np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)*g; b[i:i+len(x)]+=s
    if r: riv[i:i+len(x)]+=s*r
def rum(d): return rng.standard_normal(int(SR*d))
def colpo(f=38,d=1.6):   # colpo da cinema: discesa grave, corpo, schiocco
    x=tt(d); y=np.sin(2*np.pi*np.cumsum(f+130*np.exp(-x*26))/SR)*np.exp(-x*3.1); y+=.55*flt(rum(d),420)*np.exp(-x*8)*3; y[:int(.03*SR)]+=flt(rum(.03),[1800,7000],"band")[:int(.03*SR)]*np.exp(-tt(.03)*120)*.9; return np.tanh(y*1.7)
def cassa(): x=tt(.32); return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(46+150*np.exp(-x*38))/SR)*np.exp(-x*11))
def soffio(d,su=True,a=350,z=7500):   # aria che cresce fino allo stacco
    x=tt(d); k=(x/d) if su else 1-x/d; n=rum(d); y=np.zeros(len(x)); fasce=np.geomspace(a,z,7)
    for i in range(6): y+=flt(n,[fasce[i],fasce[i+1]],"band")*np.exp(-((k*5-i)**2)/1.1)
    return y*k**2.2*np.minimum(1,(d-x)/.012)
def vetro(m,d=1.1): x=tt(d); return sum(a*np.sin(2*np.pi*hz(m)*r*x)*np.exp(-x*q) for r,a,q in((1,1,4),(2.76,.45,7),(5.4,.22,12),(8.9,.1,18)))
def lama(d=.55): x=tt(d); return sum(np.sin(2*np.pi*f*(1-.05*x)*x+3*np.sin(2*np.pi*f*.31*x)*np.exp(-x*9)) for f in(2310,3470,5120,6890))*np.exp(-x*7.5)*.25+flt(rum(d),4000,"high")*np.exp(-x*26)*.6
def tocco(): x=tt(.045); return flt(rum(.045),[1500,6500],"band")*np.exp(-x*150)+.5*np.sin(2*np.pi*1900*x)*np.exp(-x*160)
def taglio(): x=tt(.2); return flt(rum(.2),[2600,9000],"band")*np.minimum(1,x/.05)*np.exp(-x*16)
def corda(n,d,f=900):
    x=tt(d); y=sum(((hz(m)*(1+q)*x+rng.uniform())%1-.5) for m in n for q in(-.004,.0,.005)); return flt(y,f)*np.minimum(1,x/.35)*np.minimum(1,(d-x)/.35)/len(n)
FIRMA=[55,62,67,79]   # sol, re, sol: la firma sonora del marchio
def firma(at,g):
    for i,(m,dt) in enumerate(((67,0),(74,.14),(79,.30),(91,.30))): metti(fx,vetro(m,2.2),at+dt,g*(.62 if m==91 else 1),(-.25,.25,0,0)[i],.9)
# --- musica: battito fermo a 120, basso a ottavi, accordi scuri che salgono al lupo ---
acc=[(43,50,58,62),(39,46,55,62),(36,43,51,58),(38,45,50,57)]; bas=[31,27,24,26]
vuoti=[(T["preferisco"],T["io"]),(T["maposto"],T["fine"]+.75)]; piano=lambda s:any(a<=s<b for a,b in vuoti)
for i in range(int(FINE//2)+1):
    s=i*2.0; k=i%4; metti(mus,corda(acc[k],2.3,650 if s<30 else 1100),s,.20 if piano(s) else .26,0,.25)
for k in range(int(FINE/.25)):
    s=k*.25; b=bas[int(s//2)%4]
    if s<T["quale"] or s>=T["fine"]: continue
    if not piano(s):
        x=tt(.23); metti(mus,np.tanh(2.2*flt(((hz(b+12)*x)%1-.5),320 if s<30 else 520))*np.exp(-x*7),s,.33 if k%2 else .2)
        if k%2==0: metti(mus,cassa(),s,.62)
        if k%4==2: metti(mus,flt(rum(.16),[1100,6000],"band")*np.exp(-tt(.16)*26),s,.26,0,.25)
        metti(mus,flt(rum(.05),8000,"high")*np.exp(-tt(.05)*85),s+.125,.13,.35 if k%2 else -.35)
    elif k%4==0: metti(mus,cassa(),s,.34); metti(mus,cassa(),s+.17,.20)   # cuore
# --- suoni sui gesti ---
stacchi=[T[k] for k in("quale","ti","due0","allo","chat","mi","volonta","grok","scelgo","ma","serve","claude","preferisco","io","linea1","capo1","linea2","capo2","unsolo","lupo")]+T["diventi"]+T["v"][:4]
for i,s in enumerate(stacchi):
    d=.34 if s not in T["diventi"] else .16; metti(fx,soffio(d),s-d,.34,(-1)**i*.35); metti(fx,colpo(52,.5),s,.26)
for s in T["loghi"]: metti(fx,colpo(48,.7),s,.62,0,.2); metti(fx,lama(.3),s,.16)
for k,g in(("epitteto",1),("eraclito",.95),("aristotele",.95),("socrate",.95),("questo",1.15)): metti(fx,soffio(.7,a=200),T[k]-.7,.55); metti(fx,colpo(36,2),T[k],g,0,.35)
for s in T["v"][:4]: metti(fx,colpo(44,.9),s,.55,0,.25)
for g in("p_mi","p_scelgo","p_serve"):
    for i,(s,_) in enumerate(T[g]): metti(fx,tocco(),s,.26,(-1)**i*.25); metti(fx,vetro((74,77,79,82,86)[i%5],.35),s,.035)
for i in range(4): metti(fx,taglio(),T["scarto"]+i*.035,.55,(-.4,.3,-.2,.4)[i])
metti(fx,soffio(.6,False),T["scarto"]+.22,.35); metti(fx,colpo(40,1),T["non"],.6,0,.4)
x=tt(1.25); metti(fx,flt(rum(1.25),[2200,5200],"band")*(.6+.4*np.sin(2*np.pi*9*x))*np.sin(np.pi*x/1.25),T["costruendo"],.10); metti(fx,colpo(40,1.2),T["zero"],.7,0,.3)
for i,s in enumerate(T["v"][:4]): metti(fx,vetro((67,70,74,79)[i],1.3),s+.03,.11,0,.6)
firma(T["seven"],.13); metti(fx,colpo(34,1.6),T["libero"],.55,0,.5); metti(fx,colpo(38,1.2),T["tu"],.8,0,.5)
metti(fx,lama(.6),T["capo1"]+.10,.16,.3,.5); metti(fx,lama(.6),T["capo2"]+.12,.18,-.3,.5)
# --- chiusura: lama, cerchio, un istante di silenzio, colpo e firma ---
F,C=T["fine"],T["colpo"]; metti(fx,soffio(.22,a=900,z=11000),F-.02,.6); metti(fx,lama(.9),F+.20,.55,0,.6); metti(fx,colpo(50,.5),F+.20,.5)
d=C-F-.24; x=tt(d); metti(fx,np.sin(2*np.pi*np.cumsum(np.geomspace(196,784,len(x)))/SR)*(x/d)**1.5*np.minimum(1,(d-x)/.01),F+.17,.11,0,.4); metti(fx,soffio(d,a=300,z=9000),F+.17,.5)
metti(fx,colpo(31,2.0),C,1.55,0,.55); metti(fx,lama(1.2),C,.35,0,.7); metti(mus,corda((43,50,55,62,67),2.0,1500),C,.42,0,.3); firma(C+.04,.30)
metti(fx,colpo(46,.6),T["frase"],.4); metti(fx,colpo(46,.6),T["frase"]+.22,.45); metti(fx,tocco(),T["frase"]+.75,.35)
# --- voce davanti, il resto si abbassa ---
with wave.open(sys.argv[1]) as w: v=np.frombuffer(w.readframes(w.getnframes()),"<i2")/32768.; assert w.getframerate()==SR and w.getnchannels()==1
v=np.pad(v[:N],(0,max(0,N-len(v)))); v=flt(v,75,"high"); v=np.tanh(v*(.15/np.sqrt(np.mean(v[np.abs(v)>.01]**2)))*1.1)
env=np.sqrt(np.maximum(0,flt(v**2,7,o=1))); giu=np.clip(env/.10,0,1)
ir=np.stack([flt(rum(1.9),[180,5200],"band")*np.exp(-tt(1.9)*3.2) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); amb=np.stack([fftconvolve(riv[:,c],ir[:,c])[:N] for c in(0,1)],1)
m=mus*(1-.70*giu)[:,None]*.50+(fx*.62+amb*.35)*(1-.55*giu)[:,None]
q=np.interp(np.arange(N)/SR,[0,.01,C-.075,C-.06,C-.002,C,FINE-.45,FINE],[0,1,1,.02,.02,1,1,0]); m*=q[:,None]
y=np.tanh((m+v[:,None]*1.0)*1.05); y*=.89/np.abs(y).max()
with wave.open(sys.argv[3],"wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype("<i2").tobytes())
rms=lambda a:20*np.log10(np.sqrt(np.mean(a**2))+1e-9); p=giu>.5; print("durante la voce: voce %.1f dB, resto %.1f dB"%(rms(v[p]),rms(m[p])))
