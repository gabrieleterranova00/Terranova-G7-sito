# Ritratti con la stessa luce fredda, rilievo dei busti (MiDaS small), medaglioni. python materiali.py <cartella con busti/> <midas-small.onnx> <uscita>
import cv2, sys, numpy as np, onnxruntime as ort
B, MOD, U = sys.argv[1:4]; s = ort.InferenceSession(MOD, providers=["CPUExecutionProvider"]); n = s.get_inputs()[0].name
def prof(b):
    x = cv2.cvtColor(cv2.resize(b, (256, 256), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB) / 255.; x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32); return s.run(None, {n: x})[0].squeeze().astype(np.float32)
def freddo(b, sat=.42, blu=(1.05, 1.0, .945), gamma=1.0):
    b = b.astype(np.float32) / 255; g = b @ np.float32([.114, .587, .299]); b = g[..., None] + (b - g[..., None]) * sat; return (np.clip((b ** gamma) * np.float32(blu), 0, 1) * 255).astype(np.uint8)
V = {}
for f in ("socrate", "aristotele"):
    a = cv2.imread(f"{B}/{f}-ok.png", -1); a = cv2.resize(a, (900, int(a.shape[0] * 900 / a.shape[1])), interpolation=cv2.INTER_AREA); h, w = a.shape[:2]; al = a[..., 3:] / 255.; b = (a[..., :3] * al + 26 * (1 - al)).astype(np.uint8)
    d = (prof(b) + prof(b[:, ::-1])[:, ::-1]) / 2; d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC); M = (a[..., 3] > 200).astype(np.uint8); er = cv2.erode(M, np.ones((9, 9))); lo, hi = np.percentile(d[er > 0], [2, 99.8]); d = np.clip((d - lo) / (hi - lo), 0, 1)
    _, lab = cv2.distanceTransformWithLabels(1 - er, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); val = np.zeros(lab.max() + 1, np.float32); val[lab[er > 0]] = d[er > 0]; d = np.where(er > 0, d, val[lab])
    t = cv2.distanceTransform(np.pad(M, ((0, 200), (0, 0)), mode="edge"), cv2.DIST_L2, 5)[:h]; c = np.clip(t / (w * .30), 0, 1); d = .55 * d + .45 * np.sqrt(1 - (1 - c) ** 2)
    # dettaglio fine: naso, sopracciglia e ricci sporgono un poco
    g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; d += .10 * (cv2.GaussianBlur(g, (0, 0), 5) - cv2.GaussianBlur(g, (0, 0), 28)) * er
    d = cv2.GaussianBlur(d, (0, 0), 5); cv2.imwrite(f"{U}/{f}-z.png", (np.clip(d, 0, 1) * 255).astype(np.uint8)); c = freddo(a[..., :3]); 
    # taglio tondo in basso, come nei busti veri: sotto ci va lo zoccolo
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); y0 = h * .70; e = np.hypot((xx - w / 2) / (w * .495), np.maximum(0, yy - y0) / (h - y0 - 4)); q = np.clip((1 - e) * w * .5 / 2 + .5, 0, 1); omb = 1 - .55 * np.clip((e - .80) / .2, 0, 1) * np.clip((yy - y0) / (h * .12), 0, 1); cv2.imwrite(f"{U}/{f}.png", np.dstack([(c * omb[..., None]).astype(np.uint8), (a[..., 3] * q).astype(np.uint8)])); V[f] = (c, a[..., 3])
e = cv2.imread(f"{B}/epitteto-r.png"); cv2.imwrite(f"{U}/epitteto.jpg", freddo(e[330:1600, 18:983], .5), [1, 93]); r = cv2.imread(f"{B}/eraclito-r.png"); cv2.imwrite(f"{U}/eraclito.jpg", freddo(r[16:892, 150:865], .72, gamma=.74), [1, 93])
def tondo(im, x, y, l, nome, al=None):
    c = im[y:y + l, x:x + l].astype(np.float32)
    if al is not None: k = al[y:y + l, x:x + l, None] / 255.; yy, xx = np.mgrid[0:l, 0:l] / l; f = np.float32([96, 52, 26]) * (1.25 - .8 * np.hypot(xx - .5, yy - .35))[..., None]; c = c * k + f * (1 - k)
    cv2.imwrite(f"{U}/{nome}-v.jpg", cv2.resize(c.clip(0, 255).astype(np.uint8), (420, 420), interpolation=cv2.INTER_AREA if l > 420 else cv2.INTER_CUBIC), [1, 93])
tondo(freddo(e, .5), 395, 385, 420, "epitteto"); tondo(freddo(r, .72, gamma=.74), 215, 20, 560, "eraclito"); tondo(V["aristotele"][0], 140, 30, 680, "aristotele", V["aristotele"][1]); tondo(V["socrate"][0], 100, 60, 700, "socrate", V["socrate"][1])
