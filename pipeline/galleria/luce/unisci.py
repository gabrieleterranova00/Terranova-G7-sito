# unisce i gruppi di luce in tre immagini: luci (capi 1-3), luci-sport (capi 4-6), luci-led (R = linee sul soffitto, G = parete in fondo)
import numpy as np, cv2, sys, os
Q = os.path.dirname(os.path.abspath(__file__)); L = int(sys.argv[1]); E = 1.8
def gruppo(i):
    f = f"{Q}/g{i}-{L}.npy"
    if not os.path.exists(f): print("manca", i); return np.zeros((L, L), "f4")
    return cv2.bilateralFilter(np.sqrt(np.clip(np.load(f), 0, E) / E).astype("f4"), 5, .035, 1.6)
g = [gruppo(i) for i in range(8)]; z = np.zeros((L, L), "f4"); V = []
for k, (n, c) in enumerate((("luci", g[0:3]), ("luci-sport", g[3:6]), ("luci-led", [g[6], g[7], z]))):
    im = np.dstack(c[::-1]); im = np.clip(im * 255 + np.random.default_rng(k + 1).random(im.shape) - .5, 0, 255).round().astype("u1"); V.append(im)   # origine in basso, come le UV
    cv2.imwrite(f"{Q}/../sito/a/{n}.webp", im, [cv2.IMWRITE_WEBP_QUALITY, 92])
cv2.imwrite(Q + "/vedi.png", cv2.resize(np.hstack(V), (1800, 600)))
