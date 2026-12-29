"""Telecamera firma per Blender 5: un solo percorso continuo, esportato anche in JSON per aggiungere testi e foto in three.js.

Mondo: x a destra, y in profondita, z in alto. Un'inquadratura e (x, y, z guardati, distanza, inclinazione in gradi, sy)
dove sy sposta il soggetto verso il basso (frazione dell'altezza), cosi resta spazio per il titolo.
Azimut 0 = si guarda da davanti (dal lato -y); un giro completo e 0 -> 360.

  P = percorso(INQ, GIRI, fine)              # INQ = [(t0, t1, inquadratura, movimento, deriva)], il primo ha t0 = t1
  prepara(camera, fov=30); posa(camera, P, t) # oppure cuoci(...) per avere la scia di movimento vera
  esporta(P, da, a, fps, fov, "camera.json")

Movimenti: "s" allontanamento (scheda agganciata al bordo, l'oggetto grande entra), "c" carrello laterale, "m" morbido.
deriva = variazione lenta della distanza dopo l'arrivo (es. -0.02): la telecamera non e mai ferma.
Pannello alto h a tutto schermo: distanza = h / 2 / tan(fov / 2) * .985. La foto ci si attacca con una dissolvenza di 6 fotogrammi.
Scia: tasti a ogni fotogramma (cuoci), use_motion_blur, shutter .8, posizione CENTER. Gli handler non bastano.
"""
import json, math

RAD = math.pi / 180
clamp = lambda x, a=0., b=1.: min(b, max(a, x))
mix = lambda a, b, p: a + (b - a) * p

def scatto(p, k=.26, n=3.2):
    """parte forte, frena a lungo"""
    p = clamp(p); v = 1 / (k / 2 + (1 - k) / n)
    return v * p * p / (2 * k) if p < k else v * k / 2 + v * (1 - k) / n * (1 - (1 - (p - k) / (1 - k)) ** n)

def morbido(p):
    p = clamp(p); return p ** 3 * (p * (p * 6 - 15) + 10)

carrello = lambda p: mix(clamp(p), morbido(p), .8)
MOTI = {"s": scatto, "c": carrello, "m": morbido}

def hermite(K, t):
    """chiavi (tempo, valore) unite senza rimbalzi: per l'azimut"""
    n = len(K)
    if t <= K[0][0]: return K[0][1]
    if t >= K[-1][0]: return K[-1][1]
    s = lambda i: (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])
    def m(i):
        if i in (0, n - 1): return 0
        a, b = s(i - 1), s(i); return 0 if a * b <= 0 else 2 * a * b / (a + b)
    i = next(j for j in range(n - 1) if t <= K[j + 1][0]); h = K[i + 1][0] - K[i][0]; u = (t - K[i][0]) / h
    return (2 * u**3 - 3 * u**2 + 1) * K[i][1] + (u**3 - 2 * u**2 + u) * h * m(i) + (3 * u**2 - 2 * u**3) * K[i + 1][1] + (u**3 - u**2) * h * m(i + 1)

def _stato(INQ, t):
    c = list(INQ[0][2]); c[3] = math.log(c[3])
    for k in range(1, len(INQ)):
        a, b, s, moto, deriva = INQ[k]
        if t < a: break
        o, e = c[:], list(s); e[3] = math.log(e[3]); p = MOTI[moto]((t - a) / (b - a)); n = [mix(x, y, p) for x, y in zip(o, e)]
        if moto == "s" and abs(e[3] - o[3]) > .3:      # il punto guardato segue la distanza: la scheda resta agganciata
            w = (math.exp(n[3]) - math.exp(o[3])) / (math.exp(e[3]) - math.exp(o[3])); n[:3] = [mix(x, y, w) for x, y in zip(o[:3], e[:3])]
        fine = INQ[k + 1][0] if k + 1 < len(INQ) else math.inf
        n[3] += deriva * max(0, min(t, fine) - b); c = n
    return c

def percorso(INQ, GIRI, fine, hz=240, sigma=.075):
    """tutto il percorso, ammorbidito: nessuno scatto fra un movimento e l'altro"""
    import numpy as np
    G = np.array([[*_stato(INQ, i / hz), hermite(GIRI, i / hz)] for i in range(int(fine * hz) + 1)]); s = sigma * hz; w = np.arange(-int(3 * s), int(3 * s) + 1); g = np.exp(-.5 * (w / s) ** 2); g /= g.sum()
    P = np.pad(G, ((len(w) // 2,) * 2, (0, 0)), "edge"); return np.stack([np.convolve(P[:, j], g, "valid") for j in range(7)], 1), hz

def occhio(P, t):
    """posizione, inclinazione e azimut in radianti, spostamento verticale"""
    G, hz = P; f = clamp(t * hz, 0, len(G) - 1.001); i = int(f); a = mix(G[i], G[i + 1], f - i); el, az, D = a[4] * RAD, a[6] * RAD, math.exp(a[3])
    return (a[0] + D * math.sin(az) * math.cos(el), a[1] - D * math.cos(az) * math.cos(el), a[2] + D * math.sin(el)), el, az, a[5]

def prepara(cam, fov=30):
    cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = fov * RAD

def posa(cam, P, t):
    p, el, az, sy = occhio(P, t); cam.location = p; cam.rotation_euler = (math.pi / 2 - el, 0, az); cam.data.shift_y = sy

def cuoci(cam, P, da, a, fps=60):
    """un tasto per fotogramma sulla telecamera (gli oggetti animati a codice vanno cotti allo stesso modo)"""
    for f in range(da - 1, a + 2):
        posa(cam, P, f / fps); cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("shift_y", frame=f)

def esporta(P, da, a, fps, fov, file):
    """per three.js: con d = punto - posizione, x = 540 + 960 (d.destra)/(d.avanti)/tan(fov/2), y = 960 - 960 (d.su)/(d.avanti)/tan(fov/2) + sy 1920"""
    C = []
    for f in range(da, a + 1): p, el, az, sy = occhio(P, f / fps); C.append([round(float(x), 5) for x in (*p, el, az, sy)])
    json.dump(dict(f0=da, f1=a, fov=fov * RAD, cam=C), open(file, "w"))
