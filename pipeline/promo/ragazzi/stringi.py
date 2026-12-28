# battute.json: [testo, pausa dopo in secondi]; un testo che comincia con + continua la frase prima.
# il terzo valore e' il nome della battuta: con quello scrive frasi.json, da cui dipendono immagini, musica e riprese.
# una battuta con "via" in quarta posizione resta fuori (qui la storia del papillon).
# Accorcia le pause della voce senza toccare le parole e ricava l'inizio di ogni frase: python stringi.py voce.wav uscita.wav battute.json
import json, os, sys, numpy as np, soundfile as sf
QUI = os.path.dirname(os.path.abspath(__file__)); B = json.load(open(QUI + "/battute.json")); a, sr = sf.read(sys.argv[1]); a = a if a.ndim == 1 else a.mean(1)
h = int(sr * .005); n = len(a) // h; db = 20 * np.log10(np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); db = np.convolve(db, np.ones(3) / 3, "same"); muto = db < -40
P, i = [], 0
while i < n:
    if muto[i]:
        j = i
        while j < n and muto[j]: j += 1
        if (j - i) * .005 >= .15: P.append([i * .005, j * .005])
        i = j
    else: i += 1
if P and P[0][0] < .02: testa = P.pop(0)[1]
else: testa = 0
if len(P) == len(B): coda = P[-1][0]
else: coda = len(a) / sr; assert len(P) == len(B) - 1, (len(P), len(B), P)
def quieto(s, prima, dopo, lo, hi):   # il taglio cade nel punto piu' silenzioso li' vicino, cosi' non spezza un respiro
    i, j = int(max(lo, s - prima) / .005), int(min(hi, s + dopo) / .005); return (i + int(np.argmin(db[i:j + 1]))) * .005 if j > i else s
out, t, F = [], 0., []; ini = max(0, testa - .03); x = int(.02 * sr)
for k, (testo, pausa, _, *via) in enumerate(B):
    fine = P[k][0] if k < len(B) - 1 else coda; lungo = (P[k][1] - P[k][0]) if k < len(B) - 1 else 0; pa = min(pausa, lungo)
    ultima = k == len(B) - 1; giu = coda + .25 if ultima else quieto(fine + pa * .45, .02, .05, fine, P[k][1]) if pa < lungo else fine + lungo * .5
    pezzo = a[int(ini * sr):min(len(a), int(giu * sr))].copy(); r = np.linspace(0, 1, x)
    att = P[k - 1][1] if k else testa
    if not via:
        if out: pezzo[:x] *= r
        pezzo[-x:] *= r[::-1]; F.append([testo, round(t + att - ini, 3), round(t + fine - ini, 3)]); out.append(pezzo); t += len(pezzo) / sr
        if pausa > lungo and not ultima: v = np.zeros(int((pausa - lungo) * sr)); out.append(v); t += len(v) / sr   # pausa piu' lunga di quella recitata: silenzio aggiunto
    if not ultima: ini = quieto(P[k][1] - pa * .55, .05, .02, giu, P[k][1]) if pa < lungo else giu
b = np.concatenate(out); sf.write(sys.argv[2], b, sr); json.dump(F, open(sys.argv[3], "w"), ensure_ascii=False, indent=0); print(round(len(a) / sr, 2), "->", round(len(b) / sr, 2), "pause", round(sum(p[1] - p[0] for p in P[:len(B) - 1]), 2), "->", round(sum(min(p[1], q[1] - q[0]) for p, q in zip(B, P)), 2))
for f in F: print(f"{f[1]:6.2f} {f[2]:6.2f} {f[0]}")
J = {}
for (testo, i, f), (_, _, chiave, *_) in zip(F, [b for b in B if len(b) < 4]):
    if chiave: ultima_k = chiave; J[chiave] = [testo.lstrip("+"), i, round(f - i, 3)]
    else: J[ultima_k][0] += " " + testo[1:]; J[ultima_k][2] = round(f - J[ultima_k][1], 3)
# attacchi legati alle riprese della galleria e al finale, che hanno durata fissa
for chiave, i in {"i3": J["p2"][1] - 2.80, "p3": J["p2"][1] + 2.60, "e1": J["cer"][1] - 4.20}.items(): J[chiave][1] = round(i, 3)
json.dump({"fine": round(J["cer"][1] + 4.0, 1), "frasi": J}, open(QUI + "/frasi.json", "w"), ensure_ascii=False, indent=1)
