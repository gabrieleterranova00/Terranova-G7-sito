"""Loghi veri per il video «linea»: scontorna i ricami del marchio (G7 e lupo), toglie dalle maglie quelli storpiati dall'AI.
Uso: python loghi.py <ricamo-lupo.webp> <ricamo-g7.png> <cartella maglie> <uscita> <modello x4.onnx>"""
import sys, os
import numpy as np, cv2, onnxruntime as ort
lupo, g7, maglie, out, modello = sys.argv[1:]
os.makedirs(out, exist_ok=True)
rete = ort.InferenceSession(modello, providers=["CPUExecutionProvider"])

def grande(im):  # x4 con la rete, su immagine RGB float
    y = rete.run(None, {rete.get_inputs()[0].name: im.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    return y.transpose(1, 2, 0).clip(0, 1)

def leggi(p):
    return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB).astype(np.float32) / 255

def scrivi(nome, im, a=None):
    im = (im.clip(0, 1) * 255).round().astype(np.uint8)[..., ::-1]
    if a is not None:
        im = np.dstack([im, (a.clip(0, 1) * 255).round().astype(np.uint8)])
    cv2.imwrite(os.path.join(out, nome), im)

def chiave(im, basso, alto):  # filo chiaro su stoffa scura: chiude le righine del punto, bordo morbido
    lum = cv2.morphologyEx(im.mean(2), cv2.MORPH_CLOSE, np.ones((5, 5)))
    a = ((lum - basso) / (alto - basso)).clip(0, 1)
    n, et, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8))
    tieni = np.isin(et, [i for i in range(1, n) if st[i, 4] > 150]).astype(np.uint8)
    return a * cv2.dilate(tieni, np.ones((5, 5)))

def riquadro(a):
    y, x = np.where(a > .5)
    return x.min(), y.min(), x.max() + 1, y.max() + 1

# --- lupo: ricamo 1200x1200 ingrandito, più la stessa stoffa senza lupo
im = leggi(lupo)
L4 = grande(im)
A = chiave(L4, .36, .52)
x0, y0, x1, y1 = riquadro(A)
print("lupo", *(round(v / 4 / 1200, 5) for v in (x0, y0, x1, y1)))
scrivi("lupo-filo.png", cv2.resize(L4[y0:y1, x0:x1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), cv2.resize(A[y0:y1, x0:x1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
# stoffa: la zona del lupo si copre con quella a sinistra e a destra, spostata di un numero intero di zigzag
g = im.mean(2); g = g - cv2.GaussianBlur(g, (0, 0), 12)
def scarto(dy, S):
    a, b = S[dy:], S[:len(S) - dy]
    return float((a * b).mean())
m = np.zeros((1200, 1200), np.float32)
bx0, by0, bx1, by1 = (int(v / 4) for v in (x0, y0, x1, y1))
m[by0 - 16:by1 + 16, bx0 - 16:bx1 + 16] = 1
m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]
pulita = im.copy(); pulita[by0 - 20:by1 + 20, bx0 - 20:bx1 + 20] = np.nan
val = np.isfinite(pulita).astype(np.float32); luce = cv2.GaussianBlur(np.nan_to_num(pulita), (0, 0), 90) / cv2.GaussianBlur(val, (0, 0), 90).clip(1e-3)
trama = np.zeros_like(im)
# righe pulite sopra il lupo (0..by0-24) ripetute verso il basso a passo intero di zigzag
H = by0 - 26
passo = max(range(H // 2, H - 10), key=lambda d: scarto(d, g[:H, 40:1160]))
fine = im - cv2.GaussianBlur(im, (0, 0), 12)
for y in range(1200):
    trama[y] = fine[y % passo]
stoffa = im * (1 - m) + (luce + trama) * m
print("passo stoffa", passo)
S4 = grande(stoffa)
scrivi("stoffa-blu.png", cv2.resize(S4, (2400, 2400), interpolation=cv2.INTER_AREA))
scrivi("ricamo-lupo.png", cv2.resize(L4, (2400, 2400), interpolation=cv2.INTER_AREA))

# --- G7: filo argento, e lo stesso filo in blu per la polo bianca
im = leggi(g7)
G4 = grande(im)
A = chiave(G4, .30, .46)
x0, y0, x1, y1 = riquadro(A)
print("g7", *(round(v / 4 / 1200, 5) for v in (x0, y0, x1, y1)))
c, a = (cv2.resize(v[y0:y1, x0:x1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) for v in (G4, A))
scrivi("g7-filo.png", c, a)
l = c.mean(2, keepdims=True)
scrivi("g7-filo-blu.png", np.array([.075, .125, .23]) * (.45 + l * .95), a)
scrivi("ricamo-g7.png", cv2.resize(G4, (2400, 2400), interpolation=cv2.INTER_AREA))

# --- maglie: via il logo dell'AI (centro nel foglio 1440x2560), sfumando la stoffa intorno
for nome, cx, cy in (("polo", 913, 915), ("tshirt", 896, 927), ("maglione", 884, 966)):
    p = cv2.imread(os.path.join(maglie, nome + ".png"), cv2.IMREAD_UNCHANGED)
    R = 130
    t = p[cy - R:cy + R, cx - R:cx + R, :3]
    mk = np.zeros((2 * R, 2 * R), np.uint8); cv2.ellipse(mk, (R, R), (58, 66), 0, 0, 360, 255, -1)
    f = t.astype(np.float32)
    z = np.isfinite(f[..., 0]) & (mk == 0)
    # interpolazione liscia del bordo (Laplace) + grana presa di lato
    u = np.where(z[..., None], f, f[z].mean(0))
    for _ in range(6000):
        v = cv2.blur(u, (3, 3)); u = np.where(z[..., None], f, v)
    grana = f - cv2.GaussianBlur(f, (0, 0), 4)
    grana = np.roll(grana, 122, 1)
    mf = cv2.GaussianBlur(mk, (0, 0), 3)[..., None] / 255
    p[cy - R:cy + R, cx - R:cx + R, :3] = (u + grana * mf * (mk[..., None] > 0)).clip(0, 255).round()
    cv2.imwrite(os.path.join(out, nome + ".png"), p)
