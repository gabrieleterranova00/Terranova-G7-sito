# riscrive i primi secondi degli episodi 1 e 2 inglesi: gancio subito, poi la storia come prima
def P(f,L):
    s=open(f).read()
    for a,b in L:
        assert s.count(a)>=1,(f,a);s=s.replace(a,b)
    open(f,'w').write(s)
SP='''
def _sposta(fisse,da,nuovo):
    """frasi iniziali a tempi fissi; da 'da' in poi tutto anticipato di un numero intero di fotogrammi"""
    global V
    t0=[v[0] for v in V if ' '.join(v[2]).startswith(da)][0];d=round((t0-nuovo)*30)/30;W=[]
    for v in V:
        s=' '.join(v[2]);n=[x for p,x in fisse if s.startswith(p)] if v[0]<t0 else []
        W.append(((n[0],n[0]+v[1]-v[0]) if n else (v[0]-d,v[1]-d))+tuple(v[2:]))
    V=W;return d
'''
# ---------- episodio 1
P('g1/tempi.py',[("DUR=round(t*30)/30;",SP+"t-=_sposta([('Mi è',.10),('Da...',.98),('me!',1.22),('E la data',1.75),('è quella',2.28),('Stesso nome',3.60),('Stesso numero',3.45),('Ma io',4.20),('non ho',4.75),('Dice solo',5.85),('apri la porta',6.50)],'In casa',8.0)\nDUR=round(t*30)/30;"),
 ("(_i('Stesso nome'),'L1',4.31,4.93,'Same name.','L'),","")])
F0="(0,1.75,1.30,3.62,-3,5,0,1300)"
P('g1/film.py',[(F0,"(0,1.75,1.30,3.62,-3,11.8,0,2200),(1.5,1.75,1.30,3.55,-2.8,10,0,2200)"),("(DUR,1.75,1.30,3.62,357,5,0,1300)","(DUR,1.75,1.30,3.62,357,11.8,0,2200)"),("(DUR-.3,2.3,1.38,3.1,356.4,4,1,1330)","(DUR-.3,2.0,1.33,3.4,356.4,9.5,.5,1950)"),
 ("def guarda(t):return ","def guarda(t):return ease(.85,1.1,t)*(1-ease(1.75,2.,t))+")])
P('g1/sopra.py',[("A_=[(0,540,960,1000),(tDa-.42,540,968,980),(tMe-.02,540,345,318),(tSn-.34,540,340,326),(tSn+.10,)+fuoco(540,150,1160,540,480),(tIoN-.12,)+fuoco(540,150,1230,540,480),(tIoN+.42,540,345,318),(tDat-.28,540,340,328),(tDat+.24,)+fuoco(500,500,1300,540,700),(tDice-.15,)+fuoco(500,500,1430,540,700),(tDice+.35,)+fuoco(470,760,1120,540,800),",
  "A_=[(0,)+INIZIO,(.9,540,INIZIO[1]-6,INIZIO[2]*1.012),(tDat-.22,540,INIZIO[1]-10,INIZIO[2]*1.02),(tDat+.28,)+fuoco(500,500,1300,540,700),(tSn-.16,)+fuoco(500,500,1430,540,700),(tSt+.16,)+fuoco(540,150,1180,540,480),(tDice-.25,)+fuoco(540,150,1240,540,480),(tDice+.25,)+fuoco(470,760,1120,540,800),"),
 ("def fuoco(u,v,w,sx=540","INIZIO=(540,1365,640)      # il telefono nel primo e nell'ultimo fotogramma\ndef fuoco(u,v,w,sx=540"),
 ("r=-5*(ease(tDa-.3,tMe,t)*(1-ease(tSn-.3,tSn+.1,t))+ease(tIoN-.1,tIoN+.4,t)*(1-ease(tDat-.25,tDat+.2,t)));x+=9*sin(2*pi*24*t)*(.42<t<.80)","r=-4*ease(.1,.7,t)*(1-ease(tDat-.3,tDat+.15,t));x+=8*sin(2*pi*24*t)*(0<t<.42)"),
 ("B=[(40,960-h0/2),(1040,960-h0/2),(1040,960+h0/2),(40,960+h0/2)]","x0,y0,w0=INIZIO;h0=w0*UH/UW;B=[(x0-w0/2,y0-h0/2),(x0+w0/2,y0-h0/2),(x0+w0/2,y0+h0/2),(x0-w0/2,y0+h0/2)]"),
 ("al=ease(DUR-.95,DUR-.5,t);gr=q","al=ease(DUR-.95,DUR-.5,t);gr=q*(1-ease(.55,1,q))"),
 ("gr=ease(340,760,w)*(1-ease(W0+.02,W0+.74,t))","gr=ease(340,760,w)*(1-ease(W0+.02,W0+.74,t))*(ease(tDat-.2,tDat+.2,t))"),
 ("sc_=molla(t-tDat-.02) if t<tCasa else 1","sc_=1"),("'10:14 PM',t-.42);punti(k,90,620,t0_,1-ease(.34,.44,t))","'10:14 PM',9)"),("scr=t<.42 or ","scr="),
 ("a=ease(tMe-.05,tMe+.2,t)*(1-ease(tSn-.4,tSn-.2,t))","a=0"),("(1-ease(tIoN-.15,tIoN+.15,t))","(1-ease(tDice-.08,tDice+.15,t))"),
 ("anello(k,362,145,136,62,tSn,t,tSt-.1);anello(k,392,218,160,44,tSt,t,tIoN-.2)","anello(k,392,218,160,44,tSt,t,tDice-.4)"),("anello(k,505,y+222,178,76,tSn+.12,t,tSt-.1);anello(k,528,y+336,196,60,tSt+.10,t,tIoN-.2)","anello(k,528,y+336,196,60,tSt+.10,t,tDice-.4)"),
 ("anello(k,500,455,300,104,tEq,t,tDice-.1)","anello(k,500,455,300,104,tEq,t,tSn-.1)")])
G='''def gancio(sf,t):
    """la cosa assurda scritta grande dal primo fotogramma; torna identica alla fine, per il loop"""
    a=max(1-ease(%s,%s,t),ease(DUR-.45,DUR-.05,t))
    if a<=0:return
    k=sf.getCanvas()
    for s,z,y,col in(%s):
        f=fnt(z);x=540-f.measureText(s)/2;o=P_(K(0,0,0,int(240*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16));k.drawString(s,x,y+5,f,o);k.drawString(s,x,y,f,o);p=P_(K(4,6,14),14);p.setAlphaf(a);k.drawString(s,x,y,f,p);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
def fotogramma('''
P('g1/sopra.py',[("def fotogramma(",G%('tDat-.15','tDat+.10',"('THIS TEXT IS FROM ME',76,205,BIA),('SENT TOMORROW',98,318,OROc)")),("titolo(sf,t);sottotitoli","titolo(sf,t);gancio(sf,t);sottotitoli")])
P('g1/suono.py',[("for t0 in(.42,q('Ha sba')","for t0 in(.02,q('Ha sba')"),("(q('Da...')-.3,.7),","")])
# ---------- episodio 2
P('g2/tempi.py',[("def ini(p):",SP+"_d=_sposta([('Alla',.10),(\"c'è Aldo\",.84),('È sul',1.45),('Fermo',1.5),('Sotto',1.9),('Preme',2.10),('e il mio',3.08)],'Lo saluto',5.30)\ndef ini(p):"),
 ("(_i('È sul'),'L2',2.79,3.5,\"He's on his balcony.\",'L'),(_i('Fermo'),'L2',4.44,4.61,'Just','L'),(None,'L2',5.10,5.82,'standing there...','L'),(None,'L2',6.34,6.81,'in the rain.','L'),","(None,'L1',45.88,46.32,'My neighbor.','L'),"),("\"it's Aldo!\"","\"it's Aldo.\"")])
P('g2/film.py',[("(tAl+.5,3.93,1.40,.44,.05,-2.3,0,5900),(tBal+.25,3.91,1.37,.75,.2,-1.6,-.5,3600),(tPio+.1,3.56,1.47,2.95,.6,1.5,0,1300),(tPio+.95,3.54,1.46,3.02,.8,1.5,0,1290),","(tAl+.4,3.92,1.39,.52,.1,-1.9,0,5900),"),("4.0 if t<tPio or tPre-.3<t<tVib+.2","4.0 if t<tVib+.2")])
P('g2/sopra.py',[("a=ease(tPio+.35,tPio+.7,t)*(1-ease(tVib-.55,tVib-.3,t))","a=ease(tSal-.25,tSal+.1,t)*(1-ease(tCan-.1,tCan+.2,t))"),("def fotogramma(",G%('tVib+.05','tVib+.3',"('HE TAPS HIS PHONE.',82,205,BIA),('MINE BUZZES.',112,322,OROc)")),("titolo(sf,t);","titolo(sf,t);gancio(sf,t);")])
