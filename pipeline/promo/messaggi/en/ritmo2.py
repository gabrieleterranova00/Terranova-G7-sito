# episodio 2 inglese: parte centrale piu' veloce (mappa e guinzaglio); si applica dopo apertura.py
src=open('en/apertura.py').read();exec(src[:src.index('SP=')])
P('g2/tempi.py',[("def ini(p):",'''_MAPPA={'Di nuovo':10.35,'Ma se':10.95,"chi c'è":12.17,'Aldo...':13.0,"non c'è più":13.32,'Stavolta':14.25}
_NUOVI={**_MAPPA,"Non c'è nessuno":17.33,'E in fondo':24.55,'Esco':25.95,"L'avevo":26.14,'Otto viene':26.92,'Non fidarti':28.95}
_V=[];_d2=0
for v in V:
    s=' '.join(v[2]);n=[x for p,x in _NUOVI.items() if s.startswith(p)]
    if n:_d2=round((v[0]-n[0])*30)/30
    a=n[0] if n else v[0]-_d2
    _V.append((a,a+(v[1]-v[0] if not s.startswith('E in fondo') else 1.20))+tuple(v[2:]))
V=_V
def ini(p):'''),
 ("""(_i('E in fondo'),'R1',3.59,4.52,'At the end of the hall...','L'),(None,'R1',5.10,6.36,"is Otto's leash!",'L'),(_i("L'avevo")+.08,'L2',35.0,36.03,'I lost it last winter.','L'),(_i('Esco'),'L2',36.52,37.33,'I go out to get it.','L'),(_i('Otto viene'),'L2',38.14,38.84,'Otto comes with me.','L'),""","""(_i('E in fondo')-.05,'HB',.30,.62,"That's...",'L'),(None,'HB',2.06,3.14,"Otto's leash!",'L'),(_i("L'avevo"),'HB',5.52,7.38,'But I lost it last winter!','L'),""")])
P('g2/film.py',[("(fin(\"non c'è più\")+.25,2.2,","(tVia+.36,2.2,"),("(tInv+.6,15.95,.70,.95,270.4,31,-1,1300),(fin(\"L'avevo\")+.1,15.90,.72,.95,270.6,33,-1.5,1330),",""),("(tNF-.2,16.70,1.30","(tNF-.35,16.70,1.30")])
P('g2/suono.py',[("(tInv,.5),","")])
P('g2/suono.py',[(",('fida',40.2,41.3),('aiuto',43.8,46.6),('apri',46.7,49.5)","")])
