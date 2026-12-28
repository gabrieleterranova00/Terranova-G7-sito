# gli altri due papillon: stessa foto, stoffa di un altro colore: python colori.py cartella-foto
import cv2, sys, numpy as np
a = cv2.imread(sys.argv[1] + "/papillon.png", -1); h = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); blu = np.clip((h[..., 1] - 40) / 60, 0, 1) * ((h[..., 0] > 95) & (h[..., 0] < 135))
for nome, tinta, sat, luce in (("due", 176, 1.15, 1.7), ("tre", 78, .95, 1.45)):
    q = h.copy(); q[..., 0] = tinta; q[..., 1] = np.clip(h[..., 1] * sat, 0, 235); q[..., 2] = np.clip(h[..., 2] * np.where(h[..., 2] < 120, luce, 1), 0, 255); c = cv2.cvtColor(q.astype(np.uint8), cv2.COLOR_HSV2BGR); k = cv2.GaussianBlur(blu.astype(np.float32), (0, 0), 1)[..., None]
    r = np.dstack([a[..., :3] * (1 - k) + c * k, a[..., 3]]).astype(np.uint8); cv2.imwrite(f"{sys.argv[1]}/pap-{nome}.png", cv2.resize(r, None, fx=.72, fy=.72, interpolation=cv2.INTER_AREA))
