# Divide una registrazione unica nelle 19 frasi del video immersivo e scrive le pause interne (per le scritte).
# Uso: python voce-vera.py <registrazione.wav mono> <cartella voce>
import sys, json, os, numpy as np, soundfile as sf
# nome: [inizio, fine] in secondi nella registrazione + indici delle parole dopo cui c'è una pausa interna
FRASI = {"01-scuola": (0.223, 2.533, [3]), "02-nome": (3.075, 4.187, []), "03-perche": (4.840, 6.831, []), "04-volevo": (7.487, 9.760, []), "05-caso": (10.357, 12.369, []),
    "06-g": (12.923, 14.774, []), "07-sette": (15.285, 17.278, [2]), "08-insieme": (17.949, 20.396, []), "09-linee": (21.065, 24.601, [9, 10]), "10-lupo": (25.200, 27.859, []),
    "11-animale": (28.514, 32.192, [7]), "12-viva": (32.832, 35.800, [4]), "13-frost": (36.379, 38.898, [5]), "14-ghiaccio": (39.521, 42.409, [4]), "15-io": (43.053, 44.421, []),
    "16-eleganza": (45.123, 46.542, []), "17-unisce": (47.185, 49.365, []), "18-fine": (50.194, 51.729, []), "19-premi": (52.386, 54.630, [])}
ACCORCIA = {"11-animale": 0.34}  # pausa massima, dove la scena è più corta
x, r = sf.read(sys.argv[1]); os.makedirs(sys.argv[2], exist_ok=True); P = {}
for n, (a, b, dopo) in FRASI.items():
    y = x[int((a - .02) * r): int((b + .10) * r)].copy(); h = int(r * .01)
    e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)]); zitto = e < 10 ** (-38 / 20); s, i = [], 0
    while i < len(zitto):
        j = i
        while j < len(zitto) and zitto[j]: j += 1
        if j - i >= 13 and i > 5 and j < len(zitto) - 2: s.append([i * .01, j * .01])
        i = max(j, i + 1)
    s = sorted(sorted(s, key=lambda q: q[0] - q[1])[: len(dopo)])
    assert len(s) == len(dopo), (n, s, dopo)
    if n in ACCORCIA:
        g = s[0][1] - s[0][0] - ACCORCIA[n]; m = (s[0][0] + s[0][1]) / 2; y = np.r_[y[: int((m - g / 2) * r)], y[int((m + g / 2) * r):]]; s[0][1] -= g
    f = int(r * .012); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    sf.write(os.path.join(sys.argv[2], n + ".wav"), y, r, subtype="PCM_16"); P[n] = [[d, round(p, 2), round(q, 2)] for d, (p, q) in zip(dopo, s)]; print(n, round(len(y) / r, 2), P[n])
json.dump(P, open(os.path.join(sys.argv[2], "pause.json"), "w"))
