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
# ================= episodio 3
VIO=K(126,74,196);VIS=K(92,50,150);STV=K(255,178,60)
def giulia3(t,ing=0.,abb=0.,gx=0.,gy=0.,occhi=1.,sop=.7,bocca=0.,chiusi=False,passo=0.,pup=.3,sguardo=None):
    """ing: 0 in piedi, 1 in ginocchio; abb: braccia attorno a chi sta alla sua destra"""
    def f(k):
        b=.006*sin(1.9*t)+.012*abs(sin(passo*pi));ros=K(104,46,40);g=.56*ing;y=1.50+b-g;r=.205
        q=skia.Path();q.moveTo(-r*1.05,y+r*.3);q.cubicTo(-r*1.6,y-r*1.2,-r*1.3,y-r*2.1,-r*.9,y-r*2.3);q.lineTo(r*.9,y-r*2.3);q.cubicTo(r*1.3,y-r*2.1,r*1.6,y-r*1.2,r*1.05,y+r*.3);q.close();forma(k,q,ros,.045)
        for s in(-1,1):
            a=max(0,s*sin(passo*pi));an=(s*.06,.74-g);gi=(s*mix_(.075,.17,ing),mix_(.40,.10,ing)+.04*a);pi_=(s*mix_(.07,.20,ing),.03+.10*a*(1-ing));arto(k,[an,gi,pi_]);arto(k,[pi_,(pi_[0]+s*.05,pi_[1]-.01)],w=.06)
        torso(k,0,mix_(.60,.14,ing),0,1.22+b-g,GIA,.155,mix_(.19,.22,ing))
        for s in(-1,1):arto(k,[(s*.155,1.18+b-g),(s*.215,1.05-g)],GIA,.09)
        A_=[(-.215,1.05-g),(-.22,.92-g),(.10,.95-g)];B_=[(.215,1.05-g),(.22,.90-g),(-.10,.98-g)]
        if abb>0:A_=[A_[0],(mix_(-.22,-.10,abb),mix_(.92-g,.86-g,abb)),(mix_(.10,.30,abb),mix_(.95-g,.80-g,abb))];B_=[B_[0],(mix_(.22,.40,abb),mix_(.90-g,1.10-g,abb)),(mix_(-.10,.58,abb),mix_(.98-g,.96-g,abb))]
        if abb<.05:arto(k,A_);arto(k,B_)
        arto(k,[(0,1.24-g),(0,1.32-g)]);k.save();k.translate(0,y);k.rotate(-13*abb);k.translate(.05*abb,-y);testa(k,gx*.02,y,r)
        q=skia.Path();d=gx*r*.3;q.moveTo(-r*1.05,y-r*.35);q.cubicTo(-r*1.25,y+r*.9,-r*.5,y+r*1.3,0,y+r*1.22);q.cubicTo(r*.5,y+r*1.3,r*1.25,y+r*.9,r*1.05,y-r*.35);q.cubicTo(r*.95,y+r*.3,r*.5+d,y+r*.72,d+r*.05,y+r*.80);q.cubicTo(-r*.5+d,y+r*.72,-r*.95,y+r*.3,-r*1.05,y-r*.35);q.close();forma(k,q,ros,.035)
        viso(k,gx*.02,y-.03,r,gx,gy,occhi,sop,bocca,chiusi,pup=pup,sguardo=sguardo)
        if chiusi:k.drawOval(skia.Rect.MakeLTRB(r*.30,y-r*.42,r*.44,y-r*.18),P_(K(150,210,255)))
        k.restore()
        if abb>=.05:f.braccia=(A_,B_)
    return f
def abbraccio(t,ing,abb):
    """Giulia in ginocchio, Otto accanto, le braccia di lei attorno a lui"""
    g=giulia3(t,ing,abb,.5*abb,-.5*abb-.2,1.,.8,0,abb>.6)
    def f(k):
        g(k);k.save();k.translate(.36,0);otto_quieto(t,0)(k);k.restore()
        if abb>=.05:
            for L_ in g.braccia:arto(k,L_)
            k.drawCircle(*g.braccia[1][2],.036,P_(LUM));k.drawCircle(*g.braccia[0][2],.036,P_(LUM))
    return f
def otto_dietro(t,passo=0.,annusa=0.,coda=0.):
    """di spalle. annusa: testa bassa; coda: scodinzola"""
    def f(k):
        w=sin(2*pi*3.4*t)*coda;b=.012*abs(sin(passo*pi));k.save();k.translate(0,b)
        for s in(-1,1):a=max(0,s*sin(passo*pi))*.05;arto(k,[(s*.11,.42),(s*.13,.2),(s*.12,.03+a)],SCU,.07)
        y=.74-.40*annusa+.03*annusa*sin(13*t);r=.175
        def capo():
            k.drawOval(skia.Rect.MakeLTRB(-r,y-r*.9,r,y+r*.95),P_(INK,.045));k.drawOval(skia.Rect.MakeLTRB(-r,y-r*.9,r,y+r*.95),P_(MAR))
            for s in(-1,1):
                p=skia.Path();p.moveTo(s*r*.55,y+r*.80);p.cubicTo(s*r*1.45,y+r*1.0,s*r*1.6,y-r*.1,s*r*1.15,y-r*.45);p.cubicTo(s*r*.92,y-r*.1,s*r*.85,y+r*.35,s*r*.55,y+r*.80);p.close();forma(k,p,SCU,.03)
        capo() if annusa>.35 else None
        p=skia.Path();p.addOval(skia.Rect.MakeLTRB(-.215,.22,.215,.66));forma(k,p,MAR)
        for s in(-1,1):a=max(0,-s*sin(passo*pi))*.06;arto(k,[(s*.13,.34),(s*.17,.18),(s*.14,.035+a)],MAR,.085);arto(k,[(s*.14,.03+a),(s*.17,.03+a)],MUS,.06)
        if annusa<=.35:
            q=curva([(-.14,.60),(0,.55),(.14,.60)]);k.drawPath(q,P_(INK,.075));k.drawPath(q,P_(ROS,.045));capo()
        q=curva([(0,.40),(.05+.13*w,.56),(.03+.30*w,.74-.06*abs(w))]);k.drawPath(q,P_(INK,.10));k.drawPath(q,P_(SCU,.056));k.drawCircle(.03+.30*w,.74-.06*abs(w),.026,P_(MUS));k.restore()
    return f
def nina(t,tel=0.,occhi=1.,sguardo=(0,0),pup=.42,cap=1.):
    """personaggio del prossimo episodio: non si anticipa"""
    def f(k):
        r=.205;y=.98
        for s in(-1,1):
            arto(k,[(s*.075,.42),(s*.08,.25),(s*.08,.12)],LUM)
            q=skia.Path();q.addRoundRect(skia.Rect.MakeLTRB(s*.085-.062,.0,s*.085+.062,.21),.035,.035);forma(k,q,STV,.035);q=skia.Path();q.addRoundRect(skia.Rect.MakeLTRB(s*.10-.085,.0,s*.10+.085,.085),.04,.04);forma(k,q,STV,.03);k.drawLine(s*.085-.055,.165,s*.085+.055,.165,P_(K(255,214,130),.018));k.drawOval(skia.Rect.MakeLTRB(s*.10-.045,.045,s*.10-.005,.065),P_(K(255,244,214,220)))
        p=skia.Path();p.moveTo(-.13,.78);p.quadTo(0,.84,.13,.78);p.lineTo(.235,.30);p.quadTo(0,.24,-.235,.30);p.close();forma(k,p,VIO);k.drawLine(0,.28,0,.76,P_(VIS,.016))
        for a in(.38,.50,.62):k.drawCircle(.035,a,.014,P_(K(236,222,255)))
        # cappuccio
        p=skia.Path();p.moveTo(-r*1.25,y-r*.95);p.cubicTo(-r*1.55,y+r*.7,-r*.7,y+r*1.55,0,y+r*1.62);p.cubicTo(r*.7,y+r*1.55,r*1.55,y+r*.7,r*1.25,y-r*.95);p.quadTo(0,y-r*1.45,-r*1.25,y-r*.95);p.close();forma(k,p,VIO,.045)
        testa(k,0,y,r)
        q=skia.Path();q.moveTo(-r*1.02,y-r*.5);q.cubicTo(-r*1.1,y+r*.6,-r*.6,y+r*1.02,0,y+r*1.02);q.cubicTo(r*.6,y+r*1.02,r*1.1,y+r*.6,r*1.02,y-r*.5);q.lineTo(r*.86,y+r*.30);q.lineTo(r*.52,y+r*.60);q.lineTo(r*.30,y+r*.42);q.lineTo(0,y+r*.62);q.lineTo(-r*.30,y+r*.42);q.lineTo(-r*.56,y+r*.60);q.lineTo(-r*.86,y+r*.30);q.close();forma(k,q,K(34,26,34),.03)
        viso(k,0,y-.03,r,0,0,occhi,.25,0,False,pup=pup,sguardo=sguardo)
        for s in(-1,1):
            if tel>0:arto(k,[(s*.15,.72),(s*.27,.66),(s*.10,.80)],VIO,.085);k.drawCircle(s*.085,.83,.036,P_(INK));k.drawCircle(s*.085,.83,.026,P_(LUM))
            else:arto(k,[(s*.15,.72),(s*.24,.58),(s*.20,.40)],VIO,.085);k.drawCircle(s*.20,.37,.034,P_(LUM))
        if tel>0:
            R=skia.Rect.MakeLTRB(-.062,.80,.062,1.03);k.drawRoundRect(R,.018,.018,P_(INK,.026));k.drawRoundRect(R,.018,.018,P_(K(30,36,50)));g=P_(K(255,255,255,int(150*tel)));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,.05));k.drawCircle(.032,.995,.07,g);k.drawCircle(.032,.995,.019,P_(K(255,255,250)))
    return f
def aldo_seduto(t,lente=0.):
    """sul divano, guarda l'obiettivo; Otto in braccio, guinzaglio rosso in mano. lente: 0 riflesso azzurro, 1 si vede chi fotografa"""
    def f(k):
        car=K(48,54,66);gri=K(92,90,98);r=.205;y=1.22
        for s in(-1,1):arto(k,[(s*.10,.48),(s*.21,.53),(s*.19,.05)],K(44,58,92),.085);arto(k,[(s*.19,.04),(s*.27,.035)],K(226,226,230),.07)
        torso(k,0,.46,0,.95,car,.20,.21);arto(k,[(0,.96),(0,1.04)])
        for s in(-1,1):k.drawCircle(s*r,y-.03,.045,P_(INK));k.drawCircle(s*r,y-.03,.028,P_(K(246,238,226)))
        testa(k,0,y,r)
        p=skia.Path();p.moveTo(-r*1.0,y-r*.02);p.cubicTo(-r*1.08,y-r*.75,-r*.5,y-r*1.12,0,y-r*1.13);p.cubicTo(r*.5,y-r*1.12,r*1.08,y-r*.75,r*1.0,y-r*.02);p.cubicTo(r*.86,y-r*.30,r*.62,y-r*.34,r*.34,y-r*.33);p.lineTo(-r*.34,y-r*.33);p.cubicTo(-r*.62,y-r*.34,-r*.86,y-r*.30,-r*1.0,y-r*.02);p.close();forma(k,p,gri,.025)
        q=skia.Path();q.addOval(skia.Rect.MakeLTRB(-r*.25,y-r*.66,r*.25,y-r*.40));k.drawPath(q,P_(K(246,238,226)))
        p=skia.Path();p.moveTo(-r*1.03,y+r*.12);p.cubicTo(-r*1.15,y+r*1.0,-r*.5,y+r*1.32,r*.1,y+r*1.24);p.cubicTo(r*.8,y+r*1.24,r*1.12,y+r*.8,r*1.03,y+r*.12);p.cubicTo(r*.92,y+r*.5,r*.72,y+r*.86,r*.42,y+r*.74);p.cubicTo(r*.2,y+r*.60,-r*.2,y+r*.60,-r*.42,y+r*.74);p.cubicTo(-r*.72,y+r*.86,-r*.92,y+r*.5,-r*1.03,y+r*.12);p.close();forma(k,p,gri,.03)
        viso(k,0,y-.005,r,0,0,.60,-.5,0,False,pup=.17,sguardo=(0,0));ey=y+r*.05
        for s in(-1,1):
            X=s*r*.42;q=skia.Rect.MakeLTRB(X-r*.35,ey-r*.27,X+r*.35,ey+r*.27);k.drawRoundRect(q,r*.1,r*.1,P_(INK,r*.085));pa=skia.Path();pa.addRoundRect(q.makeInset(r*.03,r*.03),r*.08,r*.08)
            k.drawPath(pa,P_(K(176,220,246,70)))
            k.save();k.clipPath(pa,True)
            if s>0 or lente>0:
                g=P_(K(30,42,64,int(40+215*lente)));k.drawPath(pa,g);k.save();k.translate(X+(0 if s>0 else .004),ey-r*.25);z=.0865;k.scale(z,z)
                # salone riflesso: pavimento, parete, finestra
                a=int(60+195*lente);k.drawRect(skia.Rect.MakeLTRB(-1.2,.0,1.2,.18),P_(K(40,30,26,a)));k.drawRect(skia.Rect.MakeLTRB(-.78,.62,-.40,1.10),P_(K(70,96,140,a)));k.drawLine(-.59,.62,-.59,1.10,P_(K(20,28,44,a),.03))
                k.saveLayerAlpha(None,a);ombra_tel(t)(k);k.restore();k.restore()
            for dx in(-.25,.05):
                pp=skia.Path();pp.moveTo(X+dx*r,ey+r*.27);pp.lineTo(X+(dx+.10)*r,ey+r*.27);pp.lineTo(X+(dx-.14)*r,ey-r*.27);pp.lineTo(X+(dx-.24)*r,ey-r*.27);pp.close();k.drawPath(pp,P_(K(236,248,255,int(120-70*lente))))
            k.restore()
        k.drawLine(-r*.1,ey,r*.1,ey,P_(INK,r*.08))
        arto(k,[(.19,.90),(.36,.74),(.33,.60)],car,.11)
        # Otto in braccio
        k.save();k.translate(.06,.50)
        q=skia.Path();q.addOval(skia.Rect.MakeLTRB(-.30,.02,.24,.34));forma(k,q,MAR);k.drawPath(curva([(-.27,.12),(-.40,.06),(-.42,-.08)]),P_(INK,.09));k.drawPath(curva([(-.27,.12),(-.40,.06),(-.42,-.08)]),P_(SCU,.05))
        for a in(-.12,.10):arto(k,[(a,.10),(a+.02,-.02),(a,-.12)],MAR,.07);k.drawOval(skia.Rect.MakeLTRB(a-.045,-.16,a+.045,-.10),P_(INK));k.drawOval(skia.Rect.MakeLTRB(a-.033,-.15,a+.033,-.11),P_(MUS))
        k.drawPath(curva([(.02,.30),(.14,.25),(.26,.30)]),P_(INK,.07));k.drawPath(curva([(.02,.30),(.14,.25),(.26,.30)]),P_(ROS,.042));muso(k,.15,.44,.155,0,0,False,.15,0);k.restore()
        arto(k,[(.30,.58),(.25,.575),(.19,.57)],car,.09);k.drawCircle(.17,.57,.038,P_(INK));k.drawCircle(.17,.57,.028,P_(LUM))
        arto(k,[(-.19,.90),(-.36,.74),(-.34,.66)],car,.11)
        q=skia.Path();q.moveTo(-.34,.64);q.cubicTo(-.50,.50,-.44,.24,-.33,.40);q.cubicTo(-.25,.52,-.40,.56,-.47,.14);k.drawPath(q,P_(INK,.055));k.drawPath(q,P_(ROS,.034));k.drawPath(q,P_(K(240,110,110),.007));k.drawOval(skia.Rect.MakeLTRB(-.50,.07,-.44,.15),P_(INK,.03));k.drawOval(skia.Rect.MakeLTRB(-.50,.07,-.44,.15),P_(K(205,205,212),.014))
        k.drawCircle(-.335,.635,.040,P_(INK));k.drawCircle(-.335,.635,.030,P_(LUM))
    return f
FW,FH=1000,1180          # la foto, in unita' sue: cornice bianca, immagine 60..940
FS=470.                  # unita' per metro dentro la foto
FO=(500,862)             # dove sta Aldo (a terra) dentro la foto
def foto_dis(k,t,lente=0.):
    k.drawRoundRect(skia.Rect.MakeWH(FW,FH),14,14,P_(K(238,234,224)));k.save();k.clipRect(skia.Rect.MakeLTRB(60,60,940,940),True)
    k.drawRect(skia.Rect.MakeLTRB(60,60,940,940),P_(K(74,104,128)))
    for i in range(12):k.drawRect(skia.Rect.MakeXYWH(60+i*80,60,40,560),P_(K(80,111,135)))
    k.drawRect(skia.Rect.MakeLTRB(60,500,940,820),P_(K(66,80,96)));k.drawRect(skia.Rect.MakeLTRB(60,492,940,512),P_(K(98,114,130)))
    for i in range(4):k.drawRoundRect(skia.Rect.MakeXYWH(80+i*225,540,190,250),6,6,P_(K(48,58,72),5))
    k.drawRect(skia.Rect.MakeLTRB(60,815,940,940),P_(K(116,80,58)))
    for i in range(5):k.drawLine(60,830+i*26,940,830+i*26,P_(K(84,56,40),3))
    # finestra con la notte
    k.drawRect(skia.Rect.MakeLTRB(742,120,940,470),P_(K(126,138,150)));k.drawRect(skia.Rect.MakeLTRB(764,142,940,448),P_(K(20,28,46)));k.drawRect(skia.Rect.MakeLTRB(764,288,940,302),P_(K(126,138,150)))
    for i in range(9):k.drawLine(780+i*19,160+(i*67)%230,776+i*19,200+(i*67)%230,P_(K(150,176,210,110),2.5))
    # lampada accesa
    g=P_(K(255,206,120,130));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,70));k.drawCircle(140,255,120,g);k.drawLine(140,300,140,830,P_(INK,13));p=skia.Path();p.moveTo(104,190);p.lineTo(176,190);p.lineTo(206,308);p.lineTo(74,308);p.close();k.drawPath(p,P_(INK,14));k.drawPath(p,P_(K(255,214,136)))
    # il nostro divano
    def box(a,b,c_,d,col):R=skia.Rect.MakeLTRB(a,b,c_,d);k.drawRoundRect(R,26,26,P_(INK,16));k.drawRoundRect(R,26,26,P_(col))
    box(190,470,810,720,K(56,70,105));box(215,640,785,800,K(50,62,95));k.drawLine(500,490,500,800,P_(K(28,36,58),7));box(150,560,232,815,K(46,56,85));box(768,560,850,815,K(46,56,85))
    o=P_(K(0,0,0,110));o.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,14));k.drawOval(skia.Rect.MakeLTRB(380,815,640,862),o)
    k.save();k.translate(*FO);k.scale(FS,-FS);aldo_seduto(t,lente)(k);k.restore()
    # candela e fiori sul tavolino
    R=skia.Rect.MakeLTRB(846,690,936,706);k.drawRect(R,P_(INK,12));k.drawRect(R,P_(K(140,96,64)));k.drawLine(890,706,890,850,P_(INK,16));k.drawLine(890,706,890,850,P_(K(120,82,56),7))
    g=P_(K(255,190,90,150));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,26));k.drawCircle(872,618,36,g);k.drawRect(skia.Rect.MakeLTRB(862,645,882,690),P_(INK,9));k.drawRect(skia.Rect.MakeLTRB(862,645,882,690),P_(K(240,234,220)));k.drawOval(skia.Rect.MakeLTRB(866,612,878,640),P_(K(255,206,96)))
    for a,b in((906,650),(920,636),(930,656)):k.drawLine(914,690,a,b,P_(K(70,110,70),5));k.drawCircle(a,b,11,P_(INK));k.drawCircle(a,b,8,P_(K(244,240,236)))
    # velo caldo del flash
    k.drawRect(skia.Rect.MakeLTRB(60,60,940,940),P_(K(255,190,110,26)));k.restore()
    k.drawRect(skia.Rect.MakeLTRB(60,60,940,940),P_(K(120,110,96),3))
def ombra_tel(t):
    """solo una sagoma scura che tiene un telefono: non si capisce chi sia"""
    def f(k):
        c=K(8,10,16);rim=P_(K(88,116,166,150),.022);p=skia.Path();p.moveTo(-.66,-.6);p.lineTo(-.50,.36);p.cubicTo(-.47,.62,-.30,.70,-.17,.76);p.cubicTo(-.36,.98,-.25,1.27,0,1.28);p.cubicTo(.25,1.27,.36,.98,.17,.76);p.cubicTo(.30,.70,.47,.62,.50,.36);p.lineTo(.66,-.6);p.close();k.drawPath(p,P_(c));k.drawPath(p,rim)
        for s in(-1,1):k.drawCircle(s*.088,.85,.040,P_(K(20,25,37)))
        R=skia.Rect.MakeLTRB(-.062,.80,.062,1.03);k.drawRoundRect(R,.018,.018,P_(K(70,86,118),.016));k.drawRoundRect(R,.018,.018,P_(K(26,32,46)));b=.85+.15*sin(5*t)
        for r_,a in((.34,46),(.17,90),(.07,170)):g=P_(K(255,252,236,int(a*b)));g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,r_*.45));k.drawCircle(.030,.992,r_*.8,g)
        for an in(0,45,90,135):L=.20 if an%90==0 else .10;k.drawLine(.030-L*cos(radians(an)),.992-L*sin(radians(an)),.030+L*cos(radians(an)),.992+L*sin(radians(an)),P_(K(255,252,236,120),.010))
        k.drawCircle(.030,.992,.024,P_(K(255,255,250)))
    return f
def piedi_ombra(t):
    """due piedi in controluce sotto la tenda"""
    def f(k):
        for s in(-1,1):
            q=skia.Path();q.addRoundRect(skia.Rect.MakeLTRB(s*.105-.060,.03,s*.105+.060,.42),.03,.03);k.drawPath(q,P_(K(5,6,9)));q=skia.Path();q.addRoundRect(skia.Rect.MakeLTRB(s*.115-.082,.0,s*.115+.082,.095),.045,.045);k.drawPath(q,P_(K(5,6,9)))
    return f
def occhio_buio(t,occhi=1.,pup=.34):
    """un occhio nel buio, niente altro"""
    def f(k):
        r=.205;X=r*.40;Y=.95+r*.05;h=max(.02,r*.24*occhi);q=skia.Rect.MakeLTRB(X-r*.19,Y-h,X+r*.19,Y+h);k.drawOval(q,P_(skia.ColorWHITE));pa=skia.Path();pa.addOval(q);k.save();k.clipPath(pa,True);k.drawCircle(X,Y,r*pup*.34,P_(INK));k.restore();k.drawOval(q,P_(K(40,46,58),r*.05))
    return f
