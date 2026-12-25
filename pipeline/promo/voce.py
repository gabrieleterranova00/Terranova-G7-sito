# Voce italiana (Kokoro, licenza Apache 2.0): gira in locale, senza account né crediti.
# Uso: python voce.py <cartella con kokoro-v1.0.onnx e voices-v1.0.bin> <uscita> [voce] [linea|storia]
import sys, os, json, re
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
mod, out = sys.argv[1], sys.argv[2]; voce = sys.argv[3] if len(sys.argv) > 3 else "im_nicola"
os.makedirs(out, exist_ok=True)
k = Kokoro(f"{mod}/kokoro-v1.0.onnx", f"{mod}/voices-v1.0.bin")
SF = "sˈɛven frˈɔst"
TS = "la tiʃˈɛrt"
PROMO = {  # nome: (testo, velocità); {SF} e {TS} sono pronunce scritte a mano
    "1-freddo": ("Il freddo ha un segno.", 0.92),
    "2-lupo": ("Il lupo.", 0.88),
    "3-marchio": ("{SF}.", 0.88),
    "4-g7": ("Il G sette, in oro.", 0.95),
    "5-polo": ("Polo G sette, in quattro colori.", 1.0),
    "6-maglione": ("Per l'inverno, il lupo.", 0.95),
    "7-tshirt": ("{TS}, con il G sette.", 1.0),
    "8-sport": ("E la linea sportiva.", 1.0),
    "9-telefono": ("Scegli il tuo: ti avvisiamo noi, quando arriva.", 1.0),
    "10-fine": ("{SF}. Pochi segni, fatti bene.", 0.92),
}
LINEA = {
    "1-perche": ("Perché il nostro logo è così piccolo?", 1.0),
    "2-polo": ("Una polo.", 1.0),
    "3-tshirt": ("{UTS}.", 1.0),
    "4-maglione": ("Un girocollo.", 1.0),
    "5-segno": ("Un segno solo: il G sette.", 1.0),
    "6-lupo": ("O il lupo.", 0.95),
    "7-pochi": ("Pochi segni, fatti bene.", 0.95),
    "8-gridare": ("Non serve gridare.", 0.9),
    "9-sport": ("Tranne quando fai sport.", 1.0),
    "10-scegli": ("Scegli il tuo: ti avvisiamo noi, quando arriva.", 1.0),
    "11-fine": ("{SF}.", 0.9),
}
STORIA = {
    "1-scuola": ("Ho diciotto anni, e vado ancora a scuola.", 1.0),
    "2-nome": ("Non vi dico il mio nome.", 1.0),
    "3-perche": ("Vi dico perché ho creato questo {BR}.", 1.0),
    "4-g": ("La G è la mia iniziale.", 1.0),
    "5-sette": ("Il sette, il mio numero preferito.", 1.0),
    "6-io": ("Il G sette sono io.", 0.95),
    "7-linee": ("Per questo è in tutte e due le linee.", 1.0),
    "8-lupo": ("Il lupo, invece, è l'animale della linea elegante. Solo suo.", 1.0),
    "9-frost": ("E {FR} è il ghiaccio, che le tiene unite.", 1.0),
    "10-caso": ("Non è un logo messo a caso.", 0.95),
    "11-storia": ("È la mia storia.", 0.92),
    "12-fine": ("{SF}.", 0.9),
}
frasi = {"linea": LINEA, "storia": STORIA}.get(sys.argv[4] if len(sys.argv) > 4 else "", PROMO)
SUONI = {"SF": SF, "TS": TS, "UTS": "ˈuna tiʃˈɛrt", "FR": "frˈɔst", "BR": "brˈɛnd"}
dur = {}
for n, (t, v) in frasi.items():
    # {XX} = pronuncia scritta a mano, il resto lo legge il fonetizzatore
    f = ""
    for p in re.split(r"(\{\w+\})", t):
        if p.startswith("{"): f += SUONI[p[1:-1]]
        elif re.search(r"\w", p): f += (" " if p[0] == " " else p[0] + " " if not p[0].isalnum() else "") + k.tokenizer.phonemize(p.strip(" .,") if not p.strip()[-1] in ".," else p.lstrip(" .,"), "it") + (" " if p[-1] == " " else "")
        else: f += p
    a, sr = k.create(f, voice=voce, speed=v, lang="it", is_phonemes=True)
    s = np.flatnonzero(np.abs(a) > 0.01); a = a[max(0, s[0] - 600): s[-1] + 2400]
    a = a / np.abs(a).max() * 0.89
    sf.write(f"{out}/{n}.wav", a, sr, subtype="PCM_16"); dur[n] = round(len(a) / sr, 2); print(n, dur[n], f)
json.dump(dur, open(f"{out}/durate.json", "w"))
