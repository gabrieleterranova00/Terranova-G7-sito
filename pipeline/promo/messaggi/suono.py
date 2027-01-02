import numpy as np
from math import *
from scipy.signal import butter,sosfilt,fftconvolve
import scipy.io.wavfile as wf
import tempi;from tempi import DUR,ini,fin,GIU,W0,BU
tLa=W0+1.78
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
# tempi
q=lambda s:ini(s)
tT=fin('Ventidue')+.30
# ---- effetti
fx=bus()
for c in(0,1):fx[:,c]+=rumore(900,7000)*.010+rumore(150,700)*.016                # pioggia sui vetri
def tuono(d=3.5):t=T(d);return lp(rg.normal(0,1,len(t)),120,3)*(np.exp(-t*1.3)*(1-np.exp(-t*18)))*(1+.5*np.sin(t*9))*6
for t0,g in((.50,.22),(q('apri la porta')+.25,.20),(q('Chi')+.15,.30),(tLa+.05,.62)):add(fx,t0,tuono(),g*.55)
def notifica(a=1174,b=880):
    t=T(.9);x=np.sin(2*pi*a*t)*np.exp(-t*9)+.35*np.sin(2*pi*a*2.01*t)*np.exp(-t*14);y=np.sin(2*pi*b*t)*np.exp(-t*6)+.3*np.sin(2*pi*b*2.01*t)*np.exp(-t*11);o=np.zeros(int(1.1*R));o[:len(x)]+=x;i=int(.13*R);o[i:i+len(y)]+=y;return o
def vibra():t=T(.42);return np.sign(np.sin(2*pi*155*t))*.5*np.minimum(1,t*60)*np.minimum(1,(.42-t)*40)
for t0 in(.42,q('Ha sba')-.04,q('Non guardare')-.18):add(fx,t0,notifica(),.17);add(fx,t0,lp(vibra(),700),.11)
add(fx,q('Un altro')-.45,lp(vibra(),500),.10);add(fx,q('Il telefono')-.05,lp(vibra(),500),.08)
def soffio(d=.6,f0=300,f1=2600):t=T(d);e=np.sin(pi*t/d)**2;x=rg.normal(0,1,len(t));return (bp(x,f0,f1)*e)*.8
for t0,d in((q('Da...')-.3,.7),(q('Stesso nome')-.3,.5),(q('Ma io')-.1,.5),(q('E la data')-.25,.5),(q('apri la porta')-.15,.6),(q('In casa')-.2,1.2),(q('Qualcuno')+.3,1.2),(fin('e mi fissa')+.45,.8),(q('La porta era')-.5,.9),(q('Un altro')-.5,.6),(W0,1.0),(DUR-.8,.8)):add(fx,t0,soffio(d),.085)
def graffio(d=.3):t=T(d);return bp(rg.normal(0,1,len(t)),1800,6000)*np.minimum(1,t*30)*np.exp(-t*7)
for t0 in(q('Stesso num'),q('Stesso nome'),q('è quella'),q('apri la porta')-.1):add(fx,t0,graffio(),.10)
def bum(f=46,d=1.6):t=T(d);return np.sin(2*pi*(f*t+9*(1-np.exp(-t*14))/1.4))*np.exp(-t*3.2)
def toc(g):
    t=T(.35);x=np.sin(2*pi*92*t)*np.exp(-t*22)+.7*np.sin(2*pi*171*t)*np.exp(-t*30)+.35*np.sin(2*pi*410*t)*np.exp(-t*55)+.5*lp(rg.normal(0,1,len(t)),1500)*np.exp(-t*90);return x*g
kn=bus()
for j,g in enumerate((.85,.92,1.05)):add(kn,tT+.30*j,toc(g),.62)
for j,g in enumerate((.95,1.05,1.25)):add(kn,BU+.30*j,toc(g),.66)
fx+=riv(kn,1.3,2500,.35)
add(fx,W0-.03,bp(rg.normal(0,1,int(.3*R)),900,5000)*np.exp(-T(.3)*25),.12);add(fx,tT+.58,bp(rg.normal(0,1,int(.3*R)),900,5000)*np.exp(-T(.3)*25),.10)   # la lampada muore
pa=bus()
for j in range(5):    # passi
    t=T(.16);add(pa,q('Mi avvicino')-.25+j*.29,(np.sin(2*pi*78*t)*np.exp(-t*38)+.4*lp(rg.normal(0,1,len(t)),700)*np.exp(-t*45)),.26,(-1)**j*.15)
t=T(.95);f=420+160*np.sin(2*pi*1.1*t)+60*rg.normal(0,1,len(t)).cumsum()/900;cr=bp(np.sign(np.sin(2*pi*np.cumsum(f)/R))*(.5+.5*np.sign(np.sin(2*pi*31*t))),500,3200)*np.sin(pi*t/.95)**.6;add(pa,q('si abbassa'),cr,.10)
add(pa,q('si abbassa')+.9,toc(.5),.35)
for j,t0 in enumerate((q('Dallo')-.1,q('Dallo')+.5,q('Dallo')+1.1,q('Dallo')+1.7,q('Dallo')+2.3)):t=T(.14);add(pa,t0,lp(np.sin(2*pi*95*t)*np.exp(-t*40)+.5*rg.normal(0,1,len(t))*np.exp(-t*50),500),.16)
t=T(1.0);ch=sum(bp(rg.normal(0,1,len(t)),3000,9000)*np.exp(-np.abs(t-a)*60) for a in(.1,.22,.3,.46,.6));add(pa,q('Sta rien')+.35,ch,.07)   # chiavi
fx+=riv(pa,1.4,2600,.30)
def ringhio(d,f=62):
    t=T(d);m=.55+.45*np.sin(2*pi*27*t+2*np.sin(2*pi*5*t));x=np.sign(np.sin(2*pi*f*t+3*np.sin(2*pi*3*t)))+.8*rg.normal(0,1,len(t));return bp(x,110,900)*m*np.minimum(1,t*8)*np.minimum(1,(d-t)*6)
def abbaio(f=330):
    t=T(.26);e=np.minimum(1,t*120)*np.exp(-t*13);ph=2*pi*np.cumsum(f*(1+.5*np.exp(-t*22)-.6*t))/R;x=sum(np.sin(k*ph)/k**.7 for k in range(1,9))+.7*rg.normal(0,1,len(t));return bp(x,260,2600)*e
ca=bus();tm=q('e Otto')+.30
add(ca,tm-.35,ringhio(.5),.20);add(ca,tm-.12,abbaio(),.36);add(ca,tm+.02,bum(60,.8),.34);add(ca,tm+.03,bp(rg.normal(0,1,int(.1*R)),1500,7000)*np.exp(-T(.1)*50),.35);add(ca,tm+.62,ringhio(1.4),.08);add(ca,q('Non l')+1.2,ringhio(1.2,55),.07)
add(ca,W0+.55,ringhio(1.35,55),.085)
fx+=riv(ca,1.0,3000,.18)
po=bus();t=T(.9);f=300+90*np.sin(2*pi*.9*t);add(po,GIU-.55,bp(np.sign(np.sin(2*pi*np.cumsum(f)/R))*(.5+.5*np.sign(np.sin(2*pi*24*t))),350,2200)*np.sin(pi*t/.9),.05);add(po,GIU+2.45+.36,toc(1.0),.55);fx+=riv(po,1.2,2500,.3)
# ---- musica: bordone, orologio, cuore, pianoforte scordato, tensione
mu=bus();t=np.arange(N)/R;cic=lambda f:round(f*DUR)/DUR
def bord(f,a,pan=0):
    f=cic(f);x=sum(np.sin(2*pi*cic(f*k)*t+k)/k**1.35 for k in range(1,9));v=1+.18*np.sin(2*pi*cic(.13)*t+f);mu[:,0]+=x*a*v*(1-pan*.4);mu[:,1]+=x*a*v*(1+pan*.4)
def inv(P):x,y=zip(*P);return np.interp(t,x,y)
tes=inv([(0,.55),(3,.5),(q('In casa'),.45),(q('Ventidue'),.6),(tT,.95),(q('Mi avv'),.65),(q('si abb'),.95),(tm,1.15),(tm+1.2,.5),(q('Dallo'),.55),(q('Poi si'),.75),(q('e mi'),1.2),(GIU-.2,.35),(GIU+2.5,.35),(q('Ha sba'),.9),(q('La porta era'),.7),(BU,1.0),(q('Apro'),.45),(fin('o non')+1.6,.6),(q('Un altro'),.8),(W0,.35),(tLa-.1,.55),(tLa,1.35),(DUR-.4,.75),(DUR,.55)])
bord(36.7,.050);bord(55,.030,-1);bord(73.4,.022,1);bord(77.8,.0085,-1);mu*=tes[:,None]
mu[:,0]=lp(mu[:,0],420);mu[:,1]=lp(mu[:,1],420)
def archi(f,t0,d,a):      # archi che salgono
    u=T(d);x=sum(np.sin(2*pi*np.cumsum(f*k*(1+.0035*np.sin(2*pi*5.3*u+k)))/R)/k for k in range(1,12));return bp(x,200,5200)*np.sin(np.minimum(1,u/d)*pi/2)**2.2*np.minimum(1,(d-u)*14)*a
m2=bus()
for f in(587.3,622.2,830.6):add(m2,q('La maniglia'),archi(f,0,tm-q('La maniglia'),1),.022,rg.uniform(-.6,.6))
for f in(440,466.2,659.3,698.5):add(m2,q('Poi si'),archi(f,0,q('e mi')-q('Poi si')+.15,1),.022,rg.uniform(-.6,.6))
for f in(932.3,987.8,1318.5,1396.9,1480):
    u=T(1.5);x=bp(sum(np.sin(2*pi*f*k*u*(1+.002*np.sin(2*pi*6*u)))/k for k in range(1,8)),500,7500)*np.minimum(1,u*80)*np.exp(-u*2.3);add(m2,q('e mi')+.12,x,.035,rg.uniform(-.7,.7))
for f in(440,466.2,659.3,698.5):add(m2,tLa-1.2,archi(f,0,1.25,1),.020,rg.uniform(-.6,.6))
for f in(880,932.3,987.8,1318.5,1396.9,1568):
    u=T(1.7);x=bp(sum(np.sin(2*pi*f*k*u*(1+.002*np.sin(2*pi*6*u)))/k for k in range(1,8)),500,7500)*np.minimum(1,u*80)*np.exp(-u*2.1);add(m2,tLa,x,.040,rg.uniform(-.7,.7))
def piano(f,d=3.2):u=T(d);return sum(np.sin(2*pi*f*k*sqrt(1+.0006*k*k)*u*(1+.0015*(k%2)))*np.exp(-u*(1.1+.7*k))/k**1.1 for k in range(1,9))*np.minimum(1,u*300)
B=DUR/round(DUR/ (60/66))        # battito: numero intero di giri, cosi' il loop non inciampa
nb=round(DUR/B)
for i in range(nb):
    tt=i*B;zitto=tT-1.1<tt<tT+.1 or q('e mi')-.2<tt<GIU+2.4 or W0-.05<tt<tLa
    if zitto:continue
    u=T(.05);add(m2,tt,bp(rg.normal(0,1,len(u)),2200,5200)*np.exp(-u*130),.055 if i%2 else .075,-.3 if i%2 else .3)
    if tt>q('Ventidue')or tt<8:add(m2,tt,bum(48,.35)*.9,.17);add(m2,tt+.17,bum(44,.3),.10)
for t0,n in((0,146.8),(q('Da...'),174.6),(q('me!'),138.6),(q('Stesso num'),146.8),(q('non ho'),174.6),(q('è quella'),220),(q('apri la porta'),103.8),(q('In casa')+1,146.8),(q('Otto'),174.6),(q('E io'),138.6),(q('Chi'),98),(GIU+.1,293.7),(GIU+1.3,277.2),(GIU+2.9,146.8),(q('Ha sba'),69.3),(q('Ha sba')+.02,98),(q('La porta era'),146.8),(q('Come fa')+.2,174.6),(q('Tu...'),138.6),(fin('o non')+.5,146.8),(fin('o non')+1.5,138.6),(q('la fine'),98),(W0+.9,69.3)):add(m2,t0,piano(n),.085);add(m2,t0+.008,piano(n*1.006),.045)
for t0,g in((DUR-.22,.24),(q('me!'),.36),(q('è quella')+.45,.34),(q('apri la porta'),.42),(tT,.30),(tm,.42),(q('e mi')+.12,.60),(q('Ha sba'),.50),(q('Non guardare')-.1,.4),(tLa,.75)):add(m2,t0,bum(41,2.0),g)
mu+=riv(m2,3.2,4200,.40)
# ---- voce
L=np.load('luca.npy').astype(float)[:N];G=np.load('giu.npy').astype(float)[:N]
def voce(x,c=.5):
    x=np.pad(x,(0,max(0,N-len(x))));x=hp(x,75);e=np.sqrt(lp(x**2,8).clip(1e-9));rf=np.percentile(e[e>.01],70);g=np.where(e>.006,(rf/np.maximum(e,.006))**c,1);g=lp(np.minimum(g,4),12);return x*g/rf
vo=voce(L)*.105;gi=voce(G)*.10
vs=np.stack([vo,vo],1)+bp(vo,2500,7000)[:,None]*.25;gs=riv(np.stack([gi*.85,gi*1.05],1),1.1,3800,.22)
vs=riv(vs,.5,3000,.05);V=vs+gs
env=lp(np.abs(V).max(1),6);env=env/(np.percentile(env,90)+1e-9);du=1-.52*np.clip(env,0,1);base=mu*du[:,None]*.95+fx*(1-.25*np.clip(env,0,1))[:,None]
def salva(n,x,lufs=-14.6):
    import subprocess,json
    wf.write('_.wav',R,x.astype('f'));o=subprocess.run(['ffmpeg','-hide_banner','-i','_.wav','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(o[o.rindex('{'):o.rindex('}')+1]);g=10**((lufs-float(j['input_i']))/20)
    y=x*g;y=np.where(np.abs(y)>.66,np.sign(y)*(.66+.16*np.tanh((np.abs(y)-.66)/.16)),y);wf.write(n,R,y.astype('f'));print(n,j['input_i'],'picco',np.abs(y).max().round(2));return g
g=salva('mix.wav',V+base);wf.write('senza-voce.wav',R,np.clip((mu*.95+fx)*g*.95,-.95,.95).astype('f'))
