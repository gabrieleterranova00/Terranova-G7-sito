# Voce italiana (Kokoro, licenza Apache 2.0): gira in locale, senza account né crediti.
# Uso: python voce.py <cartella con kokoro-v1.0.onnx e voices-v1.0.bin> <uscita> [voce]
import sys, os, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
mod, out = sys.argv[1], sys.argv[2]; voce = sys.argv[3] if len(sys.argv) > 3 else "im_nicola"
os.makedirs(out, exist_ok=True)
k = Kokoro(f"{mod}/kokoro-v1.0.onnx", f"{mod}/voices-v1.0.bin")
SF = "sˈɛven frˈɔst"
TS = "la tiʃˈɛrt"
frasi = {  # nome: (testo, velocità); {SF} e {TS} sono pronunce scritte a mano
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
dur = {}
for n, (t, v) in frasi.items():
    if t.startswith("{"):
        nome, resto = t[1:].split("}", 1)
        segno, resto = resto[0], resto[1:].strip()
        f = {"SF": SF, "TS": TS}[nome] + segno + " " + (k.tokenizer.phonemize(resto, "it") if resto else "")
    else:
        f = k.tokenizer.phonemize(t, "it")
    a, sr = k.create(f, voice=voce, speed=v, lang="it", is_phonemes=True)
    s = np.flatnonzero(np.abs(a) > 0.01); a = a[max(0, s[0] - 600): s[-1] + 2400]
    a = a / np.abs(a).max() * 0.89
    sf.write(f"{out}/{n}.wav", a, sr, subtype="PCM_16"); dur[n] = round(len(a) / sr, 2); print(n, dur[n], f)
json.dump(dur, open(f"{out}/durate.json", "w"))
