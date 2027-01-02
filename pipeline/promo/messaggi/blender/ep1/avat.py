import sys;sys.argv=['x','no'];exec(open('scena1.py').read().split("if __name__=='__main__'")[0])
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.16,.55,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
p=Luca();p.posa(0,0,0,0,None,0,0,0);h=p.testa.matrix_world;bpy.context.view_layer.update();z=p.testa.matrix_world.translation.z
luce('a','AREA',(2,-1.2,z+.9),45,(1,.92,.82),.8,(0,0,z));luce('b','AREA',(-1.2,1.2,z+.6),40,(.6,.8,1),.6,(0,0,z))
c=CAMERA('c1',8.);c.rotation_mode='XYZ';c.location=(2.6,0,z+.035);c.rotation_euler=(pi/2,0,pi/2);c.data.lens=88;c.data.dof.use_dof=False;S.camera=c;motore(512,512,40,'fermo');S.render.image_settings.file_format='PNG';S.render.filepath=Q_+'/avatar.png';bpy.ops.render.render(write_still=True)
