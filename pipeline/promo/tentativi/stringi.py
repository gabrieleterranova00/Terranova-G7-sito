import soundfile as sf,numpy as np,subprocess
MAX=.34
a,s=sf.read("g/voce.wav"); a=a if a.ndim==1 else a.mean(1); h=s//200; n=len(a)//h
v=20*np.log10(np.sqrt((a[:n*h].reshape(n,h)**2).mean(1))+1e-9); z=v<-38; P=[];p=0;i=0
while i<n:
    j=i
    while j<n and z[j]: j+=1
    if (j-i)/200>MAX: P.append(a[int(p*s):int((i/200+MAX/2)*s)]); p=j/200-MAX/2
    i=max(i,j)+1
P.append(a[int(p*s):]); f=int(.004*s)
for x in P: x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
sf.write("racc0.wav",np.concatenate(P),s)
subprocess.run('ffmpeg -v error -y -i racc0.wav -af "atempo=1.04,adelay=100,loudnorm=I=-15.5:TP=-1.5:LRA=9" -ar 48000 racconto.wav && ffmpeg -v error -y -i racconto.wav -c:a aac -b:a 160k racconto.m4a && ffmpeg -v error -y -i racconto.wav -b:a 64k racconto.mp3',shell=True,check=True)
