import numpy as np,wave
from scipy.signal import resample_poly
A,B='A2.wav','B1.wav'
# (file, inizio, fine, parole, pausa dopo)
S=[(A,.02,.80,"Alla finestra...",.25),(A,1.16,1.92,"c'è Aldo!",.70),(A,2.80,3.74,"È sul suo balcone.",.35),(A,4.40,4.68,"Fermo.",.30),(A,5.14,5.84,"Sotto la pioggia.",.85),
 (A,7.26,7.80,"Preme un tasto...",.45),(A,8.52,9.74,"e il mio telefono vibra!",1.05),(A,10.76,11.16,"Lo saluto.",1.0),(A,11.82,12.08,"Niente.",.50),(A,12.54,13.06,"Non sta guardando me.",.45),(A,13.78,14.52,"Guarda il cane.",1.75),
 (A,15.46,15.90,"Di nuovo!",.60),(A,16.84,17.72,"Ma se Aldo è lì fuori...",.35),(A,18.32,19.26,"chi c'è alla porta?",.85),(B,.02,.32,"Aldo...",.35),(B,.96,1.64,"non c'è più!",1.30),
 (A,20.54,21.12,"Stavolta apro.",3.0),(A,22.20,23.08,"Non c'è nessuno.",.55),(A,23.48,24.64,"Solo impronte bagnate.",.65),(A,25.42,26.18,"Ma non arrivano qui.",.55),(A,26.98,27.44,"Partono...",.25),(A,27.94,28.84,"da casa mia!",1.35),
 (B,2.96,4.66,"E in fondo c'è il guinzaglio di Otto.",.45),(B,5.40,6.72,"L'avevo perso l'inverno scorso.",.55),(B,7.42,8.08,"Esco a prenderlo.",.35),(B,8.70,9.38,"Otto viene con me.",1.75),(B,9.68,10.70,"Non fidarti di lui.",0)]
V=[];t=.25
for f,a,b,w,g in S:V.append((t,t+b-a,w.split(),a,b,f));t+=b-a+g
def ini(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[0]
    raise KeyError(p)
def fin(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[1]
    raise KeyError(p)
tSl=fin('Non fidarti')+1.15            # la porta sbatte
tG1=tSl+.45                            # Giulia?
tAi=tSl+1.35                           # Aiuto! Aiuto! C'e' qualcuno!
tG2=tAi+2.94-.10                       # Giulia! Apri! Apri la porta!
tG3=tG2+2.95
V+=[(tG1,tG1+.44,['Giulia?'],.56,1.0,'C1.wav'),(tG2,tG2+2.84,'Giulia! Apri! Apri la porta!'.split(),6.10,8.94,'UL0.wav'),(tG3,tG3+.66,['Giulia!'],5.08,5.74,'UL0.wav')]
DUR=round((tG2+3.02+2.1)*30)/30;N=round(DUR*30)
if __name__=='__main__':
    R=48000;X={f:np.frombuffer(wave.open(f).readframes(-1),'<i2')/32768 for f in('A2.wav','B1.wav','C1.wav','D1.wav','UL0.wav')};rm=lambda z:np.sqrt((z[np.abs(z)>.02]**2).mean());X={f:z*.09/rm(z) for f,z in X.items()};o=np.zeros(int(DUR*R)+R)
    for a,b,_,s,e,fl in V:
        x=X[fl];s0=max(0,s-.03);y=resample_poly(x[int(s0*24000):int((e+.07)*24000)],2,1);n=240;y[:n]*=np.linspace(0,1,n);y[-1200:]*=np.linspace(1,0,1200);i=int((a-(s-s0))*R);o[i:i+len(y)]+=y*(1.25 if fl in('C1.wav','UL0.wav') else 1)
    G=np.zeros_like(o);y=resample_poly(X['D1.wav'][int(.02*24000):int(2.88*24000)].copy(),2,1);y[-4800:]*=np.linspace(1,0,4800)**2;i=int((tAi-.02)*R);G[i:i+len(y)]+=y
    np.save('luca.npy',o[:int(DUR*R)].astype('f'));np.save('giu.npy',G[:int(DUR*R)].astype('f'));print('durata',DUR,N,'sbatte',round(tSl,2),'aiuto',round(tAi,2))
    for v in V:print(round(v[0],2),round(v[1],2),' '.join(v[2]))
