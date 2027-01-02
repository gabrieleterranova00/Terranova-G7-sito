import numpy as np
from math import *
from scipy.signal import butter,sosfilt,fftconvolve
import scipy.io.wavfile as wf
from film import *
from film import VO
from tempi import ZA,PRO,BOT,tS0,tU0
from sopra import PH0,PHM,PHZ,tMP,tM2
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
def cigolio(d,f0=300,am=95,rate=24):u=T(d);f=f0+am*np.sin(2*pi*.9*u)+40*np.sin(2*pi*2.3*u);return bp(np.sign(np.sin(2*pi*np.cumsum(f)/R))*(.5+.5*np.sign(np.sin(2*pi*rate*u))),350,2600)*np.sin(pi*u/d)**.6
q_=fin("c'è")
est=inv([(0,.35),(tCh,.45),(tCo,.9),(tOt,.9),(tAn,.6),(tFo,.5),(tEo,.8),(tQu,.55),(DUR,.35)])
for c_ in(0,1):fx[:,c_]+=(rumore(900,7000)*.010+rumore(150,700)*.016)*est
for t0,g in((tMn+1.85,.35),(tFo-.40,.3),(tDt-.5,.6),(q_+.3,.5)):add(fx,t0,tuono(),g*.5)
for t0,d in((.03,.7),(ZA-.50,.55),(ZA+.18,.9),(tAb-.2,.9),(fin('Ma abb')+.1,.9),(tCh-.9,1.0),(tCo-.35,1.1),(tOt+.4,1.3),(tAn-.25,.9),(tBr-.05,.7),(tLe+.1,.8),(tMs-.1,.8),(PHZ-.05,.7),(tSd-.6,.8),(tDt-.95,1.0),(tQu-.25,.8),(q_+.05,.9),(tPp-.7,.8)):add(fx,t0,soffio(d),.085)
for t0,d,g in((tFo+.05,.75,.13),(tSc+.15,1.3,.16),(PH0-.05,.65,.13)):add(fx,t0,soffio(d,500,4200),g)
for t0 in(tCr-.1,tCm-.1,tSa-.1,tDt-1.0,ini('E in mano')+.75):add(fx,t0,graffio(.34),.10)
for j in range(3):add(fx,tVu+.01+.16*j,graffio(.22),.20);add(fx,tVu+.02+.16*j,toc(.8),.30)
for j in range(4):v=T(.6);add(fx,tOt-.25+.42*j,np.sin(2*pi*523*v)*np.exp(-v*9)*np.minimum(1,v*200),.035,-.3)
# porta, passi, unghie, abbraccio
po=bus();add(po,ZA-.40,cigolio(.36,300,60,22),.05);add(po,ZA+.80,cigolio(.75,360,90,27),.07)
for d_,g in((0,1.),(.07,.7)):v=T(.10);add(po,ZA-.60+d_,bp(rg.normal(0,1,len(v)),1400,6500)*np.exp(-v*90)+.8*np.sin(2*pi*620*v)*np.exp(-v*55),.20*g,.15)      # la maniglia scatta
pu=bus()
for i,b in enumerate(BOT):add(pu,b,toc(1.05+.15*(i%2)),.50+.10*(b>tU0),-.15 if i%2 else .15)
add(pu,.80,abbaio(),.17,-.4);add(pu,1.35,abbaio(300),.14,-.4);add(pu,3.55,abbaio(),.13,-.4);fx+=riv(pu,1.6,2200,.40)
for j,b in enumerate(np.arange(ZA+.5,ZA+1.45,.13)):v=T(.05);add(po,b,bp(rg.normal(0,1,len(v)),1500,5000)*np.exp(-v*110),.09,.3)
add(po,ZA+1.45,lp(soffio(.35,150,1500),1500),.30)
def guaito(f=620,d=.38):u=T(d);ph=2*pi*np.cumsum(f*(1+.35*np.sin(pi*u/d)))/R;return bp(np.sin(ph)+.3*np.sin(2*ph),300,3000)*np.sin(pi*u/d)**1.3
add(po,ZA+1.75,guaito(),.05,.2);add(po,ZA+2.25,guaito(560,.3),.04,.2);add(po,tFo-1.3,guaito(700,.25),.035)
for t0,t1,p,g in((4.86,ZA-.1,.17,.22),(tGiu+.1,tCh-.1,.27,.28),(tCr-.3,tVu+.4,.24,.13)):
    for j,b in enumerate(np.arange(t0,t1,p)):v=T(.16);add(po,b,np.sin(2*pi*82*v)*np.exp(-v*38)+.4*lp(rg.normal(0,1,len(v)),700)*np.exp(-v*45),g,(-1)**j*.15)
fx+=riv(po,1.4,2800,.30)
# Otto annusa
for j,b in enumerate(np.arange(tAn-.05,tFo-.1,.19)):add(fx,b,bp(rg.normal(0,1,int(.11*R)),700,3800)*np.sin(pi*T(.11)[:int(.11*R)]/.11)**2,.075*(1 if j%5<3 else .35),.25)
# foto: carta; scatto
add(fx,tFo+.06,bp(rg.normal(0,1,int(.16*R)),2500,9000)*np.exp(-T(.16)*26),.12)
def scatto():
    x=np.zeros(int(.3*R))
    for a,g,k in((0,1,170),(.075,.8,140)):i=int(a*R);v=T(.09);x[i:i+len(v)]+=g*(bp(rg.normal(0,1,len(v)),1200,8000)*np.exp(-v*k)+.5*np.sin(2*pi*380*v)*np.exp(-v*90))
    return x
add(fx,tBa-.12,scatto(),.42);v=T(1.1);add(fx,tBa-.05,np.sin(2*pi*(5200+1500*v)*v)*np.exp(-v*4)*np.minimum(1,v*30),.008)
# messaggio
for d_ in(0,.5):add(fx,PHM+.02+d_,lp(vibra(),700),.17)
add(fx,PHM-.02,notifica(),.20)
# coda che batte sul tappeto
for j,b in enumerate(np.arange(tEo-.1,tPp+.9,1/6.8)):
    g=.16*(1-ease(tDt-.3,tDt+.3,b))+.055*(b>tQu-.2);v=T(.12)
    if b<tDt+.3 or b>tQu-.2:add(fx,b,np.sin(2*pi*110*v)*np.exp(-v*45)+.5*lp(rg.normal(0,1,len(v)),900)*np.exp(-v*60),g,.3)
# la lampada trema, dietro la tenda qualcuno respira, la tenda si apre
u=T(.5);add(fx,tQu-.15,bp(np.sign(np.sin(2*pi*100*u))*(np.sin(64*u)>.1),200,4000)*(1-u/.5),.05)
re=giro(bp(rg.normal(0,1,N+R),350,1900))*np.clip(np.sin(2*pi*.42*t),0,1)**1.5*inv([(0,0),(tQu+.4,0),(q_+.5,1),(tTor-.1,1.25),(tTor+.15,0),(DUR,0)]);fx+=re[:,None]*.045
for j,b in enumerate(np.arange(q_+.25,tTor+.5,.62)):
    for d_,g in((0,1),(.17,.7)):v=T(.22);add(fx,b+d_,np.sin(2*pi*54*v)*np.exp(-v*17),.34*g)
for j in range(9):b=tFe+.1+1.5*(j/9)**.8;v=T(.06);add(fx,b,np.sin(2*pi*(2600+300*rg.random())*v)*np.exp(-v*80),.022,rg.uniform(-.4,.4))      # anelli sul bastone
add(fx,tFe,bp(rg.normal(0,1,int(1.9*R)),1200,5200)*np.sin(pi*T(1.9)/1.9)**1.5,.030)
v=T(.22);add(fx,tMP+.02,np.sin(2*pi*(420+900*v)*v)*np.exp(-v*18),.14);add(fx,tM2+.02,np.sin(2*pi*(620+1500*v)*v)*np.exp(-v*16),.14)
u=T(tFe-.10-tQu);add(fx,tQu,bp(np.sign(np.sin(2*pi*100*u)),300,3000)*np.minimum(1,u*3)*(.8+.2*np.sin(2*pi*.37*u)),.010,.1);v=T(.12);add(fx,tFe-.12,bp(rg.normal(0,1,len(v)),1500,7000)*np.exp(-v*110)+.5*np.sin(2*pi*300*v)*np.exp(-v*60),.16,.1)      # clic: buio
# ---- musica del proprietario, tagliata sui momenti di questo episodio
mu=bus()
_r,_g=wf.read('gem_in.wav');assert _r==R;_g=_g.astype(float)/32768
def pezzo(a,b,d,ent,usc,vol):
    x=_g[int(a*R):int((a+d)*R)].copy();n,m=max(1,int(ent*R)),max(1,int(usc*R));x[:n]*=np.sin(np.linspace(0,pi/2,n))[:,None]**2;x[-m:]*=np.cos(np.linspace(0,pi/2,m))[:,None]**2
    idx=(int(round(b*R))+np.arange(len(x)))%N;np.add.at(mu,idx,x*vol)
CL=DUR+4.80-tQu                                    # archi dalla tenda al giro dopo: il colmo cade quando i pugni si fermano
pezzo(52.95,ZA+1.15,tCh-.25-ZA-1.15,.35,.8,1.15)           # pianoforte: l'abbraccio
NOTA=tCo+.05;pezzo(8.95,NOTA-7.05,tAn-NOTA+7.05+.1,1.0,.6,1.0)     # violoncello e orologio; la nota forte apre la mappa
pezzo(18.6,tAn-.3,tAl-tAn+.35,.4,.3,1.35)            # quasi silenzio: l'angolo
pezzo(23.75,tAl-.25,tBa-.22-tAl+.25,.06,.12,.95)     # archi: la foto
pezzo(17.0,tBa+.75,tEo-tBa-.85,.8,.6,1.5)            # l'ombra, il messaggio
pezzo(66.95,tEo-.2,tQu-.12-tEo+.2,.10,.25,1.05)      # Otto scodinzola, dietro la tenda...
pezzo(51.35-CL,tQu,CL+.25,.3,.35,1.05)              # c'e' qualcuno: archi fino al giro dopo
mu*=inv([(0,.85),(1.9,.85),(4.7,1.0),(5.1,1.0),(ZA+.1,.4),(ZA+.95,.4),(ZA+1.15,1),(tQu-.25,1),(tQu,.8),(tPp-.1,.8),(tPp+1.9,.65),(tTor+.1,.95),(DUR,.85)])[:,None]
m2=bus()
def stri(t0,g,F,d=1.6):
    for f in F:u=T(d);add(m2,t0,bp(sum(np.sin(2*pi*f*k*u*(1+.002*np.sin(2*pi*6*u)))/k for k in range(1,8)),500,7500)*np.minimum(1,u*80)*np.exp(-u*2.2),g,rg.uniform(-.7,.7))
stri(tBa-.12,.011,(932.3,987.8,1318.5));stri(tQu-.28,.016,(880,932.3,987.8,1396.9),1.0)
for t0,g in((.02,.55),(4.84,.55),(ZA+.20,.30),(tCo-.1,.35),(tVu,.30),(tAl-.2,.35),(tLe+.9,.25),(tBa-.1,.30),(PHM,.55),(tQu-.28,.62),(tTor+.02,.5)):add(m2,t0,bum(41,2.0),g)
mu=mu*.55+riv(m2,3.2,4200,.40)
# ---- voce
L=np.load('luca.npy').astype(float)[:N];G=np.load('giu.npy').astype(float)[:N]
def voce(x,c=.5):
    x=np.pad(x,(0,max(0,N-len(x))));x=hp(x,75);e=np.sqrt(lp(x**2,8).clip(1e-9));rf=np.percentile(e[e>.01],70);g=np.where(e>.006,(rf/np.maximum(e,.006))**c,1);g=lp(np.minimum(g,4),12);return x*g/rf
for v_ in VO:          # battute tutte alla stessa forza, con un filo di dinamica
    X=G if v_[5]=='G3.wav' else L;i0,i1=int((v_[0]-.05)*R),int((v_[1]+.05)*R);z_=X[max(0,i0):i1];l_=20*np.log10(np.sqrt((z_**2).mean())+1e-9);p_=' '.join(v_[2])
    if p_.startswith(("Chi c'era","Ma abb","Vuoti","La tenda","c'è qual")):z_=z_+hp(z_,2200)*.6
    X[max(0,i0):i1]=z_*10**((-24.5+.18*(l_+24.5)-l_+(1.5 if p_[0]=='È' else 2.5 if p_[:5]=='Nel r' else 4 if p_[:5]=='Si ap' else 0))/20)
vo=voce(L)*.135;gi=voce(G)*.135
vs=np.stack([vo,vo],1)+bp(vo,2500,7000)[:,None]*.25;vs=riv(vs,.5,3000,.05);gs=np.stack([gi*.9,gi*1.05],1)+bp(gi,2500,7000)[:,None]*.2;gs=riv(gs,.9,3000,.12);V=vs+gs
def carica(f,a,b):
    import wave
    from scipy.signal import resample_poly
    x=np.frombuffer(wave.open(f).readframes(-1),'<i2')/32768;x=x[int(a*24000):int(b*24000)].copy();x[:240]*=np.linspace(0,1,240);x[-1200:]*=np.linspace(1,0,1200);x=resample_poly(x,2,1);return x*.11/np.sqrt((x[np.abs(x)>.02]**2).mean())
U_,S_=np.zeros(N+R),np.zeros(N+R);x=carica('UL0.wav',6.07,9.02);i=int((tU0-.03)*R);U_[i:i+len(x)]=x;x=carica('D1.wav',.85,2.94);i=int((tS0-.02)*R);S_[i:i+len(x)]=x
gr=lambda x,g:np.tanh(x*g*2.2)/2.2*1.25;vu=gr(voce(U_[:N],.35),.34);gg=gr(voce(S_[:N],.35),.34);gg=lp(gg,2600)*1.35+hp(gg,2600)*.6      # Giulia e' dietro la porta
ur=riv(np.stack([vu,vu],1)+bp(vu,2000,6000)[:,None]*.35,1.3,3600,.22)+riv(np.stack([gg*.8,gg*1.05],1),1.2,3000,.26);fo=inv([(0,0),(.05,1),(4.9,1),(5.3,0),(DUR,0)])[:,None];V=V+ur*.95*fo
fx=fx*(1-.25*fo);mu=mu*(1-.15*fo)
env=lp(np.abs(V).max(1),6);env=env/(np.percentile(env,90)+1e-9);du=1-.60*np.clip(env,0,1);base=mu*du[:,None]*.95+fx*(1-.40*np.clip(env,0,1))[:,None]
def salva(n,x,lufs=-14.6):
    import subprocess,json
    wf.write('_.wav',R,x.astype('f'));o=subprocess.run(['ffmpeg','-hide_banner','-i','_.wav','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(o[o.rindex('{'):o.rindex('}')+1]);g=10**((lufs-float(j['input_i']))/20)
    y=x*g;y=np.where(np.abs(y)>.66,np.sign(y)*(.66+.16*np.tanh((np.abs(y)-.66)/.16)),y);wf.write(n,R,y.astype('f'));print(n,j['input_i'],'picco',np.abs(y).max().round(2));return g

g=salva('mix.wav',V+base);rr=lambda z,a,b:round(20*np.log10(np.sqrt((z[int(a*R):int(b*R)]**2).mean())+1e-9))
for v_ in VO:a,b=v_[0],v_[1];print('%-28s voce %d musica %d effetti %d'%(' '.join(v_[2])[:28],rr(V,a,b),rr(mu*du[:,None],a,b),rr(fx,a,b)))
wf.write('senza-voce.wav',R,np.clip((mu*.95+fx)*g*.95,-.95,.95).astype('f'))
print('urla: voce %d musica %d effetti %d'%(rr(V,.1,4.8),rr(mu*du[:,None],.1,4.8),rr(fx,.1,4.8)))
wf.write('giunta.wav',R,(lambda y:np.concatenate([y[int(-5*R):],y[:int(8*R)]]))(wf.read('mix.wav')[1]))
