# python3 guarda.py <mix.wav> <uscita.png> : spettro del mix con i nomi dei suoni sopra, per controllare a occhio ciò che non si può ascoltare
import sys, json, numpy as np, cv2, subprocess
from scipy.signal import stft
wav, out = sys.argv[1:3]; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", "32000", "-"], capture_output=True).stdout, np.float32); f, t, Z = stft(x, 32000, nperseg=2048, noverlap=1024); S = 20 * np.log10(np.abs(Z) + 1e-7)
fl = np.geomspace(60, 14000, 300); righe = np.stack([S[np.argmin(np.abs(f - q))] for q in fl])[::-1]; log = json.load(open(wav + ".json")); R = []; pezzi = 3; D = t[-1] / pezzi; W = 1900
for k in range(pezzi):
    m = (t >= k * D) & (t < (k + 1) * D); im = cv2.applyColorMap(np.clip((cv2.resize(righe[:, m], (W, 300)) + 100) / 75 * 255, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO); su = np.zeros((78, W, 3), np.uint8); n = int(.05 * 32000); a, b = int(k * D * 32000), int((k + 1) * D * 32000); e = 20 * np.log10(np.sqrt(np.add.reduceat(x[a:b] ** 2, np.arange(0, b - a, n)) / n) + 1e-6); giu = np.zeros((70, W, 3), np.uint8)
    for i in range(len(e) - 1): cv2.line(giu, (int(i / len(e) * W), int(np.clip(-e[i], 0, 60) / 60 * 68)), (int((i + 1) / len(e) * W), int(np.clip(-e[i + 1], 0, 60) / 60 * 68)), (120, 230, 140), 1)
    for j, (q, nome, _) in enumerate(log):
        if k * D <= q < (k + 1) * D and nome not in ("aria", "lupo", "tappeto-e", "tappeto-s"): X = int((q - k * D) / D * W); cv2.line(im, (X, 0), (X, 299), (255, 255, 255), 1); cv2.putText(su, nome, (X, 18 + 18 * (j % 4)), 0, .5, (255, 255, 255), 1)
    for q in (100, 250, 1000, 4000): cv2.putText(im, str(q), (2, 299 - int(np.argmin(np.abs(fl - q)))), 0, .4, (200, 200, 200), 1)
    for q in range(int(np.ceil(k * D)), int((k + 1) * D), 2): cv2.putText(giu, str(q), (int((q - k * D) / D * W), 68), 0, .4, (150, 150, 150), 1)
    R += [su, im, giu]
cv2.imwrite(out, np.vstack(R))
