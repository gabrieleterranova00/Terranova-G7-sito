# ritratto dei personaggi su fondo neutro
import sys;sys.argv=['x','no'];exec(open('scena1.py').read().split("if __name__=='__main__'")[0])
import sys
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.17,1)
P=[Luca(),Luca(),Giulia(),Aldo()]
for i,p in enumerate(P):p.posa(0,(i-1.5)*.62,0,0,None,[0,-1.9,0,0][i],0,0,pup=(0,0),**({'mani':{1:(.20,.10,1.0)}} if i==1 else {}))
luce('a','AREA',(3,-2,3),160,(1,.9,.78),1.5,(0,0,1));luce('b','AREA',(2,3,2),60,(.6,.75,1),2,(0,0,1));luce('c','AREA',(-3,0,3),120,(.7,.85,1),1,(0,0,1.2));scat('p',-2,-.05,-3,3,0,3,mat('pv',(70,70,72),.6),0)
c=CAMERA('c1',8.);c.rotation_mode='XYZ';c.location=(4.6,0,1.05);c.rotation_euler=(pi/2,0,pi/2);c.data.lens=50;c.data.sensor_height=24;c.data.dof.use_dof=False;S.camera=c;motore(1100,800,14,'fermo');S.render.filepath=Q_+'/ritr.jpg';bpy.ops.render.render(write_still=True)
