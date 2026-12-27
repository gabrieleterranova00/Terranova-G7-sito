# Brina a piume per i vetri del padiglione: G = luce del cristallo, R = quando cresce, B = opacità. Uso: python piume.py <lato>
import numpy as np, cv2, math, sys, os
Q = os.path.dirname(os.path.abspath(__file__)); L = int(sys.argv[1]); R = np.random.default_rng(12); SS = 2; W = L * SS
I = np.zeros((W, W), "f4"); A = np.zeros((W, W), "f4"); T = np.ones((W, W), "f4"); u = W / 2048
def foglia(x, y, an, l, w, t, b):
    """un cristallo: rombo allungato, metà in luce e metà in ombra"""
    c, s = math.cos(an), math.sin(an); m = .34
    P = [(x, y), (x + c * l * m - s * w, y + s * l * m + c * w), (x + c * l, y + s * l), (x + c * l * m + s * w, y + s * l * m - c * w)]
    sole = -c * .35 + (-s) * .3
    for lato, q in ((1, P[1]), (-1, P[3])):
        v = b * np.clip(.62 + lato * (.30 * c - .22 * s) + R.normal(0, .05), .12, 1.1); pol = np.round(np.array([P[0], q, P[2]]) * 16).astype("i4")
        cv2.fillConvexPoly(I, pol, float(v), cv2.LINE_AA, 4); cv2.fillConvexPoly(A, pol, float(min(1, .55 + .5 * b)), cv2.LINE_AA, 4); cv2.fillConvexPoly(T, pol, float(t), cv2.LINE_8, 4)
def piuma(x, y, an, lun, t0, b, apre=.95):
    cur = R.normal(0, .0016) / u; passo = 21 * u * (.75 + .5 * min(1, lun / (700 * u))); n = int(lun / passo); P = []
    for j in range(n): an += cur * passo + R.normal(0, .008); P.append((x, y, an, j / n)); x += math.cos(an) * passo; y += math.sin(an) * passo
    for px, py, a, f in P[::-1]:
        if not (-60 < px < W + 60 and -60 < py < W + 60): continue
        inv = (.30 + .70 * min(1, f / .22)) * (1 - f) ** .8; lb = lun * .21 * inv * R.uniform(.75, 1.15) + 5 * u; t = min(1, t0 + (f * lun + lb * .5) / (W * .9))
        for s in (-1, 1):
            aa = a + s * (apre + R.normal(0, .05)); nb = max(1, int(lb / (15 * u)))
            for k in range(nb - 1, -1, -1):      # barbe con le loro barbette
                g = (k + .3) / nb; q = lb * g; bx, by = px + math.cos(aa) * q, py + math.sin(aa) * q; lt = (lb * .26 * (1 - g) ** .8 + 6 * u) * R.uniform(.55, 1.25)
                for s2 in (-1, 1): foglia(bx, by, aa + s2 * (.80 + R.normal(0, .07)), lt, max(1.3 * u, lt * .15), t, b * (.62 + .38 * g))
            foglia(px, py, aa, lb, max(1.8 * u, lb * .055), t, b * 1.05)
        foglia(px, py, a, passo * 2.4, 3.4 * u * (1 - .6 * f), t, b * 1.05)
S = []
for i in range(17): S.append(((i + R.uniform(.1, .9)) / 17 * W, W + 10, -math.pi / 2 + R.normal(0, .20), W * min(.78, .10 + R.gamma(1.25, .17)), .9))   # dal basso
for i in range(11):
    for lato in (0, 1): S.append((-8 if not lato else W + 8, W * (.12 + .84 * (i + R.random()) / 11), (-.62 if not lato else math.pi + .62) + R.normal(0, .25), W * min(.36, .07 + R.gamma(2, .05)), .8))  # dai montanti
for i in range(12): x = R.beta(.38, .38); S.append((x * W, -10, math.pi / 2 + (.5 - x) * .8 + R.normal(0, .25), W * (.07 + .26 * abs(x - .5) * 2 * R.uniform(.5, 1.1)), .75))   # dagli angoli in alto
S.sort(key=lambda s: -s[3])
for s in S: piuma(*s[:4], R.uniform(0, .10), s[4] * R.uniform(.8, 1.05), R.uniform(.80, 1.05))
f = lambda M: cv2.resize(M, (L, L), interpolation=cv2.INTER_AREA); I, A, T = f(I), f(A), f(T)
def rumore(s): return cv2.resize(cv2.GaussianBlur(R.normal(0, 1, (L // s + 8, L // s + 8)).astype("f4"), (0, 0), 1.5), (L, L), interpolation=cv2.INTER_CUBIC) * 3
yy, xx = np.mgrid[0:L, 0:L] / L; bordo = np.minimum(np.minimum(xx, 1 - xx) * 1.5, np.minimum((1 - yy) * .62, yy * 2.6)); velo = np.clip(np.exp(-bordo * 9) * (.8 + .18 * rumore(24) + .10 * rumore(5)), 0, 1)
grana = np.clip(1 + .10 * R.normal(0, 1, (L, L)), .6, 1.5); G = np.clip((np.clip(I, 0, 1.2) ** 1.35 * 1.15 + cv2.GaussianBlur(I, (0, 0), 7) * .16 + velo * .28 * (1 - A)) * grana, 0, 1); B = np.clip(np.maximum(A * (.34 + .62 * np.clip(I * 1.25, 0, 1)), velo * .50), 0, 1); T = np.where(A > .05, T, np.clip(bordo * 1.7, 0, 1))
cv2.imwrite(Q + "/sito/a/piume.webp", (np.dstack([B, G, np.clip(T, 0, 1)]) * 255).astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(os.path.getsize(Q + "/sito/a/piume.webp"))
fondo = np.dstack([np.full((L, L), v, "f4") for v in (.24, .13, .05)]); cv2.imwrite(Q + "/t-b.png", (cv2.resize(np.clip(fondo * (1 - B[..., None]) + np.dstack([G * 1., G * .86, G * .70]), 0, 1) * 255, (1100, 1100), interpolation=cv2.INTER_AREA)).astype('u1'))
