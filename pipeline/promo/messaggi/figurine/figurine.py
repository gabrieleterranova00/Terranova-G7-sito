# figurine.py nome,nome -> ../h1/fig/nome.png : personaggi 3D su fondo trasparente, in metri attorno all'origine a terra
import sys,json;A_=sys.argv[-1].split(',');sys.argv=['x','no'];exec(open('scena1.py').read().split("if __name__=='__main__'")[0])
Lu,Gi=Luca(),Giulia();Ot=Otto()
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.20,1)
c=CAMERA('c1',8.);c.rotation_mode='XYZ';c.data.dof.use_dof=False;S.camera=c
luce('a','AREA',(2.6,-2.0,2.5),110,(1,.90,.78),.9,(0,0,1));luce('b','AREA',(-1.6,1.5,2.1),95,(.55,.72,1),.7,(0,0,1.1));luce('c','AREA',(2.4,2.2,1.0),14,(.7,.82,1),1.4,(0,0,1))
tel=scat('telf',0,0,0,.012,.24,.13,mat('scocca',(20,22,30),.3,coat=.5),.01)
def solo(*P):
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE'):o.hide_render=True
    for p in P:vis(p.r if hasattr(p,'r') else p,True)
BOC={'0':(0,0,-.55),'1':(.25,.1,-.5),'2':(.6,.3,-.5),'3':(.95,.1,-.45),'4':(.6,-.8,-.5)}
def foto(n,cw,ch,cy,dist=3.2,alt=1.25):
    """inquadra un riquadro cw x ch metri centrato all'altezza cy"""
    import mathutils;c.location=(dist,0,alt);d=mathutils.Vector((-dist,0,0));c.rotation_euler=(pi/2,0,pi/2);c.data.sensor_fit='VERTICAL';c.data.lens=24*dist/ch;c.data.shift_y=(cy-alt)/max(cw,ch);px=int(760);motore(int(px*cw/ch*1.3)//2*2,int(px*1.3)//2*2,14,'fermo');S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.exposure=.35;S.render.filepath=Q_+'/../h1/fig/%s.png'%n;bpy.ops.render.render(write_still=True);json.dump([cw,ch,cy],open(Q_+'/../h1/fig/%s.json'%n,'w'));print('FATTA',n,flush=True)
for n in A_:
    k=n.split('_')
    if k[0]=='seduto':      # seduto_b<bocca>_<giu|su>
        solo(Lu);su=k[2]=='su';Lu.posa(0,0,0,0,None,0,.07,0,sed=1,mani={1:(.26,.075,.83),-1:(.26,-.075,.83)},testa=.04 if su else .20,pup=(0,.002 if su else -.018),parla=BOC[k[1]]);Lu.r.location[2]=-.02;vis([tel],True);tel.location=(.285,-.065,.835);tel.rotation_euler=(0,-.55,0);foto(n,1.05,2.05,.70)
    if k[0]=='dietro':solo(Lu);Lu.posa(0,0,float(k[1])*pi/4,0,None,pi,0,0);foto(n,1.1,2.05,.93)
    if k[0]=='dolore':solo(Lu);Lu.posa(0,0,0,0,None,pi,.10,0,mani={1:(.20,-.07,1.02),-1:(.24,.05,.97)},testa=.10);foto(n,1.1,2.05,.93)
    if k[0]=='giulia':solo(Gi);Gi.posa(0,0,0,0,None,0,.02,-.45,mani={1:(.185,-.085,.985),-1:(.215,.085,.955)},testa=.22,pup=(-.020,-.022),parla=BOC[k[1]],chiusi=.35);foto(n,1.1,2.05,.93)
    if k[0]=='otto':solo(Ot);ap=float(k[1])/10;Ot.posa(0,0,0,0,0,apri=ap,rab=float(k[2]));[setattr(o,'hide_render',ap<.08) for o in Ot.den+[Ot.ling,Ot.gola]];foto(n,1.0,1.15,.50,alt=.8)
