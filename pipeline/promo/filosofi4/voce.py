# taglia le frasi, le accelera un filo e le mette sulla griglia; scrive voce/voce.wav e frasi.json
import json,subprocess,numpy as np,soundfile as sf
R="/tmp/claude-0/s/968278816548/scratchpad/filosofi/reg/"; J={q[0]:q for q in json.load(open(R+"B2.json"))}; a,sr=sf.read(R+"B2f.wav"); V=1.10
if a.ndim>1: a=a.mean(1)
sf.write("voce/orig.wav",a,sr); subprocess.run(f"ffmpeg -v error -y -i voce/orig.wav -af rubberband=tempo={V}:pitchq=quality:transients=mixed voce/veloce.wav",shell=True,check=True); a,sr=sf.read("voce/veloce.wav")
# [frase, stacco sulla griglia? , pausa minima prima]
P=[("a1",0,.02),("a4",1,.05),("a3",1,.12),("b1",1,.08),("b2",1,.05),("b4",1,.18),("b5",1,.08),("c1",1,.16),("c3",1,.14),("d1",1,.14),("d2",1,.06),("e4",1,.16),("e5",0,.12),("e6",0,.06),("g2",1,.18),("g3",1,.10),("g4",1,.12),("h1",1,.18),("h3",1,.12),("h4",0,.06),("i1",1,.18),("i2",1,.16),("i3",1,.08),("j1",1,.2),("j2",1,.14),("j3",0,.10)]
t=0; out=np.zeros(int(sr*60)); F={}
for k,g,p in P:
    _,txt,s,d=J[k]; s/=V; d/=V; t+=p
    if g: t=np.ceil((t-.05)/.125)*.125+.05   # la parola parte 0,06 s dopo lo stacco
    i,j=int((s-.035)*sr),int((s+d+.06)*sr); x=a[max(0,i):j].copy(); m=int(.02*sr); x[:m]*=np.linspace(0,1,m); x[-m*2:]*=np.linspace(1,0,m*2); o=int(max(0,t-.035)*sr); out[o:o+len(x)]+=x; F[k]=[round(t,3),round(t+d,3),round(s,3),txt]; t+=d
FINE=round(np.ceil((t+1.5)*4)/4,2); out=out[:int(sr*FINE)]; sf.write("voce/voce.wav",out,sr,subtype="PCM_16"); json.dump({"fine":FINE,"frasi":F},open("frasi.json","w"),ensure_ascii=False,indent=0)
print("fine",FINE); [print(k,v[0],v[1],v[3]) for k,v in F.items()]
