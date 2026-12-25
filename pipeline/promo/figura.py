# Figura umana a sfaccettature, senza volto, dalla figura base di MakeHuman (pubblico dominio, CC0).
# File necessari in una cartella: base.obj, default.mhskel, default_weights.mhw, caucasian-male-young.target, universal-male-young-averagemuscle-averageweight.target
import bpy, bmesh, json, math, os, random
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

class Figura:
    def __init__(self, cartella):
        P = lambda f: os.path.join(cartella, f)
        v, gruppi, g = [], {}, None
        for r in open(P("base.obj")):
            if r.startswith("v "): v.append([float(x) for x in r.split()[1:4]])
            elif r.startswith("g "): g = r.split()[1]
            elif r.startswith("f "): gruppi.setdefault(g, []).append([int(x.split("/")[0]) - 1 for x in r.split()[1:]])
        v = np.array(v)
        for t in ("caucasian-male-young", "universal-male-young-averagemuscle-averageweight"):
            for r in open(P(t + ".target")):
                if r[0] != "#" and r.strip(): i, *d = r.split(); v[int(i)] += [float(x) for x in d]
        sk = json.load(open(P("default.mhskel"))); w = json.load(open(P("default_weights.mhw")))["weights"]
        z = lambda a: np.stack([a[..., 0], -a[..., 2], a[..., 1]], -1) * 0.1  # metri, z in alto, guarda verso -y
        self.v = z(v); suolo = self.v[[i for f in gruppi["body"] for i in f]][:, 2].min(); self.v[:, 2] -= suolo
        gi = {n: self.v[ix].mean(0) for n, ix in sk["joints"].items()}
        self.ossa = {n: (b["parent"], gi[b["head"]], gi[b["tail"]]) for n, b in sk["bones"].items()}
        self.pesi = w; self.corpo = gruppi["body"]
        dom = [None] * len(self.v); top = np.zeros(len(self.v))
        for n, l in w.items():
            for i, p in l:
                if p > top[i]: top[i], dom[i] = p, n
        self.dom = dom

    def posa(self, rot, sposta=(0, 0, 0)):
        """rot: osso -> lista di (asse, gradi) negli assi del mondo; i figli seguono i padri."""
        M = {}
        def g(n):
            if n in M: return M[n]
            p, testa, _ = self.ossa[n]; m = g(p) if p else Matrix.Translation(Vector(sposta))
            r = Matrix.Identity(4)
            for asse, gradi in rot.get(n, []): r = Matrix.Rotation(math.radians(gradi), 4, asse) @ r
            M[n] = m @ Matrix.Translation(Vector(testa)) @ r @ Matrix.Translation(-Vector(testa)); return M[n]
        out, tot = np.zeros_like(self.v), np.zeros(len(self.v)); h = np.c_[self.v, np.ones(len(self.v))]
        for n, l in self.pesi.items():
            if not l: continue
            m = np.array(g(n))[:3]; ix = np.array([i for i, _ in l]); p = np.array([q for _, q in l])
            out[ix] += (h[ix] @ m.T) * p[:, None]; tot[ix] += p
        ok = tot > 1e-6; out[ok] /= tot[ok, None]; out[~ok] = (h[~ok] @ np.array(g("root"))[:3].T)
        self.M = {n: g(n) for n in self.ossa}
        return out

def pezzo(nome, v, facce, m, gonfia=0.0, tieni=1.0, spessore=0.0, liscia=0):
    usati = sorted({i for f in facce for i in f}); k = {i: j for j, i in enumerate(usati)}
    me = bpy.data.meshes.new(nome); me.from_pydata([tuple(v[i]) for i in usati], [], [[k[i] for i in f] for f in facce]); me.materials.append(m)
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    for _ in range(liscia): bmesh.ops.smooth_vert(b, verts=b.verts, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    b.normal_update()
    if gonfia:
        n = {q: q.normal.copy() for q in b.verts}
        for q, d in n.items(): q.co += d * gonfia
    b.to_mesh(me); b.free()
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    if tieni < 1: d = o.modifiers.new("d", "DECIMATE"); d.ratio = tieni
    if spessore: s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = spessore; s.offset = -1
    return o

def guscio(nome, punti, m, tieni=1.0):
    b = bmesh.new()
    for p in punti: b.verts.new(p)
    r = bmesh.ops.convex_hull(b, input=b.verts); bmesh.ops.delete(b, geom=[g for g in b.verts if not g.link_faces], context="VERTS")
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=0.006); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    me = bpy.data.meshes.new(nome); b.to_mesh(me); b.free(); me.materials.append(m)
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    if tieni < 1: d = o.modifiers.new("d", "DECIMATE"); d.ratio = tieni
    return o

def veste(F, v, mats, dettaglio=0.16, manica=0.62):
    """mats: pelle, capelli, maglia, pantaloni, scarpe. Restituisce gli oggetti per nome."""
    R, dom = F.v, F.dom; c = lambda f: R[f].mean(0)
    ap = lambda f, *n: any((dom[i] or "").startswith(n) for i in f)
    collo = F.ossa["neck01"][1][2]
    def zona(f):
        d = dom[f[0]] or ""; p = c(f)
        if d.startswith(("foot", "toe")) or (d.startswith("lowerleg02") and p[2] < 0.085): return "scarpe"
        if d.startswith(("upperleg", "lowerleg")) or (d.startswith(("root", "pelvis")) and p[2] < 0.90): return "pantaloni"
        if d.startswith(("lowerarm", "wrist", "metacarpal", "finger")): return "pelle"
        if d.startswith("upperarm"):
            l = "L" if d.endswith("L") else "R"; a, b = F.ossa["upperarm01." + l][1], F.ossa["upperarm02." + l][2]; t = np.dot(p - a, b - a) / np.dot(b - a, b - a)
            return "maglia" if t < manica else "pelle"
        if not d.startswith(("head", "jaw")) and abs(p[0]) < 0.20 and p[2] > collo - 0.10: return "maglia" if p[2] < collo + 0.006 + 0.4 * (p[1] - F.ossa["neck01"][1][1]) else "collo"
        if d.startswith(("neck", "head", "jaw", "special", "tongue", "eye", "orbicularis", "oculi", "levator", "oris", "temporalis", "risorius")) or p[2] > F.ossa["neck01"][1][2] + 0.012: return "collo" if d.startswith("neck") else "testa"
        return "maglia"
    z = {}; collo = F.ossa["neck01"][1][2]
    for f in F.corpo:
        n, p = zona(f), c(f); z.setdefault(n, []).append(f)
        # le stoffe si sovrappongono di qualche centimetro, così agli orli non si aprono fessure
        if n == "pantaloni" and p[2] > 0.875: z.setdefault("maglia", []).append(f)
        if n == "maglia" and 0.86 < p[2] < 0.99 and abs(p[0]) < 0.25: z.setdefault("pantaloni", []).append(f)
        if n == "maglia" and p[2] > collo - 0.06 and abs(p[0]) < 0.09: z.setdefault("collo", []).append(f)
        if n == "maglia" and (dom[f[0]] or "").startswith("upperarm02"): z.setdefault("pelle", []).append(f)
        if n == "pantaloni" and p[2] < 0.13: z.setdefault("scarpe", []).append(f)
    o = {}
    pelle = z["pelle"]; o["pelle"] = pezzo("pelle", v, pelle, mats["pelle"], tieni=dettaglio * 1.4)
    # collo pieno (senza mento) e girocollo a costine
    ic = [i for f in F.corpo for i in f if (dom[i] or "").startswith("neck") and abs(R[i][0]) < 0.062 and R[i][1] > F.ossa["neck01"][1][1] - 0.052]; base = [i for f in F.corpo for i in f if collo - 0.05 < R[i][2] < collo + 0.02 and abs(R[i][0]) < 0.062]
    o["collo"] = guscio("collo", [v[i] for i in set(ic + base)], mats["pelle"], 0.4)
    n1, n2 = np.array(F.M["neck01"]), F.ossa["neck01"][1]; cu = bpy.data.curves.new("girocollo", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0095; cu.bevel_resolution = 1; sp = cu.splines.new("POLY"); sp.points.add(17); sp.use_cyclic_u = True
    for k, q in enumerate(sp.points): a = k * math.pi / 9; q.co = (*(n1 @ np.array([0.076 * math.sin(a), n2[1] - 0.004 - 0.074 * math.cos(a), n2[2] + 0.004 - 0.030 * math.cos(a), 1]))[:3], 1)
    cu.materials.append(mats["maglia"]); o["girocollo"] = bpy.data.objects.new("girocollo", cu); bpy.context.scene.collection.objects.link(o["girocollo"])
    o["maglia"] = pezzo("maglia", v, z["maglia"], mats["maglia"], 0.021, dettaglio, 0, 4)
    o["pantaloni"] = pezzo("pantaloni", v, z["pantaloni"], mats["pantaloni"], 0.011, dettaglio, 0, 3)
    for l in "LR":
        q = {i for f in z["scarpe"] for i in f if (R[i][0] > 0) == (l == "L")}; b = np.mean([v[i] for i in q], 0)
        o["scarpa" + l] = guscio("scarpa" + l, [b + (v[i] - b) * [1.16, 1.08, 1.10] for i in q], mats["scarpe"], 0.35)
    # testa: uovo sfaccettato senza lineamenti, orecchie comprese nel volume, capelli mossi
    ix = sorted({i for f in F.corpo for i in f if R[i][2] > collo + 0.03 and not (dom[i] or "neck").startswith(("neck", "spine", "clavicle", "shoulder", "breast", "upperarm", "lowerarm", "wrist", "finger", "metacarpal"))}); T = R[ix]; ce = (T.min(0) + T.max(0)) / 2; alt = np.ptp(T[:, 2])
    larg = [i for i in ix if abs(R[i][0]) < 0.074]
    o["testa"] = guscio("testa", [v[i] for i in larg], mats["pelle"], 0.45)
    random.seed(4); m = np.array(F.M["head"])[:3]
    cap, vv, ff = [], [], []; cute = []
    for i in larg:
        q = R[i]; h = (q[2] - ce[2]) / (alt / 2); d = (q[1] - ce[1]) / (np.ptp(T[:, 1]) / 2)  # d: -1 fronte, 1 nuca
        n = q - (ce + [0, 0.01, 0]); n = n / np.linalg.norm(n)
        if h > 0.10 - 0.55 * d: cap.append(m @ np.r_[q + n * 0.007, 1]); cute.append((q, n, h, d))
    # ciocche: piccole piramidi orientate, corte ai lati e mosse in alto
    presi = []
    for q, n, h, d in sorted(cute, key=lambda c: random.random()):
        if any(np.linalg.norm(q - p) < 0.017 for p in presi): continue
        presi.append(q); su = max(0, min(1, (h - 0.35) / 0.4)); l = 0.016 + su * (0.026 + 0.020 * random.random()); dire = n + su * np.array([0.35, -0.55 if d < 0.3 else 0.1, 0.25]) + (1 - su) * np.array([0, 0.25, -0.55]) + np.array([random.uniform(-.25, .25) for _ in range(3)]); dire /= np.linalg.norm(dire)
        a = np.cross(n, [0.3, 0.2, 1]); a /= np.linalg.norm(a); b_ = np.cross(n, a); r = 0.015 + 0.006 * su; k = len(vv); g0 = random.uniform(0, 2)
        for j in range(4): w_ = g0 + j * math.pi / 2; vv.append((m @ np.r_[q + n * 0.002 + (a * math.cos(w_) + b_ * math.sin(w_)) * r, 1])[:3])
        vv.append((m @ np.r_[q + n * 0.004 + dire * l, 1])[:3]); ff += [(k + j, k + (j + 1) % 4, k + 4) for j in range(4)]
    me = bpy.data.meshes.new("ciuffo"); me.from_pydata(vv, [], ff); me.materials.append(mats["capelli"]); o["ciuffo"] = bpy.data.objects.new("ciuffo", me); bpy.context.scene.collection.objects.link(o["ciuffo"])
    o["capelli"] = guscio("capelli", cap, mats["capelli"], 0.5)
    return o

def decalco(maglia, immagine, largo, centro, verso, su, m=None, forza=0.0, passi=24, alza=0.0035):
    """Stampa/ricamo: griglia appoggiata sulla maglia. centro = punto davanti al petto, verso = direzione della proiezione."""
    dg = bpy.context.evaluated_depsgraph_get(); t = BVHTree.FromObject(maglia, dg)
    im = bpy.data.images.load(immagine, check_existing=True); alto = largo * im.size[1] / im.size[0]
    verso, su = Vector(verso).normalized(), Vector(su).normalized(); dx = verso.cross(su).normalized(); centro = Vector(centro)
    px, py = passi, max(4, round(passi * alto / largo)); vs, uv = [], []
    for j in range(py + 1):
        for i in range(px + 1):
            a, b = i / px, j / py; p = centro + dx * (a - .5) * largo + su * (b - .5) * alto; h = t.ray_cast(p, verso)
            vs.append((h[0] - verso * alza) if h[0] else None); uv.append((a, b))
    W = px + 1; fs = [(j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i) for j in range(py) for i in range(px)]
    fs = [f for f in fs if all(vs[i] is not None for i in f)]
    me = bpy.data.meshes.new("decalco"); me.from_pydata([v or (0, 0, 0) for v in vs], [], fs); l = me.uv_layers.new()
    for q in me.polygons:
        for k in q.loop_indices: l.data[k].uv = uv[me.loops[k].vertex_index]
    if m is None:
        m = bpy.data.materials.new("decalco"); m.use_nodes = True; n, k = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]; x = n.new("ShaderNodeTexImage"); x.image = im
        k.new(x.outputs["Color"], b.inputs["Base Color"]); k.new(x.outputs["Alpha"], b.inputs["Alpha"]); b.inputs["Roughness"].default_value = 0.5
        if forza: k.new(x.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = forza
    me.materials.append(m); o = bpy.data.objects.new("decalco", me); bpy.context.scene.collection.objects.link(o); return o
