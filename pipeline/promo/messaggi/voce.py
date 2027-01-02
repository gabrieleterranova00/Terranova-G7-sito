import numpy as np,wave,re,json,subprocess
from scipy.signal import resample_poly
w=wave.open('q2.wav');R0=24000;x=np.frombuffer(w.readframes(-1),'<i2')/32768
h=480;e=np.array([x[i:i+h].std() for i in range(0,len(x)-h,h)]);on=e>.012;S=[];a=None
for i,o in enumerate(on):
    if o:
        if a is None:a=i
        q=i
    elif a is not None and i-q>6:S.append([a*.02,(q+1)*.02]);a=None
if a is not None:S.append([a*.02,(q+1)*.02])
S=[s for s in S if s[1]-s[0]>.08]
W=open('luca.txt').read().split()
L=[sum(c.isalpha() for c in t)+.8 for t in W];D=[b-a for a,b in S];r=sum(D)/sum(L);n,m=len(W),len(S);print(n,m,r)
INF=1e9;C=np.full((m+1,n+1),INF);B=np.zeros((m+1,n+1),int);C[0,0]=0
for i in range(1,m+1):
    for j in range(i,n+1):
        for k in range(i-1,j):
            if C[i-1,k]>=INF:continue
            d=sum(L[k:j])*r;c=((d-D[i-1])**2)/(D[i-1]*.12+.02)
            gap=(S[i][0]-S[i-1][1]) if i<m else 1
            if W[j-1][-1] not in ',.!?:':c+=.9*min(1,gap)
            c+=.8*sum(W[z][-1] in '.!?:' for z in range(k,j-1))
            if C[i-1,k]+c<C[i,j]:C[i,j]=C[i-1,k]+c;B[i,j]=k
j=n;G=[]
for i in range(m,0,-1):k=B[i,j];G.append((i-1,k,j));j=k
G=G[::-1]
for i,k,j in G:print([round(z,2) for z in S[i]],' '.join(W[k:j]))
json.dump([(S[i],W[k:j]) for i,k,j in G],open('seg.json','w'))
