# lupo vero -> lupo del marchio -> parete. uso: comp.py <pezzo> <pezzi> [fotogrammi…]  (30/s, 1080x1920)
import cv2, sys, os, numpy as np, glob
from scipy.interpolate import RBFInterpolator
cv2.setNumThreads(1); W, H, K = 1080, 1920, 1080 / 704; OY = (1280 * K - H) / 2
V = "lago-lupo.mp4"; E = "public/assets/entrata/"
# tempi (fotogrammi in uscita)
A0, B0, SRC, C0 = 0, 24, 104, 24 + 326 - 104      # occhi | cammino | primo fotogramma del cammino | inizio trasformazione
FINE_VIDEO = 360; D0 = C0 + 64; TOT = D0 + 26 + 106   # D0: il lupo del marchio parte verso la parete
s01 = lambda x: np.clip(x, 0, 1); dol = lambda x: (lambda u: u * u * (3 - 2 * u))(s01(x)); mor = lambda x: (lambda u: u ** 3 * (u * (u * 6 - 15) + 10))(s01(x))
v = cv2.VideoCapture(V); I = []
while True:
    k, x = v.read()
    if not k: break
    I.append(x)
out = lambda p: np.asarray(p, float) * K - [0, OY]
# punti del muso al fotogramma 348 e gli stessi nel marchio
R348 = np.float32([[204,204],[457,205],[256,261],[406,249],[165,361],[490,361],[265,463],[397,464],[336,600],[295,635],[376,630],[337,671],[337,689],[152,492],[521,530],[215,642],[465,611],[331,464]])
M = np.float64([[200,97],[580,97],[325,205],[455,205],[160,315],[620,315],[296,392],[482,392],[390,548],[342,580],[438,580],[390,624],[390,700],[98,512],[682,512],[165,612],[615,612],[389,392]])
def segui():
    g = [cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in I]; Q = {348: R348.copy()}; lk = dict(winSize=(41, 41), maxLevel=4)
    for passo in (-1, 1):
        A = np.eye(3); i = 348
        while 322 <= i + passo <= FINE_VIDEO if passo < 0 else i + passo <= FINE_VIDEO:
            z = Q[i]; q, st, er = cv2.calcOpticalFlowPyrLK(g[i], g[i + passo], z[:, None], None, **lk); m, _ = cv2.estimateAffinePartial2D(z, q[:, 0], ransacReprojThreshold=1.5); i += passo; Q[i] = (z @ m[:, :2].T + m[:, 2]).astype("f4")
    return Q
Q = segui()
BORDO = np.float64([[x, y] for x in (-200, 200, 540, 880, 1280) for y in (-200, 2120)] + [[x, y] for x in (-200, 1280) for y in (300, 800, 1300, 1700)])
gx, gy = np.meshgrid(np.arange(0, W + 1, 20), np.arange(0, H + 1, 20)); G = np.stack([gx.ravel(), gy.ravel()], 1).astype(float)
def mappa(da, a):  # per ogni punto in uscita (vicino ad «a») dove leggere in «da»
    m = RBFInterpolator(a, da, kernel="thin_plate_spline", smoothing=0)(G).reshape(gx.shape + (2,)).astype("f4"); B = cv2.warpAffine(m, np.float32([[20, 0, 0], [0, 20, 0]]), (W, H), flags=cv2.INTER_LINEAR); return B[..., 0], B[..., 1]
def rgba(n):
    x = cv2.imread(E + n + ".webp", -1).astype("f4") / 255; x[..., :3] *= x[..., 3:]; return x
FILO, LUCE, ORLO, SEGNI = map(rgba, ("lupo-filo", "lupo-luce", "lupo-orlo", "lupo-segni"))
yy, xx = np.mgrid[0:892, 0:780].astype("f4"); dist = np.minimum(np.hypot(xx - 296, yy - 392), np.hypot(xx - 482, yy - 392)); gen = np.random.default_rng(4)
rum = cv2.resize(gen.random((40, 36)).astype("f4"), (780, 892), interpolation=cv2.INTER_CUBIC); ONDA = np.clip(dist / 430 + (cv2.GaussianBlur(rum, (0, 0), 9) - .5) * .16, 0, 1.05)
def leggi(img, mx, my): return cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
def nitido(x): b = cv2.GaussianBlur(x, (0, 0), 1.6); return np.clip(x * 1.38 - b * .38, 0, 1)
def sorgente(i): return nitido(cv2.warpAffine(I[i].astype("f4") / 255, np.float32([[K, 0, 0], [0, K, -OY]]), (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE))
# neve
g = np.random.default_rng(11); N = 150; nx, ny, nz, nf = g.random(N), g.random(N), g.random(N) ** 2.2, g.random(N) * 6.28
def neve(im, t, forza):
    if forza <= 0: return im
    s = np.zeros((H, W), "f4")
    for a, b, z, f in zip(nx, ny, nz, nf):
        r = 1.1 + 5.5 * z; x = (a * 1300 + t * (18 + 60 * z) + 22 * np.sin(t * .9 + f)) % 1300 - 110; y = (b * 2100 + t * (70 + 230 * z)) % 2100 - 90
        cv2.circle(s, (int(x * 8), int(y * 8)), int(r * 8), float(.62 - .40 * z), -1, cv2.LINE_AA, 3)
    s = cv2.GaussianBlur(s, (0, 0), 1.5) * forza; return 1 - (1 - im) * (1 - s[..., None] * np.float32([1, .93, .84]))
def piu(im, l, f=1): return 1 - (1 - np.clip(im, 0, 1)) * (1 - np.clip(l * f, 0, 1))
def sopra(im, l, f=1): return im * (1 - l[..., 3:] * f) + l[..., :3] * f
SCURO = (np.float32([.085, .030, .010]) * np.exp(-((np.mgrid[0:H, 0:W][0] - 760) / 900.) ** 2)[..., None]).astype("f4")
SU = 236
def parete(j):
    f = sorted(glob.glob("parete/*.jpg")); x = cv2.imread(f[min(j, len(f) - 1)]).astype("f4") / 255; b = cv2.GaussianBlur(x[-SU:][::-1], (0, 0), 14) * np.linspace(1, .35, SU)[:, None, None]; y = np.vstack([x[SU:], b]).astype("f4"); return y
def senzalupo(y, box):
    x0, y0, x1, y1 = box; z = y.copy(); l = y[y0:y1, x0 - 14:x0].mean(1); r = y[y0:y1, x1:x1 + 14].mean(1); l, r = (cv2.GaussianBlur(q[:, None], (1, 0) if 0 else (1, 61), 0)[:, 0] for q in (l, r)); u = np.linspace(0, 1, x1 - x0)[None, :, None]; p = l[:, None] * (1 - u) + r[:, None] * u
    m = np.ones((y1 - y0, x1 - x0), "f4"); m = cv2.GaussianBlur(cv2.copyMakeBorder(m[24:-24, 24:-24], 24, 24, 24, 24, cv2.BORDER_CONSTANT), (0, 0), 9)[..., None]; z[y0:y1, x0:x1] = z[y0:y1, x0:x1] * (1 - m) + p * m; return z
POSTO = np.load("posto.npy") if os.path.exists("posto.npy") else np.array([.525, 540, 575 - SU])  # scala e centro (occhi) del lupo sulla parete
def fotogramma(n):
    t = n / 30
    if n < B0:  # occhi
        i = 326 + n; c = Q[i][17] + [0, 6]; w = 372 - 26 * dol(n / 26); k = W / w; im = cv2.warpAffine(I[i].astype("f4") / 255, np.float32([[k, 0, W / 2 - c[0] * k], [0, k, H * .47 - c[1] * k]]), (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        r = np.hypot((np.mgrid[0:H, 0:W][1] - 540) / 760., (np.mgrid[0:H, 0:W][0] - 900) / 1050.)[..., None]; im = np.clip((im - .5) * 1.12 + .47, 0, 1) * (1 - .55 * dol(r - .25)); return neve(im.astype("f4"), t + 3, .8)
    if n < C0: return neve(sorgente(SRC + n - B0), t, .9)
    i = min(326 + n - C0, FINE_VIDEO); q = n - C0; P = out(Q[i]); e = P[17]; s0 = (P[7, 0] - P[6, 0]) / 186; w = mor((q - 12) / 44); cen = np.array([e[0] + (540 - e[0]) * w, e[1]]); T = (M - M[17]) * s0 + cen; L = P * (1 - w) + T * w
    if n < D0:
        im = sorgente(i)
        if w > 0: bo = BORDO; mx, my = mappa(np.vstack([P, bo]), np.vstack([L, bo])); im = cv2.remap(im, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        bx, by = mappa(M, L); on = leggi(ONDA + 0, bx, by); dentro = ((bx > 0) & (bx < 779) & (by > 0) & (by < 891)).astype("f4"); fr = 1.15 * dol(q / 44); rive = s01((fr - on) / .07) * dentro; fronte = np.exp(-((fr - on - .03) / .035) ** 2) * dentro * (q < 48)
        O = leggi(ORLO, bx, by); S = leggi(SEGNI, bx, by); Lu = leggi(LUCE, bx, by)
        buio = dol((q - 20) / 38); im = im * (1 - buio)[None, None] if 0 else im * (1 - buio) + SCURO * buio
        pieno = dol((q - 32) / 26); im = sopra(im, Lu * np.float32([1, .97, .93, 1]), pieno * .98)
        li = (np.maximum(O, S * 1.0))[..., :3]; al = cv2.GaussianBlur(cv2.resize(li * rive[..., None], (270, 480)), (0, 0), 7); al = cv2.resize(al, (W, H)); im = piu(im, li * (rive * 1.15 + fronte * 1.2)[..., None], 1 - .35 * pieno); im = piu(im, al * np.float32([1.25, .8, .5]), 1.25 - .3 * pieno)
        return neve(im.astype("f4"), t, .9 * (1 - .75 * buio))
    d = n - D0; u = mor(d / 30); sc = np.exp(np.log(s0) * (1 - u) + np.log(POSTO[0]) * u); cx, cy = np.array([540, e[1]]) * (1 - u) + POSTO[1:] * u
    y = parete(max(0, d - 4)); acc = dol((d - 5) / 26); fatto = dol((d - 30) / 12)
    if fatto < 1:
        a, b = POSTO[0], POSTO[1:]; box = [int(b[0] - 330 * a), int(b[1] - 350 * a), int(b[0] + 330 * a), int(b[1] + 425 * a)]; vu = senzalupo(y, box); im = SCURO * (1 - acc) + vu * acc
        A = np.float32([[sc, 0, cx - 389 * sc], [0, sc, cy - 392 * sc]]); f = cv2.INTER_AREA if 0 else cv2.INTER_LINEAR; pre = lambda z: cv2.GaussianBlur(z, (0, 0), max(.01, .45 / sc - .3)) if sc < .8 else z
        Lu = cv2.warpAffine(pre(LUCE), A, (W, H), flags=f); Fi = cv2.warpAffine(pre(FILO), A, (W, H), flags=f); O = cv2.warpAffine(pre(np.maximum(ORLO, SEGNI)), A, (W, H), flags=f)[..., :3]; cu = dol((d - 6) / 24)
        al = cv2.resize(cv2.GaussianBlur(cv2.resize(O, (270, 480)), (0, 0), 7), (W, H)); im = piu(im, al * np.float32([1.25, .8, .5]), .95 - .25 * cu); X = Lu * np.float32([1, .97, .93, 1]) * (1 - cu) + Fi * cu; im = sopra(im, X); im = piu(im, O, .65 * (1 - cu)); im = im * (1 - fatto) + y * fatto
    else: im = y
    return neve(im.astype("f4"), t, .22 * (1 - acc))
if __name__ == "__main__":
    a, b = int(sys.argv[1]), int(sys.argv[2]); os.makedirs("f", exist_ok=True); L = [int(x) for x in sys.argv[3:]] or range(TOT)
    for n in L:
        if n % b == a: cv2.imwrite(f"f/{n:04d}.png" , (np.clip(fotogramma(n), 0, 1) * 255 + np.random.default_rng(n).uniform(0, 1, (H, W, 1))).clip(0, 255).astype("u1"), [cv2.IMWRITE_PNG_COMPRESSION, 1])
    if a == 0: print("tempi", dict(B0=B0, C0=C0, D0=D0, TOT=TOT))
