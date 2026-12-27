# I suoni della galleria, tutti di sintesi: python3 sintesi.py <cartella wav>
# I gesti copiano la forma dei segnali radio dello spazio resi udibili: whistler (toni che scivolano per dispersione, come 1/radice di t),
# coro dell'alba (grappoli di grani che salgono), pulsar (battito lento), plasma (rumore in banda con pettine), scafo (modi metallici).
# Tutto è intonato su Re La Mi Fa#. Nessuna registrazione, nessun campione: niente diritti di altri.
import sys, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import fftconvolve, butter, sosfilt, stft, istft
from scipy.io import wavfile
SR = 48000
N = dict(D2=73.42, A2=110, D3=146.83, Fs3=185, A3=220, D4=293.66, E4=329.63, Fs4=369.99, A4=440, D5=587.33, E5=659.26, Fs5=739.99, A5=880, D6=1174.66, E6=1318.51, Fs6=1479.98, A6=1760, D7=2349.32, E7=2637.02, Fs7=2959.96)
T = lambda d: np.arange(int(d * SR)) / SR
s01 = lambda x: np.clip(x, 0, 1)
dolce = lambda x: (lambda u: u * u * (3 - 2 * u))(s01(x))
db = lambda v: 10 ** (v / 20)
def caso(seme): return np.random.default_rng(seme)
def seno(f, d, fase=0.0):
    t = T(d); f = np.broadcast_to(np.asarray(f, float), t.shape); return np.sin(2 * np.pi * np.cumsum(f) / SR + fase)
def fm(f, d, rap=2.0, indice=.3, fase=0.0):
    t = T(d); f = np.broadcast_to(np.asarray(f, float), t.shape); F = 2 * np.pi * np.cumsum(f) / SR; return np.sin(F + np.asarray(indice) * np.sin(rap * F + fase))
def arco(d, att, tieni, coda):  # entra a coseno, tiene, esce esponenziale
    t = T(d); e = dolce(t / max(att, 1e-4)); v = t > att + tieni; e[v] *= np.exp(-(t[v] - att - tieni) / coda); return e * dolce((d - t) / min(.25, d * .3))
def pan(x, p):  # p da -1 a 1, anche variabile
    a = (np.broadcast_to(np.asarray(p, float), x.shape) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)])
def dipinto(d, forma, seme=1, stereo=True, uguale=.0):  # rumore scolpito nel tempo e nella frequenza: forma(f, t) -> livello
    g = caso(seme); n = int(d * SR); com = g.standard_normal(n); out = []
    for c in range(2 if stereo else 1):
        x = uguale * com + np.sqrt(1 - uguale ** 2) * g.standard_normal(n); f, t, Z = stft(x, SR, nperseg=2048, noverlap=1536); G = np.stack([forma(np.maximum(f, 20), ti) for ti in t], 1); _, y = istft(Z * G, SR, nperseg=2048, noverlap=1536); out.append(np.pad(y, (0, max(0, n - len(y))))[:n])
    return np.stack(out) if stereo else out[0]
campana = lambda f, c, w: np.exp(-.5 * (np.log2(f / c) / w) ** 2)
def eco(bassi=4.6, medi=3.8, alti=1.5, d=4.5, seme=9, buio=.75):  # una sala enorme e scura
    x = dipinto(d, lambda f, t: np.exp(-6.91 * t / np.interp(np.log2(f), np.log2([60, 250, 1200, 5000, 14000]), [bassi, bassi, medi, alti * 1.4, alti])) * (1 / (1 + (f / 5200) ** 2)) ** buio * (f / (f + 90)), seme, uguale=.25)
    x *= dolce(T(d) / .035); return x / np.sqrt((x ** 2).sum(1).mean())
_eco = {}
def sala(x, quanto=.5, tipo="grande", coda=2.5):
    if x.ndim == 1: x = pan(x, 0)
    if tipo not in _eco: _eco[tipo] = eco() if tipo == "grande" else eco(1.6, 1.3, .7, 1.8, 4, .5)
    h = _eco[tipo]; x = np.pad(x, ((0, 0), (0, int(coda * SR)))); m = x.mean(0); b = np.stack([fftconvolve(.7 * x[c] + .3 * m, h[c])[:x.shape[1]] for c in (0, 1)]); y = x * (1 - .35 * quanto) + b * quanto; n = int(.35 * SR); y[:, -n:] *= dolce(np.arange(n, 0, -1) / n); return y
def metti(y, x, t, g=1.0):
    if x.ndim == 1: x = pan(x, 0)
    i = int(t * SR); n = min(x.shape[1], y.shape[1] - i)
    if n > 0: y[:, i:i + n] += g * x[:, :n]
def vetro(f, d, att=.012, coda=.9, indice=.25):  # corpo di vetro: fondamentale, ottava e due parziali fuori rapporto, che si spengono prima
    y = fm(f, d, 2.0, indice * np.exp(-T(d) / (coda * .5))) * arco(d, att, 0, coda)
    for r, a, c in ((2.0, .22, .55), (2.76, .10, .30), (4.07, .045, .16)): y += a * seno(np.asarray(f) * r, d, r) * arco(d, att * .8, 0, coda * c)
    return y
def gonfia(note, d, att, tieni, coda, da=700, a=6500, larghezza=.7, seme=3):  # accordo che si apre: ogni armonica entra quando il filtro la raggiunge
    t = T(d); e = arco(d, att, tieni, coda); taglio = da * (a / da) ** dolce(t / (att * 1.15)); taglio = np.where(t > att + tieni, da + (taglio - da) * np.exp(-(t - att - tieni) / (coda * .7)), taglio); g = caso(seme); y = np.zeros((2, len(t)))
    for i, (f, v) in enumerate(note):
        for c, lato in ((-1.6, -1), (1.7, 1), (0, 0)):
            x = 0
            for h, ah in ((1, 1), (2, .30), (3, .13), (4, .07), (5, .035)):
                fr = f * h * 2 ** (c / 1200)
                if fr < 12000: x = x + ah * seno(fr * (1 + .0006 * np.sin(2 * np.pi * (.13 + .05 * i) * t + i)), d, g.uniform(0, 6.28)) / np.sqrt(1 + (fr / taglio) ** 6)
            y += pan(x * e * v * (.5 if c else .6), lato * larghezza * (.45 + .55 * i / max(1, len(note) - 1)))
    return y
def whistler(arrivo, d, ottave=1.4, su=True, seme=5):  # la frequenza segue la dispersione: corre all'inizio e si posa sulla nota
    t = T(d); u = t / d; k = (1 / np.sqrt(.06 + u) - 1 / np.sqrt(1.06)) / (1 / np.sqrt(.06) - 1 / np.sqrt(1.06)); return arrivo * 2 ** ((-ottave if su else ottave) * k)
def fischio(d, da, a, larg=.10, seme=6, inizio=.0, livello=None):  # il whistler vero: una striscia sottile di rumore che scende, con la sua coda
    def forma(f, t):
        u = s01((t - inizio) / d); k = (1 / np.sqrt(.05 + u) - 1 / np.sqrt(1.05)) / (1 / np.sqrt(.05) - 1 / np.sqrt(1.05)); c = a * (da / a) ** k; e = dolce((t - inizio) / (.18 * d)) * (1 - dolce((t - inizio - d * .55) / (d * .6))); return (campana(f, c, larg) + .35 * campana(f, c * 1.5, larg)) * e
    return dipinto(d * 1.35 + inizio, forma, seme, uguale=.5) * 6
def grani(d, quanti, cresce, note, seme, durata=(.05, .13), apre=1.0, sale=True):  # coro dell'alba: grappolo, ogni grano sale di un semitono
    g = caso(seme); y = np.zeros((2, int((d + .5) * SR)))
    for i in range(quanti):
        u = ((i + g.uniform(.1, .9)) / quanti) ** cresce; q = u if sale else g.uniform(); peso = np.exp(-.5 * ((np.linspace(0, 1, len(note)) - q) / .28) ** 2); f = N[g.choice(note, p=peso / peso.sum())]; l = g.uniform(*durata); t = T(l)
        x = seno(f * 2 ** (t / l / 12), l) * np.sin(np.pi * t / l) ** 2 * np.exp(-1.2 * t / l); x += .25 * seno(f * 2.0 * 2 ** (t / l / 12), l) * np.sin(np.pi * t / l) ** 2; metti(y, pan(x, g.uniform(-1, 1) * apre * (1 - .85 * u)), u * d, (.25 + .75 * u) * g.uniform(.45, 1))
    return y

# ---------------------------------------------------------------- i suoni, uno per ogni cosa che succede
def stelle():      # i puntini si raccolgono nel lupo (3,4 s)
    y = np.zeros((2, int(3.9 * SR))); metti(y, grani(3.3, 46, .62, ["A5", "D6", "E6", "Fs6", "A6", "D7", "E7"], 11), 0, .55); metti(y, grani(3.1, 16, .7, ["D5", "A5", "D6", "E6"], 12, (.16, .34)), .1, .30)
    metti(y, dipinto(3.9, lambda f, t: campana(f, 3600 + 2600 * t / 3.4, .45) * dolce(t / 3.0) ** 2 * (1 - dolce((t - 3.1) / .7)), 13), 0, .10); metti(y, gonfia([(N["D4"], .5), (N["A4"], .4), (N["E5"], .3)], 3.9, 3.0, .1, .3, 500, 2600), 0, .10); return sala(y, .75, coda=1.8)
def firma():       # la firma del marchio: tre stelle che si avvicinano, l'accordo che si accende, una nota che resta
    y = np.zeros((2, int(4.6 * SR)))
    for t, n, p, v in ((0, "D6", -.7, .20), (.27, "A6", .6, .26), (.52, "E6", -.25, .36)): metti(y, pan(vetro(N[n], 1.3, .015, .35, .2), p), t, v)
    metti(y, gonfia([(N["D3"], .55), (N["D4"], .9), (N["A4"], .8), (N["E5"], .62), (N["Fs5"], .52)], 3.9, 1.0, .25, .75, 650, 7200, .8), .62, .42); metti(y, dipinto(1.8, lambda f, t: campana(f, 1200 * 5 ** s01(t / 1.0), .5) * dolce(t / 1.0) * (1 - dolce((t - .95) / .8)), 21), .6, .16)
    metti(y, vetro(N["Fs6"], 2.6, .05, 1.1, .12), 1.62, .30); metti(y, pan(vetro(N["A6"], 1.6, .06, .6, .1), .4), 1.85, .09); return sala(y, .70, coda=2.2)
def varco():       # la pietra si apre: pressione, passaggio, spazio nuovo (5 s)
    d = 5.6; t = T(d); bas = sum(a * np.tanh(1.8 * seno(f * (1 + .003 * np.sin(2 * np.pi * .7 * t)), d)) for f, a in ((N["D2"], .5), (N["A2"], .42), (N["D3"], .34), (N["A3"], .16))) * (dolce(t / 1.9) * (1 - .82 * dolce((t - 2.0) / 1.4)) * dolce((d - t) / 1.2))
    def forma(f, q): c = np.interp(q, [0, 2, 3.4, 5.6], [420, 760, 2300, 3400]); w = np.interp(q, [0, 2, 3.4, 5.6], [.30, .42, 1.0, 1.3]); return campana(f, c, w) * np.interp(q, [0, 1.6, 2.7, 3.6, 5.6], [0, .55, 1, .42, 0])
    n = dipinto(d, forma, 31, uguale=.2); y = np.zeros((2, int(d * SR))); rit = (.0075 - .0043 * dolce(t / 3.2)) * SR   # pettine: il ritardo si accorcia, le bande scivolano in su
    idx = np.arange(len(t)); 
    for c in (0, 1): n[c] = n[c] + .75 * np.interp(idx - rit * (1 + .06 * c), idx, n[c]) + .35 * np.interp(idx - 2 * rit, idx, n[c])
    y += n * .38; metti(y, pan(bas, 0), 0, .36); metti(y, gonfia([(N["D4"], .5), (N["A4"], .6), (N["E5"], .5), (N["A5"], .3)], 3.4, 1.1, .2, .9, 600, 6000, 1), 2.2, .24); metti(y, grani(1.8, 14, .8, ["D6", "E6", "A6", "D7"], 33, sale=False), 2.8, .16); return sala(y, .65, coda=1.6)
def frase(sport): # le lettere si alzano dal pavimento (1 s)
    y = np.zeros((2, int(1.7 * SR))); at = .02 if sport else .05
    for i, (n, q) in enumerate((("D5", 0), ("E5", .10), ("Fs5", .19), ("A5", .30))): metti(y, pan(vetro(N[n], 1.2, at, .30 + .1 * i, .3 if sport else .18), -.45 + .3 * i), q * (.8 if sport else 1.25), (.40, .30, .34, .50)[i])
    metti(y, dipinto(1.3, lambda f, t: campana(f, (900 if sport else 700) * 4 ** s01(t / .7), .5) * dolce(t / .35) * (1 - dolce((t - .35) / .7)), 41 + sport), 0, .22 if sport else .15); metti(y, pan(seno(N["D3"] * 2 ** (.15 * dolce(T(.9) / .5)), .9) * arco(.9, .12, .05, .2), 0), 0, .16 if sport else .10); return sala(y, .5, coda=1.3)
def schermo(note, sport, seme):  # lo schermo si accende: whistler che si posa sull'accordo, luce dal centro ai bordi, e a 1,27 s il nome
    d = 3.0; y = np.zeros((2, int(d * SR))); a = .55 if sport else .80; t = T(1.7)
    for i, n in enumerate(note[-2:]): x = fm(whistler(N[n], 1.7, 1.15 if i else .85), 1.7, 1.0, .2) * arco(1.7, .16, .5, .32); metti(y, pan(x, (-.6 if i else .5) * dolce(t / 1.0)), 0, (.24, .17)[i])
    metti(y, fischio(1.15, 5200, 950, .075, seme), 0, .30); metti(y, gonfia([(N[n], v) for n, v in zip(note, (.7, .8, .6, .42, .3))], 2.8, a, .15, .55 if sport else .8, 550, 6800 if sport else 5200, .9, seme), .06, .40)
    metti(y, dipinto(1.8, lambda f, q: campana(f, 1500 + 2600 * s01(q / .9), .7) * dolce(q / (a * .9)) * (1 - dolce((q - a) / .8)), seme + 1), 0, .13); metti(y, pan(vetro(N["A5" if sport else "D6"], 1.4, .02, .45, .2), .15), 1.27, .13); return sala(y, .55, coda=1.4)
def spento():      # lo schermo si spegne: lo stesso whistler, in discesa
    d = .75; t = T(d); y = np.zeros((2, int(1.1 * SR)))
    for f, g, p in ((N["D4"], .5, -.3), (N["A4"] * 2 ** (-2 / 12), .3, .3)): metti(y, pan(fm(f * 2 ** (1.0 * (1 - dolce(t / d)) ** 2.2), d, 1.0, .15) * arco(d, .06, .1, .22), p), 0, g)
    metti(y, dipinto(.9, lambda f, q: campana(f, 2600 * .22 ** s01(q / .6), .5) * dolce(q / .06) * (1 - dolce((q - .1) / .6)), 61), 0, .3); return sala(y, .5, coda=1.1)
def sportiva():    # si accendono le linee della sala sportiva: la stessa casa, più aria e più luce
    y = np.zeros((2, int(4.2 * SR))); metti(y, gonfia([(N["D3"], .7), (N["A3"], .7), (N["Fs4"], .7), (N["A4"], .5), (N["D5"], .45), (N["Fs5"], .4)], 4.0, 1.0, .3, .9, 420, 7000, 1, 71), 0, .42); metti(y, fischio(1.6, 900, 6200, .09, 72), 0, .24)
    metti(y, dipinto(3, lambda f, t: campana(f, 700 * 6 ** s01(t / 1.4), .6) * dolce(t / .9) * (1 - dolce((t - 1.0) / 1.6)), 73), 0, .26); return sala(y, .6, coda=1.6)
def pulsar():      # un battito nel buio
    d = 1.0; x = sum(a * seno(f, d) * arco(d, .07, .07 if f < 600 else .02, .16 if f < 600 else .09) for f, a in ((N["D3"], .60), (N["A3"], .55), (N["D4"], .30), (N["A4"], .20), (N["E5"], .10), (N["A5"], .09), (N["D6"], .06), (N["A6"], .03))); y = np.zeros((2, int(1.0 * SR))); metti(y, np.tanh(1.5 * x), 0); metti(y, dipinto(.5, lambda f, t: campana(f, 1250, .45) * dolce(t / .06) * np.exp(-t / .09), 79), 0, .16); return sala(y, .6, coda=1.4)
def impulso():     # la luce corre sul soffitto sopra la testa (1,1 s), poi scende ai due lati
    d = 1.15; t = T(d); u = t / d; pas = 1 / (1 + np.exp(-(u - .56) * 13)); f = N["D5"] * (N["A4"] / N["D5"]) ** pas; e = np.exp(-.5 * ((u - .56) / .21) ** 2) * dolce(u / .1); y = np.zeros((2, int(2.4 * SR))); p = -.9 + 1.8 * pas
    metti(y, pan((fm(f, d, 1.0, .35) + .4 * seno(f * 1.5, d) + .25 * seno(f * .5, d)) * e, p), 0, .42); metti(y, dipinto(d, lambda q, s: campana(q, 2600 if s < .6 else 1900, .35) * np.exp(-.5 * ((s - .64) / .2) ** 2), 81), 0, .32)
    g = 1.0; tt = T(g)
    for l, f0 in ((-1, "A4"), (1, "E5")): metti(y, pan(fm(N[f0] * 2 ** (-7 / 12 * dolce(tt / .8)), g, 1.0, .2) * arco(g, .10, .25, .22), l * .95), .86, .20)
    return sala(y, .6, coda=1.4)
def schermone():   # lo schermo enorme si sveglia
    y = np.zeros((2, int(4.4 * SR))); metti(y, gonfia([(N["D3"], .8), (N["A3"], .75), (N["D4"], .7), (N["A4"], .6), (N["E5"], .5), (N["Fs5"], .35), (N["A5"], .25)], 4.2, 1.15, .35, 1.0, 380, 6500, 1, 91), 0, .40); metti(y, fischio(1.9, 6400, 700, .08, 92), .05, .34)
    x = sum(a * np.tanh(2 * seno(f, 3.2)) for f, a in ((N["D2"], .5), (N["A2"], .4))) * arco(3.2, 1.1, .2, .7); metti(y, x, 0, .24); return sala(y, .65, coda=1.8)
def metallo():     # il G7 di metallo gira e si ferma: modi di uno scafo, sfregati, con un filo di Doppler
    d = 4.4; t = T(d); gira = 1 - dolce((t - 1.9) / 1.1); dop = 2 ** (18 / 1200 * np.sin(2 * np.pi * .4 * t) * gira); lume = .55 + .45 * np.sin(2 * np.pi * (.55 * t + .10)) ** 2 * gira + .35 * np.exp(-.5 * ((t - 2.75) / .28) ** 2); y = np.zeros((2, len(t))); g = caso(101)
    for i, (f, a, c) in enumerate([(N["D3"], .55, 2.4), (N["A3"], .6, 2.2), (N["D4"], .6, 2.2), (N["D3"] * 1.47 * 2, .16, 1.3), (N["D3"] * 2.11 * 2, .15, 1.1), (N["A4"], .32, 1.8), (N["E5"] * 1.003, .20, 1.5), (N["D5"] * 1.47, .09, .9), (N["A5"] * 1.055, .07, .8), (N["D6"] * 1.21, .045, .6)]):
        rasp = np.interp(t, np.linspace(0, d, 90), .75 + .25 * g.standard_normal(90).cumsum() / 9); e = dolce(t / (.55 + .05 * i)) * np.where(t > 2.9, np.exp(-(t - 2.9) / (c * .42)), 1); y += pan(fm(f * dop, d, 1.41, .22 * lume, i) * e * lume * a * np.clip(rasp, .3, 1.3), np.sin(2 * np.pi * .28 * t + i * 1.1) * .65 * gira)
    y *= dolce((d - t) / .5); metti(y, dipinto(3.4, lambda f, q: (campana(f, 2900 + 900 * np.sin(q * 2.2), .22) + .5 * campana(f, 5600, .3)) * dolce(q / .8) * (1 - dolce((q - 2.3) / 1.0)) * (.5 + .5 * np.sin(2 * np.pi * (.55 * q + .1)) ** 2), 102), 0, .30); metti(y, vetro(N["D5"], 1.6, .06, .6, .5), 2.72, .16); return sala(y * .5, .5, coda=1.4)
def piega():       # il 7 si piega come un nastro e si distende (0,68 s)
    d = .82; t = T(d); u = s01(t / .68); f = N["D5"] * 2 ** (-1 * (u * u * (3 - 2 * u)) + .10 * np.sin(np.pi * u)); y = np.zeros((2, int(1.1 * SR)))
    for r, a, p in ((1, .55, 0), (1.5, .22, -.4), (2.11, .10, .5), (.5, .30, 0)): metti(y, pan(fm(f * r, d, 1.41, .35 * (1 - u)) * arco(d, .05, .42, .12), p * np.cos(np.pi * u)), 0, a)
    metti(y, dipinto(.95, lambda q, s: campana(q, 3800 * .32 ** s01(s / .68), .32) * dolce(s / .12) * (1 - dolce((s - .5) / .35)), 111), 0, .34); return sala(y * .8, .45, coda=1.1)
def apre():        # la linea si apre e c'è SEVENFROST
    y = np.zeros((2, int(4.2 * SR))); t = T(1.8); ap = dolce(t / .8)
    for l, n in ((-1, "D5"), (1, "A5")): metti(y, pan(fm(whistler(N[n], 1.8, .5), 1.8, 2, .3) * arco(1.8, .22, .35, .4), l * .95 * ap), 0, .24)
    metti(y, gonfia([(N["D3"], .6), (N["A3"], .6), (N["D4"], .75), (N["A4"], .8), (N["D5"], .6), (N["E5"], .5), (N["Fs5"], .5), (N["A5"], .32)], 4.0, .68, .35, .95, 500, 8200, 1, 121), .02, .42)
    metti(y, fischio(.75, 2200, 7200, .16, 122), .50, .20); [metti(y, pan(vetro(N[n], 1.5, .01, .4, .15), p), q, .10) for n, p, q in (("A6", -.7, .56), ("D7", 0, .80), ("Fs7", .7, 1.05))]; return sala(y, .65, coda=2.0)
def sei():         # i sei capi si accendono in fila: tre eleganti, tre sportivi
    y = np.zeros((2, int(2.3 * SR))); [metti(y, pan(vetro(N[n], 1.0, .03, .30, .2 if i < 3 else .35), -.75 + .3 * i), .06 + .178 * i, .42) for i, n in enumerate(("D5", "A5", "E5", "Fs5", "A5", "D6"))]; return sala(y, .5, coda=1.2)
def chiude():      # la linea si richiude (0,64 s) e brilla come una stella
    y = np.zeros((2, int(2.6 * SR))); d = .70; t = T(d); u = s01(t / .64)
    for l in (-1, 1): metti(y, pan((fm(N["A5"] * 2 ** (-7 / 12 * u), d, 2, .2) * .5 + fm(N["D5"], d, 2, .2) * .5) * u ** 1.6 * dolce((d - t) / .05), l * .9 * (1 - u)), 0, .22)
    metti(y, dipinto(.8, lambda f, s: campana(f, 1400 * 3.2 ** s01(s / .64), .4) * s01(s / .64) ** 2 * (1 - dolce((s - .62) / .08)), 131), 0, .30)
    metti(y, vetro(N["Fs6"], 1.9, .010, .55, .12), .64, .50); metti(y, pan(vetro(N["A6"], 1.4, .012, .35, .1), .5), .66, .16); metti(y, pan(vetro(N["D7"], 1.2, .012, .28, .1), -.5), .69, .11); return sala(y, .75, coda=2.2)
def ricamo():      # i puntini si alzano dalla linea, il lupo si ricama
    y = np.zeros((2, int(2.9 * SR))); metti(y, grani(1.7, 24, .75, ["D5", "A5", "D6", "E6", "Fs6", "A6"], 141), 0, .50); g = caso(142); q = .68
    while q < 1.86: l = g.uniform(.008, .013); x = g.standard_normal(int(l * SR)); x = sosfilt(butter(2, [2300, 4300], "band", fs=SR, output="sos"), x) * np.hanning(len(x)); metti(y, pan(x, g.uniform(-.35, .35)), q, .30 * g.uniform(.5, 1)); q += g.uniform(.020, .052)
    metti(y, gonfia([(N["D4"], .7), (N["A4"], .7), (N["E5"], .5), (N["A5"], .3)], 2.8, 1.75, .1, .4, 500, 4800, .7, 143), 0, .24); metti(y, vetro(N["D6"], 1.0, .03, .4, .15), 1.80, .18); return sala(y, .6, coda=1.8)
def finale():      # la sala si spegne e il lupo si riempie di luce
    d = 5.2; y = np.zeros((2, int(d * SR))); metti(y, gonfia([(N["D3"], .75), (N["A3"], .6), (N["D4"], .9), (N["A4"], .85), (N["E5"], .65), (N["Fs5"], .55), (N["A5"], .35)], d, 1.9, .9, 1.1, 260, 7600, 1, 151), 0, .42)
    metti(y, dipinto(4.6, lambda f, t: campana(f, 260 * 14 ** dolce(t / 2.1), .75) * dolce(t / 1.8) * (1 - dolce((t - 2.2) / 2.2)), 152), 0, .30); metti(y, np.tanh(2 * seno(N["D2"], 3.6)) * arco(3.6, 1.8, .2, .7), 0, .13); metti(y, grani(2.6, 22, .8, ["D6", "E6", "Fs6", "A6", "D7"], 153, apre=1), .9, .20); metti(y, vetro(N["Fs6"], 2.6, .08, 1.0, .12), 2.0, .22); return sala(y, .7, coda=2.4)
def avviso():      # la frase finale e il pulsante: un alone
    y = np.zeros((2, int(1.9 * SR))); metti(y, vetro(N["D5"], 1.8, .14, .55, .15), 0, .5); metti(y, pan(vetro(N["A5"], 1.6, .16, .45, .12), -.3), .16, .3); metti(y, pan(vetro(N["Fs5"], 1.6, .16, .45, .12), .3), .32, .3); return sala(y, .6, coda=1.5)
def tocco(): y = np.zeros((2, int(.42 * SR))); metti(y, seno(N["D5"], .10) * arco(.10, .008, .05, .02), 0, .6); metti(y, vetro(N["A5"], .4, .010, .09, .2), .01, .4); return sala(y, .22, "piccola", .5)
def grano(): y = np.zeros((2, int(1.0 * SR))); metti(y, vetro(N["D6"], .95, .014, .26, .15), 0, .6); return sala(y, .8, coda=1.5)

# ---------------------------------------------------------------- strati continui: si ripetono senza giunta (ogni onda fa un numero intero di giri)
def giro(d, note, seme, moto=1):
    n = int(d * SR); t = np.arange(n) / SR; g = caso(seme); y = np.zeros((2, n)); q = lambda f: round(f * d) / d
    for f, a in note:
        for l in (-1, 1):
            r = g.integers(1, 4) * moto; y += pan(a * np.sin(2 * np.pi * q(f * (1 + l * .0011)) * t + g.uniform(0, 6.28)) * (.72 + .28 * np.sin(2 * np.pi * r / d * t + g.uniform(0, 6.28))), l * g.uniform(.2, .9))
    return y
def vento(d, forma, seme, uguale=.2):  # rumore periodico: si scolpisce lo spettro e si torna nel tempo
    n = int(d * SR); g = caso(seme); f = np.fft.rfftfreq(n, 1 / SR); A = forma(np.maximum(f, 20)); com = np.exp(2j * np.pi * g.uniform(size=len(f))); y = np.stack([np.fft.irfft(A * (uguale * com + (1 - uguale) * np.exp(2j * np.pi * g.uniform(size=len(f)))), n) for _ in (0, 1)]); return y / y.std()
def anello(y, margine=.35): m = int(margine * SR); return np.concatenate([y[:, -m:], y, y[:, :m]], 1)   # un po' di giro prima e dopo: l'mp3 aggiunge un silenzio in testa e chi suona gira al centro
def tappeto_e(): d = 14.0; y = giro(d, [(N["D2"], .17), (N["A2"], .27), (N["D3"], .38), (N["A3"], .36), (N["D4"], .20), (N["E4"], .15), (N["A4"], .055), (N["E5"], .022), (N["A5"], .012)], 201); return anello(y + .050 * vento(d, lambda f: campana(f, 520, .55) + .25 * campana(f, 1900, .4), 202))
def tappeto_s(): d = 12.0; y = giro(d, [(N["D2"], .16), (N["A2"], .26), (N["D3"], .36), (N["Fs3"], .24), (N["A3"], .36), (N["D4"], .20), (N["Fs4"], .15), (N["A4"], .09), (N["D5"], .035), (N["Fs5"], .018)], 211, 2); return anello(y + .070 * vento(d, lambda f: campana(f, 700, .6) + .4 * campana(f, 2600, .5), 212))
def lupo(): d = 12.0; y = giro(d, [(N["D3"], .22), (N["A3"], .20), (N["D4"], .44), (N["A4"], .40), (N["E5"], .26), (N["Fs5"], .22), (N["A5"], .10), (N["D6"], .05), (N["Fs6"], .035)], 221); return anello(y + .045 * vento(d, lambda f: campana(f, 2400, .8), 222))
def aria():        # l'aria attorno alla telecamera: rumore rosa con un pettine che scivola (un giro ogni 7 s)
    d = 7.0; x = vento(d, lambda f: (300 / f) ** .5 * (f / (f + 220)) ** 2 * (1 / (1 + (f / 5200) ** 4)), 231, .15); n = x.shape[1]; i = np.arange(n); y = np.zeros_like(x)
    for c in (0, 1): r = (.0050 + .0010 * np.sin(2 * np.pi * i / n + c * 1.2)) * SR; y[c] = x[c] + .6 * np.interp((i - r) % n, i, x[c], period=n)
    return anello(y)

COLPI = dict(stelle=stelle, firma=firma, varco=varco, **{"frase-e": (frase, False), "frase-s": (frase, True), "schermo-1": (schermo, ["D3", "D4", "A4", "D5", "A5"], False, 51), "schermo-2": (schermo, ["A3", "E4", "A4", "E5", "A5"], False, 53), "schermo-3": (schermo, ["D3", "A3", "Fs4", "D5", "Fs5"], False, 55), "schermo-4": (schermo, ["D3", "A3", "D4", "Fs5", "A5"], True, 57), "schermo-5": (schermo, ["A3", "E4", "A4", "D5", "E5"], True, 58), "schermo-6": (schermo, ["D3", "A4", "D5", "Fs5", "D6"], True, 59)}, spento=spento, sportiva=sportiva, pulsar=pulsar, impulso=impulso, schermone=schermone, metallo=metallo, piega=piega, apre=apre, sei=sei, chiude=chiude, ricamo=ricamo, finale=finale, avviso=avviso, tocco=tocco, grano=grano)
STRATI = {"tappeto-e": tappeto_e, "tappeto-s": tappeto_s, "lupo": lupo, "aria": aria}
def fai(a):
    nome, out = a; f = COLPI.get(nome) or STRATI[nome]; y = f[0](*f[1:]) if isinstance(f, tuple) else f(); y = sosfilt(butter(2, 55, "high", fs=SR, output="sos"), y, axis=1) if nome in COLPI else y
    p = np.abs(y).max(); y = y / p * db(-3); wavfile.write(f"{out}/{nome}.wav", SR, (y.T * 32767).astype(np.int16)); r = lambda b: 20 * np.log10(np.sqrt((sosfilt(butter(4, b, "band", fs=SR, output="sos"), y, axis=1) ** 2).mean()) + 1e-9); return f"{nome:11s} {y.shape[1]/SR:5.2f}s  sotto 200Hz {r((55, 200)):6.1f}  200-1k {r((200, 1000)):6.1f}  1-4k {r((1000, 4000)):6.1f}  4-12k {r((4000, 12000)):6.1f} dB"
def telefono(wav):
    _, y = wavfile.read(wav); y = sosfilt(butter(3, 300, "high", fs=SR, output="sos"), y.astype(float) / 32768, axis=0); e = (y ** 2).mean(1); n = int(.4 * SR); c = np.cumsum(e); return 10 * np.log10(((c[n:] - c[:-n]) / n).max() + 1e-12) if len(e) > n else 10 * np.log10(e.mean())
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); quali = sys.argv[2:] or [*COLPI, *STRATI]
    with ProcessPoolExecutor(3) as ex: print("\n".join(ex.map(fai, [(q, out) for q in quali])))
    # quanto deve sentirsi ogni suono sul telefono (dB): da qui escono i livelli scritti in suoni.js
    META = dict(apre=-13, finale=-13.5, firma=-14.5, schermone=-15, metallo=-18, varco=-16, impulso=-19, sportiva=-17, piega=-18, chiude=-18, ricamo=-20.5, stelle=-17.5, avviso=-21, sei=-22, spento=-25, tocco=-21, grano=-27, pulsar=-22, lupo=-26, aria=-31, **{f"schermo-{i}": -18 for i in range(1, 7)}, **{"frase-e": -20.5, "frase-s": -19.5, "tappeto-e": -30, "tappeto-s": -29})
    print("LIV", {k: round(float(v - telefono(f"{out}/{k}.wav")), 1) for k, v in META.items() if os.path.exists(f"{out}/{k}.wav")})
