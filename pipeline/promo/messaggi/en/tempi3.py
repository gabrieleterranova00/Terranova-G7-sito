import numpy as np,wave
from scipy.signal import resample_poly
A,C,E,GG,FF,H_='A1.wav','C3.wav','E3.wav','G3.wav','F3.wav','H1.wav'
# (file, inizio, fine, parole, pausa dopo)
S=[(FF,7.491,8.211,"Si apre!",0.250),(C,6.84,7.26,"Giulia!",1.05),(C,2.36,3.92,"Ma abbraccia solo Otto.",.60),(C,4.80,5.90,"Non mi ha nemmeno guardato.",1.30),(C,7.82,8.72,"Chi c'era qui dentro?",.80),
 (GG,.02,1.04,"Nessuno...",.45),(GG,2.04,2.94,"non c'è nessuno.",.75),(GG,4.22,6.04,"Non c'è mai nessuno.",.75),
 (A,6.70,7.60,"Controllo tutta la casa.",.50),(A,8.0,8.42,"Corridoio.",.65),(A,9.24,9.54,"Camera.",.75),(A,10.24,10.62,"Salone.",.75),(A,11.58,11.94,"Vuoti!",1.0),
 (E,1.10,2.66,"Otto ha trovato qualcosa...",.30),(E,3.28,4.02,"nell'angolo.",.80),(E,4.96,5.60,"Una foto.",.95),(E,6.64,7.34,"C'è Aldo...",.35),(E,7.78,9.04,"seduto sul nostro divano!",.55),(E,9.98,11.08,"Con Otto in braccio!",.55),(FF,1.490,3.884,"E in mano ha il guinzaglio che avevo perso.",0.206),
 (E,15.0,16.24,"Ma se Aldo è nella foto...",.55),(E,17.46,18.36,"chi l'ha scattata?",1.20),(H_,.90,2.90,"Nel riflesso... un'ombra!",1.60),(E,21.34,22.18,"È ancora in casa.",1.55),
 (E,23.26,23.68,"E Otto...",.50),(E,24.22,25.04,"scodinzola!",1.0),(E,26.14,26.90,"Dietro la tenda...",1.05),(E,27.72,28.74,"c'è qualcuno.",2.7),(FF,4.464,6.391,"La tenda... piano piano...",1.083)]
# si riparte dal finale dell'episodio 2: pugni sulla porta e urla (voci originali), poi la porta si apre
ZA=5.45;tS0,tU0=.12,1.95
PRO=[[(tS0+.05,'Aiuto!'),(tS0+.75,"C'è"),(tS0+.98,'qualcuno!')],[(tU0,'Giulia!'),(tU0+.62,'Apri!'),(tU0+1.35,'Apri'),(tU0+1.72,'la'),(tU0+1.90,'porta!')]]
BOT=[.02,.29,.56,.95,1.22]+[tU0+.1+.27*i for i in range(10)]
V=[];t=.20+ZA
for f,a,b,w,g in S:V.append((t,t+b-a,w.split(),a,b,f));t+=b-a+g
def _v(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v
    raise KeyError(p)
ini=lambda p:_v(p)[0]
fin=lambda p:_v(p)[1]
DUR=round(t*30)/30;N=round(DUR*30)
# ---- versione inglese: (momento, ripresa, inizio, fine, parole, chi)
import sys;sys.path.insert(0,'../en')
import monta
_i=ini
EN=[(_i('Si apre'),'L3',2.76,3.35,"It's opening!",'L'),(_i('Giulia!'),'L3',4.34,4.77,'Giulia!','L'),(_i('Ma abb'),'L3',5.48,5.67,'But','L'),(None,'L3',5.93,7.29,'she only hugs Otto.','L'),(_i('Non mi'),'L3',8.21,9.37,"She didn't even look at me.",'L'),(_i("Chi c'era"),'L3',9.98,10.82,'Who is in here?','L'),
 (_i('Nessuno'),'G3',4.74,6.04,'No one...','G'),(_i("non c'è ness"),'G3',6.74,7.75,"There's no one here.",'G'),(_i("Non c'è mai"),'G3',8.88,10.84,"There's never anyone here.",'G'),
 (_i('Controllo'),'L3',11.63,12.54,'I search the whole house.','L'),(_i('Corridoio'),'L3',13.23,13.63,'Hallway.','L'),(_i('Camera'),'L3',14.15,14.53,'Bedroom.','L'),(_i('Salone'),'L3',15.05,15.58,'Living room.','L'),(_i('Vuoti'),'L3',16.36,16.76,'Empty!','L'),
 (_i('Otto ha'),'L3',17.59,18.57,'Otto found something...','L'),(_i("nell'"),'L3',19.32,19.86,'in the corner.','L'),(_i('Una foto'),'L3',20.65,21.23,'A photo.','L'),(_i("C'è Aldo"),'L3',21.98,22.89,"It's Aldo...",'L'),(_i('seduto'),'L3',23.67,24.91,'sitting on our couch!','L'),(_i('Con Otto'),'L3',25.56,27.02,'With Otto in his arms!','L'),(_i('E in mano'),'L3',27.94,29.58,"And he's holding the leash I lost.",'L'),
 (_i('Ma se'),'L3',30.37,31.85,"But if Aldo's in the photo...",'L'),(_i("chi l'ha"),'L3',32.51,33.12,'who took it?','L'),(_i('Nel rif'),'L3',33.88,34.57,'In the reflection...','L'),(_i('Nel rif')+1.36,'L3',35.46,35.91,'a shadow!','L'),(_i('È ancora'),'L3',36.75,37.67,"They're still in the house.",'L'),
 (_i('E Otto'),'L3',38.47,38.99,'And Otto...','L'),(_i('scodin'),'L3',39.15,40.22,'is wagging his tail!','L'),(_i('Dietro'),'L3',41.04,41.73,'Behind the curtain...','L'),(_i("c'è qualc"),'L3',42.57,43.2,"someone's there.",'L'),(_i('La tenda'),'L3',44.1,44.54,'The curtain...','L'),(_i('La tenda')+.95,'L3',44.94,45.48,'slowly','L'),(None,'L3',45.71,46.38,'opens...','L')]
VE=monta.piano(EN,DUR)
PROE=[[(tS0+.05,'Help!','G'),(tS0+.52,"Someone's",'G'),(tS0+1.10,'in','G'),(tS0+1.24,'here!','G')],[(tU0,'Giulia!','L'),(tU0+.60,'Open','L'),(tU0+1.05,'up!','L'),(tU0+1.66,'Open','L'),(tU0+2.05,'the','L'),(tU0+2.2,'door!','L')]]
if __name__=='__main__':
    monta.voci(VE,DUR)
    for v in VE:print('%6.2f %6.2f %s %.2f  %s'%(v[0],v[1],v[6],v[7],' '.join(v[2])))
