# I tre luoghi della linea sport, dietro ai capi (Blender Cycles). Uso: python scene.py <alba|pista|discesa> <campioni> <altezza>
import bpy, numpy as np, math, sys, cv2, os
from mathutils import Vector
from scipy import ndimage as nd
n, SPP, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); W = round(H * .75); Q = os.path.dirname(os.path.abspath(__file__)); R = np.random.default_rng({"alba": 11, "pista": 5, "discesa": 23}[n])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def onde(h, w, s, ott, creste=0):
    y = np.zeros((h, w)); k = 1.
    for o in range(ott):
        g = nd.gaussian_filter(R.standard_normal((h, w)), s / 2 ** o, mode="wrap"); g /= g.std(); y += k * ((1 - np.abs(g)) * (1 if creste else 0) + g * (0 if creste else 1)); k *= .5
    return y
def mat(nome, col, ruv=.8, em=None, forza=1, spec=.3):
    m = bpy.data.materials.new(nome); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); o = N.new("ShaderNodeOutputMaterial")
    if em: s = N.new("ShaderNodeEmission"); s.inputs[0].default_value = (*em, 1); s.inputs[1].default_value = forza
    else: s = N.new("ShaderNodeBsdfPrincipled"); s.inputs["Base Color"].default_value = (*col, 1); s.inputs["Roughness"].default_value = ruv; s.inputs["Specular IOR Level"].default_value = spec
    m.node_tree.links.new(s.outputs[0], o.inputs[0]); return m
def griglia(X, Y, Z, m):
    h, w = Z.shape; k = np.arange(h * w).reshape(h, w); F = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], 2).reshape(-1, 4); me = bpy.data.meshes.new("t"); me.from_pydata(np.stack([X, Y, Z], 2).reshape(-1, 3).tolist(), [], F.tolist()); me.materials.append(m)
    me.polygons.foreach_set("use_smooth", np.ones(len(F), bool)); o = bpy.data.objects.new("t", me); sc.collection.objects.link(o); return o
def scat(c, d, m): bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = d; o.data.materials.append(m); return o
def luce(t, c, e, col, verso=None, dim=1, ang=60):
    l = bpy.data.lights.new("l", t); l.energy = e; l.color = col; o = bpy.data.objects.new("l", l); o.location = c; sc.collection.objects.link(o)
    if t == "AREA": l.size = dim
    if t == "SUN": l.angle = dim
    if t == "SPOT": l.spot_size = math.radians(ang); l.spot_blend = 1; l.shadow_soft_size = dim
    if verso is not None: o.rotation_euler = (Vector(verso) - Vector(c)).to_track_quat("-Z", "Y").to_euler()
    return o
c = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", c); sc.collection.objects.link(cam); sc.camera = cam; c.sensor_fit = "VERTICAL"; c.angle = math.radians(46); c.clip_end = 900; cam.location = (0, 0, 1.9); cam.rotation_euler = (math.radians(90), 0, 0); c.shift_y = .07   # orizzonte a .43
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; B = w.node_tree.nodes["Background"].inputs; nev = mat("neve", (.80, .85, .95), .80, spec=.12)
if n != "pista":   # grana della neve e onde lasciate dal vento
    T = nev.node_tree; p = T.nodes["Principled BSDF"]; g = T.nodes.new("ShaderNodeNewGeometry"); m1 = T.nodes.new("ShaderNodeMapping"); m1.inputs["Scale"].default_value = (.55, 2.2, 1); a = T.nodes.new("ShaderNodeTexNoise"); a.inputs["Scale"].default_value = 1.5; a.inputs["Detail"].default_value = 7; a.inputs["Roughness"].default_value = .62; b = T.nodes.new("ShaderNodeTexNoise"); b.inputs["Scale"].default_value = 26; b.inputs["Detail"].default_value = 5
    T.links.new(g.outputs["Position"], m1.inputs[0]); T.links.new(m1.outputs[0], a.inputs["Vector"]); T.links.new(g.outputs["Position"], b.inputs["Vector"]); u = T.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = .75; u.inputs["Distance"].default_value = .16 if n == "alba" else .07; v = T.nodes.new("ShaderNodeBump"); v.inputs["Strength"].default_value = .45; v.inputs["Distance"].default_value = .016
    T.links.new(a.outputs[0], u.inputs["Height"]); T.links.new(b.outputs[0], v.inputs["Height"]); T.links.new(u.outputs[0], v.inputs["Normal"]); T.links.new(v.outputs[0], p.inputs["Normal"])
def montagne(d0, d1, larg, alt, seme=0, nx=420, ny=260, conca=.35, cx=0):
    x = np.linspace(-larg, larg, nx); y = np.linspace(d0, d1, ny); X, Y = np.meshgrid(x, y); z = onde(ny, nx, 44, 7, 1); z = (z - z.min()) / (z.max() - z.min()); f = np.clip((y - d0) / (d1 - d0) * 1.7, 0, 1)[:, None] ** 1.3; v = conca + (1 - conca) * np.clip(np.abs(x - cx) / larg * 1.7, 0, 1)[None] ** .8
    Z = z ** 1.5 * alt * f * v - 1.0; o = griglia(X, Y, Z, None or roccia); return Z
# roccia con neve dove la pendenza è dolce
roccia = bpy.data.materials.new("roccia"); roccia.use_nodes = True; T = roccia.node_tree; N = T.nodes; p = N["Principled BSDF"]; g = N.new("ShaderNodeNewGeometry"); sp = N.new("ShaderNodeSeparateXYZ"); T.links.new(g.outputs["Normal"], sp.inputs[0]); no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = .55; no.inputs["Detail"].default_value = 9; ad = N.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = .55; T.links.new(no.outputs[0], ad.inputs[0]); T.links.new(sp.outputs[2], ad.inputs[2])
ra = N.new("ShaderNodeValToRGB"); ra.color_ramp.elements[0].position = .80; ra.color_ramp.elements[0].color = (.035, .04, .05, 1); ra.color_ramp.elements[1].position = .92; ra.color_ramp.elements[1].color = (.84, .87, .93, 1); T.links.new(ad.outputs[0], ra.inputs[0]); T.links.new(ra.outputs[0], p.inputs["Base Color"]); p.inputs["Roughness"].default_value = .7
def piano(ond, m, d1=140, larg=70, solchi=None):
    y = np.concatenate([np.linspace(1.2, 14, 420), np.linspace(14, d1, 300)[1:]]); x = np.linspace(-1, 1, 520); x = np.sign(x) * (.12 * np.abs(x) + .88 * np.abs(x) ** 1.8) * larg; X, Y = np.meshgrid(x, y); r = onde(256, 256, 22, 6); r = r / r.std(); Z = nd.map_coordinates(r, [(Y * 5.1) % 256, (X * 5.1) % 256], order=1, mode="wrap") * ond
    r2 = onde(256, 256, 40, 3); Z += nd.map_coordinates(r2 / r2.std(), [(Y * 1.1) % 256, (X * 1.1 + 40) % 256], order=1, mode="wrap") * ond * 4
    if solchi: Z += solchi(X, Y)
    griglia(X, Y, Z, m)
if n == "alba":
    B[0].default_value = (.20, .27, .50, 1); B[1].default_value = .30; montagne(52, 170, 120, 74, conca=.04, cx=16); piano(.055, nev)
    luce("SUN", (0, 0, 0), 5.5, (1, .46, .13), (-.127, -1, -.150), .02); luce("SUN", (0, 0, 0), .30, (.45, .60, 1), (.5, 1, -.9), .3)
elif n == "pista":
    B[0].default_value = (.05, .10, .22, 1); B[1].default_value = .35; gh = mat("ghiaccio", (.018, .040, .085), .20, spec=.8); T = gh.node_tree; p = T.nodes["Principled BSDF"]; no = T.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 90; no.inputs["Detail"].default_value = 8; bu = T.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = .16; bu.inputs["Distance"].default_value = .02; T.links.new(no.outputs[0], bu.inputs["Height"]); T.links.new(bu.outputs[0], p.inputs["Normal"])
    n2 = T.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 7; n2.inputs["Detail"].default_value = 10; ra2 = T.nodes.new("ShaderNodeValToRGB"); ra2.color_ramp.elements[0].position = .35; ra2.color_ramp.elements[0].color = (.12, .12, .12, 1); ra2.color_ramp.elements[1].position = .7; ra2.color_ramp.elements[1].color = (.42, .42, .42, 1); T.links.new(n2.outputs[0], ra2.inputs[0]); T.links.new(ra2.outputs[0], p.inputs["Roughness"])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 60, 0)); o = bpy.context.object; o.scale = (17, 130, 1); o.data.materials.append(gh)
    bia = mat("riga", (.8, .9, 1), .5, em=(.62, .84, 1), forza=1.5)
    for i in range(-6, 7): scat((i * 1.22 + .61, 62, .004), (.055, 125, .006), bia)
    for k in (-1, 1):
        x = np.linspace(8.4, 60, 200) * k; y = np.linspace(-2, 130, 420); X, Y = np.meshgrid(x, y); r = onde(420, 200, 14, 5); Z = np.clip((np.abs(X) - 8.4) / 1.6, 0, 1) ** .7 * .75 + r / r.std() * .07 * np.clip(np.abs(X) - 8.4, 0, 1); griglia(X, Y, Z, nev)
        for j, y0 in enumerate((14, 27, 40, 53, 66, 79, 92)):
            scat((k * 10.4, y0, 4.6), (.13, .13, 9.2), mat("palo", (.02, .02, .025), .4)); f = scat((k * 10.1, y0 - .1, 9.3), (1.7, .16, .85), mat("faro", (1, 1, 1), em=(.86, .95, 1), forza=34)); f.rotation_euler = (math.radians(-22), 0, k * math.radians(24)); luce("SPOT", (k * 10.0, y0 - .4, 9.2), 5200, (.80, .92, 1), (k * -1, y0 - 5, 0), .5, 110)
    montagne(118, 200, 120, 26, conca=.6)
else:
    B[0].default_value = (.05, .11, .30, 1); B[1].default_value = .26; via = lambda y: 1.5 * np.sin(y * .075 + .5) * np.clip(y / 16, 0, 1) + .15
    def solchi(X, Y): d = X - via(Y); return -.11 * (np.exp(-((d - .24) / .085) ** 2) + np.exp(-((d + .24) / .085) ** 2)) + .035 * (np.exp(-((d - .40) / .07) ** 2) + np.exp(-((d + .40) / .07) ** 2)) + .035 * np.exp(-(d / .08) ** 2)   # due binari paralleli nella neve
    piano(.032, nev, solchi=solchi); montagne(62, 170, 115, 62, conca=.25, cx=6); luce("SUN", (0, 0, 0), .42, (.50, .70, 1), (-.8, .55, -.42), .03)
    pal = mat("palo", (.02, .02, .025), .5); oro = mat("lume", (1, 1, 1), em=(1, .62, .22), forza=16)
    for i, y0 in enumerate(np.geomspace(5.2, 82, 13)):
        for k in (-1, 1): x0 = float(via(y0)) + k * (1.55 + .012 * y0); scat((x0, y0, .55), (.035, .035, 1.1), pal); bpy.ops.mesh.primitive_uv_sphere_add(radius=.062 + .0016 * y0, location=(x0, y0, 1.14)); bpy.context.object.data.materials.append(oro); luce("POINT", (x0, y0, 1.02), 5.5 + .30 * y0, (1, .60, .22))
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 4; cy.sample_clamp_indirect = 3; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "OPEN_EXR"; sc.render.image_settings.color_mode = "RGBA"; sc.render.filepath = f"{Q}/{n}.exr"; bpy.ops.render.render(write_still=True)
# profondità: stessa inquadratura, materiale che scrive la distanza
d = bpy.data.materials.new("d"); d.use_nodes = True; N = d.node_tree.nodes; N.clear(); o = N.new("ShaderNodeOutputMaterial"); e = N.new("ShaderNodeEmission"); q = N.new("ShaderNodeCameraData"); d.node_tree.links.new(q.outputs["View Distance"], e.inputs[0]); d.node_tree.links.new(e.outputs[0], o.inputs[0]); bpy.context.view_layer.material_override = d; cy.samples = 4; cy.use_denoising = False; cy.max_bounces = 0; sc.render.filepath = f"{Q}/{n}-d.exr"; bpy.ops.render.render(write_still=True); print("fatto", n)
