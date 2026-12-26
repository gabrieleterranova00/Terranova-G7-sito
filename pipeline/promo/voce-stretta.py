# Versione serrata della voce: pause interne corte, passo appena più svelto, frasi in fila. Scrive anche i tempi.
# Uso: python voce-stretta.py <cartella voce (con pause.json)> <uscita> <tempi.json>
import sys, os, json, subprocess, numpy as np, soundfile as sf
PASSO, PAUSA = 1.05, 0.14
# frase, silenzio prima (secondi); il nuovo ordine apre con la curiosità
FILA = [("02-nome", .12), ("03-perche", .20), ("01-scuola", .30), ("04-volevo", .22), ("05-caso", .20), ("06-g", .30), ("07-sette", .20), ("08-insieme", .24), ("09-linee", .34), ("10-lupo", .34), ("12-viva", .20), ("13-frost", .34), ("14-ghiaccio", .18), ("18-fine", .50), ("19-premi", .36)]
da, a, T = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3])) if os.path.exists(sys.argv[3]) else {}
os.makedirs(a, exist_ok=True); t, voci, P, vecchie = 0.0, {}, {}, json.load(open(os.path.join(da, "pause.json")))
for n, prima in FILA:
    f = os.path.join(a, n + ".wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(da, n + ".wav"), "-af", f"atempo={PASSO}", f], check=True)
    x, r = sf.read(f); h = int(r * .01); e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)]); z = e < 10 ** (-37 / 20)
    k = np.flatnonzero(~z); i, fine, pezzi, inizio, pause = k[0], k[-1] + 1, [], k[0], []; lung = 0
    while i < fine:
        if z[i]:
            j = i
            while z[j]: j += 1
            if (j - i) * .01 > PAUSA + .03:
                m = int(PAUSA * 50); pezzi.append(x[inizio * h:(i + m) * h]); lung += (i + m - inizio); pause.append([(lung - m) * .01, None]); inizio = j - m; pause[-1][1] = pause[-1][0] + PAUSA
            i = j
        i += 1
    pezzi.append(x[inizio * h:fine * h + int(.05 * r)]); y = np.concatenate(pezzi); g = int(.008 * r); y[:g] *= np.linspace(0, 1, g); y[-g * 4:] *= np.linspace(1, 0, g * 4); sf.write(f, y, r, subtype="PCM_16")
    d = len(y) / r - .05; t += prima; voci[n] = round(t, 3); t += d; q = vecchie.get(n, []); P[n] = [[w[0], round(p[0], 2), round(p[1], 2)] for w, p in zip(q, pause)] if len(q) == len(pause) else []
    print(f"{n:12} {voci[n]:6.2f} - {t:6.2f}  ({d:.2f})", P[n], len(pause))
T["voci"] = voci; json.dump(P, open(os.path.join(a, "pause.json"), "w")); json.dump(T, open(sys.argv[3], "w"), indent=1, ensure_ascii=False); print("fine parlato", round(t, 2))
