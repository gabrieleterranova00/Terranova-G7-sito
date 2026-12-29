"""Misura i soffi (s, z, c dolce) di una ripresa vocale: utile per capire se una «c» è dolce o dura.
Uso: python pronuncia.py voce.wav@0-1.7 altra.wav@0-2   (servono numpy, scipy, soundfile)"""
import sys, numpy as np, soundfile as sf
from scipy.signal import stft
for f in sys.argv[1:]:
    f, _, r = f.partition("@"); a, s = sf.read(f); a = a if a.ndim == 1 else a.mean(1)
    t0, t1 = map(float, r.split("-")) if r else (0, len(a) / s); a = a[int(t0 * s):int(t1 * s)]
    F, T, Z = stft(a, s, nperseg=int(.012 * s), noverlap=int(.008 * s)); P = np.abs(Z) ** 2
    alto = P[(F > 2500) & (F < 9000)].sum(0); basso = P[(F > 100) & (F < 1000)].sum(0); tot = P.sum(0)
    si = (alto > 1.2 * basso) & (tot > tot.max() * 2e-4); o = []; i = 0
    while i < len(si):
        j = i
        while j < len(si) and si[j]: j += 1
        if j - i >= 5: o.append(f"{t0 + T[i]:.2f}s ({(T[min(j, len(T) - 1)] - T[i]) * 1000:.0f} ms)")
        i = max(i, j) + 1
    print(f, "| soffi:", len(o), "|", "  ".join(o))
