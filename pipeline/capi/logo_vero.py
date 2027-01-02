# Porta il G7 ricamato delle T-shirt (quello giusto) sulle foto vere di polo e maglioni. La foto resta identica, cambia solo il ricamo.
# uso: python3 logo_vero.py <cartella prodotti in git> <cartella di uscita>
import sys, cv2, numpy as np, os
P, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
leggi = lambda n: cv2.imread(f"{P}/{n}-1200.webp").astype(np.float32)
COL = {"bianca": "bianca", "blu-notte": "blu-notte", "nera": "nera", "sabbia": "sabbia"}

def scarto(im, zona, forza):                       # dov'è il ricamo: quanto si stacca dal tessuto attorno
    x, y, w, h = zona; c = im[y:y+h, x:x+w]; f = cv2.medianBlur(c.astype(np.uint8), 5).astype(np.float32)
    f = np.median(c.reshape(-1, 3), 0); d = np.abs(cv2.GaussianBlur(c, (0, 0), .6) - f).max(2); return (d > forza).astype(np.uint8)

def posto(im, zona, forza):
    m = scarto(im, zona, forza); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9))); n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    i = 1 + int(np.argmax(st[1:, 4])); ys, xs = np.where(lab == i); return xs.min() + zona[0], ys.min() + zona[1], np.ptp(xs) + 1, np.ptp(ys) + 1

def pulisci(im, r, b=9):                          # tessuto senza ricamo: luce di prima, trama presa appena sotto
    x, y, w, h = r; x -= b; y -= b; w += 2*b; h += 2*b; M = np.zeros(im.shape[:2], np.uint8); M[y:y+h, x:x+w] = 255
    liscia = cv2.GaussianBlur(cv2.inpaint(im.astype(np.uint8), M, 7, cv2.INPAINT_TELEA).astype(np.float32), (0, 0), 4)
    s = im[y+h+4:y+2*h+4, x:x+w]; L = cv2.GaussianBlur(im, (0, 0), 4)[y+h+4:y+2*h+4, x:x+w]
    a = cv2.GaussianBlur((M > 0).astype(np.float32), (0, 0), 2.5)[y:y+h, x:x+w, None]; a = np.clip(a*1.9-.3, 0, 1); out = im.copy()
    out[y:y+h, x:x+w] = out[y:y+h, x:x+w]*(1-a) + (liscia[y:y+h, x:x+w] + s - L)*a; return out

T = leggi("maglietta-nera-g7-argento"); zt = posto(T, (680, 340, 80, 110), 45); print("G7 della T-shirt", zt)
def ricamo(colore, filo, k):
    s = leggi(f"maglietta-{colore}-g7-{filo}"); x, y, w, h = zt; b = 7; c = s[y-b:y+h+b, x-b:x+w+b]
    bordo = np.concatenate([c[:3].reshape(-1, 3), c[-3:].reshape(-1, 3), c[:, :3].reshape(-1, 3), c[:, -3:].reshape(-1, 3)]); d = c - np.median(bordo, 0)
    v = np.zeros(d.shape[:2], np.float32); v[4:-4, 4:-4] = 1; d *= cv2.GaussianBlur(v, (0, 0), 1.5)[..., None]
    return cv2.resize(d, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)

def fai(base, esce, colore, filo, k, zona, forza):
    im = leggi(base); r = posto(im, zona, forza); cx, cy = r[0]+r[2]/2, r[1]+r[3]/2; im = pulisci(im, r); d = ricamo(colore, filo, k); h, w = d.shape[:2]
    x, y = int(round(cx-w/2)), int(round(cy-h/2)); im[y:y+h, x:x+w] += d
    if (colore, filo) == ("sabbia", "argento"):    # sulla sabbia l'argento tirava al blu: torna neutro
        c = im[y:y+h, x:x+w]; a = np.clip(np.abs(d).max(2, keepdims=True)/40, 0, 1)*.8; im[y:y+h, x:x+w] = c*(1-a) + c.mean(2, keepdims=True)*a
    im = np.clip(im, 0, 255).astype(np.uint8); print(esce, r)
    cv2.imwrite(f"{O}/{esce}.png", im)
    for l, q in ((1200, 88), (600, 84)): cv2.imwrite(f"{O}/{esce}-{l}.webp", im if l == 1200 else cv2.resize(im, (600, 600), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])

ZP, ZM = (700, 375, 60, 70), (710, 385, 55, 70)
for c, b in (("bianca", "oro"), ("blu-notte", "argento"), ("nera", "oro"), ("sabbia", "oro")):
    for f in ("oro", "argento"): fai(f"polo-{c}-g7-{b}", f"polo-{c}-g7-{f}", c, f, .88, ZP, 14 if c in ("sabbia", "bianca") else 30)
for m, c, f in (("bianco", "bianca", "oro"), ("blu-notte", "blu-notte", "oro"), ("nero", "nera", "argento"), ("sabbia", "sabbia", "argento")):
    fai(f"maglione-{m}-lupo", f"maglione-{m}-g7-{f}", c, f, .88, ZM, 34)
