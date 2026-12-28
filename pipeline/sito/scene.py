"""Prepara le immagini delle scene del sito (capi grandi davanti ai luoghi, zoom sul ricamo).
Parte da materiale già approvato: ritagli, ricami e luoghi della galleria (i luoghi sono creati con Grok) e foto dei prodotti.
Uso: python3 pipeline/sito/scene.py   (richiede Pillow e numpy). Scrive in public/assets/img/scene/"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

R = Path(__file__).resolve().parents[2]
G, P, U = R / "pipeline/galleria/sito/a", R / "public/assets/img/prodotti", R / "public/assets/img/scene"
U.mkdir(parents=True, exist_ok=True)
apri = lambda f: Image.open(f).convert("RGBA")


def tinta(im, scuro, chiaro):
    """stesso ricamo, altro filo: la luminosità del filo resta, cambia solo il colore"""
    a = np.asarray(im, float)
    l = (a[..., :3] @ [.3, .6, .1])
    v = l[a[..., 3] > 128]
    k = np.clip((l - np.percentile(v, 3)) / (np.percentile(v, 97) - np.percentile(v, 3)), 0, 1)[..., None]
    a[..., :3] = np.array(scuro) * (1 - k) + np.array(chiaro) * k
    return Image.fromarray(a.astype("uint8"), "RGBA")


def ritaglio(im):
    a = np.asarray(im)[..., 3] > 8
    return (*[int(v) for v in (np.where(a.any(0))[0][0], np.where(a.any(1))[0][0])], int(np.where(a.any(0))[0][-1]) + 1, int(np.where(a.any(1))[0][-1]) + 1)


def ricama(capo, filo, dove, alto):
    """cuce il segno sul petto: un'ombra sottile sotto il filo, poi il filo"""
    filo = filo.crop(ritaglio(filo))
    h = round(alto); w = round(filo.width * h / filo.height)
    f = filo.resize((w, h), Image.LANCZOS)
    x, y = round(dove[0] * capo.width - w / 2), round(dove[1] * capo.height - h / 2)
    ombra = Image.new("RGBA", capo.size); m = Image.new("L", capo.size); m.paste(f.getchannel("A"), (x + 1, y + 2))
    m = m.filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: int(v * .5)); ombra.putalpha(m)
    capo = Image.alpha_composite(capo, ombra)
    s = Image.new("RGBA", capo.size); s.paste(f, (x, y))
    return Image.alpha_composite(capo, s)


def salva(im, nome, q=86):
    im.save(U / f"{nome}.webp", quality=q, method=6, alpha_quality=92)
    print(nome, im.size, (U / f"{nome}.webp").stat().st_size // 1024, "KB")


ORO, ARGENTO, FERRO = ((112, 80, 34), (240, 212, 150)), ((120, 124, 130), (236, 239, 243)), ((92, 96, 102), (214, 218, 224))
# posizioni e grandezze come nella galleria (petto, alto)
salva(ricama(apri(G / "polo.webp"), tinta(apri(G / "g7-filo.webp"), *ORO), (.657, .279), 58), "capo-polo")
salva(ricama(apri(G / "maglione.webp"), tinta(apri(G / "lupo-filo.webp"), *FERRO), (.649, .282), 56), "capo-maglione")
salva(ricama(apri(G / "tshirt.webp"), tinta(apri(G / "g7-filo.webp"), *ARGENTO), (.642, .265), 58), "capo-tshirt")
for n in ("verticale", "spalle"):
    im = apri(G / f"{n}.webp"); im = im.crop(ritaglio(im)); im.thumbnail((1080, 1320), Image.LANCZOS); salva(im, f"capo-{n}")

# luoghi: il file grande e una copia minuscola, che allargata diventa la luce attorno allo schermo
for n, m in {"polo": "lago", "maglione": "bosco", "tshirt": "dune", "oro": "marmo", "verticale": "navata", "spalle": "pista"}.items():
    im = Image.open(G / f"scena-{n}.webp").convert("RGB"); salva(im, f"luogo-{m}", 82)
    salva(im.resize((36, 48), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2)), f"luce-{m}", 70)
salva(Image.open(G / "parete.webp").convert("RGB"), "luogo-orizzonte", 80)

# zoom: la T-shirt Lupo blu notte senza sfondo, il lupo ricamato grande e il tessuto
f = Image.open(P / "maglietta-blu-notte-lupo-1200.webp").convert("RGB"); a = np.asarray(f, float)
fondo = np.median(np.concatenate([a[:60].reshape(-1, 3), a[:, :60].reshape(-1, 3)]), 0)
blu = np.median(a[560:900, 400:800].reshape(-1, 3), 0)
k = np.clip((np.linalg.norm(a - fondo, axis=2) - 70) / 60, 0, 1)
mask = Image.fromarray((k * 255).astype("uint8")).filter(ImageFilter.MedianFilter(5))
# dentro la sagoma tutto pieno (il lupo chiaro non deve fare buchi)
from collections import deque
m = np.asarray(mask) > 100; piena = np.ones_like(m); q = deque([(0, 0)]); piena[0, 0] = False; H, W = m.shape
while q:
    y, x = q.popleft()
    for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= yy < H and 0 <= xx < W and piena[yy, xx] and not m[yy, xx]: piena[yy, xx] = False; q.append((yy, xx))
alfa = Image.fromarray((piena * 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
s = f.convert("RGBA"); s.putalpha(alfa)
zona = a[330:520, 560:860]; chiaro = np.where((zona.sum(2) > 330))
cx, cy = 560 + chiaro[1].mean(), 330 + chiaro[0].mean(); print("blu", blu, "lupo", cx / W, cy / H, "largo", (np.ptp(chiaro[1]) + 1) / W, "alto", (np.ptp(chiaro[0]) + 1) / H)
salva(s, "capo-zoom", 88)
l = apri(R / "public/assets/entrata/lupo-filo.webp"); l = l.crop(ritaglio(l)); print("ricamo", l.size); salva(l, "ricamo-lupo", 88)
# tessuto: la stoffa vera della stessa foto, ingrandita, con la grana fine del filo
d = np.asarray(Image.open(P / "maglietta-blu-notte-lupo-1200.webp").convert("RGB").crop((470, 620, 598, 748)).resize((512, 512), Image.BICUBIC), float)
d = (d - np.asarray(Image.fromarray(d.astype("uint8")).filter(ImageFilter.GaussianBlur(40)), float)) * .7
yy, xx = np.mgrid[:512, :512]; caso = np.random.default_rng(7).normal(0, 1, (512, 512))
d = np.clip(d + blu + (1.1 * np.sin((xx + yy) * np.pi / 3) + 1.3 * caso)[..., None], 0, 255)
n = 40; r = np.linspace(0, 1, n)[:, None, None]      # bordi che combaciano, così il tessuto si ripete senza righe
d[-n:] = d[-n:] * (1 - r) + d[:n] * r; d = d[n:]; r = r.transpose(1, 0, 2); d[:, -n:] = d[:, -n:] * (1 - r) + d[:, :n] * r; d = d[:, n:]
salva(Image.fromarray(d.astype("uint8")), "tessuto", 84)
