# Unisce i quattro abeti in sito/a/abeti.webp; ai bordi trasparenti dà il colore vicino, così non restano aloni
import cv2, numpy as np, os
Q = os.path.dirname(os.path.abspath(__file__)); X = []
for i in (1, 2, 3, 4):
    a = cv2.imread(f"{Q}/abete{i}.png", -1).astype("f4") / 65535; c, al = a[..., :3], a[..., 3:]; F = c.copy()
    for s in (1.5, 4, 12, 40):
        bp, bw = cv2.GaussianBlur(c * al, (0, 0), s), cv2.GaussianBlur(al, (0, 0), s)[..., None]; q = bp / np.maximum(bw, 1e-3)
        dove = (bw > 1e-3) if s == 1.5 else (cv2.GaussianBlur(al, (0, 0), s / 2.7)[..., None] <= 1e-3)
        F = np.where((al <= .6) & dove, q, F)
    X.append(np.dstack([np.clip(F, 0, 1), al]))
cv2.imwrite(Q + "/../sito/a/abeti.webp", (np.hstack(X) * 255).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 82])
