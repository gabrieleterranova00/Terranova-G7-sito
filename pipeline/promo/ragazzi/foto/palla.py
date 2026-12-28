# ritaglia la palla dalla foto ingrandita: python palla.py palla4.png palla.png
import cv2, sys, numpy as np
a = cv2.imread(sys.argv[1]); h = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); m = ((h[..., 1] > 110) & ((h[..., 0] < 20) | (h[..., 0] > 172))).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9))); c = np.vstack([q for q in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(q) > 3000]); c = cv2.convexHull(c)
z = np.zeros(m.shape, np.uint8); E = cv2.fitEllipse(cv2.findContours(cv2.fillPoly(z.copy(), [c], 255), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0][0]); cv2.ellipse(z, (E[0], (E[1][0] * .988, E[1][1] * .988), E[2]), 255, -1, cv2.LINE_AA); z = cv2.erode(z, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); al = cv2.GaussianBlur(z, (0, 0), 1.6)
x, y, w, k = cv2.boundingRect(z); print(x, y, w, k); q = 12; r = np.dstack([a, al])[y - q:y + k + q, x - q:x + w + q]
cv2.imwrite(sys.argv[2], cv2.resize(r, (800, 800), interpolation=cv2.INTER_AREA))
