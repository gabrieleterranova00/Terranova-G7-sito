# T-shirt G7 Doppia Linea: due foto di maglia senza scritte (nera e bianca), il G7 ricamato e la doppia linea sull'orlo delle maniche.
# uso: python3 doppia_linea.py <tshirt-nera.png> <tshirt-bianca.png> <maschere-piene.png> <uscita>
import sys, os, cv2, numpy as np
import ricamo_g7 as r
NERA, BIANCA, MP, O = sys.argv[1:5]; os.makedirs(O, exist_ok=True); K, N = 3, 1254*3
def leggi(f): return cv2.resize(cv2.imread(f), (N, N), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
def sagoma(im, nera):
    g = cv2.GaussianBlur(im, (0, 0), 1.2*K); t = (g.mean(2) < 125) if nera else ((g[..., 2]-g[..., 0]) < 7.5); t = t.astype(np.uint8)
    t = cv2.morphologyEx(cv2.morphologyEx(t, cv2.MORPH_OPEN, np.ones((9, 9))), cv2.MORPH_CLOSE, np.ones((15, 15)))
    c = max(cv2.findContours(t, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); m = np.zeros((N, N), np.uint8); cv2.drawContours(m, [c], -1, 255, -1); return c[:, 0, :].astype(np.float32), m
yy, xx = np.mgrid[:N, :N].astype(np.float32)
LINEE = ((3.4, 9.2), (16.4, 22.2))                # distanza dall'orlo, in punti della foto: due linee uguali, la prima quasi sul bordo
def linee(c, m):                                   # seguono la curva vera dell'orlo
    out = np.zeros((N, N), np.float32)
    for lato in (1, -1):
        cx = N/2; q = c[((c[:, 0]-cx)*lato > 268*K) & ((c[:, 0]-cx)*lato < 392*K) & (c[:, 1] > 515*K) & (c[:, 1] < 590*K)]
        p = np.polyfit((q[:, 0]-cx)*lato/K, q[:, 1]/K, 3); u = np.linspace(205, 440, 900); pt = np.stack([cx+lato*u*K, np.polyval(p, u)*K], 1)
        b = np.full((N, N), 255, np.uint8); cv2.polylines(b, [np.round(pt*16).astype(np.int32)], False, 0, 1, cv2.LINE_8, 4); d = cv2.distanceTransform(b, cv2.DIST_L2, 5)/K
        lim = np.clip((xx-cx)*lato - 246.5*K + .5, 0, 1)*(yy > 480*K)*(yy < 590*K)
        for a, z in LINEE: out = np.maximum(out, np.clip((d-a)*K+.5, 0, 1)*np.clip((z-d)*K+.5, 0, 1)*lim)
    return out*cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3))), (0, 0), 1.2).astype(np.float32)/255
r.COL.update(bianco=(240, 242, 242), nero=(38, 36, 34)); FILO = {"argento": (186, 182, 177), "oro": (92, 139, 174), "bianco": (226, 229, 229), "nero": (34, 32, 30)}
r.apri(MP)
def capo(base, c, m, col):
    im = base.copy(); G = cv2.GaussianBlur(im, (0, 0), 3*K).mean(2); dentro = m > 0; med = np.median(G[dentro]); scura = med < 90
    luce = .97+.16*np.tanh((G-med)/14) if scura else np.clip(G/med, .7, 1.05)
    a = linee(c, m); trama = 1+.055*np.sin((xx*.5+yy)*2*np.pi/(1.9*K)); ombra = cv2.GaussianBlur(np.roll(a, 3, 0), (0, 0), 3)*.28*(m > 0); im *= (1-ombra*(1-a))[..., None]
    im = im*(1-a[..., None]) + np.array(FILO[col], np.float32)*(luce*trama)[..., None]*a[..., None]
    l, al = r.filo(66*K, 5.2); h, w = al.shape; x, y = int(762*K-w/2), int(392*K-h/2); A = np.zeros((N, N), np.float32); A[y:y+h, x:x+w] = al
    im *= (1-.5*cv2.GaussianBlur(np.roll(A, (4, 3), (0, 1)), (0, 0), 4)*(1-A))[..., None]; z = im[y:y+h, x:x+w]; z[:] = z*(1-al[..., None]) + r.colora(l, col)*al[..., None]
    return np.clip(im, 0, 255).astype(np.uint8)
R = 66*K                                           # riquadro: la maglia riempie la foto come gli altri capi
def salva(n, i):
    for s, q in ((1200, 88), (600, 84)): cv2.imwrite(f"{O}/{n}-{s}.webp", cv2.resize(i, (s, s), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
n, b = leggi(NERA), leggi(BIANCA); cn, mn = sagoma(n, True); cb, mb = sagoma(b, False)
b *= np.where(mb[..., None] > 0, .965, 1); fa = cv2.GaussianBlur(mn, (0, 0), 1.5).astype(np.float32)[..., None]/255
L = n.mean(2); blu = np.array((41, 25, 19), np.float32)*(.46+.90*(np.clip(L, 0, 110)/24)**.8)[..., None]; blu = n*(1-fa) + np.minimum(blu, 190)*fa
for nome, base, c, m, col in (("nera-g7-argento", n, cn, mn, "argento"), ("nera-g7-bianco", n, cn, mn, "bianco"), ("blu-notte-g7-argento", blu, cn, mn, "argento"), ("bianca-g7-oro", b, cb, mb, "oro"), ("bianca-g7-nero", b, cb, mb, "nero")):
    im = capo(base, c, m, col); f = f"maglietta-{nome}-doppia-linea"; salva(f, im[R:N-R, R:N-R]); cv2.imwrite(f"{O}/{f}-maschera.png", cv2.resize(m[R:N-R, R:N-R], (1254, 1254), interpolation=cv2.INTER_AREA))
    if nome == "nera-g7-argento": x, y, l = 690*K, 300*K, 370*K; salva(f+"-manica", im[y:y+l, x:x+l])
