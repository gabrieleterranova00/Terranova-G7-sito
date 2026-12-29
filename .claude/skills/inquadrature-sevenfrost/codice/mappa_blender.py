# F4: zone tratteggiate che si disegnano e nomi appoggiati sul piano, in Blender.
# Il colore dell'oggetto comanda tutto: r = quanto è acceso, g = quanto è disegnato (0-1), alpha = opacità.
import bpy, math, numpy as np
RAD = math.pi / 180

def luce(nome, colore, forza, disegna=False, tratti=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    def mt(op, a, b):
        n = N.new("ShaderNodeMath"); n.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    O = N.new("ShaderNodeOutputMaterial"); E = N.new("ShaderNodeEmission"); T = N.new("ShaderNodeBsdfTransparent"); X = N.new("ShaderNodeMixShader"); I = N.new("ShaderNodeObjectInfo"); S = N.new("ShaderNodeSeparateColor")
    L.new(I.outputs["Color"], S.inputs[0]); E.inputs[0].default_value = (*colore, 1); L.new(mt("MULTIPLY", S.outputs[0], forza), E.inputs[1]); f = I.outputs["Alpha"]
    if disegna:
        U = N.new("ShaderNodeUVMap"); V = N.new("ShaderNodeSeparateXYZ"); L.new(U.outputs[0], V.inputs[0]); f = mt("MULTIPLY", f, mt("LESS_THAN", V.outputs[0], S.outputs[1]))
        if tratti: f = mt("MULTIPLY", f, mt("LESS_THAN", mt("FRACT", mt("MULTIPLY", V.outputs[0], tratti), None), .58))
    L.new(f, X.inputs[0]); L.new(T.outputs[0], X.inputs[1]); L.new(E.outputs[0], X.inputs[2]); L.new(X.outputs[0], O.inputs[0]); m.surface_render_method = "BLENDED"; return m

def contorno(x0, x1, y0, y1, r, passo=.1):      # rettangolo ad angoli tondi, in senso orario, punti fitti
    P = [(x0 + r, y1)]
    for cx, cy, a in ((x1 - r, y1 - r, 90), (x1 - r, y0 + r, 0), (x0 + r, y0 + r, -90), (x0 + r, y1 - r, -180)): P += [(cx + r * math.cos(b), cy + r * math.sin(b)) for b in np.linspace(a * RAD, (a - 90) * RAD, 14)]
    Q = [P[0]]
    for q in P[1:]:
        o = Q[-1]; l = math.hypot(q[0] - o[0], q[1] - o[1]); n = max(1, int(l / passo))
        if l > 1e-4: Q += [(o[0] + (q[0] - o[0]) * k / n, o[1] + (q[1] - o[1]) * k / n) for k in range(1, n + 1)]
    return Q

def _oggetto(nome, dati, mat, z): o = bpy.data.objects.new(nome, dati); bpy.context.scene.collection.objects.link(o); dati.materials.append(mat); o.location.z = z; return o

def tratteggio(nome, P, largo, colore, forza, passo=.5, z=0.):      # striscia piatta lungo P, uv.x = percorso 0-1
    p = np.asarray(P, float); d = np.gradient(p, axis=0); n = np.stack([-d[:, 1], d[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); k = len(p); U = L / L[-1]
    me = bpy.data.meshes.new(nome); me.from_pydata([(*q, 0) for q in p + n * largo / 2] + [(*q, 0) for q in p - n * largo / 2], [], [(i, i + k, i + 1 + k, i + 1) for i in range(k - 1)]); uv = me.uv_layers.new(name="UVMap")
    for l in me.loops: uv.data[l.index].uv = (U[l.vertex_index % k], 0)
    return _oggetto(nome, me, luce(nome + "-m", colore, forza, True, max(3, round(L[-1] / passo))), z)

def fondo(nome, P, colore, z): me = bpy.data.meshes.new(nome); me.from_pydata([(x, y, 0) for x, y in P[::3]], [], [tuple(range(len(P[::3])))]); return _oggetto(nome, me, luce(nome + "-m", colore, .55), z)

def nome_a_terra(nome, testo, alto, colore, forza, x, y, gradi, font, z=0.):      # gradi = giro della telecamera quando la mappa si legge
    c = bpy.data.curves.new(nome, "FONT"); c.body = testo; c.font = bpy.data.fonts.load(font, check_existing=True); c.size = alto; c.extrude = .012; c.align_x = "CENTER"; o = _oggetto(nome, c, luce(nome + "-m", colore, forza), z); o.location = (x, y, z); o.rotation_euler = (0, 0, gradi * RAD); return o

def accendi(t, contorno_, nome_, fondo_, t0, durata=.75):      # da chiamare a ogni fotogramma prima di cuocere le chiavi
    p = 1 - (1 - min(1, max(0, (t - t0) / durata))) ** 1.7; q = 1 - (1 - min(1, max(0, (t - t0 - durata * .45) / .38))) ** 3; lampo = math.exp(-((t - t0 - durata) / .22) ** 2)
    if contorno_: contorno_.color = (1 + .7 * lampo, p * 1.002 - .001, 0, 1 if p > 0 else 0)
    if nome_: nome_.color = (1 + .5 * lampo, 1, 0, q); nome_.scale = (max(.001, (.86 + .14 * q) if q > .001 else 0),) * 3
    if fondo_: fondo_.color = (1, 1, 0, (.13 + .10 * lampo) * q)
