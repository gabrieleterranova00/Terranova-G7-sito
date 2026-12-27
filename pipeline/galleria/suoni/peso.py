# python3 peso.py <mix.wav> : per ogni suono, di quanto esce dal sottofondo su un telefono (sopra 300 Hz), e quanto è basso il silenzio
import sys, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
w = sys.argv[1]; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", w, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2); y = sosfilt(butter(3, 300, "high", fs=48000, output="sos"), x, axis=0); n = 4800; k = len(y) // n; e = 10 * np.log10((y[:k * n] ** 2).reshape(k, -1).mean(1) + 1e-10); i4 = lambda t: int(t * 10)
for t, nome, _ in json.load(open(w + ".json")):
    if nome in ("aria", "lupo", "tappeto-e", "tappeto-s"): continue
    prima = np.median(e[max(0, i4(t) - 6):max(1, i4(t))]); dopo = np.sort(e[i4(t):i4(t) + 22])[-4:].mean(); print(f"{t:6.2f} {nome:10s} fondo {prima:6.1f}  suono {dopo:6.1f}  esce di {dopo - prima:5.1f}")
print("silenzio 70,0-70,8:", e[700:708].round(0), " tutto:", np.percentile(e, [5, 50, 95]).round(1))
