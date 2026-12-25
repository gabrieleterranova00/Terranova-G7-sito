# Scontorna i capi (rembg) e li salva in PNG con trasparenza.
import sys, os
from rembg import remove, new_session
from PIL import Image
root, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
capi = {"tshirt": "maglietta-blu-notte-lupo", "polo": "polo-bianca-g7-oro", "maglione": "maglione-nero-lupo", "g7": "maglietta-nera-g7-argento-doppia-linea",
        "maniche": "sport-03-maniche-blu-notte-argento-fronte", "spalle": "sport-06-spalle-grigia-nero-fronte"}
s = new_session("isnet-general-use")
for k, n in capi.items():
    im = remove(Image.open(f"{root}/public/assets/img/prodotti/{n}-1200.webp").convert("RGB"), session=s, post_process_mask=True)
    im.crop(im.getbbox()).save(f"{out}/{k}.png")
im = remove(Image.open(f"{root}/pipeline/promo/materiale/maglia-g7-oro-linee.jpg").convert("RGB"), session=s, post_process_mask=True)
im.crop(im.getbbox()).save(f"{out}/g7oro.png")
capi["g7oro"] = ""
w = Image.new("RGB", (1600, 400), (200, 40, 160)); x = 0
for k in capi:
    a = Image.open(f"{out}/{k}.png"); a.thumbnail((225, 380)); w.paste(a, (x, 10), a); x += 228
w.save(f"{out}/../controllo.png")
