import soundfile as sf,numpy as np,subprocess
subprocess.run("ffmpeg -v error -y -i c/grezza.wav -ar 48000 c/g48.wav",shell=True,check=True)
a,s=sf.read("c/g48.wav"); a=a if a.ndim==1 else a.mean(1); D=len(a)/s
S=[(0,4.13,.1),(4.63,6.74,4.4),(7.41,8.33,6.97),(8.83,10.14,8.3),(11.01,11.82,10.2),(12.47,14.3,11.39),(14.85,16.1,14.9),(16.91,18.76,17.45),(19.37,21.41,19.6),(21.87,23.89,22.05),(24.46,26.62,25.4),(27.08,28.95,28.95),(29.4,30.43,31.15),(31.23,32.47,33.2),(33.14,34.42,35.45),(35.32,36.17,38.1),(37.09,37.83,41.65),(38.48,39.17,43.4),(39.94,41.2,46.95),(42.0,43.11,50.75),(43.68,45.1,53.35),(45.7,D,56.3)]
o=np.zeros(60*s); fine=0
for x,y,t in S:
    x=max(0,x-.06); y=min(D,y+.12); p=a[int(x*s):int(y*s)].copy(); f=int(.02*s); p[:f]*=np.linspace(0,1,f); p[-f:]*=np.linspace(1,0,f)
    if t<fine: print("sovrapposta",t,fine)
    i=int(t*s); o[i:i+len(p)]+=p; fine=t+len(p)/s
print("fine",fine)
sf.write("posata.wav",o,s)
F="highpass=f=80,equalizer=f=190:t=q:w=1:g=1.5,equalizer=f=400:t=q:w=1.2:g=-2,equalizer=f=3400:t=q:w=1:g=2,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120:makeup=2,loudnorm=I=-15.5:TP=-1.5:LRA=8"
subprocess.run(["ffmpeg","-v","error","-y","-i","posata.wav","-af",F,"-ar","48000","doppiaggio.wav"],check=True)
subprocess.run("ffmpeg -v error -y -i doppiaggio.wav -c:a aac -b:a 160k doppiaggio.m4a; ffmpeg -v error -y -i doppiaggio.wav -b:a 64k d.mp3",shell=True)
