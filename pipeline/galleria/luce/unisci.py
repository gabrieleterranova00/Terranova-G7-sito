# unisce i tre gruppi di luce in una sola immagine: R, G, B = luce del primo, secondo e terzo capo
import numpy as np, cv2, sys, os
Q = os.path.dirname(os.path.abspath(__file__)); L = int(sys.argv[1]); E = 1.8
g = [cv2.bilateralFilter(np.sqrt(np.clip(np.load(f"{Q}/g{i}-{L}.npy"), 0, E) / E).astype("f4"), 5, .035, 1.6) for i in range(3)]
im = np.dstack(g[::-1]); im = np.clip(im * 255 + np.random.default_rng(1).random(im.shape) - .5, 0, 255).round().astype("u1")  # origine in basso, come le UV
for n, l in (("luci", L), ("luci-p", 1024)): cv2.imwrite(f"{Q}/../sito/a/{n}.webp", cv2.resize(im, (l, l), interpolation=cv2.INTER_AREA) if l != L else im, [cv2.IMWRITE_WEBP_QUALITY, 92])
cv2.imwrite(Q + "/vedi.png", cv2.resize(im, (900, 900)))
