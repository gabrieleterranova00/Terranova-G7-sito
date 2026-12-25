# Toglie le scritte impresse nel video di partenza, copiando il lato opposto del capo (quasi simmetrico) e riempiendo il resto.
# Uso: python -I togli_testo.py <fotogrammi 720x1280> <uscita>
import sys, os
import numpy as np, cv2
src, out = sys.argv[1], sys.argv[2]
def maschera(im, box, bianco, allarga):
    x0, y0, x1, y1 = box; m = np.zeros(im.shape[:2], np.uint8); r = im[y0:y1, x0:x1].astype(int); b, g, rr = r[..., 0], r[..., 1], r[..., 2]
    t = (b > 150) & (b - rr > 45) & (g > rr + 15)
    if bianco: t |= r.min(-1) > bianco
    m[y0:y1, x0:x1] = t * 255
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)  # via i puntini isolati
    for i in range(1, n):
        if st[i, 4] < 40: m[lab == i] = 0
    return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (allarga, allarga)))
def riempi(im, m):
    return cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA) if m.any() else im
def sfuma(v, buono):
    # allarga i valori buoni dentro i buchi, dal vicino al lontano
    r = np.zeros_like(v); pres = np.zeros(buono.shape, np.float32)
    for s in (6, 14, 32, 80, 200):
        w = cv2.GaussianBlur(buono, (0, 0), s); x = cv2.GaussianBlur(v * buono[..., None], (0, 0), s) / np.maximum(w, 1e-6)[..., None]
        p = np.clip(w * 6, 0, 1) * (1 - pres); r += x * p[..., None]; pres += p
    return r / np.maximum(pres, 1e-6)[..., None]
def capo(im, m, centro):
    # tessuto = lato opposto del capo, con la luce del lato giusto
    im = im.astype(np.float32); x = np.arange(im.shape[1]); xs = np.clip(np.round(2 * centro - x).astype(int), 0, im.shape[1] - 1)
    ms = m[:, xs]; sp = cv2.inpaint(im[:, xs].astype(np.uint8), ms, 5, cv2.INPAINT_TELEA).astype(np.float32)
    col = np.median(im[620:760, int(centro) - 60: int(centro) + 60].reshape(-1, 3), 0)
    dentro = lambda k: np.abs(k - col).max(-1) < 34
    buono = ((m == 0) & (ms == 0) & dentro(im) & dentro(sp)).astype(np.float32); buono = cv2.erode(buono, np.ones((5, 5)))
    luce = sfuma(im - sp, buono); tess = dentro(sp)[..., None].astype(np.float32); tess = cv2.GaussianBlur(tess, (0, 0), 1.2)
    tess = tess[..., None] if tess.ndim == 2 else tess
    a = cv2.GaussianBlur((m > 0).astype(np.float32), (0, 0), 2.5); a = np.maximum(a, (m > 0))[..., None]
    return np.clip(im * (1 - a) + (sp + luce * tess) * a, 0, 255).astype(np.uint8)
# fermi immagine delle maglie: fotogramma, riquadro della scritta, soglia del bianco, centro del capo
CAPI = {"g7oro": (142, (30, 820, 640, 975), 0, 358), "polo": (213, (30, 795, 480, 1020), 246, 368.6), "maglione": (232, (35, 805, 505, 1035), 150, 358.8),
        "tshirt": (250, (30, 805, 610, 900), 0, 363), "maniche": (268, (35, 795, 415, 990), 150, 360), "spalle": (284, (35, 795, 415, 990), 0, 360.6)}
os.makedirs(out + "/capi", exist_ok=True)
for n, (f, box, bianco, c) in CAPI.items():
    im = cv2.imread(f"{src}/{f:04d}.png"); m = maschera(im, box, bianco, 27); cv2.imwrite(f"{out}/capi/{n}.png", capo(im, m, c))
# scene in movimento: da, a, riquadro, soglia del bianco
SCENE = {"ghiaccio": (1, 30, None, 0), "lupo": (31, 62, (0, 780, 720, 1280), 0), "g7": (93, 118, None, 0), "nera": (161, 177, (30, 810, 480, 975), 0), "bianca": (190, 202, (40, 885, 530, 1070), 238)}
for n, (a, b, box, bianco) in SCENE.items():
    os.makedirs(f"{out}/{n}", exist_ok=True); ims = [cv2.imread(f"{src}/{i:04d}.png") for i in range(a, b + 1)]
    ms = [maschera(im, box, bianco, 17) if box else None for im in ims]
    if n in ("nera", "bianca"): unione = np.max(ms, 0); ms = [unione] * len(ms)  # scritta ferma: maschera uguale per tutti
    for i, (im, m) in enumerate(zip(ims, ms)): cv2.imwrite(f"{out}/{n}/{i:04d}.png", riempi(im, m) if box else im)
