# Uso: python voce-inizio.py <voce.wav> <uscita.wav>. Scambia le prime due frasi: prima «che animale sei?», poi «Ho chiesto a quattro...». Dal secondo 4,2 la voce resta identica.
import sys, wave, numpy as np
with wave.open(sys.argv[1]) as w: P=w.getparams(); v=np.frombuffer(w.readframes(w.getnframes()),"<i2").reshape(-1,P.nchannels).astype(float)
R=P.framerate; o=v.copy(); o[:int(4.2*R)]=0
def metti(da,a,dove):
    x=v[int(da*R):int(a*R)].copy(); n=int(.006*R); r=np.linspace(0,1,n)[:,None]; x[:n]*=r; x[-n:]*=r[::-1]; i=int(dove*R); o[i:i+len(x)]+=x
metti(3.04,3.90,.06); metti(0,2.66,1.42)
with wave.open(sys.argv[2],"wb") as w: w.setparams(P); w.writeframes(np.clip(o,-32768,32767).astype("<i2").tobytes())
