"""Fessura a forma di lupo: distanze (fessura.webp), luce sulla parete (chiarore.webp), cemento (muro.webp). Uso: python fessura.py"""
import cv2, numpy as np, scipy.ndimage as nd, os
Q = os.path.dirname(os.path.abspath(__file__)); O = Q + "/sito/a/"; R = np.random.default_rng(11)
im = cv2.imread(O + "lupo-filo.webp", -1); a = im[..., 3].astype("f4") / 255; H0 = a.shape[0]; a = (a + a[:, ::-1]) / 2
K = 3; A = cv2.resize(a, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); A = nd.gaussian_filter(A, 4.0); H = H0 * K          # contorni lisci: il filo del ricamo non deve seghettare la pietra
luce = A > .5; pieno = nd.binary_fill_holes(nd.binary_closing(np.pad(luce, 160), iterations=36))[160:-160, 160:-160]; pieno = nd.gaussian_filter(pieno.astype("f4"), 5) > .5
def lisciato(m, minimo):
    l, n = nd.label(m); s = nd.sum(m, l, range(1, n + 1)); return np.isin(l, 1 + np.nonzero(s > minimo)[0])
tratti = lisciato(pieno & ~luce, 260); lato = int(round(H * 1.33473)); p = (lato - H) // 2; q = lato - H - p; P = lambda m: np.pad(m, ((p, q), (p, q)))
pieno, tratti = P(pieno), P(tratti); sd = lambda m: (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) / H
F, S = sd(pieno), -sd(tratti)                       # F > 0 dentro il lupo; S > 0 fuori dai tratti scuri
N = 1024; rid = lambda x, n=N: cv2.resize(x.astype("f4"), (n, n), interpolation=cv2.INTER_AREA)
F, S = nd.gaussian_filter(F, 1.5), nd.gaussian_filter(S, 1.2); cod = lambda x, r: np.clip(127.5 + rid(x) / r * 127.5, 0, 255)
G = np.dstack([cod(S, .06), cod(F, .05), cod(F, .05)]).round().astype("u1")  # B, G, R; cv2.imwrite(O + "fessura.webp", G, [cv2.IMWRITE_WEBP_QUALITY, 101]); print("fessura", os.path.getsize(O + "fessura.webp"), "tratto più grosso", -S.min())
# la stessa distanza, più larga e fine (16 bit): serve quando la fessura si allarga, senza scalini
import base64, json
W = np.clip(rid(nd.gaussian_filter(F, 9), 192) / .5 * 32767, -32767, 32767).round().astype("<i2"); open(O + "fessura-larga.json", "w").write(json.dumps({"b": base64.b64encode(W[::-1].tobytes()).decode()})); print("larga", os.path.getsize(O + "fessura-larga.json"))
cv2.imwrite(Q + "/t1.png", np.hstack([rid((pieno & ~tratti) * 255., 700), rid(pieno * 255., 700)]))
# luce che striscia sulla parete: tante luci a distanze diverse, più i raggi che escono dal centro
n = 512; L2 = 2 * 1.33473; m = rid(pieno & ~tratti, n // 2); M = np.zeros((n, n), "f4"); M[n // 4:n // 4 + n // 2, n // 4:n // 4 + n // 2] = m; px = L2 / n
E = sum(w * nd.gaussian_filter(M, s / px, mode="constant") for s, w in ((.02, .30), (.055, .30), (.13, .28), (.30, .25)))
Y, X = np.mgrid[0:n, 0:n].astype("f4"); cx = cy = (n - 1) / 2; cy2 = cy - .02 / px; V = np.zeros((n, n), "f4"); T = 220; som = 0
for i in range(T):
    t = 1 - (i + .5) / T * .80; w = t ** 2.2; V += w * cv2.remap(nd.gaussian_filter(M, 1.2) if i == 0 else V0, cx + (X - cx) * t, cy2 + (Y - cy2) * t, cv2.INTER_LINEAR) if i else 0; som += w
    if i == 0: V0 = nd.gaussian_filter(M, 1.2); V += w * V0
V /= som; C = np.dstack([np.zeros_like(E), np.clip(V, 0, 1) ** .5, np.clip(E, 0, 1) ** .5]); C[..., 0] = np.clip(nd.gaussian_filter(M, .10 / px), 0, 1) ** .5
cv2.imwrite(O + "chiarore.webp", (C * 255).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 95]); print("chiarore", os.path.getsize(O + "chiarore.webp")); cv2.imwrite(Q + "/t2.png", (np.hstack([E, np.clip(V, 0, 1)]) * 255).astype("u1"))
# cemento a faccia vista, a pannelli: R = tono, G e B = pendenza
def rumore(h, w, scala, ott=5):
    y = np.zeros((h, w))
    for o in range(ott): g = nd.gaussian_filter(R.standard_normal((h, w)), scala / 2 ** o, mode="wrap"); y += g / g.std() / 1.7 ** o
    return y / y.std()
n = 1024; h = rumore(n, n, 70) * .5 + rumore(n, n, 12, 4) * .30 + rumore(n, n, 1.6, 2) * .16; tono = .56 + rumore(n, n, 110, 3) * .055 + rumore(n, n, 16, 4) * .035 + rumore(n, n, 1.4, 2) * .025
ven = nd.gaussian_filter(R.standard_normal((n, n)), (90, 2.2), mode="wrap"); ven /= ven.std(); tono -= np.clip(ven - .6, 0, 2.5) * .035; h += ven * .10       # colature verticali
yy, xx = np.ogrid[-9:10, -9:10]
for _ in range(620):
    x, y, r = R.integers(0, n), R.integers(0, n), min(5.5, R.exponential(1.0) + .7); b = np.exp(-(xx ** 2 + yy ** 2) / r ** 2); i = np.ix_((y + np.arange(-9, 10)) % n, (x + np.arange(-9, 10)) % n); h[i] -= b * 1.1; tono[i] -= b * .16
D = np.minimum((np.arange(n) + n // 4) % (n // 2), (n // 2) - (np.arange(n) + n // 4) % (n // 2)); g = np.exp(-(D / 2.3) ** 2)[None]; h = h - g * 3.4; tono = tono - g * .30                 # giunti verticali: due per giro, il lupo sta a cavallo del pannello centrale
O2 = np.minimum((np.arange(n) + n // 5) % n, n - (np.arange(n) + n // 5) % n); g = np.exp(-(O2 / 2.3) ** 2)[:, None]; h -= g * 3.4; tono -= g * .28
Y, X = np.mgrid[0:n, 0:n]
for x in (n // 4 + 60, 3 * n // 4 - 60, n // 4 - 60, 3 * n // 4 + 60):
    for y in (n // 5, 3 * n // 5):
        r = np.hypot(X - x % n, Y - y); h -= 3.0 * np.clip((8 - r) / 3, 0, 1); tono -= .22 * np.clip((8 - r) / 2.5, 0, 1)
h = nd.gaussian_filter(h, .8, mode="wrap"); gy, gx = np.gradient(np.pad(h, 2, mode="wrap")); gx, gy = gx[2:-2, 2:-2], gy[2:-2, 2:-2]
W = np.dstack([.5 + gy * .55, .5 - gx * .55, tono]); cv2.imwrite(O + "muro.webp", (np.clip(W, 0, 1) * 255).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 82]); print("muro", os.path.getsize(O + "muro.webp")); cv2.imwrite(Q + "/t-c.png", cv2.resize((np.clip(tono, 0, 1) * 255).astype("u1"), (700, 700)))
