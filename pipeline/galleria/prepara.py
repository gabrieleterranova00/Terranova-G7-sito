# Prepara i materiali della galleria: capi in rilievo, lupo di punti, sagoma, cemento, maglia, brina.
import numpy as np, cv2, json, struct, sys, math
from scipy import ndimage as nd
A = "../linea/comp/assets/"; O = "sito/a/"; R = np.random.default_rng(7)
leggi = lambda n: cv2.imread(A + n + ".png", cv2.IMREAD_UNCHANGED)
def webp(n, im, q=88): cv2.imwrite(O + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape)
def rumore(h, w, scala, ott=5, tile=True):
    """rumore a bande, ripetibile ai bordi"""
    y = np.zeros((h, w)); 
    for o in range(ott):
        s = scala / 2 ** o; g = nd.gaussian_filter(R.standard_normal((h, w)), s, mode="wrap"); y += g / g.std() / 1.7 ** o
    return y / y.std()
def sbava(im):
    """porta il colore del capo oltre il bordo: niente contorni scuri o grigi"""
    a = im[..., 3]; d, i = nd.distance_transform_edt(a < 250, return_indices=True); c = im[..., :3][i[0], i[1]]; return np.dstack([c, a])
def capi():
    info = {}
    for n in ("oro", "spalle", "verticale") if "sport" in sys.argv else ("polo", "tshirt", "maglione"):
        im = cv2.imread({"oro": "../v5/capi/g7oro.png", "verticale": "sport/verticale.png"}.get(n, A + n + ".png"), -1); ys, xs = np.nonzero(im[..., 3] > 12); im = sbava(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); H, W = im.shape[:2]; h = 1280; w = round(W * h / H / 2) * 2
        m = 6; q = cv2.resize(im, (w - 2 * m, h - 2 * m), interpolation=cv2.INTER_AREA); q = cv2.copyMakeBorder(q, m, m, m, m, cv2.BORDER_REPLICATE); q[:m, :, 3] = q[-m:, :, 3] = 0; q[:, :m, 3] = q[:, -m:, 3] = 0
        if "sport" in sys.argv: t7 = cv2.resize(im, (round((w - 12) * 7 / 6), 1479), interpolation=cv2.INTER_AREA); t7 = cv2.copyMakeBorder(t7, 7, 7, 7, 7, cv2.BORDER_REPLICATE); t7[:7, :, 3] = t7[-7:, :, 3] = 0; t7[:, :7, 3] = t7[:, -7:, 3] = 0; webp(n, t7, 88)   # stampe grandi: più pixel
        else: webp(n, q, 92)
        a = q[..., 3] > 128; g_ = np.vstack([a, np.zeros((260, w), bool)])   # l'orlo in fondo non si arrotola: il busto continua oltre
        fondo = np.array([np.flatnonzero(c)[-1] if c.any() else 0 for c in a.T]); tronco = fondo > .93 * h
        for x in np.flatnonzero(tronco): g_[fondo[x]:, x] = True
        d = nd.distance_transform_edt(np.pad(g_, ((1, 0), (1, 1))))[1:h + 1, 1:-1] / w
        z = np.sqrt(np.maximum(0, 1 - (1 - np.minimum(d / .20, 1)) ** 2)) * .115   # bordo tondo
        X = (np.arange(w) - w / 2) / w; z = z - .30 * X[None] ** 2                       # busto curvo
        L = cv2.cvtColor(q[..., :3], cv2.COLOR_BGR2GRAY).astype(float); L = np.where(a, L, L[a].mean())
        pieghe = nd.gaussian_filter(L, 9) - nd.gaussian_filter(L, 38); z += np.clip(pieghe / (L[a].std() + 6), -1.5, 1.5) * .006   # pieghe lette dalla foto
        z = nd.gaussian_filter(z, 9, mode='nearest'); gx = 96 if "sport" in sys.argv else 128; gy = round(gx * h / w); 
        ix = np.linspace(0, w - 1, gx + 1).round().astype(int); iy = np.linspace(0, h - 1, gy + 1).round().astype(int)
        ny_, nx_ = np.gradient(z * w); G = lambda M: M[np.ix_(iy, ix)]
        N = np.dstack([-G(nx_), G(ny_), np.ones((gy + 1, gx + 1))]); N /= np.linalg.norm(N, axis=2, keepdims=True)
        largo = nd.maximum_filter(q[..., 3] > 8, size=13); vivo = np.array([[largo[iy[j]:iy[j + 1] + 1, ix[i]:ix[i + 1] + 1].any() for i in range(gx)] for j in range(gy)])
        U, V = np.meshgrid(ix / (w - 1), 1 - iy / (h - 1)); P = np.dstack([(U - .5) * w / h, V - .5, G(z) * w / h])
        k = np.arange((gx + 1) * (gy + 1)).reshape(gy + 1, gx + 1); j, i = np.nonzero(vivo); a_, b_, c_, d_ = k[j, i], k[j, i + 1], k[j + 1, i + 1], k[j + 1, i]
        T = np.stack([a_, d_, c_, a_, c_, b_], 1).ravel(); us, inv = np.unique(T, return_inverse=True)
        with open(O + n + ".bin", "wb") as f:
            f.write(struct.pack("<II", len(us), len(inv)))
            q16 = lambda M: np.round(np.clip(np.hstack([M[us], np.zeros((len(us), 1))]), -1, 1) * 32767).astype("<i2").tobytes()
            f.write(q16(P.reshape(-1, 3))); f.write(q16(N.reshape(-1, 3))); f.write(np.round(np.dstack([U, V]).reshape(-1, 2)[us] * 65535).astype("<u2").tobytes())
            f.write(inv.astype("<u2" if len(us) < 65536 else "<u4").tobytes())
        info[n] = {"w": w / h, "vertici": len(us)}
    print(info); json.dump(info, open("capi-sport.json" if "sport" in sys.argv else "capi.json", "w"))
def sport(): pass
def loghi():
    for n in ("lupo-filo", "g7-filo", "g7-filo-blu"):
        im = leggi(n); al = im[..., 3:] / 255; H, W = im.shape[:2]; L = 640; s = (L - 60) / max(H, W); q = cv2.resize(sbava(im), (round(W * s), round(H * s)), interpolation=cv2.INTER_AREA)
        t = np.zeros((L, L, 4), "u1"); y, x = (L - q.shape[0]) // 2, (L - q.shape[1]) // 2; t[y:y + q.shape[0], x:x + q.shape[1]] = q; t[..., :3][t[..., 3] == 0] = q[..., :3][q[..., 3] > 200].mean(0); webp(n, t, 92); print("  altezza utile", q.shape[0] / L)
def lupo():
    im = leggi("lupo-filo"); a = im[..., 3] / 255.; H, W = a.shape; a = (a + a[:, ::-1]) / 2      # simmetrico: metà destra e metà sinistra uguali
    col = im[..., :3].astype(int); chiaro = (col.min(2) > 150) & (col.max(2) - col.min(2) < 26) & (im[..., 3] > 128); chiaro = nd.binary_opening(chiaro, iterations=1)      # solo le iridi (filo bianco), non i riflessi del ricamo
    pieno = nd.binary_fill_holes(nd.binary_closing(np.pad(a > .4, 40), iterations=14))[40:-40, 40:-40]
    d = nd.distance_transform_edt(pieno); z = np.sqrt(np.maximum(0, 1 - (1 - np.minimum(d / 230, 1)) ** 2))
    muso = np.exp(-(((np.arange(W) - W / 2) / 95)[None] ** 2 + ((np.arange(H) - 660) / 130)[:, None] ** 2)); z = z * .5 + muso * .42; z = nd.gaussian_filter(z, 8)
    bordo = np.clip(np.hypot(*np.gradient(nd.gaussian_filter(a, 1.2))) * 5, 0, 1)      # più punti sui contorni: disegno nitido
    zona = (np.arange(H)[:, None] > .37 * H) & (np.arange(H)[:, None] < .49 * H) & (np.abs(np.arange(W) - W / 2)[None] < .22 * W); occhi = nd.binary_closing(chiaro & zona, iterations=3); occhi = (occhi | occhi[:, ::-1]) & (a > .5)
    p = (a > .5) * .20 + bordo ** 1.5 * 1.7 + nd.binary_dilation(occhi, iterations=2) * 1.6; p /= p.sum(); N = 30000
    i = R.choice(H * W, N // 2, p=p.ravel()); y, x = np.divmod(i, W); y = y + R.random(N // 2) - .5; x = x + R.random(N // 2) - .5; y, x = np.concatenate([y, y]), np.concatenate([x, W - 1 - x]);      # ogni punto ha il suo gemello dall'altra parte
    yi, xi = np.clip(y.round().astype(int), 0, H - 1), np.clip(x.round().astype(int), 0, W - 1)
    lum = .34 + .62 * bordo[yi, xi] + .5 * occhi[yi, xi] + .15 * R.random(N); s = H
    D = np.stack([(x - W / 2) / s, -(y - H / 2) / s, z[yi, xi] * .42, np.clip(lum, 0, 1.4)], 1).astype("<f4"); o = R.permutation(N // 2); D[np.stack([o, o + N // 2], 1).ravel()].tofile(O + "lupo.bin")      # i gemelli restano vicini: anche con meno punti resta simmetrico
    # sagoma con distanza dal bordo, per l'apertura
    pad = 160; g = np.pad(pieno, pad); sd = nd.distance_transform_edt(g) - nd.distance_transform_edt(~g); sd = nd.gaussian_filter(sd, 2.0); lato = max(g.shape); q = np.full((lato, lato), sd.min()); y0, x0 = (lato - g.shape[0]) // 2, (lato - g.shape[1]) // 2; q[y0:y0 + g.shape[0], x0:x0 + g.shape[1]] = sd
    q = cv2.resize(np.clip(128 + q / 160 * 127, 0, 255).astype("f4"), (512, 512), interpolation=cv2.INTER_AREA); cv2.imwrite(O + "sagoma.png", q.round().astype("u1")); print("sagoma: lato in altezze di lupo", lato / H)
    webp("prova-sagoma", (q > 128).astype("u1") * 255)
def cemento():
    n = 1024; m = 4.0  # metri per lato
    y = .5 + rumore(n, n, 90) * .05 + rumore(n, n, 14, 4) * .035 + rumore(n, n, 1.5, 2) * .022
    tav = 16; pal = n // tav  # tavole orizzontali del cassero, ognuna un po' diversa
    for k in range(tav):
        s = slice(k * pal, (k + 1) * pal); y[s] += R.normal(0, .022); venat = nd.gaussian_filter(R.standard_normal((pal, n)), (.8, 60), mode="wrap"); y[s] += venat / venat.std() * .012
        y[k * pal:k * pal + 2] -= .10 + R.random() * .05; y[k * pal + 2:k * pal + 3] += .03
    for _ in range(900):  # bollicine
        cx, cy, r = R.integers(0, n), R.integers(0, n), R.exponential(1.1) + .6; yy, xx = np.ogrid[-6:7, -6:7]; b = np.exp(-(xx ** 2 + yy ** 2) / r ** 2) * .22; y[np.ix_((cy + np.arange(-6, 7)) % n, (cx + np.arange(-6, 7)) % n)] -= b
    for yy_ in (n // 4, 3 * n // 4):  # fori dei tiranti
        for xx_ in (n // 4, 3 * n // 4):
            Y, X = np.mgrid[0:n, 0:n]; r = np.hypot(X - xx_, Y - yy_); y -= .28 * np.clip(7 - r, 0, 1) * 1; y += .05 * np.exp(-((r - 9) / 1.5) ** 2)
    col = nd.gaussian_filter(R.standard_normal((n, n)), (70, 5), mode="wrap"); y -= np.clip(col / col.std() - .8, 0, 2) * .03  # colature
    webp("cemento", (np.clip(y, 0, 1) * 255).astype("u1"), 86)
    # pavimento: R = tono, G = quanto è bagnato, B = increspature
    t = .5 + rumore(n, n, 60) * .07 + rumore(n, n, 6, 4) * .05 + rumore(n, n, 1.2, 2) * .03; b = 1 / (1 + np.exp(-(rumore(n, n, 75, 3) + .15) * 3.2)); i = .5 + rumore(n, n, 9, 3) * .16
    webp("pavimento", (np.clip(np.dstack([i, b, t]), 0, 1) * 255).astype("u1"), 88)
def maglia():
    """maglia rasata: normale (RG) e altezza (B), ripetibile"""
    n = 256; c = 16; r = 16; H = np.zeros((n, n)); Y, X = np.mgrid[0:n, 0:n]; cw, ch = n / c, n / r
    for dy in (-1, 0, 1):
        for s in (-1, 1):
            u = (X % cw) / cw - .5 - s * .22; v = ((Y % ch) / ch - .5 + dy); w = u - s * v * .20; H = np.maximum(H, np.sqrt(np.maximum(0, 1 - (w / .24) ** 2 - (v / .85) ** 2)))
    H = nd.gaussian_filter(H + rumore(n, n, 1.2, 2) * .03, .7, mode="wrap"); gy, gx = np.gradient(np.pad(H, 2, mode="wrap")); gx, gy = gx[2:-2, 2:-2] * 5, gy[2:-2, 2:-2] * 5
    webp("maglia", (np.clip(np.dstack([H, .5 + gy * .5, .5 - gx * .5]), 0, 1) * 255).astype("u1"), 92)
def brina():
    """felci di ghiaccio che crescono dai bordi: G = luminosità, R = quando arrivano"""
    W, H = 896, 1050; I = np.zeros((H, W), "f4"); T = np.ones((H, W), "f4")
    def ramo(x, y, an, lun, t0, liv, vel):
        passo = 3.2; k = int(lun / passo); cur = R.normal(0, .010)
        for j in range(k):
            an += cur + R.normal(0, .02); x2, y2 = x + math.cos(an) * passo, y + math.sin(an) * passo; t = t0 + j * passo / vel
            if not (-20 < x2 < W + 20 and -20 < y2 < H + 20) or t > 1: return
            f = 1 - j / k; b = (1, .72, .5)[liv] * (.35 + .65 * f); sp = max(1, round((3.0, 1.6, 1)[liv] * f)); p, q = (int(x * 8), int(y * 8)), (int(x2 * 8), int(y2 * 8))
            m = np.zeros((1,)); x0, x1 = int(max(0, min(x, x2) - 4)), int(min(W, max(x, x2) + 5)); y0, y1 = int(max(0, min(y, y2) - 4)), int(min(H, max(y, y2) + 5))
            if x1 > x0 and y1 > y0:
                s = np.zeros((y1 - y0, x1 - x0), "f4"); cv2.line(s, (p[0] - x0 * 8, p[1] - y0 * 8), (q[0] - x0 * 8, q[1] - y0 * 8), float(b), sp, cv2.LINE_AA, 3); a = I[y0:y1, x0:x1]; c = T[y0:y1, x0:x1]; nuovo = s > .02; c[nuovo] = np.minimum(c[nuovo], t); np.maximum(a, s, out=a)
            if liv < 2 and j % (4, 3)[liv] == 1:
                for s_ in (-1, 1): ramo(x2, y2, an + s_ * (1.02 + R.normal(0, .06)), lun * (.34, .30)[liv] * f * R.uniform(.7, 1.15), t, liv + 1, vel)
            x, y = x2, y2
    per = 2 * (W + H); n = 46
    for i in range(n):
        s = (i + R.random() * .9) / n * per; an0 = R.normal(0, .5); lun = R.gamma(3.2, 75) + 60; lun = min(lun, 460)
        if s < W: q = (s, 0, math.pi / 2)
        elif s < W + H: q = (W, s - W, math.pi)
        elif s < 2 * W + H: q = (s - W - H, H, -math.pi / 2)
        else: q = (0, s - 2 * W - H, 0)
        ramo(q[0], q[1], q[2] + an0, lun, R.random() * .12, 0, 620)
    v = np.minimum(np.minimum(np.arange(W), W - 1 - np.arange(W))[None], np.minimum(np.arange(H), H - 1 - np.arange(H))[:, None]) / 200.; velo = np.exp(-v * 2.1) * (.55 + .25 * np.clip(rumore(H, W, 26, 4), -1.5, 1.5)); T = np.where(I > .02, T, np.minimum(1, v * .55 + .02)); T = cv2.GaussianBlur(T, (0, 0), 1.2)
    G = np.clip(I * .85 + cv2.GaussianBlur(I, (0, 0), 6) * .5 + np.clip(velo, 0, 1) * .42, 0, 1); webp("brina", (np.dstack([I * 0, G, np.clip(T, 0, 1)]) * 255).astype("u1"), 88)
def testo():
    """i dati 3D viaggiano come testo: così la pagina funziona anche dove i file binari non sono serviti"""
    import base64, glob
    for f in glob.glob(O + "*.bin"): json.dump({"b": base64.b64encode(open(f, "rb").read()).decode()}, open(f[:-4] + ".json", "w"))
for f in (sys.argv[1:] or ["capi", "loghi", "lupo", "cemento", "maglia", "brina", "testo"]): globals()[f]()
