from casa import *
def P2(o,p):o.location=p
class Luca:
    def __init__(s):
        W=mat('pelle',(246,226,206),.5,sss=.3);N=mat('capelli',(46,32,30),.5,.25,90);BLU=mat('tshirt',(44,98,205),.8,.35,220);s.E=mat('nero',(14,12,16),.12,coat=1);OC=mat('occhio',(250,250,250),.08,coat=1);J=mat('jeans',(92,120,162),.9,.7,240);JC=mat('jeans2',(128,154,192),.9,.7,240);CI=mat('cintura',(74,44,28),.45,.2,90);SC=mat('scarpa',(196,52,46),.5,.1,120);SU=mat('suola',(236,232,222),.6)
        s.r=bpy.data.objects.new('luca',None);S.collection.objects.link(s.r);A=[]
        # guarda verso +x del mondo (Blender +X); alto circa 1,72
        s.testa=bpy.data.objects.new('testa',None);S.collection.objects.link(s.testa);s.testa.parent=s.r
        t=palla('cranio',.215,W,64);t.scale=(.94,1,1.02);t.parent=s.testa
        for lato in(-1,1):
            o=palla('or',.045,W);o.scale=(.5,.55,1);o.location=(0,lato*.212,-.01);o.parent=s.testa
            w=palla('bianco',.066,OC);w.scale=(.42,.9,1.14);w.location=(.178,lato*.076,.012);w.parent=s.testa
            p=palla('pup',.031,s.E);p.scale=(.5,1,1);p.location=(.203,lato*.071,.006);p.parent=s.testa
            l=palla('luce',.008,mat('puntino',(255,255,255),.1,emi=3));l.location=(.215,lato*.071+.009,.02);l.parent=s.testa
            b=tubo('ciglio',[Ve((.197,lato*.040,.117)),Ve((.186,lato*.080,.103)),Ve((.165,lato*.118,.073))],.0125,N);b.parent=s.testa
        na=palla('nasino',.022,W);na.scale=(.9,1,.85);na.location=(.212,0,-.035);na.parent=s.testa
        s.bocca=tubo('bocca',[Ve((.196,-.045,-.112)),Ve((.204,0,-.094)),Ve((.196,.045,-.112))],.009,s.E);s.bocca.parent=s.testa
        # capelli: calotta piena fino alla nuca + ciocche morbide spettinate
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=32,radius=.232);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<.075+.07*max(0,v.co.x/.232)-.22*max(0,-v.co.x/.232)],context='VERTS');me=bpy.data.meshes.new('cap');bm.to_mesh(me);bm.free();c=ogg('cap',me,N,True);c.scale=(.97,1.03,1.05);c.location=(-.006,0,.004);c.parent=s.testa;so=c.modifiers.new('s','SOLIDIFY');so.thickness=.03;so.offset=1
        rr=np.random.default_rng(4)
        for fi,nn,zz,ll in((.145,7,.135,.10),(.09,7,.185,.13),(.0,6,.215,.14),(-.10,6,.195,.13),(-.17,6,.13,.10)):
            for i in range(nn):
                y=(i/(nn-1)-.5)*.36*(1-.25*abs(fi)/.17);zb=.235*sqrt(max(.02,1-(y/.235)**2-(fi/.235)**2));p=Ve((fi,y,zb*.97));d=(p.normalized()+Ve((.55*(fi>.05)+.1,y*1.1+rr.normal()*.18,.55))).normalized();l=ll*rr.uniform(.8,1.15)
                o=tubo('ciocca',[p-d*.03,p+d*l*.55,p+d*l+Ve((.018,y*.12,.01))],.034,N);q=o.data.splines[0].bezier_points;q[0].radius=1.15;q[1].radius=.85;q[2].radius=.08;o.parent=s.testa
        s.collo=tubo('collo',[Ve((0,0,1.20)),Ve((0,0,1.28)),Ve((0,0,1.36))],.036,W);s.collo.parent=s.r
        s.busto=bpy.data.objects.new('busto',None);S.collection.objects.link(s.busto);s.busto.parent=s.r
        bm=bmesh.new();V=[];sez=((.012,.172,.126),(.035,.174,.128),(.22,.158,.112),(.36,.168,.110),(.43,.160,.098),(.47,.115,.078),(.485,.055,.055));K=40
        for z,ry,rx in sez:V.append([bm.verts.new((rx*cos(2*pi*i/K),ry*copysign(abs(sin(2*pi*i/K))**.85,sin(2*pi*i/K)),z)) for i in range(K)])
        for a,b in zip(V,V[1:]):
            for i in range(K):bm.faces.new((a[i],a[(i+1)%K],b[(i+1)%K],b[i]))
        me=bpy.data.meshes.new('maglia');bm.to_mesh(me);bm.free();m=ogg('maglia',me,BLU,True);m.parent=s.busto;bac=palla('bacino',.165,J);bac.scale=(.76,1.04,.66);bac.location=(0,0,-.005);bac.parent=s.busto
        ce=tubo('cinta',[Ve((.126*cos(a),.168*sin(a),-.008)) for a in np.linspace(0,2*pi,17)[:-1]],.016,CI,True);ce.parent=s.busto;fb=scat('fibbia',-.006,-.02,-.026,.006,.02,.026,mat('ottone',(190,160,100),.25,met=1),.004);fb.location=(.143,0,-.008);fb.parent=s.busto
        for l in(-1,1):
            tk=tubo('tasca',[Ve((.118,l*.060,-.030)),Ve((.108,l*.092,-.062)),Ve((.078,l*.140,-.072))],.0045,JC);tk.parent=s.busto;q=m.modifiers.new('s','SUBSURF');q.levels=q.render_levels=2;q=m.modifiers.new('t','SOLIDIFY');q.thickness=.012
        g=tubo('girocollo',[Ve((.056*cos(a),.056*sin(a),.487)) for a in np.linspace(0,2*pi,13)[:-1]],.011,BLU,True);g.parent=s.busto
        z=[Ve((0,0,0))]*3;s.L={}
        for l in(-1,1):
            s.L['man',l]=tubo('manica',z,.056,BLU);s.L['br',l]=tubo('braccio',[Ve((0,0,0))]*4,.030,W);s.L['mano',l]=palla('mano',.046,W);s.L['ga',l]=tubo('gamba',z,.070,J);s.L['ri',l]=tubo('risvolto',[Ve((0,0,0))]*2,.079,JC);s.L['pi',l]=palla('piede',.072,SC);s.L['pi',l].scale=(1.55,.84,.66);s.L['su',l]=palla('suola',.074,SU);s.L['su',l].scale=(1.6,.88,.28)
            for j in range(4):s.L['di',l,j]=tubo('dito',z,.0125,W)
        for o in s.L.values():o.parent=s.r
        s.posa()
    def posa(s,x=0,z=0,passo=0,giu=0,mano=None,gira=0,inc=0,sguardo=0):
        """passo: fase della camminata in radianti (0 = fermo), giu: accovacciato 0..1"""
        s.r.location=B(x,0,z);s.r.rotation_euler=(0,0,gira);an=.80-.42*giu;cam=sin(passo) if passo else 0;on=.018*abs(cos(passo)) if passo else 0;an+=on
        s.busto.location=(0,0,an-.03);s.busto.rotation_euler=(0,.40*giu+inc,.05*cam);R=s.busto.rotation_euler.to_matrix();T=lambda v:s.busto.location+R@Ve(v)
        t=T((0,0,.485));h=t+R@Ve((.02,0,.245));s.testa.location=h;s.testa.rotation_euler=(.04*cam,.10*giu+.02,sguardo);piega(s.collo,[t-Ve((0,0,.03)),(t+h)/2-Ve((0,0,.05)),h-Ve((0,0,.12))])
        for l in(-1,1):
            f=l*cam;sp=T((0,l*.150,.405));p=s.L;an_=Ve((0,l*.085,an))
            pie=Ve((.17*f,l*.092,.040+.07*max(0,cos(passo)*l) if passo else .040));gi=(an_+pie)/2+Ve((.03+.05*max(0,-f)+.24*giu,l*(.01+.05*giu),0));piega(p['ga',l],[an_,gi,pie+Ve((-.012,0,.045))]);ba=pie+Ve((-.012,0,.045));dv=(gi-ba).normalized();piega(p['ri',l],[ba,ba+dv*.055]);p['pi',l].location=pie+Ve((.035,0,.012));p['su',l].location=pie+Ve((.037,0,-.020))
            if mano is not None and l==1:m=Ve(mano)
            else:m=sp+Ve((.05-.16*f+.20*giu,l*(.10+.02*giu),-.52+.20*giu))
            go=(sp+m)/2+Ve((-.05,l*.055,-.01));d=(m-go).normalized();piega(p['man',l],[sp-Ve((0,l*.03,-.01)),sp+(go-sp)*.3,sp+(go-sp)*.58]);piega(p['br',l],[sp+(go-sp)*.3,go,go+(m-go)*.6,m]);p['mano',l].location=m;p['mano',l].scale=(.8,.62,1)
            for j in range(4):
                b=m+Ve(((j-1.5)*.021,0,0))+d*.02;e=b+d*(.062 if j in(1,2) else .05)+Ve(((j-1.5)*.006,-l*.008,0))
                if j==3:b=m+Ve((.03,0,0));e=b+d*.03+Ve((.03,0,0))
                piega(p['di',l,j],[b,(b+e)/2+Ve((.004,0,0)),e])
class Otto:
    def __init__(s):
        M=mat('pelo',(150,90,44),.8,.9,90);C=mat('pelo2',(206,152,92),.8,.8,90);D=mat('orecchie',(98,54,28),.85,.9,90);N=mat('naso',(18,14,16),.15,coat=1);R=mat('collare',(205,32,40),.4,coat=.4);OC=mat('occhio',(250,250,250),.08,coat=1);G=mat('grigio',(196,176,150),.85,.9,90)
        s.r=bpy.data.objects.new('otto',None);S.collection.objects.link(s.r)
        def q(n,r,m,sc,lo,ro=(0,0,0),pa=None):o=palla(n,r,m);o.scale=sc;o.location=lo;o.rotation_euler=ro;o.parent=pa or s.r;return o
        q('corpo',.17,M,(.95,.92,1.35),(-.05,0,.27),(0,.28,0));q('petto',.13,C,(.75,.8,1.35),(.045,0,.28),(0,.15,0));q('sedere',.17,M,(1.1,1.15,.8),(-.13,0,.13))
        for l in(-1,1):
            o=tubo('zampa',[Ve((.06,l*.075,.30)),Ve((.085,l*.082,.17)),Ve((.09,l*.082,.035))],.042,M);o.parent=s.r;q('zampetta',.052,C,(1.3,.95,.65),(.115,l*.082,.033));q('coscia',.10,M,(1.2,.6,1),(-.08,l*.145,.11));q('piedone',.05,C,(1.6,.9,.6),(.03,l*.155,.03))
        s.coda=tubo('coda',[Ve((-.25,0,.10)),Ve((-.36,.05,.12)),Ve((-.42,.13,.20))],.026,M);s.coda.parent=s.r
        s.testa=bpy.data.objects.new('tot',None);S.collection.objects.link(s.testa);s.testa.parent=s.r;s.testa.location=(.05,0,.60);t=s.testa
        q('cranioo',.155,M,(1,1.04,.98),(0,0,0),pa=t);q('muso',.088,G,(1.15,1.15,.82),(.125,0,-.045),pa=t);q('naso',.032,N,(.9,1.25,.85),(.222,0,-.012),pa=t);q('macchia',.05,C,(.5,.7,1.2),(.135,0,.075),pa=t)
        for l in(-1,1):
            q('ob',.036,OC,(.5,.9,1),(.128,l*.062,.042),pa=t);q('op',.021,N,(.6,1,1),(.143,l*.060,.038),pa=t);q('ol',.006,mat('puntino',(255,255,255),.1,emi=3),(1,1,1),(.155,l*.060+.007,.048),pa=t)
            q('ore',.085,D,(.38,.55,1.35),(.0,l*.168,-.015),(l*.22,0,l*.1),pa=t);b=tubo('sop',[Ve((.137,l*.035,.100)),Ve((.126,l*.066,.094)),Ve((.110,l*.094,.074))],.007,D);b.parent=t
        b=tubo('boc',[Ve((.185,-.05,-.083)),Ve((.214,0,-.066)),Ve((.185,.05,-.083))],.005,N);b.parent=t
        c=tubo('coll',[Ve((.02+.118*cos(a),.115*sin(a),.455-.045*cos(a))) for a in np.linspace(0,2*pi,13)[:-1]],.018,R,True);c.parent=s.r;q('med',.026,mat('oro',(230,180,70),.2,met=1),(.4,1,1),(.150,0,.385))
    def posa(s,x,z,gira=0,t=0,test=0):
        s.r.location=B(x,0,z);s.r.rotation_euler=(0,0,gira);s.testa.rotation_euler=(.10*sin(t*1.3),.05*sin(t*2)-.08,test);a=.10*sin(t*9);piega(s.coda,[Ve((-.25,0,.10)),Ve((-.36,.05+a,.12)),Ve((-.42,.11+2*a,.20))])
