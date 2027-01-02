# Maglie sport: la base è la foto di una maglia senza scritte, le stampe sono i tracciati vettoriali del marchio, piegati e ombreggiati dal tessuto.
# uso: python stampa.py <cartella basi> <cartella uscita>   (basi: sport-*.png e maschere m-*.png, 1254x1254)
import sys, os, cv2, numpy as np, re
import subprocess, tempfile
B, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True); N = 1254; R = os.path.dirname(os.path.abspath(__file__)) + "/../../public/assets/img/logo/"
leggi = lambda n: cv2.imread(f"{B}/{n}.png").astype(np.float32)
def masch(n):                                     # il fondo è caldo, il tessuto è neutro: la differenza dà un bordo pulito
    i = leggi(n if n.startswith(("sport", "eleg")) else f"sport-{n}"); c = cv2.GaussianBlur(i, (0, 0), 1.2); t = ((c[..., 2]-c[..., 0]) < 6.5).astype(np.uint8)
    t = cv2.morphologyEx(cv2.morphologyEx(t, cv2.MORPH_OPEN, np.ones((3, 3))), cv2.MORPH_CLOSE, np.ones((9, 9))); k, l, st, _ = cv2.connectedComponentsWithStats(t); t = (l == 1+int(np.argmax(st[1:, 4]))).astype(np.uint8)
    cs, _ = cv2.findContours(t, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); t = np.zeros((N, N), np.float32); cv2.drawContours(t, cs, -1, 1, -1); t = (cv2.GaussianBlur(t, (0, 0), 3) > .5).astype(np.float32); return cv2.GaussianBlur(t, (0, 0), .9)
barra = re.sub(r"<svg[^>]*>|</svg>", "", open(R+"scritta-sport-barra.svg").read())
def frost(x, y, w):                                # FROST7: la riga vuota dentro la doppia linea è un vero buco
    k = w/404; d = barra.replace("#CBA85E", "#fff").replace("#0A0A0A", "#000"); u = f"b{x}{y}".replace(".", "").replace("-", "")
    return f'<mask id="{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="160">{d}</mask><g transform="translate({x-w/2-20*k} {y-22*k}) scale({k})"><rect width="440" height="160" fill="#fff" mask="url(#{u})"/></g>'
def asse(x, y, h):                                 # il G7 sportivo
    k = h/187; u = f"a{x}{y}".replace(".", "")
    d = '<g fill="none"><g stroke="#fff" stroke-width="20"><path d="M149.15 83.59 A60 60 0 1 0 160 118"/><path d="M170 118 H100"/></g><g stroke="#000" stroke-width="6"><path d="M149.15 83.59 A60 60 0 1 0 160 118"/><path d="M160 118 H100"/></g><path d="M56 28 H127 L73 208" stroke="#000" stroke-width="26"/><path d="M56 28 H127 L73 208" stroke="#fff" stroke-width="14"/></g>'
    return f'<mask id="{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="230">{d}</mask><g transform="translate({x-113*k} {y-21*k}) scale({k})"><rect width="220" height="230" fill="#fff" mask="url(#{u})"/></g>'
def doppia(d, l=9, v=8, u="d"):
    t = f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{2*l+v}" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="#000" stroke-width="{v}" stroke-linejoin="round"/>'
    return f'<mask id="{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="{N}" height="{N}">{t}</mask><rect width="{N}" height="{N}" fill="#fff" mask="url(#{u})"/>'
SPALLE = "<!--spalle-->"                           # segnaposto: la doppia linea sulle spalle si calcola dal bordo vero della maglia
def spalle(n, retro):                              # corre sul bordo esterno, dal colletto fino in fondo alla manica
    L = leggi(n).mean(2); k = (L < 120).astype(np.uint8) if "nera" in n else (masch(n) > .5).astype(np.uint8)
    k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5))); c = max(cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0, :]; out = np.zeros((2*N, 2*N), np.float32)
    for lato in (1, -1):
        q = c[(c[:, 0]-622)*lato > 0]; fine = q[np.argmax(q[:, 0]*lato)]; su = np.array([622+lato*(138 if retro else 140), 0])
        t = q[((q[:, 0]-su[0])*lato > 0) & (q[:, 1] <= fine[1])]; t = t[np.argsort(t[:, 0]*lato*1. + t[:, 1]*1.)].astype(np.float32)
        t = np.stack([np.convolve(np.pad(t[:, j], 12, mode="edge"), np.ones(25)/25, "valid") for j in (0, 1)], 1)
        i, f = t[0]+(t[0]-t[30])*1.5, t[-1]+(t[-1]-t[-60])*1.5; t = np.vstack([i, t, f]); u = np.ones((2*N, 2*N), np.uint8)*255; cv2.polylines(u, [np.round(t*2*16).astype(np.int32)], False, 0, 1, cv2.LINE_8, 4)
        d = cv2.distanceTransform((u > 0).astype(np.uint8), cv2.DIST_L2, 5)/2; r = lambda x, y: np.clip((d-x)*2+.5, 0, 1)*np.clip((y-d)*2+.5, 0, 1); m = np.maximum(r(5, 12), r(18, 25))
        xx = np.arange(2*N)/2; yy = np.arange(2*N)[:, None]/2; lim = np.clip(((xx[None]-622)*lato-(136 if retro else 138)+(yy-150)*.25)*2, 0, 1); out = np.maximum(out, m*lim)
    return out
SETTE = '<mask id="q" maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254"><path d="M510 470 H765 L622 1000" fill="none" stroke="#fff" stroke-width="44"/><path d="M500 470 H765 L620 1008" fill="none" stroke="#000" stroke-width="15"/></mask><rect width="1254" height="1254" fill="#fff" mask="url(#q)"/>'

ORO, ARG, NERO = (196, 152, 84), (206, 210, 216), (38, 39, 42)
def tinta(im, a, col, g, m=1.):
    s = np.clip(im.mean(2)/238, 0, 1.08)**g; c = np.array(col[::-1], np.float32)*s[..., None]*m; return im*(1-a[..., None]) + c*a[..., None]
BLU, GRI = (36, 46, 72), (166, 171, 177)
def blu(n, col=None):                                   # la blu nasce dalla nera: stessi bordi, stesse pieghe
    im = leggi(n); L = im.mean(2); a = np.clip((178-L)/(178-75), 0, 1); k = cv2.morphologyEx((L < 120).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5))); cs, _ = cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    z = np.zeros((N, N), np.uint8); cv2.drawContours(z, [max(cs, key=cv2.contourArea)], -1, 1, -1); a = np.maximum(a*cv2.dilate(z, np.ones((7, 7))), cv2.erode(z, np.ones((7, 7))))[..., None]
    l = np.clip(L, 0, 120); c = np.array((col or BLU)[::-1], np.float32)*(.42+.95*(l/42)**.8)[..., None]; return im*(1-a) + c*a
def asse_retro():
    b = leggi("sport-retro-bianca"); n = leggi("sport-retro-nera"); r = leggi("sport-ringer-fronte"); z = np.zeros((N, N), np.float32)
    s = ((r.mean(2) < 105)).astype(np.float32); s[:, 420:830] = 0; s[:420] = 0; s[640:] = 0; s = cv2.GaussianBlur(cv2.morphologyEx(s, cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1); b = b*(1-s[..., None]) + r*s[..., None]
    cv2.fillPoly(z, [np.array(COLLO, np.int32)], 1); z = cv2.GaussianBlur(z, (0, 0), 1.)*masch("retro-nera"); return b*(1-z[..., None]) + n*z[..., None]
_t = np.linspace(0, 1, 40); _giu = [(762-274*t, 142+(1-(2*t-1)**2)*25) for t in _t]
COLLO = [(500, 118), (512, 112), (560, 118), (622, 121), (685, 118), (735, 112), (748, 118)] + _giu
def sabbia(n, col, g, m):                          # T-shirt: la bianca prende il colore degli altri capi
    return tinta(leggi(n), masch(n), col, g, m)
def lupo(x, y, w):                                 # FROST con il lupo, preso dal nostro ricamo grande
    i = cv2.imread(P+"maglietta-blu-notte-lupo-retro-dettaglio-1200.webp")[330:500].astype(np.float32); m = np.clip((i.mean(2)-75)/90, 0, 1); ys, xs = np.nonzero(m > .6); m = m[ys.min()-2:ys.max()+3, xs.min()-2:xs.max()+3]
    import base64; b = base64.b64encode(cv2.imencode(".png", (m*255).astype(np.uint8))[1]).decode(); h = w*m.shape[0]/m.shape[1]; return f'<image href="data:image/png;base64,{b}" x="{x-w/2}" y="{y}" width="{w}" height="{h}"/>'
P = R + "../prodotti/"; RIC = os.environ.get("RITAGLI", R+"../../../../sorgenti/foto-prodotti/ritagli/")
CAPI = {
 "sport-01-la-linea-nera-oro-retro": (lambda: leggi("sport-retro-nera"), "retro-nera", f'<path d="M150 {{0}} H409 M150 {{1}} H409" stroke="#fff" stroke-width="5.85"/>'.format(299.6, 311.4) + frost(622, 297, 430), ORO),
 "sport-05-verticale-bianca-oro-retro": (lambda: leggi("sport-retro-bianca"), "retro-bianca", asse(622, 190, 110) + '<path d="M617 335 V1140 M628 335 V1140" stroke="#fff" stroke-width="5"/>', ORO),
 "maglietta-nera-lupo-retro": (lambda: leggi("elegante-retro-nera"), "elegante-retro-nera", lupo(622, 196, 118), (214, 218, 222)),
 "maglietta-bianca-lupo-retro": (lambda: leggi("elegante-retro"), "elegante-retro", lupo(622, 196, 118), (38, 48, 70)),
 "maglietta-blu-notte-lupo-retro": (lambda: blu("elegante-retro-nera", (27, 35, 56)), "elegante-retro-nera", lupo(622, 196, 118), (176, 208, 226)),
 "maglietta-sabbia-lupo-retro": (lambda: sabbia("elegante-retro", (203, 183, 150), 1.15, 1.02), "elegante-retro", lupo(622, 196, 118), (92, 74, 54)),
 "sport-02-asse-bianca-nero-fronte": (lambda: leggi("sport-ringer-fronte"), "ringer-fronte", asse(800, 345, 88) + '<g transform="translate(456 866) rotate(-90)">' + frost(0, -57, 400) + "</g>", NERO),
 "sport-02-asse-bianca-nero-retro": (asse_retro, "retro-bianca", asse(622, 190, 110) + '<path d="M617 335 V1140 M628 335 V1140" stroke="#fff" stroke-width="5"/>', NERO),
 "sport-03-maniche-blu-notte-argento-fronte": (lambda: blu("sport-fronte-nera"), "fronte-nera", SPALLE + frost(622, 410, 190), ARG),
 "sport-03-maniche-blu-notte-argento-retro": (lambda: blu("sport-retro-nera"), "retro-nera", SPALLE + asse(622, 192, 112), ARG),
 "sport-04-la-fascia-nera-argento-fronte": (lambda: leggi("sport-fronte-nera"), "fronte-nera", doppia("M1000 110 L330 1170", 13, 12) + asse(478, 320, 110), ARG),
 "sport-04-la-fascia-nera-argento-retro": (lambda: leggi("sport-retro-nera"), "retro-nera", frost(622, 275, 430) + SETTE, ARG),
 "sport-06-spalle-grigia-nero-retro": (lambda: tinta(leggi("sport-retro-bianca"), masch("retro-bianca"), GRI, 1.7, 1.06), "retro-bianca", SPALLE + asse(622, 205, 100) + frost(622, 1000, 230), NERO)}
def salva(usc):
    for n, i in usc.items():
        for l, q in ((1200, 88), (600, 84)): cv2.imwrite(f"{O}/{n}-{l}.webp", cv2.resize(i, (l, l), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
DETT = {"sport-02-asse-bianca-nero": ("fronte", 290, 580), "sport-03-maniche-blu-notte-argento": ("fronte", 560, 90), "sport-04-la-fascia-nera-argento": ("fronte", 330, 180)}

D = tempfile.mkdtemp()
for nome, (_, _, svg, _) in CAPI.items(): open(f"{D}/{nome}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{N}" height="{N}" viewBox="0 0 {N} {N}">{svg}</svg>')
subprocess.run(["node", os.path.dirname(os.path.abspath(__file__)) + "/disegna.cjs", D], check=True)
for nome, (base, mk, svg, col) in CAPI.items():
    im = base(); a = masch(mk); g = cv2.imread(f"{D}/{nome}.png", 0).astype(np.float32)/255
    if SPALLE in svg: g = np.maximum(g, spalle("sport-"+mk, "retro" in mk))
    G = im.mean(2); L = cv2.GaussianBlur(G, (0, 0), 2.2); ampia = cv2.GaussianBlur(G, (0, 0), 7); gx, gy = cv2.Sobel(ampia, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(ampia, cv2.CV_32F, 0, 1, scale=.125)
    yy, xx = np.mgrid[:N, :N].astype(np.float32); f = .4 if L[500, 622] > 90 else 1.2; dx, dy = np.clip(gx*f, -5, 5), np.clip(gy*f, -5, 5)
    g = cv2.remap(cv2.GaussianBlur(g, (0, 0), .7), (xx+dx)*2+.5, (yy+dy)*2+.5, cv2.INTER_LINEAR)*np.clip(a*1.4-.4, 0, 1)
    dentro = (a > .95) & (yy > 250) & (yy < 1000) & (xx > 420) & (xx < 820); med = np.median(L[dentro])
    luce = np.clip(L/med, .45, 1.1) if med > 90 else .93 + .30*np.tanh((L-med)/22)
    fine = (G - cv2.GaussianBlur(G, (0, 0), 1.6))*(.55 if med > 90 else 1.5); P = np.array(col[::-1], np.float32)*luce[..., None] + fine[..., None]
    out = im*(1-g[..., None]*.96) + P*g[..., None]*.96; out = np.clip(out, 0, 255).astype(np.uint8); cv2.imwrite(f"{O}/{nome}.png", out); cv2.imwrite(f"{O}/{nome}-maschera.png", a*255)
    usc = {nome: out}; k = nome.rsplit("-", 1)[0]
    if nome.endswith("fronte") and k in DETT:
        _, x, y = DETT[k]; usc[k+"-dettaglio"] = cv2.resize(out[y:y+600, x:x+600], (1200, 1200), interpolation=cv2.INTER_CUBIC)
    salva(usc)

# foto vere (ritagliate) sullo stesso fondo degli altri capi
def posa(n, alt=1000, y0=118):
    c = cv2.imread(RIC+n+".webp", -1).astype(np.float32); ys, xs = np.nonzero(c[..., 3] > 60); c = c[ys.min():ys.max()+1, xs.min():xs.max()+1]; k = alt/c.shape[0]; c[..., :3] *= c[..., 3:]/255
    c = cv2.resize(c, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); h, w = c.shape[:2]; x = (N-w)//2; T = np.zeros((N, N, 4), np.float32); T[y0:y0+h, x:x+w] = c; a = T[..., 3]/255
    f = np.ones((N, N, 3), np.float32)*np.array((204., 213, 217)); o = np.roll(cv2.GaussianBlur(a, (0, 0), 16), (20, 4), (0, 1))*.30 + np.roll(cv2.GaussianBlur(a, (0, 0), 5), 7, 0)*.16; f = f*(1-o[..., None]*.8)
    return np.clip(f*(1-a[..., None]) + T[..., :3], 0, 255).astype(np.uint8), a*255
for r, n, (x, y, l) in (("g7oro", "sport-01-la-linea-nera-oro", (372, 240, 500)), ("spalle", "sport-06-spalle-grigia-nero", (372, 215, 500)), ("verticale", "sport-05-verticale-bianca-oro", (240, 610, 500))):
    im, a = posa(r); cv2.imwrite(f"{O}/{n}-fronte-maschera.png", a); salva({n+"-fronte": im, n+"-dettaglio": cv2.resize(im[y:y+l, x:x+l], (1200, 1200), interpolation=cv2.INTER_CUBIC)})
