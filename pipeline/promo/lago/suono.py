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
# vento: tre bande che respirano, diverse a destra e a sinistra
for c in (0,1):
    r=np.cumsum(g.standard_normal(n)); r=banda(g.standard_normal(n),60,400,1)*.9
    v=r*(.45+.8*liscio(lento(.55,20+c),.6))+banda(g.standard_normal(n),380,900)*.55*liscio(lento(.8,30+c),.5)**2+banda(g.standard_normal(n),1100,2600)*.10*liscio(lento(1.1,40+c),.4)**2
    mix[c]+=v*ev([(0,0),(.12,.8),(.8,.8),(1,1),(8.2,1),(9.6,.45),(10.6,.16),(D-1,.12),(D,0)])*.34
def metti(x,s,vol,pan=0):
    i=int(s*SR); x=np.atleast_2d(x); x=np.vstack([x,x]) if x.shape[0]==1 else x; m=min(x.shape[1],n-i)
    a=(pan+1)*np.pi/4; mix[0,i:i+m]+=x[0,:m]*vol*np.cos(a)*1.414; mix[1,i:i+m]+=x[1,:m]*vol*np.sin(a)*1.414
def passo(seme,forte):
    r=np.random.default_rng(seme); m=int(.34*SR); q=np.arange(m)/SR; corpo=np.sin(2*np.pi*(62+34*np.exp(-q*45))*q)*np.exp(-q*24)*.7
    neve=np.zeros(m)
    for _ in range(26): k=int(abs(r.normal(.035,.035))*SR); l=int(r.uniform(.002,.010)*SR); neve[k:k+l]+=r.standard_normal(l)*np.hanning(l)*r.uniform(.3,1)
    neve=banda(neve,900,4200)*np.exp(-q*8); un=banda(r.standard_normal(m),2300,3600)*np.exp(-q*120)*.20
    return (corpo+neve*.75+un)*forte
T=lambda f:(f-104+24)/30
for j,(f,z) in enumerate([(115,0),(130,0),(147,0),(164,0),(179,0),(195,0),(212,0),(239,0),(270,0),(122,1),(139,1),(155,1),(171,1),(187,1),(203,1),(221,1),(250,1)]):
    vic=min(1,max(0,(f-105)/150)); metti(passo(50+j,1),T(f),(.20+.80*vic**1.3)*(.42 if z else 1),(-.18 if j%2 else .18))
# respiro caldo quando si ferma e quando sbuffa
def fiato(d,seme,lo,hi): m=int(d*SR); q=np.arange(m)/m; return banda(np.random.default_rng(seme).standard_normal(m),lo,hi)*np.sin(np.pi*q**.55)**2
metti(fiato(.75,3,350,1500),.05,.30); metti(fiato(.85,4,320,1400),T(343),.30)
def suono(f): x=subprocess.run(['ffmpeg','-v','error','-i',A+f+'.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout; return np.frombuffer(x,'f4').reshape(-1,2).T
C0,D0=246/30,310/30
for f,s,v in (('ricamo',C0-.05,.55),('lupo',C0+.1,.30),('schermone',D0-.05,.60),('firma',D0+.75,.45),('avviso',D0+1.55,.50)):
    x=suono(f); print(f,x.shape[1]/SR,np.abs(x).max().round(2)); metti(x,s,v)
mix*=ev([(0,0),(.04,1),(D-.7,1),(D-.02,0)]); mix=np.tanh(mix/max(1,np.abs(mix).max()/.95)*1.0)
wavfile.write('audio.wav',SR,(mix.T*32000).astype('i2'))
for a in np.arange(0,D-.9,1): s=mix[:,int(a*SR):int((a+1)*SR)]; print(round(a),round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1),end=' | ')
