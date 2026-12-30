# Cerca gli stacchi: python continuita.py video.mp4   (serve ffmpeg). Confronta ogni fotogramma con il precedente, in piccolo.
# Uno stacco e' un salto isolato: molto piu' grande dei fotogrammi intorno. Un movimento veloce cresce e cala, e non viene segnato.
import subprocess, sys
import numpy as np
L, H, FPS = 54, 96, 30
b = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"fps={FPS},scale={L}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
f = np.frombuffer(b, np.uint8).reshape(-1, H, L).astype(float)
d = np.abs(np.diff(f, axis=0)).mean((1, 2))
salti = [i for i in range(len(d)) if d[i] > 9 and d[i] > 2.6 * max(1, np.median(np.r_[d[max(0, i - 4):i], d[i + 1:i + 5]]))]
for i in salti: print(f"possibile stacco a {(i + 1) / FPS:.2f} s (salto {d[i]:.1f})")
print(f"{len(salti)} possibili stacchi in {len(f) / FPS:.1f} s"); sys.exit(bool(salti))
