# Corridoio di marmo e oro (immagine scelta per la G7 oro): via la maglia della foto, pavimento e linee ricostruiti in prospettiva
import cv2, numpy as np, os
from scipy import ndimage as nd
Q = os.path.dirname(os.path.abspath(__file__)); a = cv2.imread(f"{Q}/marmo-0.jpg")[:1412].astype("f4"); H, W = a.shape[:2]; CX, CY = 529., 418.   # punto di fuga
Y, X = np.mgrid[0:H, 0:W].astype("f4"); dy = np.maximum(Y - CY, 1); u = (X - CX) / dy
P = np.array([(385,536),(425,518),(442,524),(480,540),(529,544),(580,540),(622,524),(640,518),(672,536),(760,574),(840,612),(884,690),(934,790),(968,882),(944,910),(806,950),(790,950),(790,1100),(796,1300),(800,1412),(252,1412),(256,1250),(264,1000),(264,950),(228,940),(92,890),(88,874),(124,780),(174,680),(212,618),(300,570)])
m = np.zeros((H, W), "u1"); cv2.fillPoly(m, [P], 1); m = nd.binary_dilation(m, iterations=5)
def sfuma(x, s): return np.dstack([nd.gaussian_filter(x[..., c], s) for c in range(3)])
def solo(x, ok, s): w = nd.gaussian_filter(ok.astype("f4"), s) + 1e-4; return sfuma(x * ok[..., None], s) / w[..., None]
# 1. marmo di primo piano: la metà sinistra del vuoto prende la striscia destra e viceversa
b = a.copy(); ok = ~m; F = 46
det0 = a - sfuma(a, 5); basse = sfuma(a, 9).mean(2); det0 = np.clip(det0, -1.5, 62) * np.clip(1 - (basse - 26) / 26, 0, 1)[..., None]   # solo le vene: i riflessi larghi restano fuori
det = det0[1010:].copy()
for y in range(1010, H):
    x = np.arange(W, dtype="f4"); sin = np.interp(np.interp(x, [244, CX + F], [820, W - 1]), x, x); si = np.interp(x, [244, CX + F], [820, W - 1]); de = np.interp(x, [CX - F, 808], [0, 238])
    S = np.stack([np.interp(si, x, det0[y, :, c]) for c in range(3)], 1); D = np.stack([np.interp(de, x, det0[y, :, c]) for c in range(3)], 1); t = np.clip((x - CX + F) / (2 * F), 0, 1)[:, None]; r = S * (1 - t) + D * t
    g = np.clip(np.minimum((x - 238) / 8, (814 - x) / 8), 0, 1)[:, None]; det[y - 1010] = det0[y] * (1 - g) + r * g
T = 150; w = np.linspace(0, 1, T)[None, :, None]; pez = det.copy(); pez[:, :T] = det[:, :T] * w + det[:, -T:] * (1 - w); pez = pez[:, :W - T]; LP = W - T   # si ripete senza giunta né specchio
def marmo(u, d):   # stesso marmo più lontano: stesse vene, più piccole
    out = np.zeros(u.shape + (3,), "f4"); peso = np.zeros(u.shape, "f4"); k0 = 1.55
    for n in range(0, 6):
        k = k0 ** n; ys = d * k + CY - 1010; xs = u * d * k + CX if n == 0 else (u * d * k + CX + 331 * n) % (LP - 1); g = np.clip(np.minimum(ys, 401 - ys) / 60, 0, 1) if n else np.clip(ys / 60, 0, 1) * (ys < 402)
        v = np.dstack([cv2.remap(cv2.GaussianBlur((pez if n else det)[..., c], (0, 0), .22 * (k - 1) + .01), xs.astype("f4"), np.clip(ys, 0, 401).astype("f4"), cv2.INTER_LINEAR) for c in range(3)]); out += v * g[..., None]; peso += g
    return out / np.maximum(peso, 1e-3)[..., None]
# 2. luce di fondo: quella del pavimento intorno, senza le linee d'oro
ok2 = ok & (a.mean(2) < 60); righe = np.stack([[np.percentile(a[y][ok2[y]][:, c], 45) if y > 500 else 0 for y in range(H)] for c in range(3)], 1); righe[:530] = righe[530:560].mean(0); righe = nd.gaussian_filter1d(righe, 25, axis=0)
fondo = np.repeat(righe[:, None], W, 1).astype("f4") + (np.array([4., 9, 15]) * .85)[None, None] * (np.exp(-(u / .75) ** 2) * np.exp(-np.maximum(dy - 90, 0) / 170))[..., None]; pul = ok & ~((np.abs(np.abs(u) - .89) < .14) & (dy > 330) & (dy < 640)); le = solo(a, pul, 15); we = np.clip(nd.gaussian_filter(pul.astype('f4'), 15) * 2, 0, 1)[..., None] ** 1.3; fondo = fondo * (1 - we) + le * we; nuovo = fondo + marmo(u, dy) * 1.0
# 3. linee d'oro sul pavimento: profilo misurato dove si vedono, portato lungo il raggio fino al punto di fuga
def profilo(r0, r1, U):
    v = [np.dstack([np.interp(CX + U * (y - CY), np.arange(W), a[y, :, c]) for c in range(3)])[0] for y in range(r0, r1)]; return np.median(v, 0)
U = np.linspace(-1.0, -.79, 400); p2 = profilo(893, 930, U); fo = np.minimum(p2[:25].mean(0), p2[-25:].mean(0)); p2 = np.maximum(p2 - fo - 3, 0); w = np.clip(np.minimum(np.arange(400), 399 - np.arange(400)) / 40., 0, 1); p2 *= w[:, None]
for c in range(3): nuovo[..., c] += np.interp(-np.abs(u), U, p2[:, c], left=0, right=0) * np.clip((dy - 100) / 220, 0, 1) ** .8
U = np.linspace(-.62, .62, 800); p0 = profilo(492, 516, U); p0 = nd.gaussian_filter1d(p0, 3, axis=0); p0 = np.maximum(p0 - np.percentile(p0, 30, axis=0), 0); p0 *= np.clip(np.minimum(np.arange(800), 799 - np.arange(800)) / 80., 0, 1)[:, None]
cala = np.exp(-np.maximum(dy - 100, 0) / 150)
for c in range(3): nuovo[..., c] += np.interp(u * (1 + .9 * np.clip((dy - 100) / 500, 0, 1)), U, p0[:, c], left=0, right=0) * cala
bordo = nd.gaussian_filter(m.astype("f4"), 3.0); bordo = np.clip((bordo - .15) / .6, 0, 1)[..., None]; o = a * (1 - bordo) + np.clip(nuovo, 0, 255) * bordo
o[:, :2] = o[:, 2:3]; cv2.imwrite(f"{Q}/marmo.png", np.clip(o, 0, 255).round().astype("u1")); cv2.imwrite(f"{Q}/../sito/a/scena-oro.webp", np.clip(o, 0, 255).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 88])
v = np.clip(o, 0, 255); cv2.imwrite(f"{Q}/../t1.png", np.hstack([v, np.clip(v * 2.4, 0, 255)]).astype("u1"))
