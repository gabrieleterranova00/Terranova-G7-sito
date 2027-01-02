# episodio 1 inglese, apertura: pugni sulla porta -> messaggio -> il mittente sono io -> data di domani
import re
src=open('en/apertura.py').read();exec(src[:src.index('# ---------- episodio 1')])
P('g1/tempi.py',[("DUR=round(t*30)/30;",SP+"t-=_sposta([('Mi è',1.72),('Da...',3.80),('me!',4.15),('Stesso numero',5.10),('Stesso nome',5.25),('Ma io',5.85),('non ho',6.40),('Dice solo',7.30),('E la data',7.35),('è quella',7.95),('apri la porta',7.95)],'In casa',9.50)-.6\nDUR=round(t*30)/30;"),
 ("EN=[","EN=[(.86,'L1',30.03,30.71,\"Someone's knocking!\",'L'),(2.66,'L1',12.92,13.88,'open the door!','L'),"),
 ("(_i('Stesso nome'),'L1',4.31,4.93,'Same name.','L'),",""),("(_i('Dice'),'L1',12.21,12.74,'It just says:','L'),(_i('apri'),'L1',12.92,13.88,'open the door!','L'),",""),
 ("(_i('Qualcuno'),'L1',30.03,30.71,\"Someone's knocking!\",'L')","(_i('Qualcuno'),'L2',17.59,17.88,'Again!','L')")])
PO="10.9,1.40,.92,%s,1,0,%s)"
P('g1/film.py',[("(0,1.75,1.30,3.62,-3,5,0,1300)","(0,"+PO%('-270',1130)+",(1.3,11.2,1.38,.91,-270,1,0,1180),(2.50,11.3,1.38,.91,-269.9,1,0,1200),(3.20,1.75,1.30,3.64,-3.2,11.6,0,2200),(4.9,1.75,1.30,3.58,-3,11.6,0,2250)"),
 ("(DUR-.90,3.76,1.62,1.58,354.2,.5,6,1490),(DUR-.3,2.3,1.38,3.1,356.4,4,1,1330),(DUR,1.75,1.30,3.62,357,5,0,1300)","(DUR-.72,3.76,1.62,1.52,354.2,.5,6,1500),(DUR-.44,"+PO%('449.9',1125)+",(DUR,"+PO%('450',1130)),
 ("a[:,4]-=360;","a[:,4]-=720;"),("b[:,4]+=360","b[:,4]+=720"),("for c0,r in((tMor+.02,.22),","for c0,r in((2.85,.45),(DUR-.58,.28),(tMor+.02,.22),"),
 ("    for j in range(3):\n        u=t-(tToc+.30*j)","    for j in range(3):\n        u=t-PUGNI[j]\n        if 0<u<.35:sc+=.085*exp(-12*u)*sin(58*u)\n    for j in range(3):\n        u=t-(tToc+.30*j)"),
 ("    return np.array([.15+.24*al","    pia=max(pia,.95*PORTA(t));al=max(al,.34*PORTA(t));l+=.30*sum(exp(-9*(t-p)) for p in PUGNI if 0<=t-p<.6)\n    return np.array([.15+.24*al"),
 ("def tens(t):","PUGNI=(.04,.34,.64)\ndef PORTA(t):return float(t<2.9 or t>DUR-.58)      # la porta dell'apertura\ndef tens(t):"),
 ("def guarda(t):return ","def guarda(t):return ease(4.15,4.35,t)*(1-ease(4.95,5.2,t))+")])
P('g1/sopra.py',[("def fuoco(u,v,w,sx=540","VOLTO=(540,1365,640)\ndef fuoco(u,v,w,sx=540"),
 ("tDice-.1)\n","tDice-.1)\n")]) if 0 else None
s=open('g1/sopra.py').read();a=s.index("A_=[");b=s.index("\n",a)
s=s[:a]+"A_=[(0,540,3000,700),(.95,540,3000,700),(1.42,540,1330,780),(1.80,540,1325,790),(2.28,)+fuoco(470,760,1300,540,800),(3.42,)+fuoco(470,760,1400,540,800),(3.84,)+fuoco(540,150,1250,540,560),(4.05,)+fuoco(540,150,1270,540,560),(4.45,)+VOLTO,(4.95,540,1360,648),(tSt+.20,)+fuoco(540,150,1180,540,480),(tDat-.22,)+fuoco(540,150,1240,540,480),(tDat+.24,)+fuoco(500,500,1300,540,700),(tApri-.12,)+fuoco(500,500,1360,540,700)]"+s[b:]
open('g1/sopra.py','w').write(s)
P('g1/sopra.py',[("def fuoco(u,v,w,sx=540","VOLTO=(540,1365,640)\ndef fuoco(u,v,w,sx=540"),
 ("r=-5*(ease(tDa-.3,tMe,t)*(1-ease(tSn-.3,tSn+.1,t))+ease(tIoN-.1,tIoN+.4,t)*(1-ease(tDat-.25,tDat+.2,t)));x+=9*sin(2*pi*24*t)*(.42<t<.80)","r=-4*(ease(1.,1.4,t)*(1-ease(1.8,2.2,t))+ease(4.1,4.5,t)*(1-ease(4.95,5.25,t)));x+=10*sin(2*pi*24*t)*(1.5<t<1.9)"),
 ("t-.42);punti(k,90,620,t0_,1-ease(.34,.44,t))","t-1.5);punti(k,90,620,t0_,1-ease(1.42,1.5,t))"),("scr=t<.42 or ","scr=t<1.5 or "),
 ("gr=ease(340,760,w)*(1-ease(W0+.02,W0+.74,t))","gr=ease(340,760,w)*(1-ease(W0+.02,W0+.74,t))*(1-ease(3.95,4.3,t)*(1-ease(4.95,5.25,t)))"),
 ("if t>DUR-.95:","if t>DUR-1.35:"),("q=ease(DUR-.85,DUR-.06,t);h0=1000*UH/UW;B=[(40,960-h0/2),(1040,960-h0/2),(1040,960+h0/2),(40,960+h0/2)]","q=ease(DUR-1.30,DUR-.74,t);w0=1290;h0=w0*UH/UW;y0=960+2500*max(0,(t-DUR+.42)/.40)**2;B=[(540-w0/2,y0-h0/2),(540+w0/2,y0-h0/2),(540+w0/2,y0+h0/2),(540-w0/2,y0+h0/2)]"),
 ("al=ease(DUR-.95,DUR-.5,t);gr=q","al=ease(DUR-1.35,DUR-1.0,t);gr=q*(1-ease(DUR-.40,DUR-.12,t))"),
 ("a=ease(tMe-.05,tMe+.2,t)*(1-ease(tSn-.4,tSn-.2,t))","a=0"),("(1-ease(tIoN-.15,tIoN+.15,t))","(1-ease(tDat-.10,tDat+.15,t))"),
 ("anello(k,362,145,136,62,tSn,t,tSt-.1);anello(k,392,218,160,44,tSt,t,tIoN-.2)","anello(k,392,218,160,44,tSt,t,tDat-.4)"),("anello(k,505,y+222,178,76,tSn+.12,t,tSt-.1);anello(k,528,y+336,196,60,tSt+.10,t,tIoN-.2)","anello(k,528,y+336,196,60,tSt+.10,t,tDat-.4)"),
 ("anello(k,500,455,300,104,tEq,t,tDice-.1)","anello(k,500,455,300,104,tDat+.20,t,tApri+.2)"),
 ("('OPEN',.50","('SENT',.50"),("('THE DOOR',.43","('TOMORROW',.40"),
 ("def fotogramma(",'''def bordi(img,t):
    """la luce del pianerottolo filtra attorno alla porta e scatta a ogni pugno"""
    if not PORTA(t):return
    k=camera(t);c_=sum(exp(-7*(t-p)) for p in PUGNI if 0<=t-p<.8)
    def f(q):
        for w,a,col in((.34,60+60*c_,K(255,150,60)),(.13,110+70*c_,K(255,186,96)),(.035,235,K(255,232,186))):
            p=P_(col,w);p.setAlphaf(min(1,a/255));p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,w*.35));pa=skia.Path();pa.moveTo(.5,2.60);pa.lineTo(.5,.5);pa.lineTo(1.4,.5);pa.lineTo(1.4,2.60);pa.close();q.drawPath(pa,p)
    piano_skia(img,k,(12.90,2.62,0),(0,0,1.9),(0,-2.9,0),f)
def bam(sf,t):
    k=sf.getCanvas()
    for p0,x,y,r,z in zip(PUGNI,(390,690,540),(760,960,1200),(-12,9,-5),(190,220,290)):
        u=t-p0
        if not 0<=u<.75:continue
        s=1+.55*exp(-22*u);a=1-ease(.42,.75,u);f=fnt(z);w=f.measureText('BAM!');k.save();k.translate(x+7*sin(90*u)*exp(-6*u),y);k.rotate(r);k.scale(s,s)
        for j in range(12):
            an=2*pi*j/12+.2;p=P_(K(255,255,255),10);p.setAlphaf(a*max(0,1-u/.35));k.drawLine(w*.62*cos(an),z*.75*sin(an)-z*.3,w*(.72+.25*u/.35)*cos(an),z*(.95+.5*u/.35)*sin(an)-z*.3,p)
        p=P_(K(4,6,14),34);p.setAlphaf(a);k.drawString('BAM!',-w/2,0,f,p);p=P_(ROSSO if p0==PUGNI[2] else BIA);p.setAlphaf(a);k.drawString('BAM!',-w/2,0,f,p);k.restore()
def gancio(sf,t):
    """scritte forti: frase del primo fotogramma (torna alla fine, per il loop) e scoperta del mittente"""
    for a,righe in((max(1-ease(1.95,2.2,t),ease(DUR-.34,DUR-.04,t)),(("SOMEONE'S AT MY DOOR",74,205,BIA),('THEN I GET THIS TEXT',76,300,OROc))),(ease(4.15,4.35,t)*(1-ease(4.9,5.1,t)),(('THIS TEXT',92,215,BIA),('IS FROM ME',112,330,OROc)))):
        if a<=0:continue
        k=sf.getCanvas()
        for s,z,y,col in righe:
            f=fnt(z);x=540-f.measureText(s)/2;o=P_(K(0,0,0,int(240*a)));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16));k.drawString(s,x,y+5,f,o);k.drawString(s,x,y,f,o);p=P_(K(4,6,14),14);p.setAlphaf(a);k.drawString(s,x,y,f,p);p=P_(col);p.setAlphaf(a);k.drawString(s,x,y,f,p)
def fotogramma('''),("titolo(sf,t);sottotitoli","titolo(sf,t);bam(sf,t);gancio(sf,t);sottotitoli"),("frase(a,t);zone(a,t)","bordi(a,t);frase(a,t);zone(a,t)"),("*(1-ease(3.95,4.3,t)*(1-ease(4.95,5.25,t)))","*(1-ease(3.95,4.3,t)*(1-ease(4.95,5.25,t)))*ease(1.05,1.7,t)")])
P('g1/suono.py',[("for t0 in(.42,q('Ha sba')","for t0 in(1.5,q('Ha sba')"),("kn=bus()\n","kn=bus()\nfor j,g in enumerate((1.5,1.6,1.9)):\n    add(kn,.03+.30*j,toc(g),.27);add(kn,.03+.30*j,bum(52,.5),.12)\n"),("(DUR-.8,.8)","(DUR-1.3,.8)")])
