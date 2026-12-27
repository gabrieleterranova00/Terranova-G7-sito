# python3 sessanta.py <fotogrammi 24/s, es. f/%04d.jpg> <uscita/%04d.png> : porta il filmato del G7 da 24 a 60 fotogrammi al secondo.
# Ogni fotogramma nuovo è fatto dai due vicini, spostati lungo il movimento; dove il movimento non torna (il 7 di taglio, che gira in fretta) i due vicini si fondono, come una scia
import sys, glob, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1); src, out = sys.argv[1:3]; F = []; i = 1
while (x := cv2.imread(src % i)) is not None: F.append(x); i += 1
H, W = F[0].shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); m = 2
def flusso(a, b):
    d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(0); d.setPatchSize(12); d.setPatchStride(4); d.setVariationalRefinementIterations(8)
    g = [cv2.resize(cv2.cvtColor(q, 6), (W // m, H // m), interpolation=3) for q in (a, b)]; g = [cv2.createCLAHE(3, (6, 10)).apply(q) for q in g]; return cv2.resize(d.calc(g[0], g[1], None), (W, H)) * m
sposta = lambda im, fx, fy: cv2.remap(im, X + fx, Y + fy, cv2.INTER_CUBIC if im.dtype == np.uint8 else 1, borderMode=cv2.BORDER_REPLICATE)
def coppia(k):
    a, b = F[k], F[k + 1]; ab, ba = flusso(a, b), flusso(b, a); n = 0; peggio = 0
    for j in range(int(np.ceil(k * 2.5 - 1e-6)), int(np.ceil((k + 1) * 2.5 - 1e-6))):
        t = j / 2.5 - k
        if t < 1e-6: cv2.imwrite(out % j, a); continue
        # movimento visto dal fotogramma nuovo, in due passi
        fa = -t * ab; fb = (1 - t) * -ba
        for _ in range(3): fa = -t * cv2.remap(ab, X + fa[..., 0], Y + fa[..., 1], 1, borderMode=1); fb = -(1 - t) * cv2.remap(ba, X + fb[..., 0], Y + fb[..., 1], 1, borderMode=1)
        A, B = sposta(a, fa[..., 0], fa[..., 1]).astype(np.float32), sposta(b, fb[..., 0], fb[..., 1]).astype(np.float32); caldo = (1 - t) * A + t * B; freddo = (1 - t) * a.astype(np.float32) + t * b
        sbaglio = cv2.GaussianBlur(np.abs(A - B).max(2), (0, 0), 7); q = np.clip((sbaglio - 9) / 16, 0, 1)[..., None]; q = cv2.GaussianBlur(q, (0, 0), 9)[..., None]; peggio = max(peggio, float(q.mean())); cv2.imwrite(out % j, np.clip(caldo * (1 - q) + freddo * q, 0, 255).astype(np.uint8))
    return k, round(peggio, 3)
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as ex: R = list(ex.map(coppia, range(len(F) - 1)))
    for j in range(int(np.ceil((len(F) - 1) * 2.5 - 1e-6)), int(round(len(F) * 2.5))): cv2.imwrite(out % j, F[-1])
    print("tratti fusi:", [r for r in R if r[1] > .02])
