# Dalla ripresa «ragazzi» (chiude.mp4) alla corsa di questo video: tempi in frasi.json, accelerazioni con scia. python galleria.py <chiude.mp4> <uscita.mp4>
import cv2, json, os, subprocess, sys, numpy as np
from scipy.interpolate import PchipInterpolator as Pc
F = {k: v[1] for k, v in json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/frasi.json"))["frasi"].items()}; TG, TS = F["p1"] - .16, F["pos"] - .10
c = cv2.VideoCapture(sys.argv[1]); Q = []
while True:
    ok, a = c.read()
    if not ok: break
    Q.append(cv2.imencode(".jpg", a, [1, 97])[1])
im = lambda i: (cv2.imdecode(Q[max(0, min(len(Q) - 1, i))], 1).astype(np.float32) / 255) ** 2.2
K = [(0, 12), (F["p2"] - TG - .42, 88), (F["p2"] - TG + .12, 165), (F["p2"] - TG + .50, 222), (F["p2"] - TG + .95, 274), (F["p3"] - TG + .62, 523), (TS + .55 - TG, 560)]; f = Pc(*zip(*K)); n = round((TS + .5 - TG) * 60) + 1
p = subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 60 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset fast -crf 12 -g 30 -bf 0 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 {sys.argv[2]}".split(), stdin=subprocess.PIPE)
for i in range(n):
    a, b = float(f(i / 60)), float(f((i + .7) / 60)); m = max(1, min(7, round(b - a) + 1)); 
    if b - a < 1.05: z = im(round(a))
    else: z = np.mean([im(round(x)) for x in np.linspace(a, b, m)], 0)
    p.stdin.write((np.clip(z, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print(n, len(Q))
