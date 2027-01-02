import json,numpy as np,wave
from scipy.signal import resample_poly
seg=json.load(open('seg3.json'))
# pausa DOPO ogni pezzo
GAP=dict(zip(range(len(seg)),[.34,.34,.62, .34,.50, .34,.55, .28,.42, .28,1.25, .32,.06,.12,.45,.08,.06,.20,.40,.60, .45, 1.55,.75, .55,.45,.35, .10,.85,.06, .85, .22*0+.95, .35,.60,.75, 3.05+.9, .55,.95,.20,.12,1.45,.45,.25,.40,.35,2.5,.55,.40,4.5]))
t=.18;V=[]
for i,r in enumerate(seg):(a,b),w=r[:2];V.append((t,t+b-a,w,a,b,r[2] if len(r)>2 else 'q2.wav'));t+=b-a+GAP[i]
DUR=round(t*30)/30;N=round(DUR*30)
def ini(p):
    k=p.split()
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[0]
    raise KeyError(p)
def fin(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[1]
GIU=fin('e mi fissa')+.95      # battuta di Giulia
W0=fin('la finestra')          # da qui: la finestra
BU=fin('a sapere')+.28          # secondi colpi alla porta
if __name__=='__main__':
    R=48000;X={f:np.frombuffer(wave.open(f).readframes(-1),'<i2')/32768 for f in('a1.wav','q2.wav','b1.wav','b2.wav','c4.wav')};rm=lambda z:np.sqrt((z[np.abs(z)>.02]**2).mean());X={f:z*rm(X['q2.wav'])/rm(z) for f,z in X.items()};o=np.zeros(int(DUR*R)+R)
    for a,b,_,s,e,fl in V:
        if _[0]=='Qualcuno':a,s,e,fl=a-.2,2.25,3.28,'c4.wav'      # la ripresa vecchia sembrava 'puzza'
        x=X[fl];s0=max(0,s-.03);y=resample_poly(x[int(s0*24000):int((e+.07)*24000)],2,1);n=240;y[:n]*=np.linspace(0,1,n);y[-1200:]*=np.linspace(1,0,1200);i=int((a-(s-s0))*R);o[i:i+len(y)]+=y
    w=wave.open('h1.wav');g=np.frombuffer(w.readframes(-1),'<i2')/32768
    y1=resample_poly(g[int(.01*24000):int(1.16*24000)],2,1);y2=resample_poly(g[int(1.83*24000):int(3.02*24000)],2,1);G=np.zeros_like(o)
    for y,tt in((y1,GIU-.03),(y2,GIU+1.55)):i=int(tt*R);G[i:i+len(y)]+=y
    np.save('luca.npy',o[:int(DUR*R)].astype('f'));np.save('giu.npy',G[:int(DUR*R)].astype('f'))
    print('durata',DUR,N,'Giulia',GIU)
    for v in V:print(round(v[0],2),round(v[1],2),' '.join(v[2]))
