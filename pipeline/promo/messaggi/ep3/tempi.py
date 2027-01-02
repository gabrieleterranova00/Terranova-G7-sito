import numpy as np,wave
from scipy.signal import resample_poly
A,C,E,GG,FF,H_='A1.wav','C3.wav','E3.wav','G3.wav','F3.wav','H1.wav'
# (file, inizio, fine, parole, pausa dopo)
S=[(FF,7.491,8.211,"Si apre!",0.250),(C,6.84,7.26,"Giulia!",1.05),(C,2.36,3.92,"Ma abbraccia solo Otto.",.60),(C,4.80,5.90,"Non mi ha nemmeno guardato.",1.30),(C,7.82,8.72,"Chi c'era qui dentro?",.80),
 (GG,.02,1.04,"Nessuno...",.45),(GG,2.04,2.94,"non c'è nessuno.",.75),(GG,4.22,6.04,"Non c'è mai nessuno.",.75),
 (A,6.70,7.60,"Controllo tutta la casa.",.50),(A,8.0,8.42,"Corridoio.",.65),(A,9.24,9.54,"Camera.",.75),(A,10.24,10.62,"Salone.",.75),(A,11.58,11.94,"Vuoti!",1.0),
 (E,1.10,2.66,"Otto ha trovato qualcosa...",.30),(E,3.28,4.02,"nell'angolo.",.80),(E,4.96,5.60,"Una foto.",.95),(E,6.64,7.34,"C'è Aldo...",.35),(E,7.78,9.04,"seduto sul nostro divano!",.55),(E,9.98,11.08,"Con Otto in braccio!",.55),(FF,1.490,3.884,"E in mano ha il guinzaglio che avevo perso.",0.206),
 (E,15.0,16.24,"Ma se Aldo è nella foto...",.55),(E,17.46,18.36,"chi l'ha scattata?",1.20),(H_,.90,2.90,"Nel riflesso... un'ombra!",1.60),(E,21.34,22.18,"È ancora in casa.",1.55),
 (E,23.26,23.68,"E Otto...",.50),(E,24.22,25.04,"scodinzola!",1.0),(E,26.14,26.90,"Dietro la tenda...",1.05),(E,27.72,28.74,"c'è qualcuno.",2.7),(FF,4.464,6.391,"La tenda... piano piano...",1.083)]
# si riparte dal finale dell'episodio 2: pugni sulla porta e urla (voci originali), poi la porta si apre
ZA=5.45;tS0,tU0=.12,1.95
PRO=[[(tS0+.05,'Aiuto!'),(tS0+.75,"C'è"),(tS0+.98,'qualcuno!')],[(tU0,'Giulia!'),(tU0+.62,'Apri!'),(tU0+1.35,'Apri'),(tU0+1.72,'la'),(tU0+1.90,'porta!')]]
BOT=[.02,.29,.56,.95,1.22]+[tU0+.1+.27*i for i in range(10)]
V=[];t=.20+ZA
for f,a,b,w,g in S:V.append((t,t+b-a,w.split(),a,b,f));t+=b-a+g
def _v(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v
    raise KeyError(p)
ini=lambda p:_v(p)[0]
fin=lambda p:_v(p)[1]
DUR=round(t*30)/30;N=round(DUR*30)
if __name__=='__main__':
    R=48000;X={f:np.frombuffer(wave.open(f).readframes(-1),'<i2')/32768 for f in(A,C,E,GG,FF,H_)};rm=lambda z:np.sqrt((z[np.abs(z)>.02]**2).mean());X={f:z*.09/rm(z) for f,z in X.items()};o=np.zeros(int(DUR*R)+R);G=np.zeros_like(o)
    for a,b,_,s,e,fl in V:
        x=X[fl];s0=max(0,s-.03);y=resample_poly(x[int(s0*24000):int((e+.07)*24000)],2,1);n=240;y[:n]*=np.linspace(0,1,n);y[-1200:]*=np.linspace(1,0,1200);i=int((a-(s-s0))*R);(G if fl==GG else o)[i:i+len(y)]+=y
    np.save('luca.npy',o[:int(DUR*R)].astype('f'));np.save('giu.npy',G[:int(DUR*R)].astype('f'));print('durata',DUR,N)
    for v in V:print(round(v[0],2),round(v[1],2),' '.join(v[2]))
