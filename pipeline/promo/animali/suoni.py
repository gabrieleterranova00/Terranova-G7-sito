# Uso: python suoni.py <voce.wav> <uscita.wav>. Musica e suoni originali, tutti sintetizzati qui (strumenti di filosofi4/suoni.py).
import sys, json, wave, os
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
QUI=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(QUI+"/parole.json")); src=open(QUI+"/../filosofi4/suoni.py").read()
a=src.index("SR=48000"); b=src.index("# --- musica"); exec(src[a:b].replace("J=json.load(open(sys.argv[2])); ",""))
MI,ST=T["mio"],T["lupo"]+.62
# --- musica: respiro lento, battito dal secondo animale, vuoto su «da zero», crescita dal lupo in poi ---
acc=[(43,50,58,62),(39,46,55,62),(36,43,51,58),(38,45,50,57)]; alto=[(43,50,55,62,67),(46,53,58,62,70),(39,46,55,58,67),(41,48,53,60,69)]
vuoti=[(T["poi"]-.1,T["corvo"]-.1),(T["capito"]-.3,T["resist"]-.05),(T["quando"]+.1,ST)]; vuoto=lambda s:any(p<=s<q for p,q in vuoti)
for i in range(int(FINE/2.4)+1):
    s=i*2.4
    if T["zero"]-1.6<s<T["ma"]-.4: continue
    su=s>T["mac"]-1; metti(mus,corda((alto if su else acc)[i%4],2.8,1500 if su else 620+14*s),s,.30 if su else .25,0,.35)
bas=[31,27,24,26]
for k in range(int(FINE/.3)):
    s=k*.3; b=bas[int(s//2.4)%4]
    if s<T["tardi"]-.1 or s>T["qui"]+1.6 or vuoto(s): continue
    x=tt(.28); metti(mus,np.tanh(2*flt(((hz(b+12)*x)%1-.5),300 if s<30 else 460))*np.exp(-x*6.5),s,.26 if k%2 else .17)
    if k%4==0: metti(mus,cassa(),s,.46)
    if k%4==2 and s>T["claude"]: metti(mus,flt(rum(.16),[1100,6000],"band")*np.exp(-tt(.16)*26),s,.16,0,.3)
    if s>T["mac"]: metti(mus,flt(rum(.05),8000,"high")*np.exp(-tt(.05)*85),s+.15,.10,.35 if k%2 else -.35)
for s in np.arange(T["ma"]+.1,T["lupo"]-.3,.62): metti(mus,cassa(),s,.30); metti(mus,cassa(),s+.16,.18)   # cuore
def vento(d,f0,f1): x=tt(d); n=rum(d); y=flt(n,[f0,f1],"band")*(.6+.4*np.sin(2*np.pi*.7*x+1)*np.sin(2*np.pi*.23*x)); return y*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.5)
def acqua(d): # bolle: note brevi che salgono
    y=np.zeros(int(SR*d))
    for _ in range(int(26*d)):
        e=rng.uniform(.03,.09); x=tt(e); f=rng.uniform(320,1300); q=np.sin(2*np.pi*np.cumsum(f*(1+1.3*x/e))/SR)*np.sin(np.pi*x/e)**2; i=int(rng.uniform(0,max(.01,d-e))*SR); y[i:i+len(q)]+=q[:len(y)-i]*rng.uniform(.2,1)
    return y
def frana(at,n,d,g,sale=True): # vetri che tintinnano
    for i in range(n):
        q=(i+rng.uniform())/n; metti(fx,vetro(rng.choice([79,82,86,87,91,94,98]),rng.uniform(.25,.7)),at+d*(q**.7 if sale else q),g*rng.uniform(.3,1),rng.uniform(-.7,.7),.5)
# --- gesti ---
metti(fx,colpo(40,1.6),.0,.55,0,.4); metti(fx,colpo(48,.8),T["ho"]+.72,.40); metti(fx,soffio(.5,False),T["ho"]-.1,.25)
def nome(k,f=40): metti(fx,soffio(.4,a=250),T[k]-.42,.34); metti(fx,colpo(f,1.5),T[k],.72,0,.4); metti(fx,lama(.6),T[k]+.02,.13,.2,.5)
for k in("tardi","polpo","corvo","giard","lupo"): nome(k)
metti(fx,vento(2.6,240,1500),T["eppure"],.55,-.25,.2); metti(fx,vento(2.2,900,4200),T["attr"],.32,.35,.2); metti(fx,colpo(35,2),T["resiste"],1.0,0,.5); metti(fx,lama(.9),T["resiste"],.22,0,.6)
metti(fx,soffio(.75,a=180,z=3200),10.40,.6); metti(fx,flt(rum(1.2),900)*np.exp(-tt(1.2)*3.2)*2,11.05,.42,0,.4); metti(fx,acqua(2.4),11.0,.13,.2,.4); metti(fx,acqua(1.6),11.4,.08,-.5,.4)
for s in(T["cambia"],T["adatta"]+.15): metti(fx,soffio(.7,False,a=250,z=5200),s,.22,.3,.5); frana(s,7,.6,.05)
metti(fx,soffio(.95,a=90,z=1300),T["poi"]+.10,.75,0,.4); metti(fx,colpo(30,1.8),15.72,.6,0,.5); metti(fx,soffio(.8,False,a=150,z=2600),15.9,.30,0,.4)
frana(T["pezzi"]-.05,16,1.0,.10); frana(T["ricomp"],9,.6,.09); [metti(fx,vetro(m,1.8),T["utile"]+i*.05,.11,(-.3,0,.3)[i],.8) for i,m in enumerate((67,74,79))]
metti(fx,soffio(.62,a=300,z=8000),20.68,.60,.4,.2); metti(fx,soffio(.5,False),21.28,.28,-.3,.2)
for i,m in enumerate((74,79,82,86,91)): metti(fx,vetro(m,1.1),T["framm"]+i*.13,.06,-.4+.2*i,.6)
metti(fx,vetro(86,1.6),T["cura"],.10,0,.8); metti(fx,soffio(.7,a=200,z=4200),26.75,.42,0,.3); metti(fx,colpo(44,1),T["due"]+.02,.42,0,.3)
frana(27.6,12,1.1,.07); metti(fx,colpo(37,1.7),T["quasi2"],.78,0,.5); metti(fx,lama(.7),T["quasi2"],.16,0,.5); metti(fx,soffio(.6,False),T["senza"]-.1,.22,0,.3)
metti(fx,soffio(.5,False,a=120,z=2000),T["capito"]-.3,.35,0,.4)
for i,k in enumerate(("resist","adatt","racc")): metti(fx,taglio(),T[k]-.2,.5,(-.4,.4,-.2)[i]); metti(fx,colpo((46,42,38)[i],1),T[k],.60,0,.3)
metti(fx,colpo(34,1.6),T["tutto"],.85,0,.4); metti(fx,lama(.7),T["tutto"],.2,0,.5)
for i in range(3): metti(fx,soffio(.32,a=600,z=6000),T["quando"]+i*.07+.22,.28,(-.4,0,.4)[i])
metti(fx,colpo(30,2.0),T["zero"]+.10,.75,0,.7)
metti(fx,vento(6.2,180,900),37.5,.34,-.3,.2); metti(fx,vento(6.0,600,2200),37.7,.12,.4,.2); frana(38.0,14,1.8,.045,False)
metti(fx,soffio(ST-39.35,a=160,z=9500),39.35,.62,0,.3); frana(39.5,26,ST-39.55,.085); metti(fx,colpo(31,2.2),ST,1.05,0,.6); metti(fx,lama(1),ST,.25,0,.7)
metti(fx,soffio(.9,a=140,z=2600),T["mac"]-.2,.35,0,.3); metti(fx,colpo(36,1.8),T["branco"],.85,0,.5)
for i in range(12): metti(fx,vetro((67,70,74,79,82,86)[i%6],.8),T["mac"]+.16+i*.115,.06,(-1)**i*.5,.7)
metti(fx,colpo(40,1.2),T["come"],.6,0,.4); metti(fx,soffio(.62,a=200,z=9000),T["marchio"]-.52,.55,0,.3); metti(fx,colpo(33,2),T["marchio"]+.1,.95,0,.5); metti(fx,lama(1.1),T["marchio"]+.12,.28,0,.7)
firma(T["seven"]+.02,.22); metti(fx,soffio(.45,False),T["etu"]-.3,.26,0,.3); metti(fx,colpo(46,.8),T["che2"]+.4,.45,0,.3)
for i in range(17): metti(fx,tocco(),T["scriv"]+.2+i/17,.16,.2)
metti(fx,colpo(32,2.2),T["qui"]+.02,1.0,0,.6); metti(mus,corda((43,50,55,62,67,74),3.0,1900),T["qui"],.46,0,.4); firma(T["qui"]+1.3,.17)
# --- voce davanti, il resto si abbassa ---
with wave.open(sys.argv[1]) as w: v=np.frombuffer(w.readframes(w.getnframes()),"<i2")/32768.; assert w.getframerate()==SR; v=v.reshape(-1,w.getnchannels()).mean(1)
v=np.pad(v[:N],(0,max(0,N-len(v)))); v=flt(v,75,"high"); v=np.tanh(v*(.15/np.sqrt(np.mean(v[np.abs(v)>.01]**2)))*1.1)
env=np.sqrt(np.maximum(0,flt(v**2,7,o=1))); giu=np.clip(env/.10,0,1)
ir=np.stack([flt(rum(2.3),[160,5200],"band")*np.exp(-tt(2.3)*2.7) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); amb=np.stack([fftconvolve(riv[:,c],ir[:,c])[:N] for c in(0,1)],1)
m=mus*(1-.66*giu)[:,None]*.56+(fx*.60+amb*.38)*(1-.52*giu)[:,None]
q=np.interp(np.arange(N)/SR,[0,.02,ST-.09,ST-.07,ST-.004,ST,FINE-.9,FINE],[0,1,1,.05,.05,1,1,0]); m*=q[:,None]
y=np.tanh((m+v[:,None])*1.05); y*=.89/np.abs(y).max()
with wave.open(sys.argv[2],"wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype("<i2").tobytes())
rms=lambda a:20*np.log10(np.sqrt(np.mean(a**2))+1e-9); p=giu>.5; print("durante la voce: voce %.1f dB, resto %.1f dB"%(rms(v[p]),rms(m[p])))
