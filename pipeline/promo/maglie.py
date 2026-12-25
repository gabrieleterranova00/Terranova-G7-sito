# Maglie: ricostruisce il tessuto sotto le scritte, ingrandisce 4x (Real-ESRGAN compatto, onnx), scontorna e rifà l'etichetta del collo.
# Uso: python -I maglie.py <fotogrammi 720x1280 originali> <cartella capi di togli_testo.py> <srvgg.onnx> <font.ttf> <uscita>
import sys, os
import numpy as np, cv2, onnxruntime as ort
from rembg import remove, new_session
from scipy.interpolate import PchipInterpolator as curva
from PIL import Image, ImageDraw, ImageFont
orig, capi, modello, font, out = sys.argv[1:6]; os.makedirs(out, exist_ok=True)
rete = ort.InferenceSession(modello); seg = new_session("isnet-general-use"); rng = np.random.default_rng(7)
def x4(im):
    x = im[..., ::-1].astype(np.float32).transpose(2, 0, 1)[None] / 255
    y = rete.run(None, {"input": x})[0][0].transpose(1, 2, 0)[..., ::-1]
    return np.clip(y * 255, 0, 255).astype(np.uint8)
def alfa(im): return np.array(remove(Image.fromarray(im[..., ::-1]), session=seg, only_mask=True)).astype(np.float32) / 255
# contorno del busto misurato sull'originale ingrandito 1,5x da (80, 620): lato sinistro e destro (x, y), orlo (x, y)
BUSTO = {
 "g7oro": ([(167,0),(163,225),(158,420),(160,480),(166,508)], [(666,0),(663,225),(666,440),(667,480),(660,508)], [(150,500),(166,508),(240,521),(380,529),(540,525),(640,512),(680,495)]),
 "polo": ([(187,0),(186,150),(180,300),(167,480),(163,525),(170,543)], [(675,0),(677,200),(686,420),(690,520),(682,545)], [(150,530),(170,543),(260,557),(400,565),(540,562),(660,551),(700,536)]),
 "maglione": ([(178,0),(172,150),(165,300),(170,420),(167,500),(176,528)], [(665,0),(662,180),(669,330),(658,500),(650,528)], [(150,518),(176,527),(300,534),(420,536),(560,533),(650,526),(680,515)]),
 "tshirt": ([(167,0),(166,100),(153,280),(140,420),(133,540),(139,580)], [(673,0),(670,220),(678,400),(686,530),(680,580)], [(120,568),(139,580),(220,594),(400,604),(560,601),(660,588),(700,572)]),
 "maniche": ([(155,0),(153,150),(150,300),(137,440),(130,540),(136,610)], [(685,0),(683,200),(686,380),(693,560),(686,612)], [(115,598),(136,610),(240,624),(370,635),(520,633),(640,623),(705,604)]),
 "spalle": ([(170,0),(167,200),(160,330),(148,480),(143,560),(152,580)], [(672,0),(668,220),(668,350),(676,500),(678,560),(668,585)], [(130,566),(152,580),(240,596),(400,608),(560,604),(650,590),(690,570)]),
}
def busto(n):
    s, d, o = BUSTO[n]; f = lambda v, i, j: curva([p[i] for p in v], [p[j] for p in v])
    fs, fd, fo = f(s, 1, 0), f(d, 1, 0), f(o, 0, 1)
    X = lambda g, y: 80 + g(np.clip((y - 620) * 1.5, 0, s[-1][1])) / 1.5
    return (lambda y: X(fs, y)), (lambda y: X(fd, y)), (lambda x: 620 + fo(np.clip((x - 80) * 1.5, o[0][0], o[-1][0])) / 1.5)
# fotogramma, centro, righe pulite sopra e sotto la scritta, nome sull'etichetta e suo centro (x, y, larghezza, altezza)
T = {"g7oro": (142, 358, (818, 914), None), "polo": (213, 368, (784, 966), ("SEVENFROST", 366.5, 296, 44, 16)), "maglione": (232, 359, None, None),
     "tshirt": (250, 363, (804, 912), ("SEVENFROST", 363, 303, 48, 16)), "maniche": (268, 360, (790, 992), ("FROST7", 361.5, 300, 50, 18)), "spalle": (284, 360, (784, 998), ("FROST7", 363, 316, 46, 17))}
for n, (f, c, banda, tag) in T.items():
    if len(sys.argv) > 6 and n not in sys.argv[6:]: continue
    im = cv2.imread(f"{capi}/{n}.png"); L, R, O = busto(n)
    if banda:
        o = cv2.imread(f"{orig}/{f:04d}.png").astype(np.float32); y0, y1 = banda; l0, r0, l1, r1 = L(y0), R(y0), L(y1), R(y1)
        su, giu = o[y0 - 10:y0].mean(0), o[y1:y1 + 4].mean(0); im = im.astype(np.float32)
        u = np.linspace(0, 1, 600); riga = lambda s, l, r: np.stack([np.interp(l + 3 + u * (r - l - 6), np.arange(720), s[:, k]) for k in range(3)], 1)
        A, B = riga(su, l0, r0), riga(giu, l1, r1); grana = cv2.GaussianBlur(rng.normal(0, 1, (y1 - y0, 720)).astype(np.float32), (0, 0), 0.8) * 1.6
        for y in range(y0, y1):
            t = (y - y0) / (y1 - y0); s = t * t * (3 - 2 * t); l, r = float(L(y)), float(R(y))
            x = np.arange(int(l) - 6, int(r) + 7); q = np.clip((x - l) / (r - l), 0, 1); v = A * (1 - s) + B * s
            im[y, x] = np.stack([np.interp(q, u, v[:, k]) for k in range(3)], 1) + grana[y - y0, x][:, None]
        im = np.clip(im, 0, 255).astype(np.uint8)
    g = cv2.resize(x4(im), (1440, 2560), interpolation=cv2.INTER_AREA); a = alfa(g)
    x = np.clip(4 * c - np.arange(1440), 0, 1439).astype(int)  # il contorno sopra è simmetrico: un lato completa l'altro
    if n == "tshirt": a = np.where(np.arange(1440) > 2 * c, a[:, x], a)
    if n in ("maniche", "spalle"):
        a = np.maximum(a, a[:, x]); a[:1100] = cv2.morphologyEx(a, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))[:1100]
    if n == "tshirt": a[1095:1165, 1058:1078] = 0  # spiraglio sotto la manica
    if n != "maglione": a = np.clip((cv2.GaussianBlur(a, (0, 0), 5) - 0.55) * 4 + 0.5, 0, 1)  # contorno liscio
    X = np.arange(1440); fondo = 2 * O(X / 2)
    for y in range(1290 if n == 'maglione' else 1165, 2560):
        l, r = 2 * float(L(y / 2)), 2 * float(R(y / 2)); v = np.clip(X - l, 0, 1) * np.clip(r - X, 0, 1) * np.clip(fondo - y, 0, 1)
        if n == "maglione": a[y] = np.where((X > l - 8) & (X < r + 8), v, a[y] * (y < 1945))
        else: a[y] = v
    da = {"maglione": 1560, "g7oro": 1800, "spalle": 1960}.get(n)
    if da:  # sotto le scritte: via i resti dello sfondo
        z = g.astype(np.float32); m = (np.abs(z - np.median(z[1240:1500, 620:820].reshape(-1, 3), 0)).max(-1) < (60 if n == "spalle" else 20)).astype(np.float32); m[:da] = 1; m = cv2.erode(m, np.ones((5, 5)))
        w = cv2.GaussianBlur(m, (0, 0), 12); v = cv2.GaussianBlur(z * m[..., None], (0, 0), 12) / np.maximum(w, 1e-4)[..., None]; g = np.where(m[..., None] > 0, z, v).clip(0, 255).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.4).astype(np.uint8)); a[(lab != 1 + st[1:, 4].argmax()) & (a > 0.4)] = 0
    a = np.clip((a - 0.25) / 0.6, 0, 1); a = np.minimum(a, cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3))), (0, 0), 0.8))
    # colore dei bordi preso dall'interno: niente alone dello sfondo vecchio
    d = (cv2.erode(a, np.ones((7, 7))) > 0.95).astype(np.float32); w = cv2.GaussianBlur(d, (0, 0), 3); v = cv2.GaussianBlur(g * d[..., None], (0, 0), 3) / np.maximum(w, 1e-4)[..., None]
    g = np.where((d[..., None] == 0) & (w[..., None] > 1e-3), v, g).clip(0, 255).astype(np.uint8)
    p = Image.fromarray(np.dstack([g[..., ::-1], (a * 255).astype(np.uint8)]))
    if tag:
        s, x, y, L, H = tag; x, y, L, H = x * 2, y * 2, L * 2, H * 2; e = Image.new("RGBA", (L * 4, H * 4), (13, 13, 14, 255)); dr = ImageDraw.Draw(e); z = 4
        while dr.textlength(" ".join(s), font=ImageFont.truetype(font, z + 1)) < L * 4 * 0.78: z += 1
        dr.text((L * 2, H * 2), " ".join(s), font=ImageFont.truetype(font, z), fill=(228, 224, 214, 255), anchor="mm")
        e = e.resize((L, H), Image.LANCZOS); p.paste(e, (int(x - L / 2), int(y - H / 2)))
    p.save(f"{out}/{n}.png"); print(n, p.getbbox())
