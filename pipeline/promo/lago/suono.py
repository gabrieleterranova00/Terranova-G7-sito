# vento e passi di sintesi, più i suoni della galleria (nostri)
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=442/30; n=int(D*SR); g=np.random.default_rng(5); t=np.arange(n)/SR; A='pipeline/galleria/sito/a/suoni/'
def banda(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lento(f,seme): r=np.random.default_rng(seme); k=int(D*f)+4; return np.interp(t*f,np.arange(k),r.random(k))
def ev(p): x,y=zip(*p); return np.interp(t,x,y)
def liscio(x,s): k=int(s*SR); w=np.hanning(k); return fftconvolve(x,w/w.sum(),'same')
mix=np.zeros((2,n))
# vento: rumore scolpito, con raffiche che cambiano forza e altezza insieme; un filo di fischio solo nelle raffiche
from scipy.signal import stft, istft
raf=liscio(lento(.42,21),1.1); raf=(raf-raf.min())/(raf.max()-raf.min()); vivo=liscio(lento(2.3,22),.35); forza=.52+.48*raf**1.3+.16*(vivo-.5)
for c in (0,1):
    f,q,Z=stft(np.random.default_rng(70+c).standard_normal(n),SR,nperseg=4096,noverlap=3072); k=np.interp(q-.05*c,t,raf); f=np.maximum(f,25)[:,None]; cen=210+330*k; G=np.exp(-.5*(np.log2(f/cen)/1.05)**2)*(f/200)**-.35+.10*k**2*np.exp(-.5*(np.log2(f/(820+260*k))/.10)**2)
    v=istft(Z*G,SR,nperseg=4096,noverlap=3072)[1][:n]; v=np.pad(v,(0,n-len(v))); v/=np.sqrt((v**2).mean())
    mix[c]+=v*forza*ev([(0,0),(.12,.9),(1,1),(8.0,1),(9.6,.6),(10.8,.28),(D-1,.2),(D,0)])*.062
def metti(x,s,vol,pan=0):
    i=int(s*SR); x=np.atleast_2d(x); x=np.vstack([x,x]) if x.shape[0]==1 else x; m=min(x.shape[1],n-i)
    a=(pan+1)*np.pi/4; mix[0,i:i+m]+=x[0,:m]*vol*np.cos(a)*1.414; mix[1,i:i+m]+=x[1,:m]*vol*np.sin(a)*1.414
def passo(seme,forte):  # ogni zampa è diversa: peso, neve schiacciata, due appoggi (dita e pianta), unghie
    r=np.random.default_rng(seme); m=int(.42*SR); q=np.arange(m)/SR; f0=r.uniform(50,70); corpo=np.sin(2*np.pi*(f0+r.uniform(18,34)*np.exp(-q*40))*q)*np.exp(-q*r.uniform(20,30))*r.uniform(.4,.65)*(1-np.exp(-q*400))
    neve=np.zeros(m); d2=r.uniform(.045,.085)
    for _ in range(r.integers(34,60)): k=int(abs(r.normal(r.choice([.018,d2]),.022))*SR); l=int(r.uniform(.002,.013)*SR); neve[k:k+l]+=r.standard_normal(l)*np.hanning(l)*r.uniform(.15,1)**1.5
    lo=r.uniform(600,950); neve=banda(neve,lo,r.uniform(2600,3700))*np.exp(-q*r.uniform(6,10)); un=np.zeros(m)
    for _ in range(r.integers(1,4)): k=int(r.uniform(0,.03)*SR); un[k:]+=banda(r.standard_normal(m-k),2000,3200)*np.exp(-q[:m-k]*170)*r.uniform(.03,.12)
    return (corpo+neve*.8+un)*forte*r.uniform(.8,1.12)
T=lambda f:(f-104+24)/30
for j,(f,z) in enumerate([(115,0),(130,0),(147,0),(164,0),(179,0),(195,0),(212,0),(239,0),(270,0),(120.5,1),(136,1),(153.5,1),(169.5,1),(185,1),(201.5,1),(219,1),(248,1)]):
    vic=min(1,max(0,(f-105)/150)); metti(passo(50+j,1),T(f),(.20+.80*vic**1.3)*(.42 if z else 1),(-.18 if j%2 else .18))
# respiro caldo quando si ferma e quando sbuffa
def fiato(d,seme,lo,hi): m=int(d*SR); q=np.arange(m)/m; return banda(np.random.default_rng(seme).standard_normal(m),lo,hi)*np.sin(np.pi*q**.55)**2
metti(fiato(.75,3,350,1500),.05,.30); metti(fiato(.85,4,320,1400),T(343),.30)
def suono(f): x=subprocess.run(['ffmpeg','-v','error','-i',A+f+'.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout; return np.frombuffer(x,'f4').reshape(-1,2).T
C0,D0=246/30,310/30
def morbido(x,att,taglio):  # entra piano e perde gli acuti aspri
    m=x.shape[1]; e=np.clip(np.arange(m)/SR/att,0,1); e=e*e*(3-2*e); return sosfilt(butter(1,taglio,'low',fs=SR,output='sos'),x,axis=1)*e
for f,s,v,att,ta in (('ricamo',C0-.25,.30,.80,3200),('lupo',C0-.1,.24,1.2,3000),('schermone',D0-.10,.42,.35,3800),('firma',D0+.75,.32,.25,4200),('avviso',D0+1.55,.40,.03,6000)):
    metti(morbido(suono(f),att,ta),s,v)
mix*=ev([(0,0),(.04,1),(D-.7,1),(D-.02,0)]); mix=np.tanh(mix/max(1,np.abs(mix).max()/.95)*1.0)
wavfile.write('audio.wav',SR,(mix.T*32000).astype('i2'))
for a in np.arange(0,D-.9,1): s=mix[:,int(a*SR):int((a+1)*SR)]; print(round(a),round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1),end=' | ')
