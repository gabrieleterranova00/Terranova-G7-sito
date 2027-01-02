import numpy as np
from math import *
from scipy.signal import butter,sosfilt,fftconvolve
import scipy.io.wavfile as wf
from film import *
from film import VO
from tempi import tG3
import skia
from math import *
R=48000;N=int(round(DUR*R));rg=np.random.default_rng(7)
def bp(x,a,b,o=2):
    s=butter(o,[a/(R/2),min(.99,b/(R/2))],'band',output='sos');return sosfilt(s,x)
def lp(x,f,o=2):return sosfilt(butter(o,f/(R/2),output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f/(R/2),'high',output='sos'),x)
T=lambda d:np.arange(int(d*R))/R
def bus():return np.zeros((N,2))
def add(b,t,x,g=1,pan=0):     # circolare: cio' che esce dalla fine rientra all'inizio
    i=int(t*R)%N;idx=(i+np.arange(len(x)))%N;l,r=cos((pan+1)*pi/4)*1.414,sin((pan+1)*pi/4)*1.414
    np.add.at(b[:,0],idx,x*g*l);np.add.at(b[:,1],idx,x*g*r)
ir=lambda d,f:np.stack([lp(rg.normal(0,1,int(d*R))*np.exp(-T(d)*6.9/d),f) for _ in(0,1)],1)
def riv(b,d=2.2,f=3500,g=.25):
    I=ir(d,f);I/=np.sqrt((I**2).sum(0));o=np.zeros_like(b)
    for c in(0,1):
        y=fftconvolve(b[:,c],I[:,c]);o[:,c]=y[:N];o[:len(y)-N,c]+=y[N:]
    return b+o*g
def giro(x,n=R):       # rende un rumore ciclico
    w=np.linspace(0,1,n);y=x[:N].copy();y[:n]=x[:n]*np.sqrt(w)+x[N:N+n]*np.sqrt(1-w);return y
def rumore(f0,f1):return giro(bp(rg.normal(0,1,N+R),f0,f1))
def tuono(d=3.5):t=T(d);return lp(rg.normal(0,1,len(t)),120,3)*(np.exp(-t*1.3)*(1-np.exp(-t*18)))*(1+.5*np.sin(t*9))*6
def notifica(a=1174,b=880):
    t=T(.9);x=np.sin(2*pi*a*t)*np.exp(-t*9)+.35*np.sin(2*pi*a*2.01*t)*np.exp(-t*14);y=np.sin(2*pi*b*t)*np.exp(-t*6)+.3*np.sin(2*pi*b*2.01*t)*np.exp(-t*11);o=np.zeros(int(1.1*R));o[:len(x)]+=x;i=int(.13*R);o[i:i+len(y)]+=y;return o
def vibra():t=T(.42);return np.sign(np.sin(2*pi*155*t))*.5*np.minimum(1,t*60)*np.minimum(1,(.42-t)*40)
def soffio(d=.6,f0=300,f1=2600):t=T(d);e=np.sin(pi*t/d)**2;x=rg.normal(0,1,len(t));return (bp(x,f0,f1)*e)*.8
def graffio(d=.3):t=T(d);return bp(rg.normal(0,1,len(t)),1800,6000)*np.minimum(1,t*30)*np.exp(-t*7)
def bum(f=46,d=1.6):t=T(d);return np.sin(2*pi*(f*t+9*(1-np.exp(-t*14))/1.4))*np.exp(-t*3.2)
def toc(g):
    t=T(.35);x=np.sin(2*pi*92*t)*np.exp(-t*22)+.7*np.sin(2*pi*171*t)*np.exp(-t*30)+.35*np.sin(2*pi*410*t)*np.exp(-t*55)+.5*lp(rg.normal(0,1,len(t)),1500)*np.exp(-t*90);return x*g
def abbaio(f=330):
    t=T(.26);e=np.minimum(1,t*120)*np.exp(-t*13);ph=2*pi*np.cumsum(f*(1+.5*np.exp(-t*22)-.6*t))/R;x=sum(np.sin(k*ph)/k**.7 for k in range(1,9))+.7*rg.normal(0,1,len(t));return bp(x,260,2600)*e

fx=bus();t=np.arange(N)/R
def inv(P):x,y=zip(*P);return np.interp(t,x,y)
est=inv([(0,1.5),(tBal+.2,1.5),(tPio,.8),(tPre-.1,.8),(tPre+.3,.95),(tVib+.3,.75),(tDi,.8),(tApr,.6),(tOp,.5),(tNes,.30),(tTor,.26),(DUR-.1,1.3),(DUR,1.5)])
for c_ in(0,1):fx[:,c_]+=(rumore(900,7000)*.010+rumore(150,700)*.016)*est
neon=inv([(0,0),(tOp,0),(tNes,1),(tSl,1),(tSl+.1,.7),(tTor,.7),(DUR-.3,0),(DUR,0)]);fx+=(bp(np.sign(np.sin(2*pi*100*t)),180,1800)*.0045*neon)[:,None]      # neon del pianerottolo
for t0,g in((.35,.5),(tVib-.05,.22),(tVia+.02,.62),(tCas+.2,.25),(tSl+.02,.30)):add(fx,t0,tuono(),g*.5)
for t0 in(tVib+.02,tVib+.52):add(fx,t0,lp(vibra(),700),.17)
add(fx,tPre+.42,bp(rg.normal(0,1,int(.05*R)),1500,6000)*np.exp(-T(.05)*120),.16)      # il tasto
add(fx,tNF-.14,notifica(),.19);add(fx,tNF-.12,lp(vibra(),700),.15)
for t0,d in((tBal-.1,1.1),(tPio-.5,.9),(tVib-.25,.5),(VE1:=tSal-.5,.6),(tDi-.15,1.0),(tApr-.45,.9),(tArr,1.1),(tCas+1.0,1.1),(tEs-.1,.8),(tNF-.75,.6),(tSl-.85,.5),(tTor-.1,1.0)):add(fx,t0,soffio(d),.09)
for t0 in(tVib+1.25,tPar-.4,tMa-.12,tCas-.2):add(fx,t0,graffio(),.10)
kn=bus()
for j,g in enumerate((.95,1.05,1.25)):add(kn,tToc+.30*j,toc(g),.66)
fx+=riv(kn,1.3,2500,.35)
def cigolio(d,f0=300,am=95,rate=24):u=T(d);f=f0+am*np.sin(2*pi*.9*u)+40*np.sin(2*pi*2.3*u);return bp(np.sign(np.sin(2*pi*np.cumsum(f)/R))*(.5+.5*np.sign(np.sin(2*pi*rate*u))),350,2600)*np.sin(pi*u/d)**.6
po=bus();add(po,tMan+.15,cigolio(.5,520,120,31),.07);add(po,tOp-.05,toc(.5),.4);add(po,tOp+.05,cigolio(1.6),.075);add(po,tSl-.55,cigolio(.45,420,60,30),.05);add(po,tSl-.5,soffio(.5,200,1800),.22)
u=T(1.6);sb=(np.sin(2*pi*(52*u+10*(1-np.exp(-u*18))/1.6))*np.exp(-u*5)+.9*lp(rg.normal(0,1,len(u)),900)*np.exp(-u*16)+.5*bp(rg.normal(0,1,len(u)),900,5000)*np.exp(-u*40));add(po,tSl-.01,sb,.95);add(po,tSl+.06,toc(1.2),.5)      # la porta sbatte
fx+=riv(po,1.8,3000,.35)
pu=bus()
for i,b in enumerate(BOT):add(pu,b,toc(1.05+.15*(i%2)),.44+.16*(b>tG2)*(1-ease(tTor-.1,tTor+.4,b)),-.15 if i%2 else .15)
fx+=riv(pu,1.6,2200,.40)
pa=bus()
for t0,t1,p,g in((tEs,fin('Otto viene')-.1,.27,.28),(tSl+.25,tSl+.95,.22,.34),(tApr+.1,tMan-.2,.26,.20)):
    for j,b in enumerate(np.arange(t0,t1,p)):v=T(.16);add(pa,b,np.sin(2*pi*82*v)*np.exp(-v*38)+.4*lp(rg.normal(0,1,len(v)),700)*np.exp(-v*45),g,(-1)**j*.15)
for j,b in enumerate(np.arange(tOt,fin('Otto viene')+.6,.17)):v=T(.05);add(pa,b,bp(rg.normal(0,1,len(v)),1500,5000)*np.exp(-v*110),.07,.3)       # unghie di Otto
v=T(.5);add(pa,fin('Otto viene')+.25,sum(bp(rg.normal(0,1,len(v)),3500,9000)*np.exp(-np.abs(v-a)*70) for a in(.05,.16,.24)),.08)      # moschettone
for j in range(7):v=T(.10);f_=900+500*rg.random();add(pa,tNes+.3+j*.47,np.sin(2*pi*f_*v*(1+2*v))*np.exp(-v*45),.035,rg.uniform(-.6,.6))      # gocce
fx+=riv(pa,1.7,2800,.38)
ca=bus();add(ca,tSl+.62,abbaio(),.20,.3);add(ca,tSl+1.02,abbaio(300),.16,.3);add(ca,tG2-.25,abbaio(),.15,.3);fx+=riv(ca,1.5,2600,.35)
# ---- musica
mu=bus();cic=lambda f:round(f*DUR)/DUR
def bord(f,a,pan=0):
    f=cic(f);x=sum(np.sin(2*pi*cic(f*k)*t+k)/k**1.35 for k in range(1,9));v=1+.18*np.sin(2*pi*cic(.13)*t+f);mu[:,0]+=x*a*v*(1-pan*.4);mu[:,1]+=x*a*v*(1+pan*.4)
tes=inv([(0,.75),(tBal,.6),(tPre,.7),(tSal,.5),(tCan,.8),(tToc-.1,.55),(tToc,1.15),(tDi+.6,.7),(tVia-.2,.8),(tVia,1.25),(tApr-.3,.6),(tMan,.95),(tOp,1.25),(tOp+1.1,.30),(tArr,.55),(tCas,1.1),(tGu,.55),(tInv,.5),(tEs,.45),(tNF-.1,.9),(tSl-.6,.45),(tSl-.05,.12),(tSl,1.5),(tAi,1.1),(tG2,1.35),(tTor,1.45),(DUR-.35,1.0),(DUR,.75)])
bord(36.7,.050);bord(55,.030,-1);bord(73.4,.022,1);bord(77.8,.0085,-1);mu*=tes[:,None];mu[:,0]=lp(mu[:,0],420);mu[:,1]=lp(mu[:,1],420)
def archi(f,t0,d,a):      # archi che salgono
    u=T(d);x=sum(np.sin(2*pi*np.cumsum(f*k*(1+.0035*np.sin(2*pi*5.3*u+k)))/R)/k for k in range(1,12));return bp(x,200,5200)*np.sin(np.minimum(1,u/d)*pi/2)**2.2*np.minimum(1,(d-u)*14)*a
m2=bus()
def stri(t0,g,F,d=1.6):
    for f in F:u=T(d);add(m2,t0,bp(sum(np.sin(2*pi*f*k*u*(1+.002*np.sin(2*pi*6*u)))/k for k in range(1,8)),500,7500)*np.minimum(1,u*80)*np.exp(-u*2.2),g,rg.uniform(-.7,.7))
def sale(t0,t1,g,F):
    for f in F:add(m2,t0,archi(f,0,t1-t0,1),g,rg.uniform(-.6,.6))
sale(tMan-.2,tOp+.9,.024,(440,466.2,659.3,698.5));sale(tDi+.4,tVia,.014,(587.3,622.2));sale(tNF+.2,tSl-.25,.014,(587.3,622.2,830.6));sale(tAi+.3,tTor+.5,.022,(440,466.2,622.2,659.3,932.3))
stri(tVia,.022,(932.3,987.8,1318.5));stri(tCas+.1,.020,(880,932.3,1318.5));stri(tSl,.040,(880,932.3,987.8,1318.5,1396.9,1568),1.8);stri(DUR-.25,.024,(932.3,987.8,1318.5,1396.9))
def piano(f,d=3.2):u=T(d);return sum(np.sin(2*pi*f*k*sqrt(1+.0006*k*k)*u*(1+.0015*(k%2)))*np.exp(-u*(1.1+.7*k))/k**1.1 for k in range(1,9))*np.minimum(1,u*300)
B=DUR/round(DUR/ (60/66))        # battito: numero intero di giri, cosi' il loop non inciampa
nb=round(DUR/B)
for i in range(nb):
    tt=i*B
    if tToc-.9<tt<tToc+1.2 or tOp+.2<tt<tNes+1.4 or tSl-.7<tt<tSl+.6:continue
    u=T(.05);add(m2,tt,bp(rg.normal(0,1,len(u)),2200,5200)*np.exp(-u*130),.055 if i%2 else .075,-.3 if i%2 else .3);add(m2,tt,bum(48,.35)*.9,.19);add(m2,tt+.17,bum(44,.3),.11)
    if tt>tSl:add(m2,tt+B/2,bum(48,.35)*.9,.17)
for t0,n in((tAl,146.8),(tPio,138.6),(tPre,174.6),(tVib+.5,103.8),(tNie,146.8),(tMe+.2,174.6),(tCan+.1,138.6),(tChi+.98,98),(tAld,146.8),(tVia+.2,138.6),(tApr,174.6),(tNes,293.7),(tNes+1.0,277.2),(tImp+.6,146.8),(tPar,174.6),(tCas,103.8),(tGu+.3,220),(tGu+1.2,207.7),(tInv+.4,146.8),(tEs,174.6),(tOt,138.6),(tNF,69.3),(tNF+.02,98),(tSl+.5,69.3)):add(m2,t0,piano(n),.085);add(m2,t0+.008,piano(n*1.006),.045)
for t0,g in((DUR-.10,.42),(tAl,.34),(tVib,.34),(tCan+.1,.34),(tToc,.36),(tVia,.6),(tOp+.9,.3),(tCas,.45),(tGu+.3,.3),(tNF-.1,.5),(tSl,.9),(tAi,.4),(tG2,.45)):add(m2,t0,bum(41,2.0),g)
mu+=riv(m2,3.2,4200,.40)
# ---- voce
L=np.load('luca.npy').astype(float)[:N];G=np.load('giu.npy').astype(float)[:N]
def voce(x,c=.5):
    x=np.pad(x,(0,max(0,N-len(x))));x=hp(x,75);e=np.sqrt(lp(x**2,8).clip(1e-9));rf=np.percentile(e[e>.01],70);g=np.where(e>.006,(rf/np.maximum(e,.006))**c,1);g=lp(np.minimum(g,4),12);return x*g/rf
for p_,g_ in(('Preme',1.5),('Ma se',1.35),('Non sta',1.4),("chi c'è",1.3)):i0,i1=int((ini(p_)-.06)*R),int((fin(p_)+.06)*R);z_=L[i0:i1];L[i0:i1]=(z_+hp(z_,2200)*1.1)*g_
ug=int((tSl+.05)*R);L1,L2=L.copy(),L.copy();L1[ug:]=0;L2[:ug]=0
vo=voce(L1)*.135;gr=lambda x,g:np.tanh(x*g*2.2)/2.2*1.25;vu=gr(voce(L2,.35),.34);gi=gr(voce(G,.35),.32);gi=lp(gi,2400)*1.35+hp(gi,2400)*.55      # Giulia e' dietro la porta
vs=np.stack([vo,vo],1)+bp(vo,2500,7000)[:,None]*.25;vs=riv(vs,.5,3000,.05);vu=riv(np.stack([vu,vu],1)+bp(vu,2000,6000)[:,None]*.35,1.3,3600,.22);gs=riv(np.stack([gi*.8,gi*1.05],1),1.2,3000,.26);V=vs+vu+gs
env=lp(np.abs(V).max(1),6);env=env/(np.percentile(env,90)+1e-9);du=1-.60*np.clip(env,0,1);base=mu*du[:,None]*.95+fx*(1-.40*np.clip(env,0,1))[:,None]
fo=inv([(0,0),(tAi-.15,0),(tAi+.05,1),(tG3+.7,1),(tG3+1.0,0),(DUR,0)]);base=base*(1-.42*fo)[:,None];V=V*(1+.75*fo)[:,None]
r_=lambda z:20*np.log10(np.sqrt((z[int((tAi)*R):int((tG3+.6)*R)]**2).mean()));print('urla sopra il resto di dB',round(r_(V)-r_(base),1))
def salva(n,x,lufs=-14.6):
    import subprocess,json
    wf.write('_.wav',R,x.astype('f'));o=subprocess.run(['ffmpeg','-hide_banner','-i','_.wav','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(o[o.rindex('{'):o.rindex('}')+1]);g=10**((lufs-float(j['input_i']))/20)
    y=x*g;y=np.where(np.abs(y)>.66,np.sign(y)*(.66+.16*np.tanh((np.abs(y)-.66)/.16)),y);wf.write(n,R,y.astype('f'));print(n,j['input_i'],'picco',np.abs(y).max().round(2));return g
g=salva('mix.wav',V+base);wf.write('senza-voce.wav',R,np.clip((mu*.95+fx)*g*.95,-.95,.95).astype('f'))
