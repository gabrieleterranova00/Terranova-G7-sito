# Studio di ghiaccio per presentare i capi: pavimento lucido, cristalli ai lati, doppia linea di luce. Richiede bpy==5.1.2.
# Uso: python sfondi.py <uscita> [nome ...]
import bpy, sys, math, random, os
from mathutils import Vector
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
# nome: (colore della luce, forma, seme)
STUDI = {"oro": ((1.0, 0.62, 0.18), "anello", 3), "ghiaccio": ((0.25, 0.62, 1.0), "anello", 5), "neve": ((0.75, 0.88, 1.0), "arco", 8),
         "notte": ((0.16, 0.42, 1.0), "arco", 11), "sport1": ((0.35, 0.72, 1.0), "diagonale", 14), "sport2": ((0.85, 0.93, 1.0), "diagonale", 17)}
def mat(c, ruv, met=0.0, em=None, forza=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = ruv; b.inputs["Metallic"].default_value = met
    if em: b.inputs["Emission Color"].default_value = (*em, 1); b.inputs["Emission Strength"].default_value = forza
    return m
def linea(punti, r, m, chiusa=False):
    c = bpy.data.curves.new("l", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 4
    s = c.splines.new("POLY"); s.points.add(len(punti) - 1); s.use_cyclic_u = chiusa
    for p, q in zip(s.points, punti): p.co = (*q, 1)
    c.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new("l", c))
def area(pos, verso, en, col, dim, riflessa=False):
    d = bpy.data.lights.new("a", "AREA"); d.energy, d.color, d.size = en, col, dim
    o = bpy.data.objects.new("a", d); bpy.context.scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(verso) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    o.visible_glossy = riflessa
for nome in sys.argv[2:] or STUDI:
    col, forma, seme = STUDI[nome]; random.seed(seme)
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.004 + col[0] * 0.006, 0.008 + col[1] * 0.006, 0.02 + col[2] * 0.008, 1)
    bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(mat((0.012, 0.022, 0.045), 0.16, 0.5))
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 9, 0), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(mat((0.13, 0.075, 0.03) if nome == 'oro' else (0.03, 0.05, 0.09), 0.6))
    g = mat((0.35, 0.55, 0.8), 0.14, 0.6)
    for i in range(46):
        lato = random.choice((-1, 1)); x = lato * random.uniform(1.75, 4.6); y = random.uniform(-0.5, 7); h = random.uniform(0.5, 1.5) * (0.6 + abs(x) * 0.3); r = h * 0.16
        n = 6; v = [(r * math.cos(k * math.tau / n), r * math.sin(k * math.tau / n), 0) for k in range(n)]
        v += [(a * 0.72, b * 0.72, h * 0.74) for a, b, _ in v[:n]] + [(0, 0, h)]
        f = [(k, (k + 1) % n, (k + 1) % n + n, k + n) for k in range(n)] + [(k + n, (k + 1) % n + n, 2 * n) for k in range(n)]
        me = bpy.data.meshes.new("c"); me.from_pydata(v, [], f); me.materials.append(g)
        o = bpy.data.objects.new("c", me); S.collection.objects.link(o); o.location = (x, y, -0.03); o.rotation_euler = (random.uniform(-0.2, 0.2), lato * random.uniform(0, 0.4), random.uniform(0, 3))
    luce = mat((0, 0, 0), 1, em=col, forza=3.5 if nome == 'oro' else 6)
    zc, y = 2.35, 3.2
    if forma == "anello":
        for r, sp in ((1.72, 0.028), (1.58, 0.014)): linea([(r * math.cos(a * math.tau / 160), y, zc + r * math.sin(a * math.tau / 160)) for a in range(160)], sp, luce, True)
    elif forma == "arco":
        for r, sp in ((1.62, 0.028), (1.48, 0.014)):
            linea([(-r, y, 0)] + [(-r * math.cos(a * math.pi / 60), y, zc + r * math.sin(a * math.pi / 60)) for a in range(61)] + [(r, y, 0)], sp, luce)
    else:
        for d, sp in ((0, 0.03), (0.17, 0.015)):
            for b in (-1.5, 0.75): linea([(b + d - 1.0, y, 0), (b + d + 1.55, y, 5.6)], sp, luce)
    area((0, 8.0, 2.4), (0, 0, 2.2), 260, col, 2.5); area((0, 4.2, 2.6), (0, 9, 2.6), 520, col, 2.6)
    area((-3.5, -3, 5), (-2, 3, 0.6), 420, (0.62, 0.8, 1), 2.5, True); area((3.8, -2.5, 4), (2, 3, 0.6), 420, (0.62, 0.8, 1), 2.5, True)
    c = bpy.data.cameras.new("c"); c.lens = 32; co = bpy.data.objects.new("c", c); S.collection.objects.link(co); S.camera = co
    co.location = (0, -4.6, 1.75); co.rotation_euler = (Vector((0, 3.2, 1.95)) - co.location).to_track_quat("-Z", "Y").to_euler()
    S.render.engine = "CYCLES"; S.cycles.samples = int(os.environ.get('CAMPIONI', 40)); S.cycles.adaptive_threshold = 0.04; S.cycles.use_denoising = True; S.cycles.max_bounces = 4
    S.render.resolution_x, S.render.resolution_y = 1080, 1920; S.render.resolution_percentage = int(os.environ.get('SCALA', 100)); S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"
    S.render.image_settings.file_format = "PNG"; S.render.filepath = os.path.join(out, nome + ".png"); bpy.ops.render.render(write_still=True)
