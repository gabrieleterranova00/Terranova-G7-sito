# Toglie la grana dai fotogrammi 3D con OpenImageDenoise. Richiede: pip install bpy==5.1.2 (Python 3.13)
# Uso: python pulisci3d.py <cartella originale> <cartella pulita> [nomi dei fotogrammi ...]
import bpy, os, sys
src, dst = sys.argv[1], sys.argv[2]
nomi = sys.argv[3:] or sorted(os.listdir(src))
os.makedirs(dst, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 720, 1280, 100
S.view_settings.view_transform = "Standard"; S.render.image_settings.file_format = "PNG"
S.camera = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(S.camera)
t = bpy.data.node_groups.new("c", "CompositorNodeTree"); S.compositing_node_group = t; S.render.use_compositing = True
t.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
i, d, o = t.nodes.new("CompositorNodeImage"), t.nodes.new("CompositorNodeDenoise"), t.nodes.new("NodeGroupOutput")
d.inputs["HDR"].default_value = False
t.links.new(i.outputs["Image"], d.inputs["Image"]); t.links.new(d.outputs["Image"], o.inputs[0])
for n in nomi:
    im = bpy.data.images.load(os.path.join(src, n)); i.image = im
    S.render.filepath = os.path.join(dst, n)
    bpy.ops.render.render(write_still=True)
    bpy.data.images.remove(im)
