import cv2,glob,numpy as np
w=cv2.imread('public/assets/entrata/lupo-filo.webp',-1).astype('f4'); a=w[...,3]/255; g=cv2.cvtColor(w[...,:3],cv2.COLOR_BGR2GRAY)*a+30*(1-a)
f=sorted(glob.glob('parete/*.jpg')); print(len(f),f[0])
for j in (20,30,42,60,100):
    y=cv2.cvtColor(cv2.imread(f[j]),cv2.COLOR_BGR2GRAY).astype('f4')[300:830]; best=(0,)
    for s in np.arange(.46,.60,.004):
        t=cv2.resize(g[80:810,80:700],None,fx=s,fy=s,interpolation=cv2.INTER_AREA); m=cv2.matchTemplate(y,t,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(m)
        if v>best[0]: best=(v,s,p[0]+(389-80)*s,p[1]+300+(392-80)*s-190)
    print(j,best)
    if j==30: np.save('posto.npy',best[1:])
