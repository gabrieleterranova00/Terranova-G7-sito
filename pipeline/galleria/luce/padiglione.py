# Padiglione di vetro: geometria, UV per le luci e cottura delle luci (Cycles). Uso: python padiglione.py <campioni> <lato> <gruppo|geo>
# gruppi 0-5 = pannelli dei capi; 6 = linee sul soffitto; 7 = parete luminosa in fondo
import bpy, json, math, sys, os, struct, numpy as np
from mathutils import Vector, Matrix
QUI = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(QUI + "/../mostra.json")); S = C["padiglione"]
SPP, LATO, GR = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
X, H, Z0, Z1, PS, LED = S["x"], S["h"], S["z0"], S["z1"], S["passo"], S["led"]
F = []  # facce: origine, lato a, lato b (coord. three: y in alto); normale = a x b
def f(o, a, b):   # le facce lunghe quanto la sala si dividono in quattro: più dettaglio nella luce
    o, a, b = (np.array(v, float) for v in (o, a, b))
    if abs(a[2]) > 40:
        for i in range(4): F.append((o + a * i / 4, a / 4, b))
    elif abs(b[2]) > 40:
        for i in range(4): F.append((o + b * i / 4, a, b / 4))
    else: F.append((o, a, b))
def scatola(x0, y0, z0, x1, y1, z1, lati):
    dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
    T = {"+x": ((x1, y0, z1), (0, 0, -dz), (0, dy, 0)), "-x": ((x0, y0, z0), (0, 0, dz), (0, dy, 0)), "+z": ((x0, y0, z1), (dx, 0, 0), (0, dy, 0)), "-z": ((x1, y0, z0), (-dx, 0, 0), (0, dy, 0)), "+y": ((x0, y1, z1), (dx, 0, 0), (0, 0, -dz)), "-y": ((x0, y0, z0), (dx, 0, 0), (0, 0, dz))}
    for l in lati.split(): f(*T[l])
L = Z0 - Z1
f((-X, 0, Z0), (2 * X, 0, 0), (0, 0, -L)); PAV = 0
f((-X, H, Z1), (2 * X, 0, 0), (0, 0, L))
z = Z0; ultimo = Z1 - .01
while z > ultimo:                                    # telai neri: due montanti e una trave
    for k in (-1, 1): scatola(k * X - .10, 0, z - .08, k * X + .10, H, z + .08, "+x -x +z -z")
    scatola(-X, H - .24, z - .08, X, H, z + .08, "+z -z -y")
    if z - PS > ultimo:
        for k in (-1, 1): scatola(k * X - .03, .12, z - PS / 2 - .025, k * X + .03, H - .16, z - PS / 2 + .025, "+x -x +z -z")   # montante sottile a metà vetro
    z -= PS
for k in (-1, 1):
    scatola(k * X - .07, 0, Z1, k * X + .07, .12, Z0, "+x -x +y"); scatola(k * X - .07, H - .16, Z1, k * X + .07, H, Z0, "+x -x -y")
# impacchetta: ogni faccia è un rettangolo in metri
def pacchetto(d, W):
    R = [(max(3, math.ceil(np.linalg.norm(a) * d)), max(3, math.ceil(np.linalg.norm(b) * d))) for _, a, b in F]
    R = [(w, h, i, False) if w <= h else (h, w, i, True) for i, (w, h) in enumerate(R)]; R.sort(key=lambda r: (-r[1], -r[0]))
    P = {}; x = 2; colonne = []  # colonne di pari larghezza, riempite dall'alto
    for w, h, i, g in R:
        for c in colonne:
            if w <= c[1] and c[2] + h + 4 <= W: P[i] = (c[0], c[2], w, h, g); c[2] += h + 4; break
            if w <= c[1] and c[2] + h + 4 > W: continue
        else:
            if x + w + 2 > W or h + 4 > W: return None
            colonne.append([x, w, 2 + h + 4]); P[i] = (x, 2, w, h, g); x += w + 4
    return P
d = 60.0 * LATO / 2048; P = None
while P is None: d *= .985; P = pacchetto(d, LATO)
print("densità", round(d, 1), "facce", len(F))
pos, nor, uv0, uv1, idx, luce = [], [], [], [], [], []
for i, (o, a, b) in enumerate(F):
    n = np.cross(a, b); n /= np.linalg.norm(n); x, y, w, h, g = P[i]; k = len(pos)
    for u, v in ((0, 0), (1, 0), (1, 1), (0, 1)):
        p = o + a * u + b * v; pos.append(p); nor.append(n)
        ax = np.argmax(np.abs(n)); uv0.append((p[2], p[1]) if ax == 0 else (p[0], -p[2]) if ax == 1 else (p[0], p[1]))
        U, V = (v, u) if g else (u, v); uv1.append(((x + .5 + U * (w - 1)) / LATO, (y + .5 + V * (h - 1)) / LATO))
    idx += [k, k + 1, k + 2, k, k + 2, k + 3]
if GR == "geo":
    A = [np.array(v, "<f4").ravel() for v in (pos, nor, uv0, uv1)]
    with open(QUI + "/../sito/a/padiglione.bin", "wb") as q: q.write(struct.pack("<II", len(pos), len(idx))); [q.write(v.tobytes()) for v in A]; q.write(np.array(idx, "<u2").tobytes())
    json.dump({"d": d}, open(QUI + "/geo.json", "w")); sys.exit()
# ---- Blender
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; B = lambda p: (p[0], -p[2], p[1])
def mat(n, col=None, em=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); o = N.nodes.new("ShaderNodeOutputMaterial")
    s = N.nodes.new("ShaderNodeEmission" if em else "ShaderNodeBsdfDiffuse"); s.inputs[0].default_value = (*([col] * 3), 1)
    if em: s.inputs[1].default_value = em
    N.links.new(s.outputs[0], o.inputs[0]); return m
def ogg(n, V, Q, m):
    me = bpy.data.meshes.new(n); me.from_pydata([B(v) for v in V], [], Q); me.materials.append(m); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); return o
mc = mat("scuro", .09); sala = ogg("sala", pos, [tuple(range(i, i + 4)) for i in range(0, len(pos), 4)], mc)
ul = sala.data.uv_layers.new(name="luce")
for l in sala.data.loops: ul.data[l.index].uv = uv1[l.vertex_index]
im = bpy.data.images.new("cotta", LATO, LATO, float_buffer=True, alpha=False); im.colorspace_settings.name = "Non-Color"
t = mc.node_tree.nodes.new("ShaderNodeTexImage"); t.image = im; mc.node_tree.nodes.active = t
nero = mat("nero", .02); PN = C["pannello"]
for j, p in enumerate(C["pezzi"]):
    c, s = math.cos(p["yaw"]), math.sin(p["yaw"]); nz = np.array([s, 0, c]); nx = np.array([c, 0, -s]); G = np.array([p["x"], p["y"], p["z"]]); q = G - nz * PN["dietro"]; q[1] = PN["y"]
    acceso = GR == str(j); w, h = PN["w"] / 2, PN["h"] / 2; up = np.array([0, 1, 0])
    def quad(n, o, r1, r2, m): return ogg(n, [o - nx * r1 - up * r2, o + nx * r1 - up * r2, o + nx * r1 + up * r2, o - nx * r1 + up * r2], [(0, 1, 2, 3)], m)
    quad("pan", q, w, h, mat("pan", 1, 3.2) if acceso else nero); quad("retro", q - nz * .08, w + .03, h + .03, nero)
    if acceso:  # alone tenue che esce dal retro, come una cornice luminosa
        for sx in (-1, 1):
            o = q + nx * sx * (w - .06) - nz * .14; ogg("bordo", [o - nx * .05 - up * h, o + nx * .05 - up * h, o + nx * .05 + up * h, o - nx * .05 + up * h][::-1], [(0, 1, 2, 3)], mat("b", 1, 5))
    # sagoma del capo, solo per l'ombra
    k = p["h"] / 2; W = k * .80
    V = [(-.62, -1), (.62, -1), (.62, .25), (1, .2), (1, .45), (.62, .8), (.25, 1), (-.25, 1), (-.62, .8), (-1, .45), (-1, .2), (-.62, .25)]
    for dz in (-.12, .12): ogg("capo", [G + nx * a * W + up * b * k + nz * dz for a, b in V], [tuple(range(12))], mat("capo", .12))
    if acceso:
        for (dx, dy, dz, e, r) in ((1.5, 2.2, 3.0, 60, .5), (-1.8, 2.2, 2.6, 30, .5)):
            la = bpy.data.lights.new("chiave", "SPOT"); la.energy = e * 6; la.spot_size = math.radians(58); la.spot_blend = .9; la.shadow_soft_size = r * .5
            o = bpy.data.objects.new("chiave", la); a = G + nx * dx + up * dy + nz * dz; a[1] = min(a[1], H - .65); o.location = B(a); o.rotation_euler = (Vector(B(G)) - Vector(B(a))).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(o)
if GR == "6":
    z = Z0
    while z > Z1 + .1:
        for k in (-1, 1): ogg("led", [np.array(v) for v in ((k * LED - .02, H - .03, z - .12), (k * LED + .02, H - .03, z - .12), (k * LED + .02, H - .03, z - PS + .12), (k * LED - .02, H - .03, z - PS + .12))][::-1], [(0, 1, 2, 3)], mat("led", 1, 26))
        z -= PS
if GR == "7":
    W = C["fondo"]; o = np.array([0, W["y"], Z1 + W["avanti"]]); a, b = W["w"] / 2, W["h"] / 2; # schermo largo quanto la sala: cielo scuro in alto, luce forte sulla fascia dell'orizzonte, più viva al centro
    for x0, x1, y0, y1, e in ((-a, a, W["y"] - b, W["y"] + b, .55), (-a, a, .75, 1.75, 2.2), (-2.6, 2.6, .85, 1.65, 5.5)):
        k = {.55: 0, 2.2: .01, 5.5: .02}[e]; ogg("fondo", [np.array(v) for v in ((x0, y0, o[2] + k), (x1, y0, o[2] + k), (x1, y1, o[2] + k), (x0, y1, o[2] + k))], [(0, 1, 2, 3)], mat("fondo", 1, e))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.max_bounces = cy.diffuse_bounces = 5; cy.sample_clamp_indirect = 4; cy.use_adaptive_sampling = False
b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 3
bpy.context.view_layer.objects.active = sala; sala.select_set(True); bpy.ops.object.bake(type="DIFFUSE")
A = np.empty(LATO * LATO * 4, "f4"); im.pixels.foreach_get(A); np.save(f"{QUI}/g{GR}-{LATO}.npy", A.reshape(LATO, LATO, 4)[..., :3].mean(2)); print("cotto", GR, float(A.max()))
