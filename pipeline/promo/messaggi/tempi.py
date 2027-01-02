import json,numpy as np,wave
from scipy.signal import resample_poly
seg=json.load(open('seg.json'))
# pausa DOPO ogni pezzo
GAP=dict(zip(range(len(seg)),[.22,.06,.34,.75, .28,.28,.22,.30,.28, .30*0+1.25, .32,.06,.12,.45,.08,.06,.20,.40,.60, .45, 1.55,.75, .55,.45,.35, .10,.85,.06, .85, .22*0+.95, .35,.60,.75, 3.05+.9, .55,.95,.20,.12,.50,.28,.55]))
t=.18;V=[]
for i,((a,b),w) in enumerate(seg):V.append((t,t+b-a,w,a,b));t+=b-a+GAP[i]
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
if __name__=='__main__':
    R=48000;w=wave.open('q2.wav');x=np.frombuffer(w.readframes(-1),'<i2')/32768;o=np.zeros(int(DUR*R)+R)
    for a,b,_,s,e in V:
        s0=max(0,s-.03);y=resample_poly(x[int(s0*24000):int((e+.07)*24000)],2,1);n=240;y[:n]*=np.linspace(0,1,n);y[-1200:]*=np.linspace(1,0,1200);i=int((a-(s-s0))*R);o[i:i+len(y)]+=y
    w=wave.open('g1.wav');g=np.frombuffer(w.readframes(-1),'<i2')/32768
    y1=resample_poly(g[int(.15*24000):int(1.32*24000)],2,1);y2=resample_poly(g[int(2.69*24000):int(3.85*24000)],2,1);G=np.zeros_like(o)
    for y,tt in((y1,GIU-.12),(y2,GIU+1.17+.55)):i=int(tt*R);G[i:i+len(y)]+=y
    np.save('luca.npy',o[:int(DUR*R)].astype('f'));np.save('giu.npy',G[:int(DUR*R)].astype('f'))
    print('durata',DUR,N,'Giulia',GIU)
    for v in V:print(round(v[0],2),round(v[1],2),' '.join(v[2]))
