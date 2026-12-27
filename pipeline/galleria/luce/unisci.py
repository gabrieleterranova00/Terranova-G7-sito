# unisce i gruppi di luce in una sola immagine: R, G, B = luce del primo, secondo e terzo capo
import numpy as np, cv2, sys, os
Q = os.path.dirname(os.path.abspath(__file__)); L = int(sys.argv[1]); E = 1.8
g = [cv2.bilateralFilter(np.sqrt(np.clip(np.load(f"{Q}/g{i}-{L}.npy"), 0, E) / E).astype("f4"), 5, .035, 1.6) for i in range(4)]
im = np.dstack(g[2::-1]); led = np.dstack([g[3]] * 3); im = np.clip(im * 255 + np.random.default_rng(1).random(im.shape) - .5, 0, 255).round().astype("u1")  # origine in basso, come le UV
led = np.clip(led * 255 + np.random.default_rng(2).random(led.shape) - .5, 0, 255).round().astype("u1")
for n, M in (("luci", im), ("luci-led", led)): cv2.imwrite(f"{Q}/../sito/a/{n}.webp", M, [cv2.IMWRITE_WEBP_QUALITY, 92])
cv2.imwrite(Q + "/vedi.png", cv2.resize(np.hstack([im, led]), (1800, 900)))
