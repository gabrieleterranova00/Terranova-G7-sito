import numpy as np,wave
from scipy.signal import resample_poly
A,B='A2.wav','B1.wav'
# (file, inizio, fine, parole, pausa dopo)
S=[(A,.02,.80,"Alla finestra...",.25),(A,1.16,1.92,"c'è Aldo!",.70),(A,2.80,3.74,"È sul suo balcone.",.35),(A,4.40,4.68,"Fermo.",.30),(A,5.14,5.84,"Sotto la pioggia.",.85),
 (A,7.26,7.80,"Preme un tasto...",.45),(A,8.52,9.74,"e il mio telefono vibra!",1.05),(A,10.76,11.16,"Lo saluto.",1.0),(A,11.82,12.08,"Niente.",.50),(A,12.54,13.06,"Non sta guardando me.",.45),(A,13.78,14.52,"Guarda il cane.",1.75),
 (A,15.46,15.90,"Di nuovo!",.60),(A,16.84,17.72,"Ma se Aldo è lì fuori...",.35),(A,18.32,19.26,"chi c'è alla porta?",.85),(B,.02,.32,"Aldo...",.35),(B,.96,1.64,"non c'è più!",1.30),
 (A,20.54,21.12,"Stavolta apro.",3.0),(A,22.20,23.08,"Non c'è nessuno.",.55),(A,23.48,24.64,"Solo impronte bagnate.",.65),(A,25.42,26.18,"Ma non arrivano qui.",.55),(A,26.98,27.44,"Partono...",.25),(A,27.94,28.84,"da casa mia!",1.35),
 (B,2.96,4.66,"E in fondo c'è il guinzaglio di Otto.",.45),(B,5.40,6.72,"L'avevo perso l'inverno scorso.",.55),(B,7.42,8.08,"Esco a prenderlo.",.35),(B,8.70,9.38,"Otto viene con me.",1.75),(B,9.68,10.70,"Non fidarti di lui.",0)]
V=[];t=.25
for f,a,b,w,g in S:V.append((t,t+b-a,w.split(),a,b,f));t+=b-a+g
def ini(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[0]
    raise KeyError(p)
def fin(p):
    for v in V:
        if ' '.join(v[2]).startswith(p):return v[1]
    raise KeyError(p)
tSl=fin('Non fidarti')+1.15            # la porta sbatte
tG1=tSl+.45                            # Giulia?
tAi=tSl+1.35                           # Aiuto! Aiuto! C'e' qualcuno!
tG2=tAi+2.94-.10                       # Giulia! Apri! Apri la porta!
tG3=tG2+2.95
V+=[(tG1,tG1+.44,['Giulia?'],.56,1.0,'C1.wav'),(tG2,tG2+2.84,'Giulia! Apri! Apri la porta!'.split(),6.10,8.94,'UL0.wav'),(tG3,tG3+.66,['Giulia!'],5.08,5.74,'UL0.wav')]
DUR=round((tG2+3.02+2.1)*30)/30;N=round(DUR*30)
# ---- versione inglese: (momento, ripresa, inizio, fine, parole, chi)
import sys;sys.path.insert(0,'../en')
import monta
_i=ini
EN=[(_i('Alla'),'L2',.0,.64,'At the window...','L'),(_i("c'è Aldo"),'L2',1.46,2.05,"it's Aldo!",'L'),(_i('È sul'),'L2',2.79,3.5,"He's on his balcony.",'L'),(_i('Fermo'),'L2',4.44,4.61,'Just','L'),(None,'L2',5.10,5.82,'standing there...','L'),(None,'L2',6.34,6.81,'in the rain.','L'),
 (_i('Preme'),'L2',8.14,8.94,'He taps his phone...','L'),(_i('e il mio'),'R1',1.70,3.01,'and my phone buzzes!','L'),(_i('Lo saluto'),'L2',11.53,11.96,'I wave.','L'),(_i('Niente'),'L2',13.1,13.47,'Nothing.','L'),(_i('Non sta'),'L2',14.11,14.87,"He's not looking at me.",'L'),(_i('Guarda'),'L2',16.08,16.94,"He's looking at the dog.",'L'),
 (_i('Di nuovo'),'L2',17.59,17.88,'Again!','L'),(_i('Ma se'),'L2',19.05,20.37,"But if Aldo's out there...",'L'),(_i("chi c'è"),'L2',21.08,21.71,"who's at the door?",'L'),(_i('Aldo...'),'L2',22.51,22.76,'Aldo...','L'),(_i("non c'è più"),'L2',23.24,23.66,'is gone!','L'),(_i('Stavolta'),'L2',24.19,25.12,"This time, I'm opening it.",'L'),
 (_i("Non c'è ness"),'L2',25.63,26.15,"There's no one here.",'L'),(_i('Solo'),'L2',26.71,27.52,'Just wet footprints.','L'),(_i('Ma non'),'L2',28.18,28.92,"But they don't come in.",'L'),(_i('Partono'),'L2',29.39,29.81,'They start...','L'),(_i('da casa'),'L2',30.65,31.51,'in my house!','L'),
 (_i('E in fondo'),'R1',3.59,4.52,'At the end of the hall...','L'),(None,'R1',5.10,6.36,"is Otto's leash!",'L'),(_i("L'avevo")+.08,'L2',35.0,36.03,'I lost it last winter.','L'),(_i('Esco'),'L2',36.52,37.33,'I go out to get it.','L'),(_i('Otto viene'),'L2',38.14,38.84,'Otto comes with me.','L'),(_i('Non fid'),'L2',39.43,40.11,"Don't trust him.",'L'),
 (tG1,'UL',.0,.56,'Giulia?','L'),(tAi,'UG',.86,3.36,"Help! Help! Someone's in here!",'G'),(tG2,'UL',.97,1.47,'Giulia!','L'),(None,'UL',1.82,2.79,'Open up!','L'),(None,'UL',3.30,4.45,'Open the door!','L'),(tG3,'UL',.97,1.47,'Giulia!','L')]
VE=monta.piano(EN,DUR)
if __name__=='__main__':
    monta.voci(VE,DUR)
    for v in VE:print('%6.2f %6.2f %s %.2f  %s'%(v[0],v[1],v[6],v[7],' '.join(v[2])))
