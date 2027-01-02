# Controlla il loop (F10): python loop.py video.mp4   (serve ffmpeg). L'ultimo fotogramma deve coincidere con il primo e l'audio non deve spegnersi.
import re, subprocess, sys
import numpy as np
L, H, V = 54, 96, sys.argv[1]
def ff(*a): return subprocess.run(["ffmpeg", *a], capture_output=True, check=True)
b = ff("-v", "error", "-i", V, "-map", "0:v:0", "-vf", f"scale={L}:{H}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-").stdout
f = np.frombuffer(b, np.uint8).reshape(-1, H, L, 3).astype(float)
giunta = np.abs(f[-1] - f[0]).mean()
vicino = max(np.abs(np.diff(f[-7:], axis=0)).mean((1, 2, 3)).max(), np.abs(np.diff(f[:7], axis=0)).mean((1, 2, 3)).max())
ok = giunta <= max(3, 2.2 * vicino) and giunta <= 14
print(f"immagine: salto fra fine e inizio {giunta:.1f}, movimento normale li' vicino {vicino:.1f} -> {'OK' if ok else 'NON SI CHIUDE'}")
if "Audio:" in subprocess.run(["ffmpeg", "-hide_banner", "-i", V], capture_output=True, text=True).stderr:
    a = np.frombuffer(ff("-v", "error", "-i", V, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "-").stdout, np.float32)
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
    fine, inizio = db(a[-4000:]), db(a[:4000]); bene = abs(fine - inizio) < 9
    print(f"audio: fine {fine:.0f} dB, inizio {inizio:.0f} dB -> {'OK' if bene else 'SI SENTE IL PUNTO DI GIUNZIONE'}"); ok = ok and bene
sys.exit(not ok)
