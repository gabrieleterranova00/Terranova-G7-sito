# Scene 3D del promo SEVENFROST. Uso: blender -b -P scene3d.py -- <ghiaccio|lupo> <cartella> [fotogramma ...]
import bpy, sys, math, random, os
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
scena, out = args[0], args[1]
solo = [int(a) for a in args[2:]]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def mat(nome, colore, ruvido=0.3, metallo=0.0, emissione=None, forza=0.0, vetro=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colore, 1)
    b.inputs["Roughness"].default_value = ruvido
    b.inputs["Metallic"].default_value = metallo
    if vetro: b.inputs["Transmission Weight"].default_value = vetro; b.inputs["IOR"].default_value = 1.31
    if emissione:
        b.inputs["Emission Color"].default_value = (*emissione, 1); b.inputs["Emission Strength"].default_value = forza
    return m

def mondo(basso, alto, orizzonte=(0.09, 0.30, 0.55)):
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    tc = n.new("ShaderNodeTexCoord"); sep = n.new("ShaderNodeSeparateXYZ"); r = n.new("ShaderNodeValToRGB")
    l.new(tc.outputs["Generated"], sep.inputs[0]); l.new(sep.outputs["Z"], r.inputs[0])
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.0, (*basso, 1); e[1].position, e[1].color = 0.55, (*alto, 1)
    h = r.color_ramp.elements.new(0.09); h.color = (*orizzonte, 1)
    l.new(r.outputs[0], n["Background"].inputs[0])

def luce(tipo, pos, energia, colore, dim=2.0):
    d = bpy.data.lights.new("l", tipo); d.energy = energia; d.color = colore
    if tipo == "AREA": d.size = dim
    o = bpy.data.objects.new("l", d); S.collection.objects.link(o); o.location = pos
    o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    return o

def cristallo(h, r, lati=6):
    v = [(r * math.cos(a), r * math.sin(a), 0) for a in [i * 2 * math.pi / lati for i in range(lati)]]
    v += [(x * 0.72, y * 0.72, h * 0.72) for x, y, _ in v[:lati]] + [(0, 0, h)]
    f = [(i, (i + 1) % lati, (i + 1) % lati + lati, i + lati) for i in range(lati)]
    f += [(i + lati, (i + 1) % lati + lati, 2 * lati) for i in range(lati)]
    me = bpy.data.meshes.new("c"); me.from_pydata(v, [], f); return me

def oggetto(me, m, pos=(0, 0, 0), rot=(0, 0, 0)):
    if not me.materials: me.materials.append(m)
    o = bpy.data.objects.new("o", me); S.collection.objects.link(o); o.location = pos; o.rotation_euler = rot
    return o

cam = bpy.data.cameras.new("cam"); camo = bpy.data.objects.new("cam", cam); S.collection.objects.link(camo); S.camera = camo
def guarda(pos, verso):
    camo.location = pos
    camo.rotation_euler = (Vector(verso) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()

neve_mesh = None
def neve(n, box):
    m = mat("neve", (0.8, 0.9, 1), 0.5, emissione=(0.7, 0.85, 1), forza=1.6)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); base = bpy.context.object; me = base.data
    bpy.data.objects.remove(base); me.materials.append(m)
    fiocchi = []
    for _ in range(n):
        p = [random.uniform(*box[i]) for i in range(3)]
        o = oggetto(me, m, p); s = random.uniform(0.006, 0.022); o.scale = (s, s, s); fiocchi.append((o, p, random.uniform(0.3, 1.0)))
    return fiocchi

if scena == "ghiaccio":
    FRAMES = 120
    mondo((0.002, 0.008, 0.02), (0.001, 0.003, 0.012))
    suolo = mat("suolo", (0.015, 0.05, 0.11), 0.12, 0.6)
    bpy.ops.mesh.primitive_plane_add(size=300); bpy.context.object.data.materials.append(suolo)
    mats = [mat("g%d" % i, c, 0.16, 0.55) for i, c in enumerate([(0.30, 0.55, 0.85), (0.12, 0.30, 0.62), (0.65, 0.80, 0.95)])]
    glow = mat("vena", (0.1, 0.4, 0.8), 0.3, emissione=(0.15, 0.55, 1.0), forza=5)
    forme = [cristallo(1, 0.2) for _ in range(3)]
    for f, m in zip(forme, mats): f.materials.append(m)
    lume = cristallo(1, 0.16); lume.materials.append(glow)
    for i in range(260):
        lato = random.choice((-1, 1))
        x = lato * (random.uniform(1.5, 3.0) if i % 3 else random.uniform(3, 14)); y = random.uniform(-4, 48)
        h = random.uniform(0.5, 2.0) * (1 + abs(x) * 0.34)
        o = oggetto(lume if i % 11 == 0 else random.choice(forme), None, (x, y, -0.05), (random.uniform(-0.3, 0.3), lato * random.uniform(-0.1, 0.5), random.uniform(0, 3)))
        o.scale = (h * 0.55, h * 0.55, h)
    fiocchi = neve(650, ((-6, 6), (-6, 36), (0, 8)))
    luce("SUN", (4, -3, 6), 2.2, (0.65, 0.8, 1.0))
    luce("AREA", (0, 42, 3), 2600, (0.25, 0.6, 1.0), 9)
    luce("AREA", (-4, 2, 5), 180, (0.55, 0.45, 1.0), 3)
    cam.lens = 24
    def anima(f):
        t = f / (FRAMES - 1); e = t * t * (3 - 2 * t)
        y = -7 + 17 * e
        guarda((math.sin(t * 2.6) * 0.35, y, 1.35 + 0.9 * e), (0, y + 9, 2.0 + 1.4 * e))
        for o, p, v in fiocchi: o.location = (p[0] + math.sin(f / 22 + p[2]) * 0.15, p[1], (p[2] - f / 30 * v) % 8)
else:
    FRAMES = 105
    mondo((0.001, 0.004, 0.012), (0.0005, 0.001, 0.006), (0.012, 0.045, 0.10))
    bpy.ops.import_curve.svg(filepath=os.path.join(ROOT, "public/assets/img/logo/lupo.svg"))
    curve = [o for o in bpy.data.objects if o.type == "CURVE"]
    pts = [o.matrix_world @ Vector(c) for o in curve for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
    centro, k = (lo + hi) / 2, 3.1 / max(hi.x - lo.x, hi.y - lo.y)
    perno = bpy.data.objects.new("perno", None); S.collection.objects.link(perno)
    argento = mat("argento", (0.72, 0.84, 0.95), 0.2, 1.0)
    for i, o in enumerate(curve):
        o.data.materials.clear(); o.data.materials.append(argento)
        o.data.extrude = (hi.x - lo.x) * 0.05 * (1 + i * 0.02); o.data.bevel_depth = (hi.x - lo.x) * 0.006; o.data.bevel_resolution = 2
        o.location = (o.location - centro) * k; o.scale = o.scale * k
        o.parent = perno
    perno.rotation_euler = (math.pi / 2, 0, 0)
    schegge = []
    ghiaccio = mat("sch", (0.35, 0.65, 1.0), 0.08, 0.7, emissione=(0.1, 0.35, 0.9), forza=0.6)
    base = cristallo(1, 0.22); base.materials.append(ghiaccio)
    for i in range(70):
        a = random.uniform(0, 6.28); r = random.uniform(2.1, 4.6)
        o = oggetto(base, None, rot=(random.uniform(0, 6), random.uniform(0, 6), 0)); s = random.uniform(0.07, 0.3); o.scale = (s * 0.6, s * 0.6, s)
        schegge.append((o, a, r, random.uniform(-3.6, 3.6), random.uniform(0.15, 0.5)))
    fiocchi = neve(420, ((-5, 5), (-3, 6), (-5, 5)))
    luce("AREA", (-4, -5, 3), 420, (0.85, 0.93, 1.0), 3)
    luce("AREA", (4.5, -2, -1), 320, (0.2, 0.55, 1.0), 2)
    luce("AREA", (0, 4, 3), 600, (0.35, 0.6, 1.0), 3)
    luce("AREA", (0, -6, -4), 120, (0.5, 0.45, 1.0), 6)
    cam.lens = 55
    def anima(f):
        t = f / (FRAMES - 1); e = 1 - (1 - min(1, t / 0.62)) ** 3
        perno.rotation_euler = (math.pi / 2, 0, (1 - e) * 2.9 + math.sin(t * 3) * 0.1)
        guarda((0, -13 + 2.6 * e + t * 0.4, 0), (0, 0, 0))
        for o, a, r, z, v in schegge:
            aa = a + t * v * 2; rr = r * (1.7 - 0.7 * e)
            o.location = (math.cos(aa) * rr, math.sin(aa) * rr * 0.6 + 1.2, z + math.sin(f / 18 + a) * 0.15); o.rotation_euler.z = aa * 2
        for o, p, v in fiocchi: o.location = (p[0], p[1], (p[2] - f / 30 * v + 5) % 10 - 5)

S.render.engine = "CYCLES"
S.cycles.samples = 20
S.cycles.adaptive_threshold = 0.04
S.cycles.sample_clamp_indirect = 4
S.cycles.use_denoising = False
S.cycles.max_bounces = 4
S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = 720, 1280
S.view_settings.view_transform = "Filmic"
S.view_settings.look = "Medium High Contrast"
S.render.image_settings.file_format = "PNG"
os.makedirs(out, exist_ok=True)
for f in solo or range(FRAMES):
    anima(f)
    S.render.filepath = os.path.join(out, "%04d.png" % f)
    if solo or not os.path.exists(S.render.filepath):
        bpy.ops.render.render(write_still=True)
