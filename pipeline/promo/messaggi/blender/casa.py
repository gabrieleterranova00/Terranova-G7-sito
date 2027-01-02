import bpy,bmesh,sys,os
from math import *
from mathutils import Vector as Ve
import numpy as np
def B(x,y,z):return Ve((x,-z,y))          # dal mondo del cartone (y in alto) a Blender
S=bpy.context.scene
def pulisci():
    bpy.ops.wm.read_factory_settings(use_empty=True);global S;S=bpy.context.scene
def mat(n,col,ruv=.6,bump=0,scala=40,emi=0,sss=0,met=0,coat=0):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];c=tuple((v/255)**2.2 for v in col)+(1,)
    b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=ruv;b.inputs['Metallic'].default_value=met;b.inputs['Coat Weight'].default_value=coat
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.05,.025,.015)
    if emi:b.inputs['Emission Color'].default_value=c;b.inputs['Emission Strength'].default_value=emi
    if bump:
        no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scala;no.inputs['Detail'].default_value=6;bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.01
        tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Object'],no.inputs['Vector']);t.links.new(no.outputs['Fac'],bu.inputs['Height']);t.links.new(bu.outputs['Normal'],b.inputs['Normal'])
        mx=t.nodes.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs['Fac'].default_value=.35;mx.inputs['Color1'].default_value=c;t.links.new(no.outputs['Fac'],mx.inputs['Color2']);t.links.new(mx.outputs['Color'],b.inputs['Base Color'])
    return m
def legno(n,col,stira=(1,14,1)):
    m=bpy.data.materials.get(n)
    if m:return m
    m=mat(n,col,.42);t=m.node_tree;b=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stira;no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3;no.inputs['Detail'].default_value=8;no.inputs['Distortion'].default_value=.6
    r=t.nodes.new('ShaderNodeValToRGB');c=[(v/255)**2.2 for v in col];r.color_ramp.elements[0].position=.3;r.color_ramp.elements[0].color=(*[v*.45 for v in c],1);r.color_ramp.elements[1].position=.72;r.color_ramp.elements[1].color=(*[min(1,v*1.35) for v in c],1)
    bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.18;bu.inputs['Distance'].default_value=.006
    L=t.links.new;L(tc.outputs['Object'],mp.inputs['Vector']);L(mp.outputs['Vector'],no.inputs['Vector']);L(no.outputs['Fac'],r.inputs['Fac']);L(r.outputs['Color'],b.inputs['Base Color']);L(no.outputs['Fac'],bu.inputs['Height']);L(bu.outputs['Normal'],b.inputs['Normal']);return m
def ogg(n,me,m,liscio=False):
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
    if m:me.materials.append(m)
    if liscio:
        for p in me.polygons:p.use_smooth=True
    return o
def scat(n,x0,y0,z0,x1,y1,z1,m,sm=.008):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();o=ogg(n,me,m);o.location=B((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.scale=(abs(x1-x0),abs(z1-z0),abs(y1-y0))
    if sm:
        me.transform(__import__('mathutils').Matrix.Diagonal((*o.scale,1)));o.scale=(1,1,1);b=o.modifiers.new('b','BEVEL');b.width=sm;b.segments=3
    return o
def palla(n,r,m,seg=48):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r);me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();return ogg(n,me,m,True)
def cono(n,r1,r2,h,m,seg=32,sm=.03):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r1,radius2=r2,depth=h);me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();o=ogg(n,me,m,True);b=o.modifiers.new('b','BEVEL');b.width=sm;b.segments=5;return o
def tubo(n,pp,r,m,ciclo=False):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=8;cu.resolution_u=16;cu.use_fill_caps=True;s=cu.splines.new('BEZIER');s.bezier_points.add(len(pp)-1);o=bpy.data.objects.new(n,cu);S.collection.objects.link(o);cu.materials.append(m);piega(o,pp);s.use_cyclic_u=ciclo;return o
def piega(o,pp):
    for q,p in zip(o.data.splines[0].bezier_points,pp):q.co=p;q.handle_left_type=q.handle_right_type='AUTO'
def luce(n,t,pos,e,col,dim=.3,verso=None):
    l=bpy.data.lights.new(n,t);l.energy=e;l.color=col
    if t=='AREA':l.size=dim
    else:l.shadow_soft_size=dim
    o=bpy.data.objects.new(n,l);S.collection.objects.link(o);o.location=pos
    if verso:o.rotation_euler=(Ve(verso)-Ve(pos)).to_track_quat('-Z','Y').to_euler()
    return o
def pannelli(n,asse,quota,a,b,y0,y1,m,lato,passo=.62):
    """zoccolatura a riquadri. asse 'x': muro a x=quota lungo z; asse 'z': muro a z=quota lungo x"""
    def q(u0,u1,v0,v1,s,mm=m,sm=.006):
        w=quota+lato*s;(scat(n,min(quota,w),v0,u0,max(quota,w),v1,u1,mm,sm) if asse=='x' else scat(n,u0,v0,min(quota,w),u1,v1,max(quota,w),mm,sm))
    q(a,b,0,.13,.035);q(a,b,y1-.05,y1,.045);q(a,b,.13,y1-.05,.008)
    k=max(1,round((b-a)/passo));l=(b-a)/k
    for i in range(k):
        u=a+i*l
        for p in((u+.07,u+.085,.22,y1-.14),(u+l-.085,u+l-.07,.22,y1-.14),(u+.07,u+l-.07,.22,.235),(u+.07,u+l-.07,y1-.155,y1-.14)):q(*p,.024)
def porta3d(n,w,h,m,mm,maniglia=True):
    """porta con origine sul cardine, si apre ruotando attorno a Z"""
    e=bpy.data.objects.new(n,None);S.collection.objects.link(e);P=[]
    P.append(scat(n+'a',-.022,0,0,.022,h,w,m,.006))
    for y0,y1 in((.10,.50),(.58,.93)):
        for z0,z1 in((.11,.46),(.54,.89)):
            for lato in(-1,1):
                a,b,c,d=z0*w,z1*w,y0*h,y1*h;s=lato*.03
                for q in((a,b,c,c+.022),(a,b,d-.022,d),(a,a+.022,c,d),(b-.022,b,c,d)):P.append(scat(n+'c',min(0,s),q[2],q[0],max(0,s),q[3],q[1],m,.006))
                P.append(scat(n+'p',min(0,lato*.027),c+.06,a+.06,max(0,lato*.027),d-.06,b-.06,m,.008))
    if maniglia:
        for lato in(-1,1):P+= [scat(n+'m',min(0,lato*.034),.94,w-.11,max(0,lato*.034),1.19,w-.045,mm,.01),tubo(n+'t',[B(lato*.03,1.10,w-.078),B(lato*.075,1.10,w-.078),B(lato*.08,1.10,w-.12),B(lato*.078,1.095,w-.21)],.011,mm)]
    for o in P:o.parent=e
    return e
def pianerottolo():
    V=mat('verde',(112,132,112),.85,.25,60);Z=mat('zocc',(64,92,112),.5,.06,30);C=mat('cornice',(150,146,120),.5,.06,30);O=mat('ottone',(190,160,100),.25,met=1);SF=mat('soffitto',(120,128,120),.9,.2,50)
    X0,X1,Z0,Z1,HH=13,16.95,-.85,2.65,2.6;z0,z1,hp=.45,1.35,2.08
    # pavimento a scacchi
    bm=bmesh.new();me=bpy.data.meshes.new('pav');pas=.34;nx,nz=int((X1-X0)/pas)+1,int((Z1-Z0)/pas)+1;me.materials.append(mat('sc1',(150,158,140),.22,.05,25,coat=.3));me.materials.append(mat('sc2',(74,92,84),.22,.05,25,coat=.3))
    for i in range(nx):
        for j in range(nz):
            f=bm.faces.new([bm.verts.new(B(min(X1,X0+a*pas),0,min(Z1,Z0+b*pas))) for a,b in((i,j),(i,j+1),(i+1,j+1),(i+1,j))]);f.material_index=(i+j)%2
    bm.to_mesh(me);bm.free();ogg('pav',me,None)
    scat('m1',X0-.14,0,Z0,X0,HH,z0,V,0);scat('m2',X0-.14,0,z1,X0,HH,Z1,V,0);scat('m3',X0-.14,hp,z0,X0,HH,z1,V,0);scat('m4',X0,0,Z0-.1,X1,HH,Z0,V,0);scat('m5',X0,0,Z1,X1,HH,Z1+.1,V,0);scat('m6',X1,0,Z0,X1+.1,HH,Z1,V,0);scat('sof',X0,HH,Z0,X1,HH+.1,Z1,SF,0)
    pannelli('w','x',X0,Z0,z0-.11,0,.95,Z,1);pannelli('w','x',X0,z1+.11,Z1,0,.95,Z,1);pannelli('w','z',Z0,X0,X1,0,.95,Z,1);pannelli('w','z',Z1,X0,X1,0,.95,Z,-1)
    for a,b,c,d in((0,hp+.11,z0-.11,z0),(0,hp+.11,z1,z1+.11),(hp,hp+.11,z0-.11,z1+.11)):scat('cor',X0-.15,a,c,X0+.035,b,d,C,.01)
    scat('zer',13.12,0,.48,13.72,.018,1.32,mat('zerbino',(96,80,56),.95,1.,160),.006)
    # dietro: il corridoio di casa
    BL=mat('blu',(50,72,92),.85,.25,60);LE=legno('parq',(112,82,54),(14,1,1))
    scat('c1',6.9,-.05,0,13,0,1.8,LE,0);scat('c2',6.9,0,-.1,13-.14,HH,0,BL,0);scat('c3',6.9,0,1.8,13-.14,HH,1.9,BL,0);scat('c4',6.9,HH,-.1,13,HH+.1,1.9,SF,0);scat('c5',6.8,0,-.1,6.9,HH,1.9,BL,0)
    pannelli('w2','z',0,6.9,12.86,0,.95,Z,1);pannelli('w2','z',1.8,6.9,12.86,0,.95,Z,-1)
    pm=legno('porta',(150,98,62),(1,1,1));p=porta3d('ingresso',z1-z0,hp,pm,O);return p
def guinz(m,mm):
    P=[]
    for i in range(60):
        a=i*.33;r=.27-.10*i/60+.012*sin(a*2.3);P.append(B(15.02+r*cos(a)*.95,.016+.011*(i/60)*3+.006*sin(a*3.1),.95+r*sin(a)*1.05))
    u=P[0];P=[B(15.62,.014,.62),B(15.50,.014,.68),B(15.44,.014,.80),B(15.38,.014,.90)]+P
    a=tubo('guinz',P,.0125,m);r=tubo('mosch',[B(15.66+.045*cos(t),.016,.585+.045*sin(t)) for t in np.linspace(0,2*pi,9)[:-1]],.009,mm,True);return [a,r]
