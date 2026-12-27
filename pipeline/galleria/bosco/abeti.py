# Abeti innevati per il bosco fuori dal padiglione. Uso: python abeti.py <seme> <campioni> <lato>; crea bosco/abete<seme>.png
import bpy, sys, os, math, random
from mathutils import Vector, Matrix
QUI = os.path.dirname(os.path.abspath(__file__)); SEME, SPP, LATO = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); R = random.Random(SEME * 7 + 3)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(n, col, ruv=.8, neve=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = ruv
    if neve:   # la neve si posa dove la superficie guarda in su
        g = N.new("ShaderNodeNewGeometry"); s = N.new("ShaderNodeSeparateXYZ"); r = N.new("ShaderNodeMapRange"); x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; a = N.new("ShaderNodeMath"); a.operation = "ABSOLUTE"
        L.new(g.outputs["Normal"], s.inputs[0]); L.new(s.outputs[2], a.inputs[0]); L.new(a.outputs[0], r.inputs[0]); r.inputs[1].default_value = .55; r.inputs[2].default_value = .98; r.inputs[4].default_value = neve; L.new(r.outputs[0], x.inputs[0]); x.inputs[6].default_value = (*col, 1); x.inputs[7].default_value = (.80, .86, .93, 1); L.new(x.outputs[2], b.inputs["Base Color"])
    return m
AGO, NEVE, TRONCO = mat("ago", (.016, .032, .029), .75, .30), mat("neve", (.82, .88, .95), .9), mat("tronco", (.03, .024, .022))
def ramo(k):
    """un ramo lungo 1: stelo, rametti ai lati, aghi, cuscini di neve sopra"""
    r = random.Random(k); V, F, VN, FN = [], [], [], []
    def ago(p, d, l, w):
        s = d.cross(Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1)))).normalized() * w; i = len(V); V.extend([p - s, p + s, p + d * l]); F.append((i, i + 1, i + 2))
    def stelo(p, d, l, passo, la, cade):
        n = int(l / passo)
        for i in range(n):
            t = i / n; q = p + d * (t * l) - Vector((0, 0, cade * t * t * l)); ff = 1 - .55 * t
            for _ in range(7):
                a = r.uniform(0, 6.283); lat = Vector((-d.y, d.x, 0)); su = Vector((0, 0, 1)); dd = (d * .75 + lat * math.cos(a) + su * math.sin(a) * .55).normalized(); ago(q, dd, la * ff * r.uniform(.7, 1.2), .0036)
        return
    d0 = Vector((1, 0, 0)); stelo(Vector((0, 0, 0)), d0, 1, .012, .060, .20)
    for i in range(15):
        t = .10 + i * .058
        for s in (-1, 1):
            a = s * math.radians(r.uniform(42, 58)); d = Vector((math.cos(a), math.sin(a), r.uniform(-.10, .02))).normalized(); l = .46 * (1 - t) ** .75 * r.uniform(.8, 1.15) + .05; p = Vector((t, 0, -.20 * t * t)); stelo(p, d, l, .013, .050, .24)
            for j in range(max(1, int(l / .055))):     # neve sui rametti
                u = (j + r.uniform(.2, .8)) / max(1, int(l / .055)); q = p + d * (u * l) - Vector((0, 0, .24 * u * u * l)) + Vector((0, 0, .016)); VN.append((q, r.uniform(.020, .040) * (1.1 - .4 * u), d)) if r.random() < .34 else None
    for i in range(18): t = i / 18; VN.append((Vector((t, r.uniform(-.01, .01), -.20 * t * t + .02)), r.uniform(.026, .044) * (1.1 - .5 * t), d0))
    me = bpy.data.meshes.new("ramo"); me.from_pydata(V, [], F); me.materials.append(AGO); import bmesh; bm = bmesh.new()
    for q, s, d in VN:
        M = Matrix.Translation(q) @ Vector((1, 0, 0)).rotation_difference(d).to_matrix().to_4x4() @ Matrix.Diagonal((s * 1.7, s, s * .55, 1)); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=M)
    for v in bm.verts: v.co += Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * .0035
    ne = bpy.data.meshes.new("neve"); bm.to_mesh(ne); ne.materials.append(NEVE); [setattr(p, "use_smooth", True) for p in ne.polygons]; return me, ne
RAMI = [ramo(SEME * 100 + i) for i in range(5)]
H = 10.0; largo = R.uniform(2.15, 2.75); z = .55; giro = 0
c = bpy.data.meshes.new("t"); 
import bmesh; bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=10, radius1=.17, radius2=.01, depth=H, matrix=Matrix.Translation((0, 0, H / 2))); bm.to_mesh(c); c.materials.append(TRONCO); sc.collection.objects.link(bpy.data.objects.new("t", c))
while z < H - .12:
    t = z / H; lun = largo * (1 - t) ** .92 * (.80 + .20 * min(1, t * 8)) + .16; n = max(5, int(6.5 * (1 - t) + 4))
    for i in range(n):
        a = giro + i * 6.2832 / n + R.uniform(-.2, .2); l = lun * R.uniform(.62, 1.18); giu = math.radians(R.uniform(2, 16) + 16 * (1 - t) - 26 * t); me, ne = R.choice(RAMI); M = Matrix.Translation((0, 0, z + R.uniform(-.07, .07))) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(giu, 4, "Y") @ Matrix.Rotation(R.uniform(-.25, .25), 4, "X") @ Matrix.Diagonal((l, l * 1.05, l, 1))
        for q in (me, ne): o = bpy.data.objects.new("r", q); o.matrix_world = M; sc.collection.objects.link(o)
    giro += 2.4; z += .33 * (1 - .62 * t) * R.uniform(.8, 1.25)
# luna da dietro in alto, chiarore freddo del padiglione dal davanti in basso
def luce(e, rot, col, ang): l = bpy.data.lights.new("l", "SUN"); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new("l", l); o.rotation_euler = [math.radians(v) for v in rot]; sc.collection.objects.link(o)
luce(1.5, (-38, 24, 0), (.62, .80, 1), .12); luce(.42, (78, 0, 14), (.60, .80, 1), .5)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.30, .52, .95, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .16
cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = H * 1.03; co = bpy.data.objects.new("c", cd); co.location = (0, -40, H / 2); co.rotation_euler = (math.radians(90), 0, 0); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SPP; sc.cycles.max_bounces = 3; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = LATO // 2, LATO; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.color_depth = "16"; sc.view_settings.view_transform = "Standard"; sc.render.filepath = f"{QUI}/abete{SEME}.png"; bpy.ops.render.render(write_still=True)
