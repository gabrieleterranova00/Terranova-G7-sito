# Il G7 ricamato, disegnato dal marchio vero: per la galleria (g7-filo, g7-filo-blu) e per le foto ravvicinate del tessuto.
# uso: python3 ricamo_g7.py <maschere.png> <maschere-piene.png> <cartella prodotti> <uscita>
import sys, os, cv2, numpy as np
K = 12                                             # punti per unità del marchio
def apri(f):
    global G, S, y0, y1, x0, x1
    m = cv2.imread(f); G, S = (m[..., 2] > 110), (m[..., 1] > 110); ys, xs = np.where(G | S); y0, y1, x0, x1 = ys.min(), ys.max()+1, xs.min(), xs.max()+1
Y, X = np.mgrid[0:2400, 0:2400].astype(np.float32); ux, uy = X/K, Y/K+15        # unità del disegno

def filo(h, passo):                                # h: altezza finale in punti; passo: distanza tra i punti di cucito, in punti finali
    k = h/(y1-y0); u = passo/(K*k); rng = np.random.default_rng(7)
    ang = np.arctan2((uy-118)/69, (ux-100)/62); arco = ang*65; rag = np.hypot((ux-100)/62, (uy-118)/69)*65
    barra = (uy < 131) & (ux > 122) & (uy > 125)
    cG = np.where(barra, ux + .35*uy, arco + .35*rag); cS = np.where(uy < 31.5, ux + .45*uy, uy + .45*ux)
    out = np.zeros((2400, 2400), np.float32); nx = np.zeros_like(out); ny = np.zeros_like(out); al = np.zeros_like(out)
    for mm, c in ((G, cG), (S, cS)):
        d = cv2.distanceTransform(mm.astype(np.uint8), cv2.DIST_L2, 5); tetto = np.minimum(d/(1.05*K), 1); alt = np.sqrt(np.clip(1-(1-tetto)**2, 0, 1))
        q = c/u; i = np.floor(q); f = q-i; punto = np.sin(np.pi*f)**.55; tono = np.take(rng.uniform(.93, 1.05, 4096), (i.astype(int) % 4096))
        g = cv2.GaussianBlur(alt, (0, 0), 3); gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=5)/16; gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5)/16
        luce = .80 + (gx*.55+gy*.85)*4.4; l = np.clip(luce, .45, 1.22)*(.60+.40*punto)*tono
        out[mm] = l[mm]; al[mm] = 1
    al = cv2.GaussianBlur(al, (0, 0), 1/k*.25); pieno = cv2.GaussianBlur(out, (0, 0), 1/k*.25)/np.maximum(al, 1e-3)
    dim = (round((x1-x0)*k), round((y1-y0)*k)); t = lambda z: cv2.resize(z[y0:y1, x0:x1], dim, interpolation=cv2.INTER_AREA)
    a = t(al); return t(pieno*al)/np.maximum(a, 1e-3), a

COL = {"argento": (224, 220, 216), "oro": (104, 158, 198), "blu": (74, 40, 24)}     # blu, verde, rosso
colora = lambda l, c: np.clip(np.array(COL[c], np.float32)*l[..., None]*1.12 + 255*np.clip(l[..., None]-1, 0, .3)*.5, 0, 255)

def foto(nome, c):
    im = cv2.imread(f"{P}/{nome}-dettaglio-1200.webp").astype(np.float32); x, y, w, h = 440, 375, 340, 450
    grana = im - cv2.GaussianBlur(im, (0, 0), 9); lato = grana[y:y+h, 60:400].ravel()
    best = (-2, 0, 0)
    for dx in range(-430, 421, 1):
        if abs(dx) < 345: continue
        r = np.corrcoef(grana[40:300, 440:780].ravel()[::7], grana[40:300, 440+dx:780+dx].ravel()[::7])[0, 1]
        if r > best[0]: best = (r, dx, 0)
    r, dx, _ = best; Z = np.zeros(im.shape[:2], np.uint8); Z[y:y+h, x:x+w] = 255
    pic = cv2.resize(im, (150, 150), interpolation=cv2.INTER_AREA).astype(np.uint8); zp = cv2.resize(Z, (150, 150), interpolation=cv2.INTER_NEAREST)
    liscia = cv2.GaussianBlur(cv2.resize(cv2.inpaint(pic, zp, 9, cv2.INPAINT_TELEA).astype(np.float32), (1200, 1200), interpolation=cv2.INTER_CUBIC), (0, 0), 12)
    a = cv2.GaussianBlur(cv2.erode(Z, np.ones((9, 9))).astype(np.float32)/255, (0, 0), 6)[..., None]; im = im*(1-a) + (liscia + np.roll(grana, -dx, 1))*a
    l, al = filo(470, 5.4); hh, ww = al.shape; X0, Y0 = 606-ww//2, 606-hh//2; A1 = np.zeros((1200, 1200), np.float32); A1[Y0:Y0+hh, X0:X0+ww] = al
    chiaro = im.mean() > 120
    o = .55*cv2.GaussianBlur(np.roll(A1, (4, 3), (0, 1)), (0, 0), 3.2) + .30*cv2.GaussianBlur(np.roll(A1, (9, 7), (0, 1)), (0, 0), 9)
    im *= 1-np.clip(o, 0, 1)[..., None]*(.55 if chiaro else .75)
    z = im[Y0:Y0+hh, X0:X0+ww]; z[:] = z*(1-al[..., None]) + colora(l, c)*al[..., None]
    im = np.clip(im, 0, 255).astype(np.uint8); print(nome, "spostamento trama", dx, "somiglianza", round(float(r), 3))
    for s, q in ((1200, 88), (600, 84)): cv2.imwrite(f"{O}/{nome}-dettaglio-{s}.webp", im if s == 1200 else cv2.resize(im, (600, 600), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])

if __name__ == "__main__":
    M, MP, P, O = sys.argv[1:5]; os.makedirs(O, exist_ok=True)
    apri(MP)
    # ---- galleria: stesso riquadro di prima
    for n, c in (("g7-filo", "argento"), ("g7-filo-blu", "blu")):
        l, a = filo(579, 6.2); h, w = a.shape; q = np.zeros((640, 640, 4), np.float32); x, y = 321-w//2, 320-h//2
        q[..., :3] = COL[c]; q[y:y+h, x:x+w, :3] = colora(l, c); q[y:y+h, x:x+w, 3] = a*255
        cv2.imwrite(f"{O}/{n}.png", np.clip(q, 0, 255).astype(np.uint8)); cv2.imwrite(f"{O}/{n}.webp", np.clip(q, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

    apri(M)
    # ---- foto ravvicinate: via il ricamo vecchio (la trama viene da un pezzo uguale più in basso), poi quello nuovo con la sua ombra
    for n, c in (("polo-bianca-g7-oro", "oro"), ("polo-nera-g7-argento", "argento"), ("maglietta-bianca-g7-oro", "oro"), ("maglietta-nera-g7-argento", "argento"), ("maglione-nero-g7-argento", "argento")): foto(n, c)
