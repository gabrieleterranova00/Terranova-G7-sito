# Set 3D del video «immersivo» (30 fps). Uso, con bpy 5.1 (pip install bpy==5.1.2):
#   python immersivo3d.py <scena> <uscita> <cartella mh di figura.py> <cartella loghi> [fotogramma ...]
# Scene lunghe: scuola volto quaderno caso g7 linee lupo occhi frost
# Scene del video corto (senza figure, con i capi e i ricami veri): filo aula tshirt g7b polo oro due lupo2 filolupo frost2 ghiaccio finale
#   <cartella loghi> deve contenere anche ricamo-g7.png, ricamo-lupo.png, lupo-filo.png; i capi stanno in CAPI=<cartella con tshirt maglione polo g7oro spalle .png>
import sys, os, math, random, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figura import *
from PIL import Image, ImageDraw

scena, out, MH, LOGHI = sys.argv[1:5]; solo = [int(a) for a in sys.argv[5:]]
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")); SVG = os.path.join(ROOT, "public/assets/img/logo/")
DUR = dict(scuola=2.9, volto=2.1, quaderno=3.1, caso=2.5, g7=7.9, linee=4.2, lupo=6.5, occhi=3.6, frost=6.1,
    **{k: v / 30 for k, v in dict(filo=102, aula=138, tshirt=65, g7b=156, polo=37, due=102, lupo2=83, filolupo=49, oro=42, frost2=71, ghiaccio=87, finale=174).items()})
CORTO = scena in ("filo", "aula", "tshirt", "g7b", "polo", "oro", "due", "lupo2", "filolupo", "frost2", "ghiaccio", "finale")
FRAMES = round(DUR[scena] * 30); random.seed(7); os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
GHIACCIO, BLU, ORO, AVORIO = (0.10, 0.42, 0.90), (0.010, 0.022, 0.060), (0.95, 0.55, 0.12), (0.85, 0.83, 0.78)
morbido = lambda t: t * t * (3 - 2 * t); fra = lambda t, a, b: max(0.0, min(1.0, (t - a) / (b - a))); esce = lambda t: 1 - (1 - t) ** 3
mix = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))

def mat(nome, colore, ruvido=0.7, metallo=0.0, forza=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colore, 1); b.inputs["Roughness"].default_value = ruvido; b.inputs["Metallic"].default_value = metallo
    b.inputs["Emission Color"].default_value = (*colore, 1); b.inputs["Emission Strength"].default_value = forza
    return m
accendi = lambda m, f: setattr(m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"], "default_value", f)
def metti(me, m=None, pos=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1)):
    if m and not me.materials: me.materials.append(m)
    o = bpy.data.objects.new(me.name, me); C.objects.link(o); o.location, o.rotation_euler, o.scale = pos, rot, sc; return o
def cubo(m, pos, dim, rot=(0, 0, 0)):
    x, y, z = (d / 2 for d in dim); me = bpy.data.meshes.new("cubo")
    me.from_pydata([(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    return metti(me, m, pos, rot)
def parete(m, o, u, v, nu, nv, onda):
    """Parete sfaccettata: griglia di triangoli con i vertici mossi."""
    o, u, v = map(Vector, (o, u, v)); n = u.cross(v).normalized(); p, f = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            b = i in (0, nu) or j in (0, nv); a = 0 if b else 0.32
            p.append(o + u * ((i + random.uniform(-a, a)) / nu) + v * ((j + random.uniform(-a, a)) / nv) + n * (0 if b else random.uniform(-onda, onda)))
    W = nu + 1
    for j in range(nv):
        for i in range(nu):
            a, b, c, d = j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i
            f += [(a, b, c), (a, c, d)] if random.random() < .5 else [(a, b, d), (b, c, d)]
    me = bpy.data.meshes.new("parete"); me.from_pydata(p, [], f); return metti(me, m)
def tubo(m, punti, r, pos=(0, 0, 0), rot=(0, 0, 0), lati=3):
    c = bpy.data.curves.new("tubo", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = lati; c.use_fill_caps = True
    s = c.splines.new("POLY"); s.points.add(len(punti) - 1)
    for q, p in zip(s.points, punti): q.co = (*p, 1)
    return metti(c, m, pos, rot)
def luce(tipo, pos, verso, energia, colore=(1, 1, 1), dim=2.0):
    d = bpy.data.lights.new("l", tipo); d.energy = energia; d.color = colore
    if tipo == "AREA": d.size = dim
    if tipo == "SPOT": d.spot_size = math.radians(dim); d.spot_blend = 0.6; d.shadow_soft_size = 0.25
    if tipo == "SUN": d.angle = 0.05
    o = metti(d, None, pos); o.rotation_euler = (Vector(verso) - Vector(pos)).to_track_quat("-Z", "Y").to_euler(); return o
def cielo(colore, forza=1.0):
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (*colore, 1); b.inputs[1].default_value = forza
cam = bpy.data.cameras.new("cam"); camo = metti(cam); S.camera = camo
def guarda(pos, verso, lente=None, fuoco=None, giro=0.0):
    camo.location = pos; camo.rotation_euler = ((Vector(verso) - Vector(pos)).to_track_quat("-Z", "Y") @ Matrix.Rotation(math.radians(giro), 3, "Z").to_quaternion()).to_euler()
    if lente: cam.lens = lente
    if fuoco: cam.dof.use_dof = True; cam.dof.focus_distance = fuoco[0]; cam.dof.aperture_fstop = fuoco[1]
def figura_nera(m, immagine, pos, rot, largo, alto=None, forza=0.0):
    """Immagine con trasparenza su un piano."""
    im = bpy.data.images.load(immagine, check_existing=True); a = alto or largo * im.size[1] / im.size[0]; me = bpy.data.meshes.new("foto")
    me.from_pydata([(-largo / 2, -a / 2, 0), (largo / 2, -a / 2, 0), (largo / 2, a / 2, 0), (-largo / 2, a / 2, 0)], [], [(0, 1, 2, 3)]); l = me.uv_layers.new()
    for k, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): l.data[k].uv = c
    m = bpy.data.materials.new("foto"); m.use_nodes = True; n, k = m.node_tree.nodes, m.node_tree.links; b, x = n["Principled BSDF"], n.new("ShaderNodeTexImage"); x.image = im
    k.new(x.outputs["Color"], b.inputs["Base Color"]); k.new(x.outputs["Alpha"], b.inputs["Alpha"])
    if forza: k.new(x.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = forza
    return metti(me, m, pos, rot)
def gira(oggetti, perno, asse, gradi):
    p = Matrix.Translation(Vector(perno)); m = p @ Matrix.Rotation(math.radians(gradi), 4, asse) @ p.inverted()
    for o in oggetti: o.matrix_world = m

# G7 elegante: la G è un tratto unico; il 7 si interrompe dove incontra la G (distanza 9,2 come nel marchio)
def arco(x0, y0, rx, ry, grande, verso, x1, y1, n):
    a, b = (x0 - x1) / 2, (y0 - y1) / 2; l = a * a / rx / rx + b * b / ry / ry
    if l > 1: rx, ry = rx * l ** .5, ry * l ** .5
    q = max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a)) ** .5 * (-1 if grande == verso else 1)
    cx, cy = q * rx * b / ry, -q * ry * a / rx; t0 = math.atan2((b - cy) / ry, (a - cx) / rx); t1 = math.atan2((-b - cy) / ry, (-a - cx) / rx); d = t1 - t0
    if verso and d < 0: d += 2 * math.pi
    if not verso and d > 0: d -= 2 * math.pi
    return [(cx + (x0 + x1) / 2 + rx * math.cos(t0 + d * i / n), cy + (y0 + y1) / 2 + ry * math.sin(t0 + d * i / n)) for i in range(n + 1)]
ARCO = arco(147.5, 73.7, 62, 69, 1, 0, 100, 187, 70) + arco(100, 187, 59, 44, 0, 0, 159, 143, 24)[1:] + [(159, 128)]
BARRA = [(165, 128), (124, 128)]
def pezzi7():
    P = [(127.5 - 54.5 * i / 200, 24 + 184 * i / 200) for i in range(201)]; G = ARCO + [(165 - i, 128) for i in range(42)]
    vis = [min(math.dist(p, g) for g in G) > 9.2 for p in P]; r, i = [], 0
    while i < 201:
        j = i
        while j + 1 < 201 and vis[j + 1] == vis[i]: j += 1
        r.append((vis[i], [P[max(0, i - 1)], P[j]])); i = j + 1
    return r
K = lambda p, k: ((p[0] - 97.4) * k, 0, (116 - p[1]) * k)
def g7_tubi(mg, ms, k, pos, piatto=False):
    L = lambda pp: [((-x, -z, 0) if piatto else (x, y, z)) for x, y, z in (K(p, k) for p in pp)]
    g = [tubo(mg, L(ARCO), 3.95 * k, pos), tubo(mg, L(BARRA), 3.95 * k, pos)]
    s = [tubo(ms, L([(54, 27.5), (131, 27.5)]), 3.5 * k, pos), tubo(ms, L([(57.5, 27.5), (57.5, 40)]), 3.5 * k, pos)]; coperti = []
    for v, pp in pezzi7():
        o = tubo(ms, L(pp), 3.4 * k, pos); s.append(o)
        if not v: coperti.append(o)
    return g, s, coperti

def cristallo(r, lati=6):
    v = [(r * math.cos(i * 2 * math.pi / lati), r * math.sin(i * 2 * math.pi / lati), 0) for i in range(lati)]; v += [(x * .72, y * .72, .72) for x, y, _ in v] + [(0, 0, 1)]
    f = [(i, (i + 1) % lati, (i + 1) % lati + lati, i + lati) for i in range(lati)] + [(i + lati, (i + 1) % lati + lati, 2 * lati) for i in range(lati)]
    me = bpy.data.meshes.new("cr"); me.from_pydata(v, [], f); return me
def neve(n, box, forza=1.2, grana=1.0):
    me = bpy.data.meshes.new("neve"); a = 1; me.from_pydata([(a, 0, 0), (-a, 0, 0), (0, a, 0), (0, -a, 0), (0, 0, a), (0, 0, -a)], [], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]); me.materials.append(mat("neve", (.7, .85, 1), .5, 0, forza)); r = []
    for _ in range(n):
        p = [random.uniform(*b) for b in box]; s = random.uniform(.008, .024) * grana; r.append((metti(me, None, p, (0, 0, 0), (s, s, s)), p, random.uniform(.4, 1.0)))
    def cade(t):
        h = box[2][1] - box[2][0]
        for o, p, v in r: o.location = (p[0] + math.sin(t * 1.4 + p[2]) * .18, p[1], box[2][0] + (p[2] - box[2][0] - t * v) % h)
    return cade

VESTITI = lambda maglia=(.013, .013, .016), pant=(.018, .030, .070): dict(pelle=mat("pelle", (.60, .38, .27), .75), capelli=mat("capelli", (.030, .018, .012), .8), maglia=mat("maglia", maglia, .85), pantaloni=mat("pant", pant, .9), scarpe=mat("scarpe", (.75, .76, .80), .6))
BRACCIA = {"upperarm01.L": [("Y", 40)], "upperarm01.R": [("Y", -40)], "lowerarm01.L": [("Y", 8)], "lowerarm01.R": [("Y", -8)]}

def aula():
    muro, pav, legno, ferro = mat("muro", (.028, .045, .095), .8), mat("pav", (.055, .070, .110), .35), mat("legno", (.42, .47, .55), .5), mat("ferro", (.02, .025, .04), .4, .6)
    parete(pav, (-4, -5, 0), (8, 0, 0), (0, 13, 0), 9, 14, .004); parete(muro, (-4, -5, 0), (0, 0, 3.7), (8, 0, 0), 5, 9, .07); parete(muro, (4, -5, 0), (0, 0, 3.7), (0, 13, 0), 5, 13, .10)
    parete(muro, (-4, -5, 3.7), (0, 13, 0), (8, 0, 0), 12, 8, .12); parete(muro, (-4, 8, 0), (8, 0, 0), (0, 0, 3.7), 8, 5, .07)
    vetro = mat("vetro", (.50, .72, 1.0), .5, 0, 2.2)
    cubo(muro, (-4.05, 1.5, .5), (.12, 13, 1.0)); cubo(muro, (-4.05, 1.5, 3.45), (.12, 13, .5))
    for y in (-3.4, -.6, 2.2, 5.0): cubo(vetro, (-4.12, y, 2.1), (.02, 2.3, 2.3)); cubo(ferro, (-4.0, y, 2.1), (.06, .05, 2.3)); cubo(ferro, (-4.0, y, 2.1), (.06, 2.3, .05)); cubo(muro, (-4.02, y + 1.4, 2.1), (.18, .5, 2.4)); luce("AREA", (-3.8, y, 2.2), (0, y - .3, .6), 60, (.62, .80, 1), 2.0)
    led = mat("led", GHIACCIO, .5, 0, 7)
    for x in (-1.9, 1.9): cubo(led, (x, 1.5, 3.5), (.06, 12, .03))
    cubo(ferro, (0, -4.86, 1.75), (4.7, .06, 1.75)); cubo(mat("lavagna", (.012, .030, .045), .55), (0, -4.82, 1.75), (4.5, .06, 1.58)); luce("AREA", (0, -3.6, 3.3), (0, -4.9, 1.6), 35, (.8, .9, 1), 2)
    gesso = mat("gesso", (.8, .88, .95), .9, 0, .9); font = bpy.data.fonts.load(os.environ.get("GESSO", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
    t = bpy.data.curves.new("scritta", "FONT"); t.body = "G + 7 = ?"; t.font = font; t.size = .85; t.align_x = "CENTER"; t.align_y = "CENTER"; metti(t, gesso, (0, -4.78, 1.78), (math.pi / 2, 0, math.pi))
    def banco(x, y, sedia=True):
        cubo(legno, (x, y - .42, .74), (1.05, .52, .035))
        for a in (-.48, .48):
            for b in (-.64, -.20): cubo(ferro, (x + a, y + b, .36), (.03, .03, .74))
        cubo(legno, (x, y + .08, .43), (.42, .40, .03)); cubo(legno, (x, y + .29, .78), (.42, .025, .24), (-.12, 0, 0))
        for a in (-.18, .18):
            cubo(ferro, (x + a, y - .10, .21), (.025, .025, .43)); cubo(ferro, (x + a, y + .28, .44), (.025, .025, .86))
    for x in (-2.3, 0, 2.3):
        for y in (-2.1, 0, 2.1, 4.2):
            if not (x == 0 and y > 0): banco(x, y)
    cubo(mat("zaino", (.10, .36, .72), .8), (.62, .12, .22), (.30, .18, .42), (0, .12, .3))
    carta = mat("carta", (.82, .84, .86), .9); cubo(carta, (-.115, -.42, .765), (.225, .31, .012), (0, .02, 0)); cubo(carta, (.115, -.42, .765), (.225, .31, .012), (0, -.02, 0))
    riga = mat("riga", (.35, .60, .85), .9)
    for x in (-.115, .115):
        for i in range(13): cubo(riga, (x, -.55 + i * .0215, .7722), (.21, .0012, .0006))
    luce("SPOT", (.7, .9, 3.4), (0, -.25, .8), 210, (1, .95, .88), 46); luce("AREA", (2.6, 2.6, 2.9), (0, 0, 1), 50, (.35, .55, 1), 2)
SEDUTO = {"upperleg01.L": [("X", -82)], "upperleg01.R": [("X", -82)], "lowerleg01.L": [("X", 84)], "lowerleg01.R": [("X", 84)], "spine03": [("X", 12)], "spine01": [("X", 8)], "neck01": [("X", 10)],
    "upperarm01.L": [("Y", 30), ("X", -30)], "upperarm01.R": [("Y", -30), ("X", -30)], "lowerarm01.L": [("X", -52), ("Z", -28)], "lowerarm01.R": [("X", -52), ("Z", 28)]}
def studente():
    F = Figura(MH); v = F.posa(SEDUTO, (0, .10, -.45)); o = veste(F, v, VESTITI()); n = np.array(F.M["head"]) @ np.r_[F.ossa["head"][1], 1]
    d = decalco(o["maglia"], os.path.join(LOGHI, "g7-filo.png"), .046, np.array(F.M["spine01"])[:3] @ np.array([.085, -.4, 1.335, 1]), (0, 1, -.25), (0, .25, 1))
    print("polso", [round(float(x), 3) for x in (np.array(F.M["wrist.L"]) @ np.r_[F.ossa["wrist.L"][1], 1])[:3]]); return [o["testa"], o["capelli"], o["ciuffo"]], n[:3]

if scena == "scuola":
    aula(); T, n = studente(); cielo((.02, .035, .07), .6)
    def anima(t):
        e = morbido(t); guarda(mix((1.25, 6.9, 2.35), (.62, 1.75, 1.72), e), mix((0, -2.5, 1.35), (0, -1.6, 1.02), e), 24 + 4 * e); gira(T, n, "X", 9 + 2 * math.sin(t * 5))
elif scena == "volto":
    aula(); T, n = studente(); cielo((.02, .035, .07), .6); luce("AREA", (1.6, -2.2, 1.9), (0, -.1, 1.2), 26, (.75, .87, 1), 1.2)
    def anima(t):
        e = esce(t); a = math.radians(-34 + 46 * morbido(t)); r = 1.75 - .38 * e; p = (math.sin(a) * r, -.12 - math.cos(a) * r, 1.10 + .10 * e); guarda(p, (0, -.10, 1.13), 38, (r, 2.8)); gira(T, n, "X", 20 - 30 * morbido(fra(t, .05, .55)))
elif scena == "quaderno":
    aula(); cielo((.02, .035, .07), .6); luce("AREA", (-.6, -1.0, 1.6), (0, -.42, .77), 5, (.8, .9, 1), .5)
    k = .00098; ink = mat("ink", (.012, .035, .12), .6); pos = (.118, -.425, .7735); g, s, cop = g7_tubi(ink, ink, k, pos, True)
    for o in cop: o.hide_render = True
    tratti = [(o, a, b) for o, (a, b) in zip(g + [q for q in s if q not in cop], [(.02, .40), (.40, .48), (.50, .60), (.60, .63), (.66, .71), (.71, .82), (.82, .85)])]
    giallo, punta = mat("matita", (.10, .42, .85), .4), mat("punta", (.75, .6, .45), .8); mt = tubo(giallo, [(0, 0, .02), (0, 0, .17)], .0042); mp = bpy.data.meshes.new("punta"); mp.from_pydata([(0, 0, 0)] + [(.0042 * math.cos(i), .0042 * math.sin(i), .021) for i in [j * math.pi / 3 for j in range(6)]], [], [(0, i + 1, (i + 1) % 6 + 1) for i in range(6)]); pp = metti(mp, punta)
    def anima(t):
        e = morbido(t); tip = None
        for o, a, b in tratti:
            f = morbido(fra(t, a, b)); o.data.bevel_factor_end = max(f, 1e-4); o.hide_render = f <= 0; P = o.data.splines[0].points; q = f * (len(P) - 1); i = min(int(q), len(P) - 2)
            if f > 0 or tip is None: tip = Vector(P[i].co[:3]).lerp(Vector(P[i + 1].co[:3]), q - i) + Vector(pos)
        su = .03 * morbido(fra(t, .87, .97))
        for o in (mt, pp): o.location = tip + Vector((su, su, su)); o.rotation_euler = (-.55, .50, 0)
        guarda(mix((.42, .10, 1.32), (.20, -.23, 1.12), e), mix((.02, -.44, .77), (.112, -.425, .772), e), 42, ((Vector(mix((.42, .10, 1.32), (.20, -.23, 1.12), e)) - tip).length, 2.4), 6 - 5 * e)
elif scena == "caso":
    F = Figura(MH); v = F.posa({"upperarm01.L": [("Y", 30)], "upperarm01.R": [("Y", -30)]}); cielo((.03, .05, .09), .8)
    nero = mat("muro", (.022, .034, .070), .8); parete(nero, (-8, 2.6, 0), (16, 0, 0), (0, 0, 7), 18, 8, .16); parete(mat("pav", (.03, .04, .07), .16), (-8, -4, 0), (16, 0, 0), (0, 6.6, 0), 14, 6, .003)
    tubo(mat("asta", (.6, .65, .72), .25, 1), [(-8, 0, 1.94), (8, 0, 1.94)], .018); grigi = [(.62, .64, .68), (.40, .43, .48), (.75, .74, .70), (.30, .33, .38)]; colori = [(206, 72, 64), (240, 178, 50), (70, 150, 96), (140, 90, 190), (230, 120, 60), (60, 120, 200)]
    def segno(i):
        im = Image.new("RGBA", (400, 400), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = colori[i % 6]; j = i % 6
        if j == 0: d.ellipse((40, 40, 360, 360), outline=c, width=52); d.ellipse((160, 160, 240, 240), fill=c)
        elif j == 1: d.polygon([(200 + (170 if a % 2 == 0 else 72) * math.sin(a * math.pi / 5), 200 - (170 if a % 2 == 0 else 72) * math.cos(a * math.pi / 5)) for a in range(10)], fill=c)
        elif j == 2: d.polygon([(200, 40), (370, 350), (30, 350)], fill=c); d.polygon([(200, 150), (280, 300), (120, 300)], fill=(0, 0, 0, 0))
        elif j == 3: d.polygon([(230, 20), (90, 220), (190, 220), (150, 380), (320, 160), (215, 160)], fill=c)
        elif j == 4: [d.rectangle((60 + 100 * a, 60 + 100 * b, 140 + 100 * a, 140 + 100 * b), fill=c) for a in range(3) for b in range(3) if (a + b) % 2 == 0]
        else: d.line([(30, 250), (110, 150), (200, 250), (290, 150), (370, 250)], fill=c, width=54, joint="curve")
        p = os.path.join(out, "..", f"segno{j}.png"); im.save(p); return p
    for i in range(-5, 7):
        m = VESTITI(grigi[i % 4]); prima = set(C.objects); mg = pezzo("maglia", v, [f for f in F.corpo if F.v[f].mean(0)[2] > .9 and F.v[f].mean(0)[2] < 1.49 and all((F.dom[a] or "").startswith(("spine", "breast", "clavicle", "shoulder", "upperarm", "pelvis", "root", "upperleg", "neck")) for a in f)], m["maglia"], .024, .16, 0, 5)
        bpy.context.view_layer.update(); dc = decalco(mg, segno(i + 6), .20, (0, -.6, 1.27), (0, 1, 0), (0, 0, 1), alza=.012)
        gr = tubo(bpy.data.materials["asta"], [(0, -.02, 1.52), (0, -.02, 1.60), (0, 0, 1.94)], .007)
        for o in (mg, dc, gr): o.location.x = i * .74; o.location.z = .22; o.rotation_euler.z = random.uniform(-.10, .10)
        gr.location.z = 0; gr.scale.z = 1
    luce("AREA", (-2, -3.4, 3.4), (0, 0, 1.4), 170, (.85, .92, 1), 2.5); luce("AREA", (3, 1.8, 3.2), (0, 0, 1.4), 90, GHIACCIO, 2); cubo(mat("led", GHIACCIO, .5, 0, 9), (0, 2.45, .08), (16, .04, .05))
    def anima(t):
        e = .5 * t + .5 * morbido(t); x = -2.5 + 3.9 * e; guarda((x - .55, -2.35, 1.42), (x + .25, 0, 1.46), 30, (2.45, 3.2), -2 + 2 * e)
elif scena in ("g7", "g7b"):
    cielo((.003, .006, .016), 1); parete(mat("pav", (.006, .010, .022), .10), (-14, -10, 0), (28, 0, 0), (0, 30, 0), 2, 2, 0); parete(mat("fondo", (.010, .018, .042), .7), (-14, 9, 0), (28, 0, 0), (0, 0, 22), 20, 16, .5)
    k = .0135; zc = .12 + (208 - 116) * k; mg, ms = mat("mg", (.38, .70, 1.0), .4, 0, 0), mat("ms", (.02, .24, 1.0), .4, 0, 0); g, s, cop = g7_tubi(mg, ms, k, (0, 0, zc)); lg = luce("AREA", (0, -3, 3), (0, 0, 1.3), 40, (.5, .7, 1), 3); luce("AREA", (0, 7, 5), (0, 9, 3), 160, GHIACCIO, 5)
    schegge = [(metti(cristallo(.25), mat("sch", (.12, .30, .62), .15, .6) if i == 0 else bpy.data.materials["sch"], sc=(q, q, q * 2)), random.uniform(0, 6.28), random.uniform(1.6, 5), random.uniform(.2, 4.6), random.uniform(.05, .3)) for i in range(60) for q in [random.uniform(.03, .11)]]
    def anima(t):
        s_ = t * DUR["g7"] if scena == "g7" else float(np.interp(t * DUR["g7b"], [0, 2.10, 4.22, 5.2], [.12, 2.62, 5.25, 7.0])); f = 0 if s_ < .12 else (.55 if s_ < .2 else .1 if s_ < .28 else 1); accendi(mg, 2.6 * f + 5 * (1 - fra(s_, 5.3, 5.9)) * fra(s_, 5.2, 5.3))
        c = fra(s_, 2.25, 2.62); y = 5.2 * (1 - c * c); r = fra(s_, 2.62, 3.1); y += .16 * math.sin(r * math.pi) * (1 - r); u = morbido(fra(s_, 4.75, 5.25)); x7 = 2.0 * (1 - u); xg = -.95 * morbido(fra(s_, 1.9, 2.5)) * (1 - u)
        accendi(ms, 0 if s_ < 2.2 else 2.4 + 9 * (1 - fra(s_, 2.62, 3.0)) * (s_ >= 2.62) + 5 * (1 - fra(s_, 5.25, 5.8)) * (s_ >= 5.25))
        for o in g: o.location.x = xg
        for o in s: o.location = (x7 - (.0 if u else 0) + (-.95 * 0), -.0, zc + y); o.hide_render = s_ < 2.2 or (o in cop and s_ > 5.2)
        for o in g: o.hide_render = False
        a = math.radians(mix((-24,), (20,), morbido(fra(s_, 0, 5)))[0] - 20 * morbido(fra(s_, 5, 7.9))); d = 5.4 + 1.6 * morbido(fra(s_, 1.8, 2.9)) - 1.7 * morbido(fra(s_, 4.7, 6.2)) - .35 * fra(s_, 6.2, 7.9); sc = .035 * math.exp(-7 * (s_ - 2.62)) * math.sin(70 * s_) if s_ > 2.62 else 0; sc += .03 * math.exp(-7 * (s_ - 5.25)) * math.sin(70 * s_) if s_ > 5.25 else 0
        cx = .42 * morbido(fra(s_, 1.9, 2.7)) * (1 - u); guarda((cx + math.sin(a) * d, -math.cos(a) * d, 1.0 + .5 * t + sc), (cx, 0, zc + .12 + sc), 27)
        for o, b, rr, z, w in schegge: b += s_ * w; o.location = (math.cos(b) * rr, math.sin(b) * rr + 1.5, z); o.rotation_euler = (b, b * 1.7, b)
elif scena == "linee":
    cielo((.010, .016, .032), 1); F = Figura(MH); v = F.posa({**BRACCIA, "neck01": [("X", -2)]}); pal = mat("pav", (.012, .018, .036), .12); parete(pal, (-9, -7, 0), (18, 0, 0), (0, 10, 0), 16, 10, .004)
    parete(mat("sx", (.030, .055, .125), .75), (-9, 2.2, 0), (9, 0, 0), (0, 0, 9), 10, 10, .22); parete(mat("dx", (.022, .022, .026), .75), (0, 2.2, 0), (9, 0, 0), (0, 0, 9), 10, 10, .22)
    gh, oro = mat("gh", GHIACCIO, .4, 0, 9), mat("oro", ORO, .4, 0, 6)
    cubo(gh, (-.04, -2, .012), (.05, 8.4, .02)); cubo(mat("bi", (.8, .9, 1), .4, 0, 7), (.055, -2, .012), (.018, 8.4, .02))
    for q, (m, xs) in {"e": (gh, (-3.6, -2.6, -.55)), "s": (oro, (.55, 2.6, 3.6))}.items():
        for x in xs: cubo(m, (x, 2.0, 4), (.03, .03, 8))
    for x, lg, col in ((-1.15, "g7", (.75, .87, 1)), (1.15, "sport", (1, .84, .6))):
        o = veste(F, v, VESTITI(pant=(.016, .026, .060) if x < 0 else (.05, .052, .058))); bpy.context.view_layer.update()
        if x < 0: d = [decalco(o["maglia"], os.path.join(LOGHI, "g7-filo.png"), .058, (.088, -.6, 1.335), (0, 1, 0), (0, 0, 1), forza=.5)]
        else: d = [decalco(o["maglia"], os.path.join(LOGHI, "asse-oro.png"), .115, (0, -.6, 1.315), (0, 1, 0), (0, 0, 1), forza=.7), decalco(o["maglia"], os.path.join(LOGHI, "linee-oro.png"), .36, (0, -.6, 1.315), (0, 1, 0), (0, 0, 1), forza=.7, passi=40)]
        for q in [*o.values(), *d]: q.location.x = x; q.location.z += .16; q.rotation_euler.z = -x * .16
        cubo(mat("podio", (.05, .07, .12) if x < 0 else (.05, .05, .055), .4), (x, 0, .08), (1.15, .95, .16)); cubo(gh if x < 0 else oro, (x, -.48, .02), (1.15, .02, .03)); luce("SPOT", (x - .5, -2.6, 4.2), (x, 0, 1.2), 620, col, 34); luce("AREA", (x + (.9 if x > 0 else -.9), 1.4, 2.6), (x, 0, 1.4), 60, GHIACCIO if x < 0 else ORO, 1)
    luce("AREA", (0, -5.5, .9), (0, 0, 1.35), 60, (.9, .95, 1), 3)
    def anima(t):
        e = morbido(t); w = morbido(fra(t, .22, .62)); z = morbido(fra(t, .68, 1)); x = -1.15 + 2.3 * w - 1.15 * z; guarda((x * 1.05 + .25 * (1 - 2 * e) * (1 - z), -2.15 - .15 * math.sin(math.pi * w) - 3.45 * z, 1.50 + .05 * z), (x, 0, 1.42 - .10 * z), 34 - 6 * z)
elif scena in ("filo", "filolupo"):
    # ricamo vero in macro: i fili hanno spessore, una lama di luce li percorre
    import cv2
    lupo_ = scena == "filolupo"; im = os.path.join(LOGHI, "ricamo-lupo.png" if lupo_ else "ricamo-g7.png"); g = cv2.imread(im, 0).astype(np.float32) / 255; cielo((.02, .04, .09), .5)
    a, b, N = 100, 2300, 1100; z = cv2.GaussianBlur(cv2.resize(g[a:b, a:b], (N, N), interpolation=cv2.INTER_AREA), (0, 0), 1.1); filo_ = np.clip((cv2.GaussianBlur(z, (0, 0), 2.2) - .22) / .30, 0, 1)
    zz = filo_ * .0075 + z * .0055; u = np.linspace(a / 2400, b / 2400, N); X, Y = np.meshgrid(u - .5, .5 - u); me = bpy.data.meshes.new("ricamo")
    i = np.arange(N * N).reshape(N, N); F4 = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4); me.from_pydata(np.stack([X, Y, zz], -1).reshape(-1, 3).tolist(), [], F4.tolist()); l = me.uv_layers.new(); co = np.stack([X + .5, Y + .5], -1).reshape(-1, 2)[F4.reshape(-1)]; l.data.foreach_set("uv", co.reshape(-1).astype(np.float32)); me.polygons.foreach_set("use_smooth", [True] * len(F4))
    m = bpy.data.materials.new("ricamo"); m.use_nodes = True; n, k = m.node_tree.nodes, m.node_tree.links; B, x = n["Principled BSDF"], n.new("ShaderNodeTexImage"); x.image = bpy.data.images.load(im); x.interpolation = "Cubic"; k.new(x.outputs["Color"], B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .42; B.inputs["Sheen Weight"].default_value = .5; metti(me, m)
    pf = bpy.data.meshes.new("fondo"); pf.from_pydata([(-3, -3, .001), (3, -3, .001), (3, 3, .001), (-3, 3, .001)], [], [(0, 1, 2, 3)]); metti(pf, mat("fondo", (.008, .012, .022), .9))
    lama = luce("AREA", (-1, 0, .16), (0, 0, 0), 2.0, (.92, .97, 1), .22); luce("AREA", (.9, .7, .35), (0, 0, 0), 8, GHIACCIO, .5); luce("AREA", (-.5, -.9, .7), (0, 0, 0), 7, (.86, .93, 1), .6)
    def anima(t):
        e = esce(t) * .75 + t * .25; q = -1 + 2.0 * morbido(min(1, t * 1.15)); lama.location = (q * .75, .25 - .2 * t, .17); lama.rotation_euler = (Vector((q * .12, 0, 0)) - lama.location).to_track_quat("-Z", "Y").to_euler()
        if lupo_: p, v = mix((.10, -.20, .13), (-.05, -.30, .66), e), mix((.05, .05, .0), (0, .035, 0), e)
        else: p, v = mix((-.16, -.12, .055), (.05, -.27, .66), e), mix((-.055, .035, .004), (0, .045, 0), e)
        guarda(p, v, 40, ((Vector(p) - Vector(v)).length, 1.6 + 5 * e), (14 if lupo_ else -26) * (1 - e))
elif scena == "aula":
    aula(); cielo((.012, .022, .05), .5); neon, bianco = mat("neon", (.08, .40, 1), .4, 0, 7), mat("bianco", (.75, .9, 1), .4, 0, 6)
    nodi = [(1.15, 8.5, .03), (1.15, 3.2, .03), (1.05, 1.2, .03), (.80, .15, .10), (.72, -.25, .60), (.60, -.42, .785), (.34, -.43, .778), (.235, -.40, .776)]
    def curva(P, u):
        u = min(max(u, 0), 1) * (len(P) - 1); i = min(int(u), len(P) - 2); q = u - i; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        return tuple(.5 * (2 * B + (C_ - A) * q + (2 * A - 5 * B + 4 * C_ - D) * q * q + (3 * B - A - 3 * C_ + D) * q ** 3) for A, B, C_, D in zip(a, b, c, d))
    L = [curva(nodi, i / 140) for i in range(141)]; fili = [tubo(neon, L, .011), tubo(bianco, [(x + .035, y + .012, z) for x, y, z in L], .004)]; luce("AREA", (-.6, -1.0, 1.6), (0, -.42, .77), 5, (.8, .9, 1), .5)
    k = .00098; ink = mat("ink", (.012, .05, .20), .45); pos = (.118, -.425, .7735); g, s_, cop = g7_tubi(ink, ink, k, pos, True)
    for o in cop: o.hide_render = True
    tratti = [(o, .50 + .40 * a, .50 + .40 * b) for o, (a, b) in zip(g + [q for q in s_ if q not in cop], [(.02, .40), (.40, .48), (.50, .60), (.60, .63), (.66, .71), (.71, .88), (.88, .95)])]
    PC, VC = [(1.5, 7.4, .55), (1.25, 4.3, .75), (.95, 1.9, 1.15), (.50, .35, 1.38), (.24, -.16, 1.17), (.185, -.27, 1.07)], [(.3, -1, 1.25), (.2, -1.2, 1.15), (.1, -.8, .95), (.10, -.42, .78), (.112, -.425, .772), (.112, -.425, .772)]
    def anima(t):
        u = .80 * (1 - (1 - min(1, t / .56)) ** 1.9) + .20 * morbido(fra(t, .30, 1)); p, v = curva(PC, u), curva(VC, u); guarda(p, v, 24 + 18 * morbido(fra(t, .2, .6)), ((Vector(v) - Vector(p)).length, 2.8), 9 * math.sin(math.pi * fra(t, 0, .5)) - 7 * fra(t, .5, 1))
        for o in fili: o.data.bevel_factor_mapping_end = "SPLINE"; o.data.bevel_factor_end = .45 + .55 * esce(fra(t, 0, .5))
        for o, a, b in tratti: f = morbido(fra(t, a, b)); o.data.bevel_factor_end = max(f, 1e-4); o.hide_render = f <= 0
elif scena in ("tshirt", "polo", "oro", "due", "ghiaccio", "finale"):
    import cv2
    CARTELLA = os.environ["CAPI"]; ALTO = {"tshirt": 1522, "maglione": 1378, "g7oro": 1403, "polo": 1497, "spalle": 1500}
    # logo ricamato [file, altezza, x, y, quanto schiarire] come frazione della maglia (stessi punti del catalogo)
    PETTO = {"tshirt": ("g7-filo.png", 30 / 520, .642, .265, 1), "maglione": ("lupo-filo.png", 29 / 520, .649, .282, 1), "polo": ("g7-filo.png", 30 / 520, .657, .279, .30)}
    def capo(nome, pos, giro=0.0, alto=.80, luce_=.55):
        """Il capo vero (foto ritagliata) gonfiato: la distanza dal bordo dà il volume. Restituisce gli oggetti e il punto del logo."""
        f = os.path.join(CARTELLA, nome + ".png"); im = cv2.imread(f, cv2.IMREAD_UNCHANGED); A = im[..., 3]; ys, xs = np.where(A > 128); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); H, W = im.shape[:2]; px = alto / (y1 - y0)
        d = cv2.distanceTransform((cv2.GaussianBlur(A, (0, 0), 2) > 128).astype(np.uint8), cv2.DIST_L2, 5); d = cv2.GaussianBlur(d, (0, 0), 6); q = np.clip(d / 210, 0, 1); z = np.sqrt(1 - (1 - q) ** 2) * 125 * px
        grigio = cv2.GaussianBlur(im[..., :3].mean(-1).astype(np.float32), (0, 0), 5); z = z + (grigio - cv2.GaussianBlur(grigio, (0, 0), 45)) / 255 * (.10 if nome != "g7oro" else .02) * (A > 128)
        P = 7; gx, gy = np.arange(x0 - 6, x1 + 7, P), np.arange(y0 - 6, y1 + 7, P); U, V = np.meshgrid(gx, gy); Z = z[np.clip(V, 0, H - 1), np.clip(U, 0, W - 1)]; ny, nx = U.shape
        vx = np.stack([(U - (x0 + x1) / 2) * px, -Z, ((y0 + y1) / 2 - V) * px], -1).reshape(-1, 3); i = np.arange(ny * nx).reshape(ny, nx); F4 = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
        dentro = (cv2.dilate(A, np.ones((9, 9)))[np.clip(V, 0, H - 1), np.clip(U, 0, W - 1)] > 20).reshape(-1); F4 = F4[dentro[F4].any(1)]
        me = bpy.data.meshes.new(nome); me.from_pydata(vx.tolist(), [], F4.tolist()); l = me.uv_layers.new(); l.data.foreach_set("uv", np.stack([(U + .5) / W, 1 - (V + .5) / H], -1).reshape(-1, 2)[F4.reshape(-1)].reshape(-1).astype(np.float32)); me.polygons.foreach_set("use_smooth", [True] * len(F4))
        def stoffa(file, chiaro, em, ruv, velo=.25):
            m = bpy.data.materials.new("stoffa"); m.use_nodes = True; n, k = m.node_tree.nodes, m.node_tree.links; b, x = n["Principled BSDF"], n.new("ShaderNodeTexImage"); x.image = bpy.data.images.load(file, check_existing=True); h = n.new("ShaderNodeHueSaturation"); h.inputs["Value"].default_value = chiaro; k.new(x.outputs["Color"], h.inputs["Color"])
            k.new(h.outputs["Color"], b.inputs["Base Color"]); k.new(x.outputs["Alpha"], b.inputs["Alpha"]); k.new(h.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = em; b.inputs["Roughness"].default_value = ruv; b.inputs["Sheen Weight"].default_value = velo; b.inputs["Specular IOR Level"].default_value = .25 if velo < .2 else .5; return m
        scuro = nome in ("tshirt", "maglione", "g7oro"); r = [metti(me, stoffa(f, .62 if scuro and nome != "g7oro" else .75 if scuro else 1.0, luce_, .8, .05 if scuro else .25))]; punto = Vector((0, -.12, .1))
        if nome in PETTO:
            lf, ha, fx, fy, ch = PETTO[nome]; li = cv2.imread(os.path.join(LOGHI, lf), cv2.IMREAD_UNCHANGED); lh = ha * (y1 - y0); lw = lh * li.shape[1] / li.shape[0]; cx, cy = x0 + fx * (x1 - x0), y0 + fy * (y1 - y0); G = 24; UU, VV = np.meshgrid(np.linspace(cx - lw / 2, cx + lw / 2, G), np.linspace(cy - lh / 2, cy + lh / 2, G))
            ZZ = z[VV.astype(int), UU.astype(int)] + .0022; co = np.stack([(UU - (x0 + x1) / 2) * px, -ZZ, ((y0 + y1) / 2 - VV) * px], -1).reshape(-1, 3); i = np.arange(G * G).reshape(G, G); Q = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4); ml = bpy.data.meshes.new("logo"); ml.from_pydata(co.tolist(), [], Q.tolist()); l = ml.uv_layers.new(); uv = np.stack(np.meshgrid(np.linspace(0, 1, G), np.linspace(1, 0, G)), -1).reshape(-1, 2); l.data.foreach_set("uv", uv[Q.reshape(-1)].reshape(-1).astype(np.float32))
            r.append(metti(ml, stoffa(os.path.join(LOGHI, lf), ch, .75, .45))); punto = Vector(co[G * G // 2 + G // 2].tolist())
        elif nome == "g7oro": punto = Vector(((.503 - .5) * (x1 - x0) * px, -z[int(y0 + .302 * (y1 - y0)), int((x0 + x1) / 2)], (.5 - .302) * alto))
        elif nome == "spalle": punto = Vector((0, -z[int(y0 + .30 * (y1 - y0)), int((x0 + x1) / 2)], .2 * alto))
        R = Matrix.Rotation(math.radians(giro), 4, "Z")
        for o in r: o.matrix_world = Matrix.Translation(pos) @ R
        return r, Vector(pos) + (R @ punto)
    def sala(fondo=(.010, .024, .062), y=2.6):
        """Pavimento di ghiaccio lucido, cristalli ai lati, controluce."""
        cielo((.004, .010, .026), 1); pv = mat("pav", (.010, .024, .055), .07, .2); parete(pv, (-9, -6, 0), (18, 0, 0), (0, 14, 0), 26, 22, .012); parete(mat("fondo", fondo, .7), (-9, y + 2, 0), (18, 0, 0), (0, 0, 8), 13, 7, .5)
        vetri = [mat("cr%d" % i, c, .10, .3) for i, c in enumerate([(.06, .20, .50), (.02, .08, .26), (.30, .55, .85)])]; fm = [cristallo(.2) for _ in vetri]
        for f_, m_ in zip(fm, vetri): f_.materials.append(m_)
        for i in range(46):
            l_ = random.choice((-1, 1)); x = l_ * random.uniform(1.15, 3.6); h = random.uniform(.5, 1.5) * (.6 + abs(x) * .4); metti(random.choice(fm), None, (x, random.uniform(.9, y + 1.2), -.05), (random.uniform(-.2, .2), l_ * random.uniform(-.05, .4), random.uniform(0, 3)), (h * .5, h * .5, h))
        dietro = luce("AREA", (0, y + 1.2, 1.6), (0, 0, 1.5), 150, GHIACCIO, 3); dietro.visible_glossy = False; muro = luce("AREA", (0, y + .4, .1), (0, y + 2, 1.7), 130, (.12, .42, 1), 2.5); muro.visible_glossy = False; luce("AREA", (-2.4, 1.0, 2.4), (0, 0, 1.2), 90, (.45, .72, 1), 1.2); luce("AREA", (2.4, 1.0, 2.4), (0, 0, 1.2), 90, (.45, .72, 1), 1.2)
        return neve(260, ((-2.8, 2.8), (.55, 3.0), (0, 3.2)), .9, .36)
    neon, bianco = mat("neon", (.08, .40, 1), .4, 0, 8), mat("bianco", (.75, .9, 1), .4, 0, 6)
    def binario(P, r=.013): return [tubo(neon, P, r), tubo(bianco, [(x, y, z - .045) for x, y, z in P], r * .36)]
    ondula = lambda y, z: [(-6 + i * .1, y + .15 * math.sin(i / 14), z + .05 * math.sin(i / 11)) for i in range(121)]
    if scena in ("tshirt", "polo", "oro"):
        cade = sala(); c, L = capo("g7oro" if scena == "oro" else scena, (0, 0, 1.28), {"tshirt": -6, "polo": 8, "oro": -10}[scena]); binario(ondula(.42, 1.02)); luce("AREA", (-1.3, -1.8, 2.3), (0, 0, 1.3), 13 if scena == "polo" else 38, (.93, .97, 1), .8); lama = luce("SPOT", (1.2, -1.4, 1.9), tuple(L), 22 if scena == "polo" else 60, (.8, .92, 1), 24)
        def anima(t):
            cade(t * 2); e = .75 * esce(t) + .25 * t
            if scena == "tshirt": p, v = mix((-1.05, -.95, .92), (.30, -.92, 1.56), e), mix((-.12, 0, 1.22), tuple(L + Vector((-.03, 0, -.02))), e); guarda(p, v, 34 + 12 * e, ((Vector(p) - Vector(v)).length, 3.5), 8 * (1 - e))
            elif scena == "oro": p, v = mix((-.62, -.62, 1.62), (.20, -1.22, 1.40), e), mix(tuple(L + Vector((-.10, 0, 0))), (0, 0, 1.36), e); guarda(p, v, 36, ((Vector(p) - Vector(v)).length, 3.2), 8 * (1 - e))
            else: p, v = mix((.75, -1.25, 1.30), (-.02, -.60, 1.50), e), mix((.04, 0, 1.36), tuple(L), e); guarda(p, v, 40, ((Vector(p) - Vector(v)).length, 3.2), -9 * (1 - e))
    elif scena == "due":
        cielo((.006, .010, .024), 1); parete(mat("pav", (.012, .016, .030), .07, .2), (-9, -7, 0), (18, 0, 0), (0, 10, 0), 22, 14, .008)
        parete(mat("sx", (.020, .050, .135), .7), (-9, 2.2, 0), (9, 0, 0), (0, 0, 9), 10, 10, .25); parete(mat("dx", (.026, .022, .020), .7), (0, 2.2, 0), (9, 0, 0), (0, 0, 9), 10, 10, .25); gh, oro = mat("gh", GHIACCIO, .4, 0, 9), mat("oro", ORO, .4, 0, 6)
        for m_, xs in ((gh, (-2.3, -1.25, -.16)), (oro, (.16, 1.25, 2.3))):
            for x in xs: cubo(m_, (x, 1.7, 4), (.028, .028, 8))
        _, L1 = capo("tshirt", (-.70, 0, 1.32), 7); _, L2 = capo("g7oro", (.70, 0, 1.32), -7)
        for x, m_, col in ((-.70, gh, (.75, .87, 1)), (.70, oro, (1, .84, .6))): cubo(mat("podio", (.03, .04, .07), .3), (x, 0, .10), (.86, .7, .20)); cubo(m_, (x, -.36, .03), (.86, .02, .03)); luce("SPOT", (x - .4, -2.2, 3.2), (x, 0, 1.3), 260, col, 30); luce("AREA", (x * 2.4, .9, 2.2), (x, 0, 1.4), 70, GHIACCIO if x < 0 else ORO, .8)
        def anima(t):
            a, b = morbido(fra(t, .08, .52)), morbido(fra(t, .60, .80)); p = mix((.25, -3.5, 1.25), tuple(L1 + Vector((-.22 - .1 * t, -1.0, .05))), a); v = mix((0, 0, 1.36), tuple(L1 + Vector((-.06, 0, 0))), a); p = mix(p, tuple(L2 + Vector((.40 - .5 * t, -1.35 + .1 * t, .02))), b); v = mix(v, tuple(L2), b); guarda(p, v, 28 + 8 * a, None, 4 * math.sin(math.pi * b) - 3 * a * (1 - b))
    elif scena == "ghiaccio":
        # il filo di luce passa dal maglione col lupo alla maglia FROST7
        cade = sala(y=3.4); _, L1 = capo("maglione", (-.72, .1, 1.30), 10); _, L2 = capo("spalle", (.72, .1, 1.30), -8, luce_=.38); fili = binario([(-3.4 + i * .06, .42 + .10 * math.sin(i / 10), 1.28 + .16 * math.sin(i / 17)) for i in range(121)], .016)
        for x, c_ in ((-.72, 60), (.72, 26)): luce("SPOT", (x - .5, -2.2, 2.7), (x, 0, 1.3), c_ * 3, (.85, .94, 1), 34)
        def anima(t):
            cade(t * 2.5); e = morbido(fra(t, .22, .72)); d = t * .10; p = mix(tuple(L1 + Vector((-.25 + d, -.72, .03))), tuple(L2 + Vector((.30 - d * 2.2, -1.28 - .1 * t, .06))), e); p = (p[0], p[1] - 1.0 * math.sin(math.pi * e), p[2]); v = mix(tuple(L1 + Vector((-.03, 0, 0))), tuple(L2 + Vector((0, 0, -.03))), e); guarda(p, v, 34, None, 5 * math.sin(math.pi * e))
            for o in fili: o.data.bevel_factor_mapping_end = "SPLINE"; o.data.bevel_factor_end = .30 + .70 * morbido(fra(t, .05, .65))
    else:
        cade = sala(y=3.0); G_ = [capo("maglione", (-.53, .30, 1.60), 9)[0], capo("g7oro", (.53, .30, 1.60), -9)[0], capo("polo", (0, 0, 1.56), 0, luce_=.42)[0]]; binario(ondula(.95, 1.45), .012)
        for x, en in ((-.7, 330), (.7, 330), (0, 45)): luce("SPOT", (x * 1.4, -2.4, 3.4), (x * .6, .2, 1.6), en, (.88, .95, 1), 32)
        base = [[o.matrix_world.copy() for o in g_] for g_ in G_]
        def anima(t):
            cade(t * 5); u = esce(min(1, t * 3.2))
            for i, (g_, b_) in enumerate(zip(G_, base)):
                for o, m_ in zip(g_, b_): o.matrix_world = Matrix.Translation(((-1, 1, 0)[i] * .9 * (1 - u), -.5 * (1 - u) * (i == 2), .012 * math.sin(t * 9 + i * 2))) @ m_
            a = math.radians(-13 + 17 * (.6 * t + .4 * esce(t))); d = 3.30 - .40 * esce(t) - .12 * t; guarda((math.sin(a) * d, .1 - math.cos(a) * d, 1.42), (.02, .1, 1.24), 34)
else:
    cielo((.004, .011, .030), 1); parete(mat("suolo", (.035, .085, .19) if not CORTO else (.012, .035, .095), .20 if not CORTO else .15, .3), (-40, -30, 0), (80, 0, 0), (0, 130, 0), 60, 90, .10 if not CORTO else .022)
    ms = [mat("gh%d" % i, c, .18, .45) for i, c in enumerate([(.07, .20, .48), (.025, .085, .26), (.24, .46, .78)])]; lume = mat("vena", GHIACCIO, .3, 0, 5); forme = [cristallo(.2) for _ in ms] + [cristallo(.16)]
    for f, m in zip(forme, ms + [lume]): f.materials.append(m)
    def bosco(y0, y1, n, largo):
        for i in range(n):
            l = random.choice((-1, 1)); x = l * (random.uniform(largo, largo + 2) if i % 3 else random.uniform(largo + 1.5, largo + 13)); h = random.uniform(.7, 2.3) * (1 + abs(x) * .30); yy = random.uniform(y0, y1); x += l * 4.2 * fra(yy, 13, 25) * (largo < 3)
            o = metti(lume_ if (lume_ := forme[3]) and i % 9 == 0 else random.choice(forme[:3]), None, (x, yy, -.05), (random.uniform(-.3, .3), l * random.uniform(-.1, .45), random.uniform(0, 3)), (h * .55, h * .55, h))
    luce("SUN", (6, -6, 9), (0, 0, 0), 1.1, (.62, .80, 1))
    def lupo(y, alt):
        prima = set(bpy.data.objects); bpy.ops.import_curve.svg(filepath=SVG + "lupo.svg"); cu = [o for o in bpy.data.objects if o not in prima and o.type == "CURVE"]
        bpy.context.view_layer.update(); pt = [o.matrix_world @ Vector(c) for o in cu for c in o.bound_box]; lo = [min(p[i] for p in pt) for i in range(2)]; hi = [max(p[i] for p in pt) for i in range(2)]; k = alt / (hi[1] - lo[1]); argento = mat("argento", (.62, .78, .92), .24, .85); iride = mat("iride", (.12, .55, 1), .4, 0, 0)
        for o in cu:
            col = o.data.materials[0].diffuse_color if o.data.materials else (1, 1, 1, 1); occhio = col[2] - col[0] > .15; o.data.materials.clear(); o.data.materials.append(iride if occhio else argento)
            sc = o.matrix_world.to_scale()[0]; o.data.extrude = (.05 if not occhio else .056) * alt / k / sc; o.data.bevel_depth = .004 * alt / k / sc; o.data.bevel_resolution = 1; o.data.dimensions = "2D"; o.data.fill_mode = "BOTH"
            o.matrix_world = Matrix.Translation((0, y, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X") @ Matrix.Scale(k, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -lo[1], 0)) @ o.matrix_world
        return iride
    def monolite(y, l, h):
        p = [(-l / 2, 0), (-l * .56, h * .45), (-l * .36, h * .93), (-l * .08, h * 1.06), (l * .22, h * .97), (l * .46, h * .72), (l * .55, h * .3), (l / 2, 0)]; me = bpy.data.meshes.new("mono"); n = len(p)
        me.from_pydata([(x, y + .0 * z, z) for x, z in p] + [(x * 1.12, y + 2.6, z * .94) for x, z in p], [], [tuple(range(n))[::-1]] + [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)]); return metti(me, mat("mono", (.010, .030, .085), .62, .0))
    if scena in ("lupo", "lupo2", "occhi"):
        bosco(-6, 38, 230, 1.9); A = 7.2; iride = lupo(29.2, A)
        for o in [o for o in C.objects if o.type == "CURVE"]: o.location.z += 1.1
        monolite(29.6, 12, 11); cade = neve(260 if scena == "occhi" else 420, ((-5, 5), (-6, 27), (0, 9))); luce("AREA", (-9, 21, 8), (0, 29, 5), 2300, (.80, .92, 1), 4); luce("AREA", (8, 23, 3), (0, 29, 5), 1500, GHIACCIO, 4); luce("AREA", (0, 36, 8), (0, 29, 12), 5000, GHIACCIO, 9)
        F = Figura(MH); v = F.posa({**BRACCIA, "root": [("Z", 180)], "neck01": [("X", 14)]}, (0, 0, 0)); o = veste(F, v, VESTITI())
        for q in o.values(): q.location = (.35, 15.5, 0); q.hide_render = CORTO
        luce("SPOT", (2.5, 13, 5), (.35, 15.5, 1), 300, (.8, .9, 1), 30); cubo(mat("bin", GHIACCIO, .4, 0, 8), (-.05, 10, .12), (.09, 38, .03)); cubo(mat("bin2", (.8, .9, 1), .4, 0, 6), (.09, 10, .12), (.03, 38, .03))
        def anima(t):
            s_ = t * DUR[scena]; cade(s_ + (0 if scena == "lupo" else 9))
            if scena == "lupo2":
                e = .55 * esce(t) + .45 * t; accendi(iride, 9 * morbido(fra(t, .50, .70))); w = morbido(fra(t, .30, 1)); guarda((mix((.55,), (-.35,), w)[0], -4 + 21.5 * e, .42 + 2.6 * w), (0, 29, 1.2 + 3.7 * w), 22, None, 9 * (1 - e) * math.sin(1.2 + t * 4)); return
            if scena == "lupo": e = morbido(t) * .8 + t * .2; accendi(iride, 7 * morbido(fra(t, .55, .72))); guarda((mix((-.9,), (-.1,), e)[0] + .3 * math.sin(t * 3), -5 + 16.6 * e, 1.1 + 1.0 * e), (0, 29, 2.2 + 2.6 * e), 24, None, 3 * math.sin(t * 3.4))
            else: e = morbido(t); accendi(iride, 7 + 9 * morbido(fra(t, .1, .5)) + 1.2 * math.sin(s_ * 5)); a = math.radians(-26 + 38 * e); d = 10.6 - 2.2 * e; guarda((math.sin(a) * d, 29 - math.cos(a) * d, 3.6 + 1.2 * e), (0, 29, 5.0), 26)
    else:
        bosco(-14, 34, 260, 5.4); k = .0215; X0 = -220 * k; z0 = .25 + 114 * k; L = lambda x, y: (X0 + x * k, 0, z0 - y * k); neon, solido = mat("neon", (.10, .45, 1), .35, 0, 5), mat("ghi", (.70, .86, 1), .22, .1, .5)
        cade = neve(420, ((-7, 7), (-9, 8), (0, 8))); fili = []
        for d, r in ((-5.25, 2.75), (5.25, 2.75)):
            a = math.atan2(106, -31.8); n = (math.sin(a), -math.cos(a)); m = (L(20, 30 + d)); ang = 1 / math.tan((math.pi - (math.pi - a)) / 2) if True else 0
            cx = 420 - d * math.tan((a) / 2); q = (388.2 + -d * n[0] * 1, 136 - d * n[1]); fili.append(tubo(neon, [L(20, 30 + d), L(cx, 30 + d), L(*q)], r * k, lati=2))
        def barre(x, y, w, h): c = L(x + w / 2, y + h / 2); cubo(solido, c, (w * k, .42, h * k))
        barre(50, 36, 12, 78); barre(62, 66, 30, 12)
        rost = re.findall(r' d="([^"]+)"', open(SVG + "scritta-sport-barra.svg").read())[3]; tmp = os.path.join(out, "..", "rost.svg"); open(tmp, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 150" width="440" height="150"><path d="M0 0h1v1h-1z"/><path d="M439 149h1v1h-1z"/><path d="{rost}"/></svg>')
        prima = set(bpy.data.objects); bpy.ops.import_curve.svg(filepath=tmp); cu = [o for o in bpy.data.objects if o not in prima and o.type == "CURVE"]; bpy.context.view_layer.update(); pt = [o.matrix_world @ Vector(c) for o in cu for c in o.bound_box]; lo = min(p.x for p in pt); hi = max(p.x for p in pt); ba = min(p.y for p in pt); sc = 440 * k / (hi - lo)
        for o in cu:
            w = o.matrix_world.to_scale()[0]; o.data.materials.clear(); o.data.materials.append(solido); o.data.extrude = .21 / sc / w; o.data.bevel_depth = .012 / sc / w; o.data.bevel_resolution = 1; o.hide_render = o.dimensions.x * w < 0 or max(o.dimensions) * sc < .1
            o.matrix_world = Matrix.Translation((X0, 0, z0 - 150 * k)) @ Matrix.Rotation(math.pi / 2, 4, "X") @ Matrix.Scale(sc, 4) @ Matrix.Translation((-lo, -ba, 0)) @ o.matrix_world
        luce("AREA", (-5, -7, 6), (0, 0, 1.5), 900, (.8, .92, 1), 4); luce("AREA", (4, 5, 4), (0, 0, 1.5), 900, GHIACCIO, 5); luce("AREA", (0, 9, 1), (0, 20, 6), 1500, GHIACCIO, 9)
        # il filo arriva dalla valle e diventa la barra
        x, y, z = L(20, 30); B = [(-3.2, -27, .45), (-3.2, -9, .45), (-7.2, 0, z), (x, 0, z)]; filo = [tuple(sum(c * p[a] for c, p in zip(((1 - q) ** 3, 3 * q * (1 - q) ** 2, 3 * q * q * (1 - q), q ** 3), B)) for a in range(3)) for q in [i / 90 for i in range(91)]]
        for d, r in ((5.25, 2.75), (-5.25, 2.75)): fili.append(tubo(neon, [(a, b, c - d * k) for a, b, c in filo], r * k, lati=2))
        def anima(t):
            s_ = t * DUR["frost"]; cade(s_); u = morbido(fra(t, .0, .42)); w = morbido(fra(t, .34, .80))
            for o in fili[2:]: o.data.bevel_factor_end = .25 + .75 * u; o.data.bevel_factor_mapping_end = "SPLINE"
            if CORTO: u, w = esce(fra(t, 0, .45)), morbido(fra(t, .30, .92))
            for o in fili[:2]: o.data.bevel_factor_end = max(1e-4, morbido(fra(t, .40, .66))); o.data.bevel_factor_mapping_end = "SPLINE"; o.hide_render = t < .40
            p = mix((-3.0, -21, 1.0), (-4.3, -5.2, 1.6), u); p = mix(p, (.35 + .5 * (t - .8), -14.6 - .6 * fra(t, .8, 1), 1.9), w); v = mix((-2.4, -8, .8), (-3.2, 0, 2.0), u); v = mix(v, (0, 0, 1.75), w); guarda(p, v, 25 + 2 * w, None, -5 * math.sin(u * math.pi))

S.render.engine = "CYCLES"; S.cycles.samples = int(os.environ.get("CAMPIONI", 8)); S.cycles.adaptive_threshold = 0.05; S.cycles.sample_clamp_indirect = 3; S.cycles.max_bounces = 4; S.cycles.transparent_max_bounces = 6; S.cycles.diffuse_bounces = 2; S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False
S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.denoising_prefilter = "FAST"; S.render.use_persistent_data = True; S.render.resolution_percentage = int(os.environ.get("SCALA", 85))
if scena not in ("g7",): S.cycles.use_fast_gi = True; S.cycles.fast_gi_method = "REPLACE"; S.cycles.ao_bounces_render = 1; S.world.light_settings.distance = 6; S.world.light_settings.ao_factor = 1
S.render.resolution_x, S.render.resolution_y = 720, 1280; S.render.image_settings.file_format = "PNG"; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - High Contrast" if CORTO else "AgX - Medium High Contrast"; S.view_settings.exposure = 0.45 if scena in ("lupo", "occhi", "frost") else 0.6
if scena in ("lupo2", "frost2"):
    for o in S.objects:
        if o.type == "LIGHT" and o.data.type == "AREA": o.visible_glossy = False
import time
# sfocatura di movimento: la telecamera ha una chiave per fotogramma, l'otturatore fa il resto
if CORTO:
    S.render.use_motion_blur = True; S.render.motion_blur_shutter = .45; camo.rotation_mode = "QUATERNION"; prec = None; S.frame_start, S.frame_end = -1, FRAMES + 1
    for f in range(-1, FRAMES + 2):
        anima(max(0, min(1, f / (FRAMES - 1)))); q = camo.rotation_euler.to_quaternion()
        if prec and prec.dot(q) < 0: q.negate()
        prec = q; camo.rotation_quaternion = q; camo.keyframe_insert("location", frame=f); camo.keyframe_insert("rotation_quaternion", frame=f)
        for d_, c_ in ((cam, "lens"), (cam.dof, "focus_distance")): d_.keyframe_insert(c_, frame=f)
for f in solo or range(FRAMES):
    p = os.path.join(out, "%04d.png" % f)
    if solo or not os.path.exists(p):
        t0 = time.time(); S.frame_set(f); anima(f / (FRAMES - 1)); S.view_layers[0].update(); S.render.filepath = p; bpy.ops.render.render(write_still=True); print("FATTO", scena, f, round(time.time() - t0, 1), flush=True)
