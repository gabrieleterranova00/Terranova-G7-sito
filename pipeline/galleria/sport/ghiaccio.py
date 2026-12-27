# Navata di ghiaccio con luce d'oro (immagine scelta per la Verticale): via la maglia della foto, raggi, foschia e ghiaccio ricostruiti
import cv2, numpy as np, os
from scipy import ndimage as nd
Q = os.path.dirname(os.path.abspath(__file__)); a = cv2.imread(f"{Q}/ghiaccio-0.jpg").astype("f4"); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype("f4"); R = np.random.default_rng(4); OR = 852   # riga dell'orizzonte
P = np.array([(500,318),(520,302),(700,302),(722,318),(780,340),(842,368),(874,430),(900,510),(924,566),(916,578),(838,614),(806,606),(806,800),(808,960),(812,1052),(760,1064),(610,1068),(460,1064),(406,1050),(412,900),(416,612),(396,614),(300,574),(292,562),(322,470),(356,400),(384,366),(440,340)])
m = np.zeros((H, W), "u1"); cv2.fillPoly(m, [P], 1); m = nd.binary_dilation(m, iterations=7); ok = ~m
def sf(x, s): return np.dstack([nd.gaussian_filter(x[..., c], s) for c in range(3)])
# 1. luce di fondo: riempimento morbido dai bordi, separato sopra e sotto l'orizzonte
def morbido(x, buco, r0):
    k = 4; h, w = x.shape[0] // k, x.shape[1] // k; f = cv2.resize(cv2.GaussianBlur(x, (0, 0), 5), (w, h), interpolation=cv2.INTER_AREA); b = cv2.resize(buco.astype("u1"), (w, h), interpolation=cv2.INTER_NEAREST) > 0; b = nd.binary_dilation(b, iterations=3)
    i = nd.distance_transform_edt(b, return_distances=False, return_indices=True); f[b] = f[i[0], i[1]][b]
    for s in (24, 16, 10, 6, 4, 2.5, 1.5):
        for _ in range(r0): g = np.dstack([nd.gaussian_filter(f[..., c], s, mode="nearest") for c in range(3)]); f[b] = g[b]
    return cv2.resize(f, (x.shape[1], x.shape[0]), interpolation=cv2.INTER_CUBIC)
# colore riga per riga, preso appena fuori dalla sagoma a sinistra e a destra (la parte scura, non i riflessi)
CS, CD = np.zeros((H, 3)), np.zeros((H, 3))
for y in range(H):
    q = np.nonzero(m[y])[0]
    if not len(q): continue
    p = 16 if y < OR else 20; CS[y] = np.percentile(a[y, max(0, q[0] - 95):q[0] - 4], p, axis=0); CD[y] = np.percentile(a[y, q[-1] + 5:q[-1] + 96], p, axis=0)
rr = np.nonzero(m.any(1))[0]
for C in (CS, CD): C[:rr[0]] = C[rr[0]:rr[0] + 12].mean(0); C[rr[-1]:] = C[rr[-1] - 12:rr[-1]].mean(0); C[:OR] = nd.gaussian_filter1d(C[:OR], 26, axis=0, mode="nearest"); C[OR:] = nd.gaussian_filter1d(C[OR:], 18, axis=0, mode="nearest")
v = np.clip((X - 400) / 420, 0, 1)[..., None]; fondo = (CS[:, None] * (1 - v) + CD[:, None] * v).astype("f4")
# 2. raggi: profilo misurato sopra il collo, portato in basso lungo la loro direzione
SX, SY = 608., -92.; th = (X - SX) / np.maximum(Y - SY, 1); T = np.linspace(-.62, .62, 900)
pr = np.median([np.stack([np.interp(SX + T * (y - SY), np.arange(W), a[y, :, c]) for c in range(3)], 1) for y in range(232, 292)], 0); lar = nd.gaussian_filter1d(pr, 95, axis=0); rag = (nd.gaussian_filter1d(pr, 5, axis=0) - lar) * 1.15; rag *= np.clip(np.minimum(np.arange(900), 899 - np.arange(900)) / 140, 0, 1)[:, None]; ORO = np.array([.46, .78, 1.]); rag = rag.max(1, keepdims=True) * ORO   # d'oro anche dove la foto è bruciata
cala = np.exp(-np.maximum(Y - 290, 0) / 250) * np.clip((OR - Y) / 120, 0, 1); fili = nd.gaussian_filter(R.standard_normal((H, W)), (70, 1.3)); fili /= fili.std(); fondo[:OR] *= (1 + .30 * np.clip(fili - .8, 0, 3))[:OR, :, None]
le = np.dstack([nd.gaussian_filter(a[..., c] * ok, 13) for c in range(3)]) / (nd.gaussian_filter(ok.astype('f4'), 13) + 1e-3)[..., None]; we = np.clip(nd.gaussian_filter(ok.astype('f4'), 13) * 2, 0, 1)[..., None] ** 1.2; nuovo = fondo * (1 - we) + le * we
al = np.maximum(lar - np.percentile(lar, 12, axis=0), 0) * np.clip(np.minimum(np.arange(900), 899 - np.arange(900)) / 200, 0, 1)[:, None]
for c in range(3): nuovo[..., c] += np.interp(th, T, al[:, c], left=0, right=0) * cala * np.clip((Y - 280) / 40, .0, 1) * .85
for c in range(3): nuovo[..., c] += np.interp(th, T, rag[:, c], left=0, right=0) * cala
# chiarore d'oro in fondo alla navata, dove la luce tocca il ghiaccio
g = np.exp(-((X - 610) / 250) ** 2) * np.where(Y < OR, np.exp(-np.maximum(OR - Y, 0) / 62.), np.exp(-(Y - OR) / 60.) * .8); g *= 1 + .22 * nd.gaussian_filter1d(R.standard_normal(W), 5)[None] * 3; nuovo += g[..., None] * np.array([52., 100, 140])
# trama vera: colonne (in verticale) e raggi (a ventaglio) della parte alta, ripresi all'indietro e allungati
ys = 288 - (Y - 288) * .5; col = cv2.remap(a, X, ys, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); rad = cv2.remap(a, SX + th * (ys - SY), ys, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
q = np.clip((np.abs(X - SX) - 90) / 110, 0, 1)[..., None]; tr = rad * (1 - q) + col * q; tr = tr - sf(tr, 26); tr = tr * (1 - .8 * (1 - q)) + .8 * (1 - q) * tr.mean(2, keepdims=True) * np.array([.62, .95, 1.2])
nuovo += np.clip(tr, -40, 120) * (np.clip((Y - 284) / 8, 0, 1) * np.clip((OR - 30 - Y) / 260, 0, 1))[..., None] * .8
# 3. foschia e pulviscolo sopra, vene del ghiaccio sotto (dalle due sponde, senza specchiare)
neb = sum(nd.gaussian_filter(R.standard_normal((H, W)), s) * s * k for s, k in ((40, 1), (18, .6), (8, .35))); neb /= neb.std(); nuovo *= np.where(Y < OR, 1 + .11 * neb, 1)[..., None]
pol = np.zeros((H, W), "f4"); n = 1500; py = R.uniform(300, OR, n); px = 608 + R.normal(0, 1, n) * (70 + (py - 300) * .20); 
for x, y, s, v in zip(px, py, R.gamma(2, .30, n) + .25, R.random(n) ** 2.6): cv2.circle(pol, (int(np.clip(x, 0, W - 1) * 8), int(y * 8)), int(s * 8), float(v), -1, cv2.LINE_AA, 3)
nuovo += nd.gaussian_filter(pol, 1.0)[..., None] * np.array([120., 185, 235]) * (Y < OR + 4)[..., None]
det = a - sf(a, 7); x = np.arange(W, dtype="f4"); vene = np.zeros_like(a); F = 50
for y in range(OR, H):
    si = np.interp(x, [398, 610 + F], [826, 1090]); de = np.interp(x, [610 - F, 820], [130, 394]); t1 = np.clip((x - 610 + F) / (2 * F), 0, 1)[:, None]
    vene[y] = np.stack([np.interp(si, x, det[y, :, c]) for c in range(3)], 1) * (1 - t1) + np.stack([np.interp(de, x, det[y, :, c]) for c in range(3)], 1) * t1
nuovo += np.clip(vene, -14, 90) * (Y >= OR)[..., None] * np.clip((Y - OR) / 14, 0, 1)[..., None]
b = np.clip((nd.gaussian_filter(m.astype("f4"), 3.5) - .12) / .6, 0, 1)[..., None]; o = np.clip(a * (1 - b) + nuovo * b, 0, 255)
# il riflesso scuro della maglia sul ghiaccio diventa luce
z = np.clip((Y - 1050) / 14, 0, 1) * np.exp(-((X - 610) / 190) ** 4) * np.exp(-np.maximum(Y - 1060, 0) / 80); o = np.clip(o + z[..., None] * np.array([14., 27, 38]), 0, 255)
o = o[:, 158:1058]; print(o.shape); cv2.imwrite(f"{Q}/ghiaccio.png", o.round().astype("u1")); cv2.imwrite(f"{Q}/../sito/a/scena-verticale.webp", o.round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 86])
cv2.imwrite(f"{Q}/../t1.png", np.hstack([a[:, 158:1058], o]).astype("u1"))
