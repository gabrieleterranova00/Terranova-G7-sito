# mette la voce inglese sui momenti dell'episodio italiano: le immagini non cambiano
import numpy as np,wave,subprocess,os
from scipy.signal import resample_poly,butter,sosfilt
R=48000;D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'')
def _leggi(f):
    w=wave.open(D+f+'.wav');return np.frombuffer(w.readframes(-1),'<i2')/32768
def _veloce(x,k):
    if k<1.01:return x
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af','atempo=%.4f'%k,'-f','f32le','-'],input=x.astype('f').tobytes(),capture_output=True).stdout,'f').astype(float)
def piano(E,DUR):
    """E: (inizio o None=attaccata alla precedente, file, a, b, parole, chi). Ritorna (inizio, fine, parole, file, a, b, chi, velocita')"""
    B_=[]
    for e in E:
        (B_[-1] if e[0] is None else B_.append([]) or B_[-1]).append(e)
    E=[e for b in sorted(B_,key=lambda b:b[0][0]) for e in b]      # E=ordina
    O=[];g=.10;blocchi=[]
    for e in E:
        (blocchi[-1] if e[0] is None else blocchi.append([]) or blocchi[-1]).append(e)
    for i,B in enumerate(blocchi):
        t=B[0][0];fine=blocchi[i+1][0][0] if i+1<len(blocchi) else DUR;tot=sum(e[3]-e[2] for e in B)+g*(len(B)-1);k=max(1,min(1.14,tot/max(.1,fine-t-.10)))
        for e in B:d=(e[3]-e[2])/k;O.append((t,t+d,e[4].split(),e[1],e[2],e[3],e[5],k));t+=d+g/k
        if t-g/k>fine+.02:print('!! sfora di %.2f s: %s'%(t-g/k-fine,B[0][4]))
    return O
PIU={'turns on':5,'Through the':3,"There's no one there":2,"Don't trust":4,'is gone':3,'At the window':7,"it's Aldo":7,'My neighbor':4,'But if Aldo':2,'The curtain':2}      # dB: frasi coperte da rumori o musica
def voci(O,DUR):
    X={};L,G=np.zeros(int((DUR+1.5)*R)),np.zeros(int((DUR+1.5)*R))
    for t,f_,w,f,a,b,chi,k in O:
        x=X.setdefault(f,_leggi(f));m=.03;s0=max(0,a-m);y=resample_poly(x[int(s0*24000):int((b+.06)*24000)],2,1);y=_veloce(y,k);n=240;y=y.copy();y[:n]*=np.linspace(0,1,n);y[-1400:]*=np.linspace(1,0,1400)
        r=np.sqrt((y[np.abs(y)>.15*np.abs(y).max()]**2).mean());l=20*np.log10(r+1e-9);y*=10**((-19+.12*(l+19)-l+max([v for p,v in PIU.items() if ' '.join(w).startswith(p)] or [0]))/20);i=max(0,int((t-(a-s0)/k)*R));(G if chi=='G' else L)[i:i+len(y)]+=y
    n=int(DUR*R);np.save('luca.npy',L[:n].astype('f'));np.save('giu.npy',G[:n].astype('f'))
def gruppi(O,mx=32,stacca=()):
    """sottotitoli parola per parola"""
    g=[];cur=[]
    def chiudi():
        nonlocal cur
        if cur:g.append(cur);cur=[]
    for t,f_,w,f,a,b,chi,k in O:
        if cur and cur[0][2]!=chi or ' '.join(w).startswith(stacca or ('\0',)):chiudi()
        Ln=[sum(c.isalpha() for c in x)+1 for x in w];T=t
        for x,l in zip(w,Ln):
            cur.append((T,x,chi));T+=(f_-t)*l/sum(Ln);n=sum(len(q[1])+1 for q in cur)
            if x[-1] in '.!?' and not(x.endswith('...') and n<20) or n>mx and x[-1] in ',:' or n>42:chiudi()
    chiudi();return g
