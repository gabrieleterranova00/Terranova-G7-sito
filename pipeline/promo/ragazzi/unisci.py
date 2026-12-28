# Unisce i contorni sovrapposti dei caratteri (Montserrat variabile), che in 3D lasciano pieghe: python unisci.py ingresso.json uscita.json
import cv2, json, sys, numpy as np
F = json.load(open(sys.argv[1])); fuori = {}
def linee(d, n=40):
    C, u = [], None
    for o, *a in d:
        if o == "M": C.append([a]); u = a
        elif o == "L": C[-1].append(a); u = a
        elif o in "QC":
            P = [u] + [a[i:i + 2] for i in range(0, len(a), 2)]
            for i in range(1, n + 1):
                Q = [np.array(p, float) for p in P]; t = i / n
                while len(Q) > 1: Q = [x * (1 - t) + y * t for x, y in zip(Q, Q[1:])]
                C[-1].append(Q[0].tolist())
            u = a[-2:]
    return [np.array(c, float) for c in C if len(c) > 2]
for f, q in F.items():
    k = 2400 / q["em"]
    for c, g in q["g"].items():
        C = linee(g["d"]);
        if not C: continue
        lo = np.min([c.min(0) for c in C], 0); hi = np.max([c.max(0) for c in C], 0); W, H = (np.ceil((hi - lo) * k) + 40).astype(int); giri = np.zeros((H, W), np.int32)
        for p in C:
            v = (p - lo) * k + 20                                             # numero di giri per righe: vale anche dove un contorno si incrocia da solo
            for (x0, y0), (x1, y1) in zip(v, np.roll(v, -1, 0)):
                if y0 == y1: continue
                verso = 1 if y1 > y0 else -1; a, b = sorted((y0, y1)); r = np.arange(int(np.ceil(a - .5)), int(np.ceil(b - .5)))
                if len(r): np.add.at(giri, (r, np.clip(np.ceil(x0 + (r + .5 - y0) * (x1 - x0) / (y1 - y0) - .5).astype(int), 0, W - 1)), verso)
        giri = np.cumsum(giri, 1)
        s = 1 if giri.max() >= -giri.min() else -1; giri *= s
        if not cv2.erode((giri > 1).astype(np.uint8), np.ones((9, 9))).any(): continue
        m = cv2.GaussianBlur((giri > 0).astype(np.float32), (0, 0), 1.2); m = (m > .5).astype(np.uint8); cc, _ = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); d = []
        for r in cc:
            if cv2.contourArea(r) < 200: continue
            e = cv2.approxPolyDP(r, 1., True)[:, 0].astype(float); e = np.array([q for q, w in zip(e, np.roll(e, 1, 0)) if np.hypot(*(q - w)) > 7]); u, w = e - np.roll(e, 1, 0), np.roll(e, -1, 0) - e; e = e[np.abs(u[:, 0] * w[:, 1] - u[:, 1] * w[:, 0]) / np.hypot(*(u + w).T) > .25]; e = (e + .0 - 20) / k + lo; d += [["M" if i == 0 else "L", round(float(x), 2), round(float(y), 2)] for i, (x, y) in enumerate(e)]
        fuori.setdefault(f, {})[c] = d
json.dump(fuori, open(sys.argv[2], "w"), separators=(",", ":")); print({f: "".join(v) for f, v in fuori.items()})
