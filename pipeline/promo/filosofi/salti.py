# Cerca salti isolati fra un fotogramma e il successivo: python salti.py video.mp4
import cv2,sys,numpy as np
c=cv2.VideoCapture(sys.argv[1]);p=None;D=[];L=[]
while True:
    ok,a=c.read()
    if not ok: break
    a=cv2.cvtColor(cv2.resize(a,(135,240),interpolation=cv2.INTER_AREA),6).astype(np.float32);L.append(a.mean());D.append(0 if p is None else np.abs(a-p).mean());p=a
D=np.array(D);L=np.array(L);print(len(D));print("salti",[(round(i/60,2),round(float(D[i]),1)) for i in np.argsort(-D)[:14]]);iso=[(round(i/60,2),round(float(D[i]),1)) for i in range(2,len(D)-2) if D[i]>4 and D[i]>3.2*max(D[i-1],D[i+1],.6)];print("isolati",iso)
r=0;R=[]
for i in range(1,len(D)):
    r=r+1 if D[i]<.004 else 0
    if r==20:R.append(round(i/60,2))
print("fermi",R)
