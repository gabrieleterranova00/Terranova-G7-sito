# labiale.py -> aggiunge a stato.json la forma della bocca a ogni fotogramma: [apertura, larghezza, angoli]
import json,re,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
from tempi import VE
d=json.load(open('stato.json'));Q=d['Q'];N=len(Q)
VIS=[('ough',.55,-.5),('igh',.95,.2),('ou',.75,-.3),('ow',.75,-.6),('oo',.35,-1),('ee',.35,.9),('ea',.45,.8),('ey',.45,.8),('ay',.7,.5),('ai',.7,.5),('th',.24,.1),('sh',.25,-.6),('ch',.25,-.5),('wh',.18,-.9),('a',.95,.15),('e',.55,.55),('i',.50,.7),('y',.45,.7),('o',.80,-.65),('u',.60,-.2),('w',.18,-1),('m',0,0),('b',0,0),('p',0,0),('f',.10,.1),('v',.10,.1),('r',.30,-.35),('l',.38,.2),("'",None,0)]
def suoni(w):
    w=re.sub(r"[^a-z']","",w.lower());w=re.sub(r'(?<=[a-z]{2})e$','',w);o=[]
    while w:
        for k,a,l in VIS:
            if w.startswith(k):
                if a is not None:o.append((a,l,1.5 if a>.4 else .8))
                w=w[len(k):];break
        else:o.append((.26,.30,.6));w=w[1:]
    return o
def traccia(chi,forza):
    A=np.zeros(N*4);L=np.zeros(N*4)
    for v in VE:
        if v[6]!=chi:continue
        S=[];[S.extend(suoni(w)+[(.12,0,.25)]) for w in v[2]];S=S[:-1];p=sum(s[2] for s in S);t=v[0]
        for a,l,q in S:
            u=t+(v[1]-v[0])*q/p;i,j=int(t*120),max(int(t*120)+1,int(u*120));A[i:j]=a*forza;L[i:j]=l;t=u
    A=gf(A,4.2)[::4];L=gf(L,6.)[::4];return A,L
a,l=traccia('L',1.);g,m=traccia('G',.9)
for i,q in enumerate(Q):
    t=i/30;k=.55+.65*min(1,q['parla']/.8);par=sum(.13*np.clip((t-x)/.15,0,1)*np.clip((y-t)/.15,0,1) for x,y in((4.55,5.05),(56.2,56.85),(57.5,58.15),(59.1,59.6)))
    q['boc']=[round(float(min(1,max(a[i]*k,par))),3),round(float(l[i]),3),-.55];q['bog']=[round(float(g[i]),3),round(float(m[i]),3),-.35]
json.dump(d,open('stato.json','w'))
