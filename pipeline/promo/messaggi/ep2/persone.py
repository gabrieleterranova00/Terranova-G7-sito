import skia
from math import *
K=skia.Color;INK=K(14,16,28);LUM=K(238,236,230)
def P_(col,w=0,cap=True):
    p=skia.Paint(AntiAlias=True,Color=col)
    if w:p.setStyle(skia.Paint.kStroke_Style);p.setStrokeWidth(w);p.setStrokeCap(skia.Paint.kRound_Cap);p.setStrokeJoin(skia.Paint.kRound_Join)
    return p
def curva(pts):
    p=skia.Path();p.moveTo(*pts[0])
    if len(pts)==2:p.lineTo(*pts[1])
    elif len(pts)==3:p.quadTo(*(2*pts[1][i]-.5*(pts[0][i]+pts[2][i]) for i in(0,1)),*pts[2])
    else:
        for a in pts[1:]:p.lineTo(*a)
    return p
def arto(k,pts,col=LUM,w=.052,o=.026):
    p=curva(pts);k.drawPath(p,P_(INK,w+2*o));k.drawPath(p,P_(col,w))
def forma(k,path,col,o=.05):
    k.drawPath(path,P_(INK,o));k.drawPath(path,P_(col))
def torso(k,hx,hy,sx,sy,col,lar=.17,fondo=.15):
    p=skia.Path();p.moveTo(sx-lar,sy-.02);p.quadTo(sx,sy+.06,sx+lar,sy-.02);p.lineTo(hx+fondo,hy);p.quadTo(hx,hy-.04,hx-fondo,hy);p.close();forma(k,p,col)
def viso(k,x,y,r,gx=0,gy=0,occhi=1.,sop=0,bocca=0,chiusi=False,rughe=False,pup=.3,sguardo=None):
    """gx,gy: dove e' girata la testa (-1..1); occhi: apertura; sop: + preoccupato, - arrabbiato"""
    ex,ey=x+gx*r*.5,y+gy*r*.45+r*.05;d=r*.40*cos(gx*.8);sg=sguardo or(gx,gy)
    for s in(-1,1):
        X=ex+s*d;Y=ey
        if chiusi:k.drawPath(curva([(X-r*.17,Y),(X,Y-r*.07),(X+r*.17,Y)]),P_(INK,r*.08))
        else:
            k.drawOval(skia.Rect.MakeLTRB(X-r*.19,Y-r*.24*occhi,X+r*.19,Y+r*.24*occhi),P_(skia.ColorWHITE));k.drawOval(skia.Rect.MakeLTRB(X-r*.19,Y-r*.24*occhi,X+r*.19,Y+r*.24*occhi),P_(INK,r*.06))
            k.drawCircle(X+sg[0]*r*.09,Y+sg[1]*r*.11*occhi,r*pup*.34,P_(INK))
        y0=Y+r*(.34+.10*occhi);k.drawLine(X-s*r*.17,y0+sop*r*.13,X+s*r*.19,y0-sop*r*.09,P_(INK,r*.10))
    by=ey-r*.50;bx=ex+gx*r*.1
    if bocca>.05:k.drawOval(skia.Rect.MakeLTRB(bx-r*.15,by-r*.20*bocca,bx+r*.15,by+r*.16*bocca),P_(K(70,20,28)));k.drawOval(skia.Rect.MakeLTRB(bx-r*.15,by-r*.20*bocca,bx+r*.15,by+r*.16*bocca),P_(INK,r*.06))
    else:k.drawPath(curva([(bx-r*.16,by-sop*r*.05),(bx,by+sop*r*.03),(bx+r*.16,by-sop*r*.05)]),P_(INK,r*.085))
def testa(k,x,y,r,pelle=K(246,238,226)):
    k.drawCircle(x,y,r,P_(INK,.05));k.drawCircle(x,y,r,P_(pelle))
def capelliL(k,x,y,r,gx=0,dietro=False):
    p=skia.Path();c=K(44,34,40);d=gx*r*.25
    if dietro:
        p.addCircle(x,y+r*.08,r*.99);p2=skia.Path();p2.addRect(skia.Rect.MakeLTRB(x-2*r,y-2*r,x+2*r,y-r*.76));p=skia.Op(p,p2,skia.PathOp.kDifference_PathOp)
    else:
        p.moveTo(x-r*1.03,y+r*.1);p.cubicTo(x-r*1.12,y+r*1.0,x-r*.4,y+r*1.35,x+r*.1,y+r*1.2);p.cubicTo(x+r*.8,y+r*1.28,x+r*1.14,y+r*.7,x+r*1.02,y+r*.12)
        p.lineTo(x+r*.84+d*.3,y+r*.5);p.lineTo(x+r*.55+d,y+r*.72);p.lineTo(x+r*.30+d,y+r*.50);p.lineTo(x+d,y+r*.74);p.lineTo(x-r*.3+d,y+r*.52);p.lineTo(x-r*.6+d,y+r*.70);p.lineTo(x-r*.86+d*.3,y+r*.42);p.close()
    forma(k,p,c,.035)
    for a in(-.5,-.1,.35):q=skia.Path();q.moveTo(x+a*r,y+r*.98);q.lineTo(x+a*r+r*.16,y+r*1.34);q.lineTo(x+a*r+r*.34,y+r*.98);q.close();k.drawPath(q,P_(INK,.03));k.drawPath(q,P_(c))
BLU=K(58,112,214);GIA=K(240,186,58)
def luca_seduto(t,gx=0,gy=-.5,occhi=1,sop=.6,bocca=0,tel=True,luce=1,piedi=True):
    """seduto sul divano, di fronte: origine a terra"""
    def f(k):
        b=.006*sin(2.2*t)
        for s in(-1,1):arto(k,[(s*.09,.50),(s*.19,.55),(s*.17,.03 if piedi else .40)]);piedi and arto(k,[(s*.17,.035),(s*.26,.03)],w=.06)
        torso(k,0,.50,0,1.0+b,BLU)
        for s in(-1,1):arto(k,[(s*.17,.96+b),(s*.235,.83)],BLU,.10);arto(k,[(s*.235,.82),(s*.27,.70),(s*.07,.72)])
        if tel:
            r=skia.Rect.MakeLTRB(-.065,.66,.065,.90);k.drawRoundRect(r,.02,.02,P_(INK,.03));k.drawRoundRect(r,.02,.02,P_(K(34,38,52)));k.drawCircle(.03,.865,.012,P_(K(90,96,120)))
            k.drawRoundRect(skia.Rect.MakeLTRB(-.062,.898,.062,.906),.004,.004,P_(K(190,225,255)))
            for s in(-1,1):k.drawCircle(s*.075,.72,.03,P_(INK));k.drawCircle(s*.075,.72,.022,P_(LUM))
        y=1.27+b;arto(k,[(0,1.02),(0,1.1)]);testa(k,gx*.02,y,.215);capelliL(k,gx*.02,y,.215,gx);viso(k,gx*.02,y-.02,.215,gx,gy,occhi,sop,bocca)
    return f
def luca_dietro(t,passo=0.,brac=0.,dolore=0.):
    """di spalle: cammina; brac = braccio destro che si allunga"""
    def f(k):
        b=.012*abs(sin(passo*pi));h=.80+b
        for s in(-1,1):
            a=s*sin(passo*pi);arto(k,[(s*.07,h),(s*.085,.42+.05*max(0,a)),(s*.085,.03+.13*max(0,a))]);arto(k,[(s*.085,.03+.13*max(0,a)),(s*.13,.02+.13*max(0,a))],w=.06)
        torso(k,0,h-.02,0,1.32+b,BLU)
        for s in(-1,1):
            a=-s*sin(passo*pi)*.05;X=.24+.03*(s<0)
            if s>0 and brac>0:el=(.28,1.12+.06*brac);ma=(.24+.12*brac,.86+.38*brac)
            elif s>0 and dolore>0:el=(.27,1.08);ma=(.10,1.0)
            else:el=(s*X,1.06+a);ma=(s*(X+.0),.82+a)
            arto(k,[(s*.17,1.28+b),(s*.235,1.14)],BLU,.10);arto(k,[(s*.235,1.13),el,ma])
        y=1.60+b;arto(k,[(0,1.34),(0,1.42)])
        for s in(-1,1):k.drawCircle(s*.215,y-.03,.045,P_(INK));k.drawCircle(s*.215,y-.03,.028,P_(K(246,238,226)))
        testa(k,0,y,.215);capelliL(k,0,y,.215,0,True)
    return f
def luca_mano(t,g=0):
    """mano in primo piano che entra da sinistra; origine = polso"""
    def f(k):
        arto(k,[(-3.2,-1.10),(-.9,-.30),(-.45,-.15),(0,0)],LUM,.085,.018)
        for a in(.35,.08,-.18,-.44):arto(k,[(0,0),(.10*cos(a),.10*sin(a)),(.175*cos(a-.15*g),.175*sin(a-.15*g)-.02*g)],LUM,.034,.013)
        arto(k,[(-.01,.02),(.02,.10),(.07,.135)],LUM,.036,.013);k.drawCircle(.005,0,.05,P_(LUM))
    return f
def giulia(t,gx=-.5,gy=-.55,bocca=0,occhi=.55,chiusi=False):
    def f(k):
        b=.006*sin(1.9*t);ros=K(104,46,40)
        q=skia.Path();y=1.50+b;r=.205;q.moveTo(-r*1.05,y+r*.3);q.cubicTo(-r*1.6,y-r*1.2,-r*1.3,y-r*2.1,-r*.9,y-r*2.3);q.lineTo(r*.9,y-r*2.3);q.cubicTo(r*1.3,y-r*2.1,r*1.6,y-r*1.2,r*1.05,y+r*.3);q.close();forma(k,q,ros,.045)
        for s in(-1,1):arto(k,[(s*.06,.74),(s*.075,.4),(s*.07,.03)]);arto(k,[(s*.07,.03),(s*.12,.02)],w=.06)
        torso(k,0,.60,0,1.22+b,GIA,.155,.19)
        for s in(-1,1):arto(k,[(s*.155,1.18+b),(s*.215,1.05)],GIA,.09)
        arto(k,[(-.215,1.05),(-.22,.92),(.10,.95)]);arto(k,[(.215,1.05),(.22,.90),(-.10,.98)])
        arto(k,[(0,1.24),(0,1.32)]);testa(k,gx*.02,y,r)
        q=skia.Path();d=gx*r*.3;q.moveTo(-r*1.05,y-r*.35);q.cubicTo(-r*1.25,y+r*.9,-r*.5,y+r*1.3,0,y+r*1.22);q.cubicTo(r*.5,y+r*1.3,r*1.25,y+r*.9,r*1.05,y-r*.35);q.cubicTo(r*.95,y+r*.3,r*.5+d,y+r*.72,d+r*.05,y+r*.80);q.cubicTo(-r*.5+d,y+r*.72,-r*.95,y+r*.3,-r*1.05,y-r*.35);q.close();forma(k,q,ros,.035)
        viso(k,gx*.02,y-.03,r,gx,gy,occhi,.55,bocca,chiusi)
    return f
def aldo(t,giro=0.,chiave=0.,lenti=0.,passo=0.):
    """50 anni, giubbotto, barba curata, telefono acceso in mano. giro 0 -> 1: la testa si volta verso di noi"""
    def f(k):
        car=K(48,54,66);gri=K(92,90,98);r=.205;y=1.56
        for s in(-1,1):al=.11*max(0,s*sin(passo*pi));arto(k,[(s*.08,.80),(s*.09,.42+al*.4),(s*.09,.03+al)],K(44,58,92),.075);arto(k,[(s*.09,.03+al),(s*.155,.025+al)],K(226,226,230),.07)
        torso(k,0,.72,0,1.28,car,.20,.20);k.drawLine(0,.74,0,1.25,P_(K(24,28,36),.014))
        for q in(.86,.98,1.10):k.drawLine(-.17,q,.17,q,P_(K(30,34,44),.010))
        arto(k,[(.19,1.22),(.30,1.05),(.26,.99+.01*sin(9*t)*chiave)],car,.11);k.drawCircle(.255,1.0,.036,P_(LUM))
        g=giro;arto(k,[(-.19,1.22),(-.34,1.04),(-.33,.99+.05*g)],car,.11);k.drawCircle(-.335,1.0+.05*g,.036,P_(LUM))
        R=skia.Rect.MakeLTRB(-.385,1.0+.05*g,-.285,1.19+.05*g);k.drawRoundRect(R,.014,.014,P_(INK,.026));k.drawRoundRect(R,.014,.014,P_(K(30,34,46)))
        k.drawRoundRect(R.makeInset(.008,.010),.01,.01,P_(K(150,215,255)))
        for q,l in((.155,.05),(.125,.03),(.09,.055)):k.drawLine(-.37,1.0+.05*g+q,-.37+l,1.0+.05*g+q,P_(K(40,70,110),.011))
        arto(k,[(0,1.28),(0,1.37)])
        for s in(-1,1):k.drawCircle(s*r,y-.03,.045,P_(INK));k.drawCircle(s*r,y-.03,.028,P_(K(246,238,226)))
        testa(k,0,y,r)
        if g<.45:
            p=skia.Path();p.addCircle(0,y+r*.06,r*1.0);p2=skia.Path();p2.addRect(skia.Rect.MakeLTRB(-2*r,y-2*r,2*r,y-r*.74));forma(k,skia.Op(p,p2,skia.PathOp.kDifference_PathOp),gri,.035)
            k.drawPath(curva([(-r*.7,y-r*.1),(0,y-r*.25),(r*.7,y-r*.1)]),P_(K(120,118,126),.012))
        else:
            u=(1-g)*1.3;d=u*r*.25
            # barba: dal basso fino alle guance, lascia libera la bocca
            p=skia.Path();p.moveTo(-r*1.0,y-r*.02);p.cubicTo(-r*1.08,y-r*.75,-r*.5,y-r*1.12,d*.5,y-r*1.13);p.cubicTo(r*.5,y-r*1.12,r*1.08,y-r*.75,r*1.0,y-r*.02);p.cubicTo(r*.86,y-r*.30,r*.62+d,y-r*.34,d+r*.34,y-r*.33);p.lineTo(d-r*.34,y-r*.33);p.cubicTo(-r*.62+d,y-r*.34,-r*.86,y-r*.30,-r*1.0,y-r*.02);p.close();forma(k,p,gri,.025)
            q=skia.Path();q.addOval(skia.Rect.MakeLTRB(d*1.6-r*.25,y-r*.66,d*1.6+r*.25,y-r*.40));k.drawPath(q,P_(K(246,238,226)))
            # capelli corti pettinati indietro, tempie alte
            p=skia.Path();p.moveTo(-r*1.03,y+r*.12);p.cubicTo(-r*1.15,y+r*1.0,-r*.5,y+r*1.32,r*.1,y+r*1.24);p.cubicTo(r*.8,y+r*1.24,r*1.12,y+r*.8,r*1.03,y+r*.12);p.cubicTo(r*.92,y+r*.5,r*.72+d,y+r*.86,r*.42+d,y+r*.74);p.cubicTo(r*.2+d,y+r*.60,-r*.2+d,y+r*.60,-r*.42+d,y+r*.74);p.cubicTo(-r*.72+d,y+r*.86,-r*.92,y+r*.5,-r*1.03,y+r*.12);p.close();forma(k,p,gri,.03)
            viso(k,0,y-.005,r,u,0,.60,-.8,0,False,pup=.17,sguardo=(0,0))
            x=u*r*.5;ey=y+r*.05
            for s in(-1,1):
                X=x+s*r*.42*cos(u*.8);q=skia.Rect.MakeLTRB(X-r*.35,ey-r*.27,X+r*.35,ey+r*.27);k.drawRoundRect(q,r*.1,r*.1,P_(INK,r*.085))
                if lenti>0:k.drawRoundRect(q.makeInset(r*.03,r*.03),r*.08,r*.08,P_(skia.Color4f(.72,.90,1,min(1,lenti)).toColor()))
            k.drawLine(x-r*.1,ey,x+r*.1,ey,P_(INK,r*.08))
    return f
MAR=K(142,92,56);SCU=K(96,58,36);MUS=K(214,206,196);ROS=K(206,48,52)
def muso(k,x,y,r,apri=0.,rab=0.,chiusi=False,gx=0,gy=0):
    for s in(-1,1):
        p=skia.Path();p.moveTo(x+s*r*.62,y+r*.72);p.cubicTo(x+s*r*1.5,y+r*(1.0-.5*rab),x+s*r*1.55,y-r*.2,x+s*r*1.12,y-r*.45);p.cubicTo(x+s*r*.95,y-r*.1,x+s*r*.95,y+r*.3,x+s*r*.62,y+r*.72);p.close();forma(k,p,SCU,.03)
    k.drawOval(skia.Rect.MakeLTRB(x-r,y-r*.85,x+r,y+r*.95),P_(INK,.045));k.drawOval(skia.Rect.MakeLTRB(x-r,y-r*.85,x+r,y+r*.95),P_(MAR))
    mx,my=x+gx*r*.3,y-r*.42+gy*r*.2
    if apri>.03:
        h=r*.95*apri;q=skia.Path();q.addOval(skia.Rect.MakeLTRB(mx-r*.52,my-r*.25-h,mx+r*.52,my+r*.1));forma(k,q,K(96,20,30),.04)
        k.drawOval(skia.Rect.MakeLTRB(mx-r*.26,my-r*.2-h,mx+r*.26,my-h*.45),P_(K(220,104,112)))
        for s in(-1,1):
            for a,z in((.36,.30),(.16,.16)):
                p=skia.Path();p.moveTo(mx+s*r*(a-.1),my-r*.1);p.lineTo(mx+s*r*a,my-r*.1-r*z*1.25);p.lineTo(mx+s*r*(a+.1),my-r*.1);p.close();k.drawPath(p,P_(INK,.012));k.drawPath(p,P_(skia.ColorWHITE))
            p=skia.Path();p.moveTo(mx+s*r*.28,my-r*.18-h);p.lineTo(mx+s*r*.33,my-r*.18-h+r*.24);p.lineTo(mx+s*r*.40,my-r*.12-h);p.close();k.drawPath(p,P_(skia.ColorWHITE))
    q=skia.Path();q.addOval(skia.Rect.MakeLTRB(mx-r*.60,my-r*.26,mx+r*.60,my+r*.42));forma(k,q,MUS,.03)
    if apri<=.03 :
        k.drawPath(curva([(mx-r*.34,my-r*.10),(mx-r*.15,my-r*.17),(mx,my-r*.02)]),P_(INK,r*.06));k.drawPath(curva([(mx+r*.34,my-r*.10),(mx+r*.15,my-r*.17),(mx,my-r*.02)]),P_(INK,r*.06))
        if rab>.3:
            for s in(-1,1):p=skia.Path();p.moveTo(mx+s*r*.2,my-r*.12);p.lineTo(mx+s*r*.27,my-r*.34);p.lineTo(mx+s*r*.34,my-r*.1);p.close();k.drawPath(p,P_(INK,.01));k.drawPath(p,P_(skia.ColorWHITE))
    k.drawOval(skia.Rect.MakeLTRB(mx-r*.2,my+r*.14,mx+r*.2,my+r*.42),P_(INK));k.drawOval(skia.Rect.MakeLTRB(mx-r*.1,my+r*.3,mx+r*.02,my+r*.37),P_(K(150,150,165)))
    for s in(-1,1):
        X,Y=x+s*r*.42+gx*r*.25,y+r*.28+gy*r*.1
        if chiusi:k.drawPath(curva([(X-r*.16,Y),(X,Y-r*.08),(X+r*.16,Y)]),P_(INK,r*.08))
        else:
            k.drawCircle(X,Y,r*.19,P_(INK,r*.05));k.drawCircle(X,Y,r*.19,P_(K(250,232,196)));k.drawCircle(X+gx*r*.06,Y+gy*r*.06,r*.11,P_(INK));k.drawCircle(X+r*.04,Y+r*.05,r*.035,P_(skia.ColorWHITE))
        k.drawLine(X-s*r*.20,Y+r*(.30-.16*rab),X+s*r*.20,Y+r*(.24+.14*rab),P_(K(226,218,208),r*.10))
def otto_fronte(t,rab=1.,apri=.3,trema=1.):
    """in piedi di fronte, sbarra la porta"""
    def f(k):
        q=.006*sin(41*t)*trema
        k.drawPath(curva([(.05,.55),(.20,.66),(.24,.84)]),P_(INK,.10));k.drawPath(curva([(.05,.55),(.20,.66),(.24,.84)]),P_(MAR,.055))
        for s in(-1,1):arto(k,[(s*.13,.40),(s*.17,.2),(s*.16,.03)],SCU,.07)
        p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.21+q,.26,.21+q,.66));forma(k,p,MAR);p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.11+q,.28,.11+q,.52));k.drawPath(p,P_(MUS))
        for s in(-1,1):arto(k,[(s*.10,.36),(s*.115,.18),(s*.11,.035)],MAR,.075);arto(k,[(s*.10,.03),(s*.13,.03)],MUS,.06)
        k.drawPath(curva([(-.13+q,.56),(0+q,.49),(.13+q,.56)]),P_(INK,.075));k.drawPath(curva([(-.13+q,.56),(0+q,.49),(.13+q,.56)]),P_(ROS,.045));k.drawCircle(q,.49,.028,P_(K(232,190,80)))
        muso(k,q,.72,.185,apri,rab)
    return f
def otto_cuccia(t,sveglio=0.):
    def f(k):
        b=.01*sin(1.7*t);p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.36,.02,.30,.34+b));forma(k,p,MAR)
        k.drawPath(curva([(.27,.14),(.40,.10),(.36,.03)]),P_(INK,.09));k.drawPath(curva([(.27,.14),(.40,.10),(.36,.03)]),P_(MAR,.05))
        muso(k,-.27,.20+.16*sveglio+b,.145,0,0,sveglio<.5)
    return f
def otto_morso(apri):
    """testa in primo piano che scatta; origine = centro bocca"""
    def f(k):
        p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.24,-2.2,.34,.06));forma(k,p,MAR);k.drawPath(curva([(-.17,-.12),(.05,-.20),(.25,-.12)]),P_(INK,.085));k.drawPath(curva([(-.17,-.12),(.05,-.20),(.25,-.12)]),P_(ROS,.055))
        muso(k,.05,.10,.20,apri,1,gx=-.5,gy=.4)
    return f
# ================= episodio 2
def luca_spalle(t,saluta=0.,pugni=0.,passo=0.,guin=0.,colpo=0.):
    """di spalle. saluta: 0..1 braccio destro alzato; pugni: batte sulla porta; guin: guinzaglio in mano"""
    def f(k):
        b=.012*abs(sin(passo*pi));h=.80+b
        for s in(-1,1):
            a=s*sin(passo*pi);arto(k,[(s*.07,h),(s*.085,.42+.05*max(0,a)),(s*.085,.03+.13*max(0,a))]);arto(k,[(s*.085,.03+.13*max(0,a)),(s*.13,.02+.13*max(0,a))],w=.06)
        torso(k,0,h-.02,0,1.32+b,BLU)
        for s in(-1,1):
            p0=(s*.17,1.28+b)
            if pugni>0:
                c_=max(0,s*colpo);q=pugni;go=(s*mix_(.24,.40,q),mix_(1.06,1.36,q));ma=(s*mix_(.24,.31,q),mix_(.82,1.70+.15*c_,q));arto(k,[p0,(s*.245,1.22+.06*q)],BLU,.10);arto(k,[(s*.245,1.21+.06*q),go,ma]);k.drawCircle(*ma,.062,P_(INK));k.drawCircle(*ma,.046,P_(LUM));continue
            if s>0 and saluta>0:
                o=.07*sin(t*9)*saluta;go=(mix_(.24,.36,saluta),mix_(1.06,1.34,saluta));ma=(mix_(.24,.37,saluta)+o,mix_(.82,1.66,saluta));arto(k,[p0,(.25,mix_(1.14,1.26,saluta))],BLU,.10);arto(k,[(.25,mix_(1.13,1.27,saluta)),go,ma])
                if saluta>.4:
                    for a in(50,75,100,125):arto(k,[ma,(ma[0]+.085*cos(radians(a-o*200)),ma[1]+.085*sin(radians(a-o*200)))],LUM,.026,.012)
                    k.drawCircle(*ma,.040,P_(LUM))
                continue
            a=-s*sin(passo*pi)*.05;arto(k,[p0,(s*.235,1.14)],BLU,.10);arto(k,[(s*.235,1.13),(s*.24,1.06+a),(s*.24,.82+a)])
        y=1.60+b;arto(k,[(0,1.34),(0,1.42)])
        for s in(-1,1):k.drawCircle(s*.215,y-.03,.045,P_(INK));k.drawCircle(s*.215,y-.03,.028,P_(K(246,238,226)))
        testa(k,0,y,.215);capelliL(k,0,y,.215,0,True)
    return f
def mix_(a,b,p):return a+(b-a)*p
def luca_fronte(t,passo=0.,gx=0,gy=0,occhi=1.,sop=.7,bocca=0,chino=0.,guin=0.,tel=0.):
    """in piedi verso di noi. chino: si abbassa a raccogliere; guin: guinzaglio in mano; tel: guarda il telefono"""
    def f(k):
        b=.012*abs(sin(passo*pi));h=.80+b-.30*chino;yt=1.32+b-.62*chino
        for s in(-1,1):
            a=s*sin(passo*pi);arto(k,[(s*.07,h),(s*(.085+.10*chino),.42+.05*max(0,a)-.02*chino),(s*.085,.03+.13*max(0,a))]);arto(k,[(s*.085,.03+.13*max(0,a)),(s*.15,.02+.13*max(0,a))],w=.06)
        torso(k,0,h-.02,0,yt,BLU)
        for s in(-1,1):
            p0=(s*.17,yt-.04);a=-s*sin(passo*pi)*.05;go=(s*.25,yt-.26+a);ma=(s*.24,yt-.50+a)
            if s<0:ma=(mix_(ma[0],-.10,max(guin*.5,chino)),mix_(ma[1],yt-.40,guin*.8) if chino<.05 else .10+.5*(1-chino))
            if s>0 and tel>0:go=(.27,mix_(go[1],yt-.24,tel));ma=(mix_(ma[0],.10,tel),mix_(ma[1],yt-.18,tel))
            arto(k,[p0,(s*.235,yt-.18)],BLU,.10);arto(k,[(s*.235,yt-.19),go,ma]);k.drawCircle(*ma,.036,P_(LUM))
            if s<0 and guin>0:
                q=skia.Path();q.moveTo(*ma);q.cubicTo(ma[0]-.10,ma[1]-.12,ma[0]-.02,ma[1]-.34,ma[0]+.05,ma[1]-.20);q.cubicTo(ma[0]+.10,ma[1]-.08,ma[0]-.02,ma[1]-.10,ma[0]-.05,ma[1]-.44);k.drawPath(q,P_(INK,.05));k.drawPath(q,P_(ROS,.028));k.drawCircle(ma[0]-.05,ma[1]-.45,.026,P_(INK));k.drawCircle(ma[0]-.05,ma[1]-.45,.017,P_(K(205,205,212)))
            if s>0 and tel>.5:
                r=skia.Rect.MakeXYWH(ma[0]-.05,ma[1]-.01,.10,.19);k.drawRoundRect(r,.015,.015,P_(INK,.028));k.drawRoundRect(r,.015,.015,P_(K(34,38,52)));k.drawCircle(ma[0],ma[1],.036,P_(LUM))
        y=yt+.28-.03*chino;arto(k,[(0,yt+.02),(0,yt+.10)]);testa(k,gx*.02,y,.215);capelliL(k,gx*.02,y,.215,gx);viso(k,gx*.02,y-.02,.215,gx,gy,occhi,sop,bocca)
    return f
def otto_davanzale(t,coda=1.):
    """di spalle, in piedi con le zampe sul davanzale (alto 1 m)"""
    def f(k):
        w=.10*sin(7*t)*coda
        for s in(-1,1):arto(k,[(s*.10,.30),(s*.15,.18),(s*.12,.035)],MAR,.085);arto(k,[(s*.12,.03),(s*.15,.03)],MUS,.06)
        for s in(-1,1):arto(k,[(s*.11,.78),(s*.15,.92),(s*.13,1.02)],MAR,.07);k.drawOval(skia.Rect.MakeLTRB(s*.13-.05,.985,s*.13+.05,1.05),P_(INK));k.drawOval(skia.Rect.MakeLTRB(s*.13-.036,.997,s*.13+.036,1.038),P_(MUS))
        p=skia.Path();p.moveTo(-.15,.82);p.cubicTo(-.24,.60,-.23,.30,-.13,.22);p.cubicTo(-.05,.18,.05,.18,.13,.22);p.cubicTo(.23,.30,.24,.60,.15,.82);p.cubicTo(.06,.90,-.06,.90,-.15,.82);p.close();forma(k,p,MAR)
        q=curva([(0,.30),(.10+w,.36),(.17+1.6*w,.52)]);k.drawPath(q,P_(INK,.095));k.drawPath(q,P_(SCU,.052))
        q=curva([(-.15,.86),(0,.81),(.15,.86)]);k.drawPath(q,P_(INK,.075));k.drawPath(q,P_(ROS,.045))
        y=1.03;r=.175;k.drawOval(skia.Rect.MakeLTRB(-r,y-r*.9,r,y+r*.95),P_(INK,.045));k.drawOval(skia.Rect.MakeLTRB(-r,y-r*.9,r,y+r*.95),P_(MAR))
        for s in(-1,1):
            p=skia.Path();p.moveTo(s*r*.55,y+r*.80);p.cubicTo(s*r*1.45,y+r*1.0,s*r*1.6,y-r*.1,s*r*1.15,y-r*.45);p.cubicTo(s*r*.92,y-r*.1,s*r*.85,y+r*.35,s*r*.55,y+r*.80);p.close();forma(k,p,SCU,.03)
    return f
def riflesso_otto(t):
    def f(k):muso(k,0,1.03,.175,0,0);k.drawPath(curva([(-.15,.86),(0,.81),(.15,.86)]),P_(ROS,.045))
    return f
def otto_quieto(t,passo=0.,orecchie=1.,gx=0.):
    """di fronte, calmo, orecchie basse; zoppica appena"""
    def f(k):
        b=.014*abs(sin(passo*pi));g=otto_fronte(t,.0,0,0);k.save();k.translate(.012*sin(passo*pi),b);k.rotate(1.6*sin(passo*pi));g(k);k.restore()
    return f
def guinzaglio(k):
    """a terra, in metri: matassa rossa con moschettone"""
    q=skia.Path();q.moveTo(.05,.30);q.cubicTo(.05,.02,.55,.02,.55,.30);q.cubicTo(.55,.56,.14,.54,.16,.30);q.cubicTo(.18,.12,.44,.14,.44,.30);q.cubicTo(.44,.46,.24,.50,.34,.62);q.cubicTo(.44,.74,.66,.50,.80,.62)
    k.save();k.translate(.012,.016);k.drawPath(q,P_(K(0,0,0,120),.055));k.restore();k.drawPath(q,P_(INK,.052));k.drawPath(q,P_(ROS,.032));k.drawPath(q,P_(K(240,110,110),.006))
    k.drawOval(skia.Rect.MakeLTRB(.785,.585,.90,.655),P_(INK,.03));k.drawOval(skia.Rect.MakeLTRB(.785,.585,.90,.655),P_(K(205,205,212),.014))
def orma(k,x,y,s=1):
    """piede bagnato verso x+"""
    k.save();k.translate(x,y)
    k.drawOval(skia.Rect.MakeLTRB(-.13,-.042,-.03,.042),P_(K(30,40,52,150)));k.drawOval(skia.Rect.MakeLTRB(-.02,-.055,.10,.05),P_(K(30,40,52,150)));k.drawRect(skia.Rect.MakeLTRB(-.06,-.03,.01,.028),P_(K(30,40,52,110)))
    for i in range(5):k.drawCircle(.125-.012*abs(i-1)**1.3,(-.046+.024*i)*s,.0125,P_(K(30,40,52,150)))
    k.drawOval(skia.Rect.MakeLTRB(-.10,-.022,-.055,-.006),P_(K(226,244,255,130)));k.drawOval(skia.Rect.MakeLTRB(.02,-.032,.075,-.014),P_(K(226,244,255,130)));k.restore()
