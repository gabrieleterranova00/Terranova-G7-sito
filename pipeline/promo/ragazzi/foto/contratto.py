# divide la foto del contratto in foglio, firma e penna: python contratto.py foto.jpg cartella
import cv2, json, sys, numpy as np
a = cv2.imread(sys.argv[1]).astype(np.float32); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); fuori = sys.argv[2]
# la firma, punto per punto nell'ordine in cui si scrive
Z = [(127,398),(135,330),(150,250),(185,150),(230,90),(268,76),(300,100),(316,150),(320,210),(320,280),(308,360),(285,425),(260,447),(240,425),(237,370),(250,300),(280,240),(320,205),(370,198),(415,220),(440,260),(448,320),(460,370),(487,386),(520,370),(550,325),(575,260),(600,220),(625,212),(650,228),(665,270),(670,320),(685,355),(705,366),(740,350),(775,310),(805,250),(830,222),(858,214),(885,232),(895,270),(892,320),(905,348),(935,353),(980,345),(1060,310),(1155,258)]
Q = [np.array([x / 2.6 + 130, y / 2.6 + 600]) for x, y in Z]; Q = [Q[0]] + Q + [Q[-1]]; P = []
for p, q, r, s in zip(Q, Q[1:], Q[2:], Q[3:]):
    for t in np.linspace(0, 1, 8, endpoint=False): P.append(.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3))
P = np.array(P + [Q[-1]]); via = np.ones((H, W), np.uint8); cv2.polylines(via, [np.int32(np.round(P * 16))], False, 0, 1, cv2.LINE_8, 4); dist = cv2.distanceTransform(via, cv2.DIST_L2, 5)
L = a.mean(2); BR = a[..., 0] - a[..., 2]
# la penna: dentro un fuso attorno al suo asse
T, C = np.array([574., 707.]), np.array([803., 450.]); u = (C - T) / np.hypot(*(C - T)); s = (X - T[0]) * u[0] + (Y - T[1]) * u[1]; d = (X - T[0]) * -u[1] + (Y - T[1]) * u[0]
fuso = (s > -4) & (s < 352) & (np.abs(d) < np.interp(s, [-4, 0, 30, 60, 90, 352], [3, 4, 15, 22, 27, 30]))
pen = (fuso & ((BR > 16) | (a[..., 2] - a[..., 0] > 34) | (L < 48) | ((L < 125) & (s < 15)))).astype(np.uint8); pen = cv2.morphologyEx(pen, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); c = max(cv2.findContours(pen, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); pen[:] = 0; cv2.fillPoly(pen, [c], 1); lisc = cv2.GaussianBlur(cv2.morphologyEx(pen, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))).astype(np.float32), (0, 0), 3) > .5; pen = np.where(s > 75, lisc, pen).astype(np.uint8); pa = cv2.GaussianBlur(pen.astype(np.float32), (0, 0), .8); pa = np.clip((pa - .35) / .5, 0, 1)
# carta pulita: luce lenta (polinomio) piu' la grana presa da una zona vuota
quad = np.float32([[37, 95], [946, 28], [1001, 830], [90, 893]]); foglio = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(foglio, np.int32(quad), 1); dentro = cv2.erode(foglio, np.ones((25, 25)))
seg = ((dist < 13) | (cv2.dilate(pen, np.ones((9, 9))) > 0) | ((s > -40) & (s < 420) & (d > -8 - .03 * s) & (d < 190)) & (X > 566)); riga = (L < 226) | (BR > 9) | (BR < -9); riga = cv2.dilate(riga.astype(np.uint8), np.ones((5, 5))) > 0
ok = (dentro > 0) & ~seg & ~riga; x, y = X / W - .5, Y / H - .5; B = np.stack([np.ones_like(x), x, y, x * x, x * y, y * y, x ** 3, x * x * y, x * y * y, y ** 3], -1); carta = np.stack([B @ np.linalg.lstsq(B[ok][::7], a[..., k][ok][::7], rcond=None)[0] for k in range(3)], -1)
g = a[640:800, 740:960] - cv2.GaussianBlur(a[640:800, 740:960], (0, 0), 9); g = np.vstack([np.hstack([g, g[:, ::-1]] * 3), np.hstack([g[::-1], g[::-1, ::-1]] * 3)] * 4)[:H, :W]; piena = carta + g
liv = cv2.GaussianBlur(np.where(ok[..., None], a - carta, 0), (0, 0), 24) / np.maximum(cv2.GaussianBlur(ok.astype(np.float32), (0, 0), 24), .02)[..., None]; piena += liv
sotto = np.abs(Y - (791 + (X - 169) * (758 - 791) / 476)) < 4; m = cv2.GaussianBlur(seg.astype(np.float32), (0, 0), 2); lento = cv2.GaussianBlur((seg & (dist > 14)).astype(np.float32), (0, 0), 14); m = np.where((dist > 18) & (pen == 0) & (d > 40), np.clip(lento * 1.6 - .3, 0, 1), m); m[sotto & (X < 650)] = 0; m = m[..., None]; f = a * (1 - m) + piena * m
# le righe stampate sotto la penna
for (x0, y0), (x1, y1) in [((145, 542), (877, 490.5)), ((141, 480), (791, 434))]:
    r = np.clip(1.9 - np.abs(Y - (y0 + (X - x0) * (y1 - y0) / (x1 - x0))), 0, 1) * (X >= x0) * (X <= x1); r = (r * m[..., 0] * .92)[..., None]; f = f * (1 - r) + np.float32([219, 203, 192]) * r
# righe orizzontali vicine alla firma gia' coperte: la riga scura resta com'e'
qa = np.zeros((H * 4, W * 4), np.uint8); R = 27 * 4; q = quad * 4; cen = q.mean(0); ang = []
for i in range(4):
    v1 = q[i - 1] - q[i]; v2 = q[(i + 1) % 4] - q[i]; v1 /= np.hypot(*v1); v2 /= np.hypot(*v2); ang.append(q[i] + (v1 + v2) * R)
cv2.fillConvexPoly(qa, np.int32(cv2.convexHull(np.concatenate([np.array([[p[0] + R * np.cos(t), p[1] + R * np.sin(t)] for t in np.linspace(0, 6.283, 180)], np.float32) for p in ang]))), 255); fa = cv2.resize(cv2.erode(qa, np.ones((9, 9))), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
O = 100; pad = lambda z: cv2.copyMakeBorder(z, O, O, O, O, cv2.BORDER_CONSTANT); A = pad(fa); om = np.clip(cv2.GaussianBlur(np.roll(A, (34, 12), (0, 1)), (0, 0), 28) * .26 + cv2.GaussianBlur(np.roll(A, (5, 3), (0, 1)), (0, 0), 5) * .2, 0, 1); al = A + om * (1 - A)
col = (np.clip(pad(f * 1.035), 0, 252) * A[..., None] + np.float32([51, 28, 15]) * (om * (1 - A))[..., None]) / np.maximum(al, 1e-4)[..., None]; cv2.imwrite(fuori + "/foglio.png", np.dstack([col, al * 255]).round().astype(np.uint8))
# la firma con la sua trasparenza
ia = np.clip((BR - 14) / 60, 0, 1); ia[dist < 3.5] = 1; ia[dist > 11] = 0; ia[(d > -9) & (s > 1)] *= (pa < .05)[(d > -9) & (s > 1)]; i3 = np.maximum(ia, .02)[..., None]; col = np.clip((a - (1 - i3) * piena) / i3, 0, 255); cv2.imwrite(fuori + "/firma.png", np.dstack([col, ia * 255]).round().astype(np.uint8))
# la penna con la sua ombra
sp = lambda dx, dy, b, k: cv2.GaussianBlur(cv2.warpAffine(pa, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H)), (0, 0), b) * k; alto = np.clip(s / 90, .25, 1); o = np.clip(sp(5, 5, 3, .34) + sp(17, 16, 9, .34) * alto, 0, .6); al = pa + o * (1 - pa)
col = (a * pa[..., None] + 20 * (o * (1 - pa))[..., None]) / np.maximum(al, 1e-4)[..., None]; pz = np.dstack([col, al * 255]).round().astype(np.uint8); x0, y0, x1, y1 = 556, 430, 890, 780; cv2.imwrite(fuori + "/penna.png", pz[y0:y1, x0:x1])
json.dump({"w": W, "h": H, "margine": O, "centro": [519, 461], "firma": P.round(1).tolist(), "penna": [x0, y0, x1 - x0, y1 - y0], "punta": T.tolist()}, open(fuori + "/contratto.json", "w"))
