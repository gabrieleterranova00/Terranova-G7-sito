import sys,os,json,time
Q_=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,Q_)
import casa;casa.pulisci()
from casa import *;casa.S=bpy.context.scene;S=bpy.context.scene
import gente;gente.S=S;gente.casa=casa
from gente import *
from mathutils import Matrix
ST=json.load(open(os.path.join(Q_,'stato.json')));T=ST['T'];N=ST['N'];Q=ST['Q'];globals().update({k:v for k,v in T.items()})
def ease(a,b,t):
    u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)
def rush(a,b,t):return 1-(1-min(1,max(0,(t-a)/(b-a))))**3
def mix(a,b,u):return a+(b-a)*u
G={}
def nuovi(f):
    """oggetti creati da f"""
    a=set(S.objects);r=f();return [o for o in S.objects if o not in a],r
def quadro_img(n,file,x0,y0,z0,w,h,emi=0,asse='z'):
    bm=bmesh.new();uv=bm.loops.layers.uv.new('u');P=[(0,0),(1,0),(1,1),(0,1)]
    f=bm.faces.new([bm.verts.new(B(x0+u*w,y0+v*h,z0) if asse=='z' else B(x0+u*w,y0,z0+(1-v)*h)) for u,v in P])
    for l,p in zip(f.loops,P):l[uv].uv=p
    me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(Q_,file));t.links.new(i.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8
    if emi:t.links.new(i.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emi;b.inputs['Base Color'].default_value=(0,0,0,1)
    return ogg(n,me,m)
def vecchio(n,col,macchie=.75,ruv=.88):
    """parete rovinata: aloni, colature, angoli anneriti"""
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;c=[(v/255)**2.2 for v in col];tc=t.nodes.new('ShaderNodeTexCoord');ge=t.nodes.new('ShaderNodeNewGeometry')
    def rumore(sc,st,d=6):
        mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=st;L(ge.outputs['Position'],mp.inputs[0]);o=t.nodes.new('ShaderNodeTexNoise');o.inputs['Scale'].default_value=sc;o.inputs['Detail'].default_value=d;o.inputs['Roughness'].default_value=.62;L(mp.outputs[0],o.inputs['Vector']);return o.outputs['Fac']
    def rampa(f,a,z,p,q):
        r=t.nodes.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP'
        for k,v in(('From Min',a),('From Max',z),('To Min',p),('To Max',q)):r.inputs[k].default_value=v
        L(f,r.inputs['Value']);return r.outputs[0]
    def per(a,b_):
        x=t.nodes.new('ShaderNodeMath');x.operation='MULTIPLY';L(a,x.inputs[0]);L(b_,x.inputs[1]);return x.outputs[0]
    sz=t.nodes.new('ShaderNodeSeparateXYZ');L(ge.outputs['Position'],sz.inputs[0])
    f=per(rampa(rumore(1.1,(1,1,1)),.38,.62,1-macchie,1.08),rampa(rumore(5,(3.2,3.2,.22)),.40,.66,.62,1.05));f=per(f,rampa(sz.outputs['Z'],1.55,2.6,1,.42));mx=t.nodes.new('ShaderNodeMixRGB');mx.inputs['Color1'].default_value=(c[0]*.10+.004,c[1]*.09+.003,c[2]*.07+.002,1);mx.inputs['Color2'].default_value=(*c,1);L(f,mx.inputs['Fac']);L(mx.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=ruv
    bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.012;L(rumore(34,(1,1,1),8),bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);return m
def mondo():
    vecchio('verde',(96,112,88));vecchio('blu',(70,88,92));vecchio('soffitto',(96,98,90),.8);vecchio('zocc',(50,64,70),.55,.55);vecchio('rosa',(140,104,96),.6);vecchio('cornice',(124,116,96),.55,.6)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;G['w']=w.node_tree.nodes['Background'];G['w'].inputs[0].default_value=(.16,.26,.46,1)
    wt=w.node_tree;lp=wt.nodes.new('ShaderNodeLightPath');b2=wt.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=(.0012,.002,.005,1);b2.inputs[1].default_value=1;ms=wt.nodes.new('ShaderNodeMixShader');wt.links.new(lp.outputs['Is Camera Ray'],ms.inputs[0]);wt.links.new(G['w'].outputs[0],ms.inputs[1]);wt.links.new(b2.outputs[0],ms.inputs[2]);wt.links.new(ms.outputs[0],wt.nodes['World Output'].inputs[0])
    V=mat('verde',(112,132,112),.85,.25,60);Z=mat('zocc',(64,92,112),.5,.06,30);C=mat('cornice',(150,146,120),.5,.06,30);O=mat('ottone',(190,160,100),.25,met=1);SF=mat('soffitto',(120,128,120),.9,.2,50);BL=mat('blu',(58,82,104),.85,.25,60);CI=mat('cima',(44,58,74),.9);HH=2.6
    LE=legno('parq',(92,66,46),(1.2,14,1));R=mat('rosso',(214,26,38),.35,coat=.5);AC=mat('acciaio',(210,212,218),.2,met=1);NE=mat('nero',(14,12,16),.3)
    a,p=nuovi(pianerottolo)
    for o in a:                      # il corridoio lo rifaccio intero
        if o.name.split('.')[0] in('c1','c2','c3','c4','c5','w2') or o.name.startswith('zer'):bpy.data.objects.remove(o)
    G['porta']=p;p.location=B(12.93,0,1.35);p.rotation_euler=(0,0,pi)
    for o in list(p.children):
        if o.name.startswith('ingressot'):bpy.data.objects.remove(o)
    G['leva']=bpy.data.objects.new('leva',None);S.collection.objects.link(G['leva']);G['leva'].parent=p;G['leva'].location=B(0,1.10,.9-.078)
    for l in(-1,1):o=tubo('lev',[B(l*.03,0,0),B(l*.072,0,0),B(l*.080,0,-.045),B(l*.078,-.004,-.150)],.0135,O);o.parent=G['leva'];o=palla('ros',.026,O);o.scale=(.5,1,1);o.location=B(l*.040,0,0);o.parent=G['leva']
    for l in(-1,1):
        o=tubo('spio',[B(l*.024+0*a,1.55+.021*cos(a),.45+.021*sin(a)) for a in np.linspace(0,2*pi,13)[:-1]],.007,O,True);o.parent=p;o=palla('lentina',.016,mat('spiolen',(150,255,200),.1,emi=2.0));o.scale=(.3,1,1);o.location=B(l*.024,1.55,.45);o.parent=p
    G['filo']=scat('filo',12.985,.002,.46,13.0,.016,1.34,mat('filoluce',(255,190,110),.5,emi=8),0)
    o=tubo('zer',[B(16.3,.02,.55),B(16.3,.02,1.25)],.01,NE);scat('zerb',16.05,0,.5,16.6,.018,1.3,mat('zerbino',(96,80,56),.95,1.,160),.006)
    # porta del vicino
    pv=porta3d('vicino',.9,2.08,mat('portaverde',(70,112,76),.5,.1,30),O);pv.location=B(16.925,0,.45)
    for a_,b_,c_,d_ in((0,2.08,.34,.45),(0,2.08,1.35,1.46),(2.08,2.19,.34,1.46)):scat('cv',16.90,a_,c_,16.96,b_,d_,C,.01)
    # ---- casa. pavimenti
    def assi(n,x0,x1,z0,z1):
        bm=bmesh.new();me=bpy.data.meshes.new(n);rr=np.random.default_rng(3)
        for m in(LE,legno('parq2',(78,55,38),(1.2,14,1)),legno('parq3',(104,76,52),(1.2,14,1))):me.materials.append(m)
        z=z0;i=0
        while z<z1-1e-6:
            zz=min(z1,z+.16);x=x0-rr.uniform(0,1.2)
            while x<x1:
                l=rr.uniform(.9,1.6);a,b=max(x0,x)+.0015,min(x1,x+l)-.0015
                if b>a:f=bm.faces.new([bm.verts.new(B(u,0,v)) for u,v in((a,z+.0015),(a,zz-.0015),(b,zz-.0015),(b,z+.0015))]);f.material_index=int(rr.integers(0,3))
                x+=l
            z=zz
        bm.to_mesh(me);bm.free();ogg(n,me,None);scat(n+'s',x0,-.05,z0,x1,-.004,z1,NE,0)
    assi('pv1',0,7,0,4);assi('pv2',7,13,0,1.8);assi('pv3',8.5,13,1.8,5)
    def muro(n,*b):o=scat(n,*b,BL,0);return o
    x0,y0,x1,y1=2.95,1.0,4.25,2.25
    for b in((-.14,0,-.14,x0,HH,0),(x1,0,-.14,7,HH,0),(x0,0,-.14,x1,y0,0),(x0,y1,-.14,x1,HH,0),(-.14,0,0,0,HH,4),(6.93,0,1.87,7.07,HH,4)):muro('mu',*b)
    for q in((0,0,x0+.0),(0,x0,x1),(0,x1,7)):
        pannelli('pz','z',0,q[1],q[2],0,.95 if q[1]!=x0 else .90,Z,1)
    pannelli('px','x',0,0,4,0,.95,Z,1);pannelli('px','x',6.93,1.87,4,0,.95,Z,-1)
    G['davanti']=nuovi(lambda:(muro('m0',7,0,-.14,13,HH,0),pannelli('p0','z',0,7,12.84,0,.95,Z,1),))[0]
    for a,b,c_,d in((7.07,11.0,0,HH),(11.9,12.86,0,HH),(11.0,11.9,2.05,HH)):muro('m18',a,c_,1.73,b,d,1.87)
    muro('m18',6.93,0,1.73,7.07,HH,1.87);pannelli('p18','z',1.73,7.07,10.91,0,.95,Z,-1);pannelli('p18','z',1.73,11.99,12.84,0,.95,Z,-1)
    for a,b,c_,d in((10.91,11.0,0,2.05),(11.9,11.99,0,2.05),(10.91,11.99,2.05,2.14)):scat('cg',a,c_,1.695,b,d,1.90,C,.01)
    for a,b,c_,d in((0,HH,0,.45),(0,HH,1.35,1.8),(2.08,HH,.45,1.35)):scat('mi',12.84,a,c_,12.862,b,d,BL,0)
    pannelli('pi','x',12.84,0,.34,0,.95,Z,-1);pannelli('pi','x',12.84,1.46,1.73,0,.95,Z,-1)
    for a,b,c_,d in((0,2.08,.35,.45),(0,2.08,1.35,1.45),(2.08,2.19,.35,1.45)):scat('ci',12.805,a,c_,12.99,b,d,C,.01)
    RO=mat('rosa',(168,138,140),.85,.2,60)
    for b in((8.43,0,1.87,8.57,HH,5),(12.93,0,1.87,13.07,HH,5),(8.43,0,5,13.07,HH,5.14)):scat('mg',*b,RO,0)
    scat('mgd',8.57,0,1.871,10.91,HH,1.88,RO,0);scat('mgd',11.99,0,1.871,12.93,HH,1.88,RO,0)
    G['sof']=[o for o in S.objects if o.name.split('.')[0]=='sof']
    for b in((0,4,0,7),(0,1.8,7,13),(1.87,5,8.5,13)):G['sof'].append(scat('sof',b[2],HH,b[0],b[3],HH+.1,b[1],SF,0))
    g=porta3d('giuliap',.86,2.03,mat('portabianca',(178,176,168),.5,.05,30),O);g.location=B(11.02,0,1.80);G['pg']=g
    for b in((0,0,6.93,.05),(7.07,1.68,12.84,1.73),(0,0,.05,4),(6.88,1.87,6.93,4)):scat('gola',b[0],2.50,b[1],b[2],2.6,b[3],C,.012);scat('gola',b[0]-.0,2.47,b[1],b[2]+.0,2.50,b[3],C,.006)
    a_=nuovi(lambda:scat('gola',7.0,2.48,0,12.84,2.6,.05,C,.012))[0];G['davanti']+=a_
    scat('gola',12.79,2.48,0,12.84,2.6,1.73,C,.012)
    for b in((13.0,-.85,16.95,-.80),(13.0,2.60,16.95,2.65),(16.90,-.85,16.95,2.65)):scat('gola',b[0],2.48,b[1],b[2],2.6,b[3],C,.012)
    # finestra
    for a in((x0-.08,y1,x1+.08,y1+.08),(x0-.14,y0-.08,x1+.14,y0),(x0-.08,y0,x0,y1),(x1,y0,x1+.08,y1)):scat('tel',a[0],a[1],-.02,a[2],a[3],.04,C,.01)
    for a in((3.57,y0,3.63,y1),(x0,1.63,x1,1.69)):scat('tel',a[0],a[1],-.06,a[2],a[3],-.01,C,.008)
    rr=np.random.default_rng(11);im=np.zeros((512,512,3),'f');yy,xx=np.mgrid[0:512,0:512]/512.
    im+=np.array([.020,.045,.105])*(1.2-.8*yy[...,None])+np.array([.015,.03,.05])*(yy[...,None]>.0)
    for i in range(46):
        cx,cy,r=rr.uniform(0,1),rr.uniform(.50,.86),rr.uniform(.010,.026);d=np.hypot(xx-cx,yy-cy);im+=np.clip((r-d)/.004,0,1)[...,None]*np.array([1.,.55,.20] if i%4 else [.5,.7,1.])*rr.uniform(.25,.9)
    I=bpy.data.images.new('notte',512,512,float_buffer=True);I.pixels=np.dstack([im[::-1],np.ones((512,512))]).astype('f').ravel();
    bm=bmesh.new();uv=bm.loops.layers.uv.new('u');P=[(0,0),(1,0),(1,1),(0,1)];f=bm.faces.new([bm.verts.new(B(.6+u*6,-.9+v*5,-2.6)) for u,v in P])
    for l,pp in zip(f.loops,P):l[uv].uv=pp
    me=bpy.data.meshes.new('cielo');bm.to_mesh(me);bm.free();m=bpy.data.materials.new('cielo');m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');i=t.nodes.new('ShaderNodeTexImage');i.image=I;mx=t.nodes.new('ShaderNodeMixRGB');mx.inputs['Fac'].default_value=0;mx.inputs['Color2'].default_value=(.55,1.,1.05,1);o_=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(i.outputs[0],mx.inputs['Color1']);t.links.new(mx.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],o_.inputs[0]);G['cielo']=(mx,e);G['cieloo']=ogg('cielo',me,m);G['cieloo'].visible_shadow=False
    bm=bmesh.new()       # pioggia: righe sottili, periodo 2 m
    for i in range(210):
        x,y,z,l=rr.uniform(2.2,5.0),rr.uniform(0,2),rr.uniform(-1.5,-.12),rr.uniform(.05,.16)
        for k in(-2,0,2):bm.faces.new([bm.verts.new(B(x+a,y+k+b,z)) for a,b in((0,0),(.0032,0),(.0032+.14*l,l),(.14*l,l))])
    me=bpy.data.meshes.new('pioggia');bm.to_mesh(me);bm.free();G['piove']=ogg('pioggia',me,mat('goccia',(150,190,235),.3,emi=.55));G['piove'].visible_shadow=False
    # ---- mobili
    DI=mat('divano',(52,66,104),.9,.8,130);DI2=mat('divano2',(62,78,120),.9,.8,130)
    scat('dv',.72,.06,.16,2.78,.30,1.13,DI,.05)
    for a in(.80,1.755):scat('cu',a,.29,.34,a+.945,.455,1.15,DI2,.07);o=scat('sch',a,.43,.17,a+.945,.90,.40,DI2,.09);o.rotation_euler[0]=.13
    for a in(.56,2.70):scat('br',a,.06,.18,a+.22,.63,1.15,DI,.07)
    TA=mat('tappeto',(150,36,42),.95,1.,220);TA2=mat('tappeto2',(196,150,120),.95,1.,220);scat('ta',.9,0,1.25,3.5,.012,2.75,TA,.004)
    for a in((1.02,1.37,3.38,1.43),(1.02,2.57,3.38,2.63),(1.02,1.37,1.08,2.63),(3.32,1.37,3.38,2.63)):scat('tb',a[0],.002,a[1],a[2],.0145,a[3],TA2,0)
    WO=legno('tavolo',(140,96,60),(1,10,1));scat('tav',4.9,.72,1.5,6.3,.77,2.4,WO,.012)
    for a in((4.97,1.57),(6.17,1.57),(4.97,2.27),(6.17,2.27)):scat('ga',a[0],0,a[1],a[0]+.06,.72,a[1]+.06,WO,.008)
    scat('se',5.35,.43,2.52,5.8,.47,2.95,WO,.01);scat('se',5.35,.47,2.90,5.8,.95,2.95,WO,.012)
    for a in((5.37,2.54),(5.74,2.54),(5.37,2.89),(5.74,2.89)):scat('gs',a[0],0,a[1],a[0]+.04,.43,a[1]+.04,WO,.006)
    o=cono('piatto',.17,.15,.02,mat('ceramica',(210,214,220),.25),sm=.006);o.location=B(5.52,.782,2.07)
    scat('mob',7.5,.08,.02,8.6,.85,.36,WO,.01)
    for a in(7.53,8.07):scat('ant',a,.14,.355,a+.5,.79,.375,legno('tavolo2',(122,82,50),(1,10,1)),.008)
    quadro_img('cal','cal.png',7.75,1.34,.036,.44,.58);scat('calb',7.74,1.33,.002,8.20,1.93,.034,NE,.004)
    o=cono('orol',.185,.185,.04,NE,48,.008);o.rotation_euler=(pi/2,0,0);o.location=B(12.33,2.17,.03)
    bm=bmesh.new();uv=bm.loops.layers.uv.new('u');f=bm.faces.new([bm.verts.new(B(12.33+.165*cos(a),2.17+.165*sin(a),.053)) for a in np.linspace(0,2*pi,49)[:-1]])
    for l,a in zip(f.loops,np.linspace(0,2*pi,49)[:-1]):l[uv].uv=(.5+.46*cos(a),.5+.46*sin(a))
    me=bpy.data.meshes.new('quadr');bm.to_mesh(me);bm.free();m=bpy.data.materials.new('quadr');m.use_nodes=True;i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(Q_,'oro.png'));m.node_tree.links.new(i.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']);ogg('quadr',me,m)
    LT=mat('lenzuola',(206,170,178),.95,.6,120);scat('le',8.8,.05,3.1,10.0,.34,4.9,WO,.02);scat('le2',8.84,.33,3.14,9.96,.50,4.86,LT,.06);scat('cusg',9.0,.48,4.35,9.8,.62,4.78,mat('bianco',(226,222,214),.95,.5,120),.06)
    scat('como',12.3,0,2.3,12.88,.8,3.1,WO,.012);scat('tapg',10.2,0,2.7,12.1,.012,4.2,mat('tapg',(190,140,86),.95,1.,220),.004)
    def lampada(x,z,h,col=(255,176,90)):
        m=mat('paralume%d'%len(G),col,.6,emi=3);o=cono('paral',.15,.10,.22,m);o.location=B(x,h,z);tubo('stelo',[B(x,0,z),B(x,h/2,z),B(x,h-.05,z)],.012,NE);cono('base',.13,.11,.03,NE,sm=.01).location=B(x,.015,z);return m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    G['l1']=lampada(.36,.42,1.55);G['e1']=luce('lamp','POINT',B(.40,1.62,.62),1,(1,.66,.34),.13)
    G['l2']=lampada(10.35,4.55,1.45);G['e2']=luce('giu','POINT',B(10.5,1.75,3.9),1,(1,.60,.28),.15);G['e2b']=luce('giub','AREA',B(11.4,2.45,3.3),1,(1,.68,.38),1.0,B(11.4,0,2.9))
    lu=palla('plafo',.17,mat('plaf',(255,240,206),.5,emi=7));lu.scale=(1,1,.35);lu.location=B(15.0,2.58,.9);G['lpl']=lu.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'];G['pl']=luce('pl','AREA',B(15.0,2.48,.9),1,(1,.92,.74),.5,B(15.0,0,.9));G['plf']=luce('plf','AREA',B(13.3,1.9,.9),1,(.75,.9,.85),.8,B(16.4,1.2,.9))
    G['luna']=luce('luna','AREA',B(3.95,3.55,-2.0),1,(.50,.72,1),.35,B(3.45,.2,1.5))
    G['sotto']=luce('sotto','AREA',B(12.80,.07,.9),1,(1,.66,.32),.5,B(11.3,0,.9));G['sotto'].data.shape='RECTANGLE';G['sotto'].data.size=.85;G['sotto'].data.size_y=.05
    G['n1']=luce('n1','AREA',B(9.9,2.5,.9),1,(.42,.62,1),1.6,B(9.9,0,.9));G['n2']=luce('n2','AREA',B(2.4,2.5,2.9),1,(.42,.62,1),2.0,B(2.2,0,1.2));G['alto']=luce('alto','AREA',B(6,9,1.5),1,(.60,.74,1),5,B(6,0,1.5))
    G['viso']=luce('viso','AREA',B(3.2,1.9,3.5),1,(1,.86,.70),1.0,B(1.75,1.0,1.0));G['cor']=luce('cor','AREA',B(9.7,2.3,1.5),1,(.70,.82,1),.8,B(12.0,.9,.9));G['ott']=luce('ott','AREA',B(11.25,1.75,1.45),1,(1,.90,.78),.6,B(12.35,.75,.85));G['gdav']=luce('gdav','AREA',B(11.9,1.9,-.9),1,(.62,.74,1),1.0,B(11.6,.9,1.6))
    # ---- persone
    L=Luca();
    for o in L.r.children_recursive:o.visible_shadow=False
    GI=Giulia();A=Aldo();C_=Cuccia();OT=Otto();G.update(L=L,GI=GI,A=A,cu=C_,o=OT)
    SA=Persona('sagoma',pelle=(6,8,12),cap=(3,4,6),maglia=(4,6,9),pant=(3,4,6),riv=(3,4,6),scarpe=(3,4,6),stile='corti',maniche=True,barba=True,occhiali=True);G['sa']=SA
    def tel(n,col):
        e=bpy.data.objects.new(n,None);S.collection.objects.link(e);a=scat(n+'c',-.040,-.080,-.006,.040,.080,.006,NE,.012);b=scat(n+'s',-.036,-.074,.0061,.036,.074,.0066,mat(n+'sch',col,.3,emi=1.6),0);a.parent=e;b.parent=e;return e
    G['tl']=tel('tluca',(60,110,190));G['ta']=tel('taldo',(150,215,255));G['etl']=luce('etl','POINT',(0,0,0),1,(.45,.68,1),.05);G['eta']=luce('eta','POINT',(0,0,0),1,(.55,.85,1),.05)
    PE=mat('pelleluca',(246,226,206));BT=mat('tshluca',(44,98,205));G['br']=[tubo('avamb',[Ve((0,0,0))]*3,.042,PE),palla('palmo',.052,PE)];G['dita']=[tubo('dito',[Ve((0,0,0))]*3,.0155,PE) for _ in range(5)]
    for o in G['br']+G['dita']:o.visible_shadow=False
def vis(x,v):
    for o in([x]+list(x.children_recursive) if hasattr(x,'children_recursive') else x):o.hide_render=not v or 'stampo' in o
def CAMERA(n,fs):
    d=bpy.data.cameras.new(n);o=bpy.data.objects.new(n,d);S.collection.objects.link(o);d.sensor_fit='VERTICAL';d.sensor_height=24;d.clip_start=.03;d.clip_end=60;d.dof.use_dof=True;d.dof.aperture_fstop=fs;o.rotation_mode='QUATERNION';return o
K_=Matrix(((1,0,0),(0,0,-1),(0,1,0)));_pq={}
def metti_cam(o,k,f):
    M=np.array(k['M']);Rv=Ve(B(*M[0]));Dn=Ve(B(*M[1]));Fw=Ve(B(*M[2]));m=Matrix((Rv,-Dn,-Fw)).transposed();q=m.to_quaternion()
    if o.name in _pq and _pq[o.name].dot(q)<0:q.negate()
    _pq[o.name]=q.copy();o.location=B(*k['p']);o.rotation_quaternion=q;o.data.lens=k['f']/1920*24
    for p in('location','rotation_quaternion'):o.keyframe_insert(p,frame=f)
    o.data.keyframe_insert('lens',frame=f)
def telecamere():
    G['c1']=CAMERA('c1',4.);G['c2']=CAMERA('c2',5.6)
    for i,q in enumerate(Q):
        metti_cam(G['c1'],q,i)
        if 'k2' in q:metti_cam(G['c2'],q['k2'],i)
def posa(i):
    """mette in scena il fotogramma i"""
    t=i/30;q=Q[i];amb,lun,lam,pia,fil,giu,nott=q['w'];l=q['l'];P=q['p'];alto=P[1]>2.62;fuori=q['sp']>=.6
    G['w'].inputs[1].default_value=.02+.09*amb+.05*l
    for k,e in(('luna',150*lun),('e1',52*lam),('pl',60*pia),('plf',26*pia),('e2',46*giu),('e2b',30*giu),('sotto',9.5*fil),('n1',130*nott*(1-alto)*(1-fuori)),('n2',(190+420*ease(tApri-.1,tApri+.3,t)*(1-ease(tCasa,tCasa+.3,t)))*nott*(1-alto)*(1-.45*ease(W0-.05,W0+.05,t)*(t<DUR-.45))),('alto',900*nott*alto),('cor',(120*nott+9*l)*(1-fuori)*(1-alto)),('ott',2.6*(5.5*ease(tMor-.35,tMor-.1,t)*(1-ease(tChi+.3,tSp-.1,t))+3.2*ease(tAbb-.3,tAbb+.3,t)*(1-ease(tMor-.35,tMor-.1,t)))*(1-fuori)),('viso',24*(.35+lam)*(1-alto)*(1-ease(W0-.1,W0+.1,t))),('gdav',26*q['g'])):G[k].data.energy=e;G[k].hide_render=e<.01
    G['l1'].default_value=7*lam;G['l2'].default_value=7*giu;G['lpl'].default_value=.1+13*pia;mat('filoluce',(0,0,0)).node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=16*fil
    vis(G['sof'],not alto);vis(G['davanti'],P[2]>.02)
    mx,e=G['cielo'];mx.inputs['Fac'].default_value=min(.92,.75*l);e.inputs[1].default_value=.28+2.2*l;vis([G['cieloo'],G['piove']],not alto)
    G['piove'].location=(-.0,0,-(round(DUR*1.6)*2*t/DUR)%2)
    # porta che trema ai colpi
    tr=0
    for p0 in[pugno0,pugno1,pugno2]+[tToc+.3*j for j in range(3)]:
        u=t-p0
        if 0<=u<.5:tr+=exp(-11*u)*cos(70*u)
    G['porta'].location=B(12.93-.014*tr,0,1.35);G['porta'].rotation_euler=(0,.006*tr,pi+.016*abs(tr))
    r=ease(tAbb,tAbb+.95,t)*(1-ease(tMor+.05,tMor+.25,t))*34+1.6*sin(50*t)*(tAbb<t<tAbb+1)+6*abs(tr);G['leva'].rotation_euler=(radians(r),0,0)
    an=radians(mix(0,108,q['g'])) if t>tChi else(radians(70) if alto or P[1]>2.2 else 0);G['pg'].rotation_euler=(0,0,pi/2-an)
    # ---- Luca
    L=G['L'];sed=t<tQ or t>tTel;cam_=tQ<t<tSp;vis(L.r,(sed or cam_) and not fuori)
    if sed:
        g=q['guarda'];nh=.50*sin(2*pi*1.9*(t-nonho))*ease(nonho-.1,nonho+.15,t)*(1-ease(nonho+.9,nonho+1.25,t));par=q['boc'];pau=ease(tEra,tEra+.3,t)-ease(DUR-.5,DUR-.2,t)
        L.posa(1.75,.80,0,0,None,-pi/2,.10-.05*g,nh,sed=1,mani={1:(.30,.050,.755),-1:(.30,-.050,.755)},testa=.26*(1-g)-.02+.02*sin(t*1.6),pup=(.006*sin(t*.9),-.016*(1-g)+.004),parla=par,chiusi=.9*(ease(0,.06,(t*.37)%1-.9)>0 and (t*.37)%1>.955),rollio=.03*sin(t*1.1));L.r.location[2]=-.02
        tv=q['tel']==0 and not W0<t<DUR-.2;vis(G['tl'],tv);G['tl'].location=B(1.75,.775,1.115);G['tl'].rotation_euler=(radians(40)+pi,0,0);G['tl'].rotation_euler=(radians(-140),0,pi)
        G['etl'].location=B(1.75,.90,1.10);G['etl'].data.energy=.55*(t<W0+.1)
    else:vis(G['tl'],False);G['etl'].data.energy=0
    if cam_:
        x=q['lx'];k=ease(tMi-.4,tMan+.25,t);z=mix(mix(1.15,.74,ease(4.5,8.5,x)),.30,ease(.15,1,k))+.10*ease(tMor+.10,tMor+.50,t);d=ease(tMor+.08,tMor+.35,t);f=(x-11.35)*4.2
        ma={1:(.20,-.07,1.02+.01*sin(40*t)),-1:(.24,.05,.97)} if d>.5 else {}
        L.posa(x,z,f if x<11.34 else 0,0,None,0,.05*(x<11.3)+.12*d,0,mani=ma,testa=.10*d,rollio=.02*sin(30*t)*d)
        if tAll-.05<t<tMor+.3:vis(L.r,False)
    # mano in primo piano
    am=tAll-.05<t<tMor+.5;vis(G['br']+G['dita'],am)
    if am:
        k=rush(tAll-.05,tMor-.02,t);r=ease(tMor+.05,tMor+.42,t);p=Ve((mix(12.40,12.18,ease(tMor-.08,tMor,t)),mix(.62,1.035,k)-.30*r,mix(.12,.50,k)-.42*r));tm=.006*sin(80*t)*(t>tMor);W_=lambda a,b,c:B(p[0]+a,p[1]+b+tm,p[2]+c)
        piega(G['br'][0],[W_(-.45,-.34,-.34),W_(-.22,-.16,-.17),W_(0,0,0)]);G['br'][1].location=W_(.02,.01,.02);G['br'][1].scale=(1.1,.9,1.0)
        for j,o in enumerate(G['dita']):
            if j<4:h=.045-.030*j;piega(o,[W_(.02,h*.8,.03),W_(.075,h*1.5+.010,.075),W_(.125,h*1.7-.004,.095+.01*(j==1))])
            else:piega(o,[W_(0,.03,0),W_(.02,.085,.035),W_(.06,.110,.07)])
    # ---- Otto
    av=t>tTel;cu=(t<tMi or t>tEra) and not fuori;vis(G['cu'].r,cu)
    if cu:
        G['cu'].posa(t,ease(tEra,tEra+.3,t)*(1-ease(DUR-.5,DUR-.2,t)))
        for o in [G['cu'].O.mand,G['cu'].O.ling,G['cu'].O.gola]+G['cu'].O.den:o.hide_render=True
    O=G['o'];vo=False
    if tMor-.20<t<=tMor+.46:
        k=rush(tMor-.20,tMor,t);r=ease(tMor+.14,tMor+.46,t);ap=mix(mix(1.,.25,ease(tMor-.05,tMor+.02,t)),.25,r)
        O.posa(mix(12.30,12.38,r),mix(mix(1.45,.60,k),.92,r),mix(pi/2+.25,pi*.97,max(k*.9,r)),t,0,y=mix(mix(-.15,.46,k),0,r)+.06*sin(pi*r),inc=mix(.42,0,r),apri=ap,rab=1);vo=True
    elif tMor+.46<t<tSp:O.posa(12.38,.92,pi*.97,t,.04*sin(23*t),apri=.45+.35*sin(23*t),rab=1);vo=True
    elif tFis+.9<t<tHa+.5 and not fuori:O.posa(12.16,1.05,pi/2+.15,t,.1);vo=True
    vis(O.r,vo and not fuori)
    if vo and t<tSp:
        for o in O.den+[O.ling,O.gola]:o.hide_render=fuori
    elif vo:
        for o in O.den+[O.ling,O.gola]:o.hide_render=True
    # ---- Giulia
    GI=G['GI'];g1=tCasa-.3<t<tMi+.1;g2=tFis+.9<t<tHa+.5 and q['g']>.02;vis(GI.r,g1 or g2);br={1:(.185,-.085,.985),-1:(.215,.085,.955)}
    if g1:GI.posa(11.2,3.3,0,0,None,pi,.0,0,mani=br,testa=.05,chiusi=.2)
    if g2:
        bo=max(0,sin(13*t))*(GIU<t<GIU+1.04 or GIU+1.58<t<GIU+2.7);GI.posa(11.45,2.02+.78*(1-ease(tFis+1.0,GIU+.25,t))+.85*ease(tChiude-.25,tChiude+.22,t),0,0,None,pi/2,.02,-.55+.05*sin(t),mani=br,testa=.32+.03*bo,pup=(-.028,-.027),parla=q['bog'],chiusi=.42)
    # ---- il vicino
    A=G['A'];va=q['sp']>0;vis(A.r,va);vis(G['ta'],va);G['eta'].data.energy=.9*va
    if va:
        gi=ease(tFis-.55,tFis-.02,t);ar=ease(tSp-.2,tSta+.15,t);x,z=mix(15.3,16.30,ar),mix(-.35,.9,ar);ch=ease(tSta+.2,tSta+.5,t)*(1-ease(tFer-.1,tFer+.05,t));gira=mix(-.87*(1-ease(.85,1,ar)),pi,gi);le=ease(tFis+.1,tFis+.5,t)
        m1=Ve((.30,-.20,1.0+.04*gi));A.posa(x,z,ar*9 if ar<.999 else 0,0,None,gira,.02,0,mani={-1:tuple(m1),1:(mix(.10,.40,ch),.20,mix(.72,1.02+.012*sin(18*t),ch))},testa=-.03,rab=1)
        Rz=Matrix.Rotation(gira,3,'Z');c_=B(x,0,z)+Rz@(m1+Ve((.055,0,.045)));G['ta'].location=c_;G['ta'].rotation_euler=(radians(72),0,gira-pi/2);G['eta'].location=c_+Rz@Ve((-.05,0,.10));A.lenti.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=3.2*le;A.lenti.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(.62,.90,1,1)
    # ---- oltre il vetro
    u=t-W0;s=(.35*ease(.9,1.3,u)+.65*ease(1.7,1.8,u)) if u>0 else 0;gl=(ease(1.05,1.25,u)*.55+.45*ease(1.9,2.3,u)) if u>0 else 0;vs=s>.01 and t<DUR-.45;vis(G['sa'].r,vs)
    if vs:
        G['sa'].posa(3.98,-.52,0,0,None,-pi/2,.05,0,mani={-1:(.34,-.50,1.50+.01*sin(t*5))},testa=.03);G['sa'].r.location[2]=mix(-.35,.33,ease(0,1,s));G['sa'].lenti.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9*gl;G['sa'].lenti.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(.85,.96,1,1)
    # fuoco
    D=G['c1'].data.dof
    fu=8 if alto else 1.9 if t<2.9 or t>DUR-.5 else max(.8,abs(P[2]-.95)) if t<tCasa or t>tCome+1 and t<tNo+.5 else max(.9,abs(P[2])) if t>=tNo+.5 else max(.75,12.55-P[0]) if t<tFis+.7 else max(.9,2.0-P[2]) if t<tTel else max(1.2,hypot(P[0]-1.75,P[2]-.9))
    D.focus_distance=fu;D.aperture_fstop=14 if alto else 2.4;G['c2'].data.dof.focus_distance=max(.9,16.2-q['k2']['p'][0]) if 'k2' in q else 3
def motore(w,h,sp,mot):
    r=S.render;r.resolution_x,r.resolution_y=w,h;r.resolution_percentage=100;r.fps=30;S.frame_start,S.frame_end=0,N-1;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.75;r.image_settings.file_format='JPEG';r.image_settings.quality=95
    if mot=='eevee':
        r.engine='BLENDER_EEVEE';e=S.eevee;e.taa_render_samples=sp;e.use_raytracing=True;e.ray_tracing_options.resolution_scale='2';e.use_shadows=True;r.use_motion_blur=True;r.motion_blur_shutter=.45
    else:
        r.engine='CYCLES';c=S.cycles;c.samples=sp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.use_adaptive_sampling=sp>12;c.adaptive_threshold=.06;c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=1;c.transmission_bounces=1;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=3;c.use_light_tree=True;r.use_persistent_data=True;r.use_motion_blur=mot!='fermo';r.motion_blur_shutter=.45;c.denoising_prefilter='FAST'
        if mot=='metal':
            p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.get_devices()
            for d in p.devices:d.use=d.type=='METAL'
            c.device='GPU';c.denoising_use_gpu=True
def rendi(i,dove,solo=None):
    """-> dove/a0001.jpg (mondo) e dove/b0001.jpg (spioncino)"""
    q=Q[i];n=0
    for c,pr,serve in(('c1','a',q['sp']<.6 and not q['cop']),('c2','b',q['sp']>0)):
        f=os.path.join(dove,'%s%04d.jpg'%(pr,i))
        if not serve or os.path.exists(f):continue
        S.frame_set(i);posa(i);S.camera=G[c];S.render.filepath=f+'.tmp.jpg';bpy.ops.render.render(write_still=True);os.replace(f+'.tmp.jpg',f);n+=1
    return n
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];mot,w,sp,dove,el=a[0],int(a[1]),int(a[2]),a[3],a[4]
    t0=time.time();mondo();telecamere();motore(w,w*16//9,sp,mot);os.makedirs(dove,exist_ok=True);print('PRONTO',round(time.time()-t0,1),flush=True)
    if ':' in el:x,y,z=map(int,el.split(':'));L_=list(range(x,min(N,y),z))
    else:L_=[int(round(float(v)*30)) for v in el.split(',')]
    if len(a)>5:L_=L_[int(a[5])::int(a[6])]
    for j,i in enumerate(L_):
        t0=time.time();n=rendi(i,dove)
        if n:print('F',i,j,len(L_),round(time.time()-t0,2),flush=True)
