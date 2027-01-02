import json,numpy as np,wave
from scipy.signal import resample_poly
seg=json.load(open('seg3.json'))
# pausa DOPO ogni pezzo
GAP=dict(zip(range(len(seg)),[.34,.34,.62, .34,.50, .34,.55, .28,.42, .28,1.25, .32,.06,.12,.45,.08,.06,.20,.40,.60, .45, 1.55,.75, .55,.45,.35, .10,.85,.06, .85, .22*0+.95, .35,.60,.75, 3.05+.9, .55,.95,.20,.12,1.45,.45,.25,.40,.35,2.5,.55,.40,4.5]))
t=.18;V=[]
for i,r in enumerate(seg):(a,b),w=r[:2];V.append((t,t+b-a,w,a,b,r[2] if len(r)>2 else 'q2.wav'));t+=b-a+GAP[i]

def _sposta(fisse,da,nuovo):
    """frasi iniziali a tempi fissi; da 'da' in poi tutto anticipato di un numero intero di fotogrammi"""
    global V
    t0=[v[0] for v in V if ' '.join(v[2]).startswith(da)][0];d=round((t0-nuovo)*30)/30;W=[]
    for v in V:
        s=' '.join(v[2]);n=[x for p,x in fisse if s.startswith(p)] if v[0]<t0 else []
        W.append(((n[0],n[0]+v[1]-v[0]) if n else (v[0]-d,v[1]-d))+tuple(v[2:]))
    V=W;return d
t-=_sposta([('Mi è',1.72),('Da...',3.80),('me!',4.15),('Stesso numero',5.10),('Stesso nome',5.25),('Ma io',5.85),('non ho',6.40),('Dice solo',7.30),('E la data',7.35),('è quella',7.95),('apri la porta',7.95)],'In casa',9.50)-.6
DUR=round(t*30)/30;N=round(DUR*30)
def ini(p):
    k=p.split()
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[0]
    raise KeyError(p)
def fin(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[1]
GIU=fin('e mi fissa')+.95      # battuta di Giulia
W0=fin('la finestra')          # da qui: la finestra
BU=fin('a sapere')+.28          # secondi colpi alla porta
# ---- versione inglese: (momento, ripresa, inizio, fine, parole, chi)
import sys;sys.path.insert(0,'en')
import monta
_i=ini
EN=[(.86,'L1',30.03,30.71,"Someone's knocking!",'L'),(2.66,'L1',12.92,13.88,'open the door!','L'),(_i('Mi è'),'L1',.0,.85,'I just got a text.','L'),(_i('Da...'),'L1',1.77,1.99,'From...','L'),(_i('me!'),'L1',2.82,3.16,'me!','L'),(_i('Stesso num'),'L1',5.30,5.89,'Same number.','L'),
 (_i('Ma io'),'L1',6.55,7.06,'But I...','L'),(_i('non ho'),'L1',7.24,8.05,'never sent it!','L'),(_i('E la data'),'L1',9.22,9.65,'And the date...','L'),(_i('è quella'),'L1',10.41,10.61,'is','L'),(None,'L1',10.9,11.47,'tomorrow.','L'),
 (_i('In casa'),'L1',14.96,15.88,'Three of us live here.','L'),(_i('Mia sorella'),'L1',16.44,17.34,'My sister, Giulia.','L'),(None,'L1',18.11,19.19,"She hasn't talked to me in months.",'L'),(_i('Otto'),'L1',20.57,20.91,'Otto,','L'),(None,'L1',21.49,21.96,'my dog.','L'),(None,'L1',22.5,23.46,'Fourteen years old.','L'),(_i('E io'),'L1',24.38,24.65,'And me.','L'),
 (_i('Non aspett'),'L1',25.61,26.58,"We're not expecting anyone.",'L'),(_i('Ventidue'),'L1',27.67,28.95,'Ten fourteen p.m.','L'),(_i('Qualcuno'),'L2',17.59,17.88,'Again!','L'),(_i('Mi avv'),'L1',31.72,32.33,'I walk over.','L'),(_i('La maniglia'),'L1',33.31,33.73,'The handle...','L'),(_i('si abb'),'L1',34.66,35.31,'turns on its own.','L'),
 (_i('Allungo'),'L1',36.07,36.59,'I reach for it...','L'),(_i('e Otto'),'L1',37.12,37.27,'and','L'),(None,'L1',38.12,38.36,'Otto','L'),(None,'L1',38.79,39.31,'bites me!','L'),(_i("Non l"),'L1',40.47,41.38,"He's never done that before.",'L'),(_i('Chi'),'L1',42.22,42.66,"Who's there?",'L'),
 (_i('Dallo'),'L1',43.40,44.09,'Through the peephole,','L'),(None,'L1',44.64,45.61,'I only see Aldo,','L'),(None,'L1',45.88,46.32,'my neighbor.','L'),(_i('Sta rien'),'L1',47.06,47.93,"He's just getting home.",'L'),(_i('Poi si'),'L1',48.59,49.2,'Then he stops...','L'),(_i('e mi'),'L1',49.88,50.84,'and stares right at me.','L'),
 (GIU,'G1',.18,1.28,"There's no one there...",'G'),(GIU+1.58,'G1',1.71,2.55,'Go back to sleep.','G'),
 (_i('Il telefono'),'L1',51.64,52.35,'My phone lights up.','L'),(_i('Ha sba'),'L1',53.04,53.82,'The dog was wrong.','L'),(_i('La porta era'),'L1',54.56,55.56,'The door was closed!','L'),(_i('Come fa'),'R1',7.14,8.66,'How do they know about the dog?','L'),
 (_i('Bussano'),'L1',57.91,58.46,'Another knock!','L'),(_i('Tu...'),'L1',59.14,59.69,'What would you do?','L'),(_i('Apro'),'L1',60.48,60.84,'Open it...','L'),(_i('o non'),'L1',61.14,61.57,'or not?','L'),(_i('Un altro'),'L1',62.21,62.85,'Another text.','L'),(_i('Non guard'),'L1',63.48,64.02,"Don't look...",'L'),(_i('la fin'),'L1',64.79,65.65,'at the window.','L')]
VE=monta.piano(EN,DUR)
if __name__=='__main__':
    monta.voci(VE,DUR)
    for v in VE:print('%6.2f %6.2f %s %.2f  %s'%(v[0],v[1],v[6],v[7],' '.join(v[2])))
