# Base musicale originale (120 bpm) ed effetti, sintetizzati qui: nessun brano di terzi.
import sys, wave
import numpy as np
SR, DUR, BEAT = 44100, 34.0, 0.5
rng = np.random.default_rng(7)
mix = np.zeros((int(SR * DUR), 2))
def t(d): return np.arange(int(SR * d)) / SR
def add(x, at, gain=1.0, pan=0.0):
    i = int(at * SR); x = x[: len(mix) - i]
    mix[i:i + len(x), 0] += x * gain * (1 - max(0, pan)); mix[i:i + len(x), 1] += x * gain * (1 + min(0, pan))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def passabasso(x, f):
    a = np.exp(-2 * np.pi * f / SR)
    X = np.fft.rfft(x, len(x) * 2); w = np.exp(-2j * np.pi * np.fft.rfftfreq(len(x) * 2))
    return np.fft.irfft(X * (1 - a) / (1 - a * w))[: len(x)]
def pad(note, d):
    x = t(d); y = sum(np.sin(2 * np.pi * hz(n) * (1 + k) * x + rng.uniform(0, 6)) for n in note for k in (-0.003, 0, 0.003))
    env = np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6)
    return passabasso(y, 1800) * env / len(note)
def kick():
    x = t(0.45); f = 45 + 110 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9)
def clap():
    x = t(0.25); n = rng.standard_normal(len(x))
    return (passabasso(n, 5000) - passabasso(n, 900)) * np.exp(-x * 22)
def hat():
    x = t(0.08); n = rng.standard_normal(len(x))
    return (n - passabasso(n, 7000)) * np.exp(-x * 70)
def bass(m, d=0.45):
    x = t(d); y = np.sin(2 * np.pi * hz(m) * x) + 0.3 * np.sin(4 * np.pi * hz(m) * x)
    return y * np.exp(-x * 3) * np.minimum(1, x / 0.01)
def campana(m):
    x = t(1.6); return sum(a * np.sin(2 * np.pi * hz(m) * r * x) * np.exp(-x * d) for r, a, d in ((1, 1, 3), (2.76, 0.4, 5), (5.4, 0.2, 9)))
def whoosh(d=0.8):
    x = t(d); n = rng.standard_normal(len(x)); k = (x / d) ** 2
    return (passabasso(n, 500) * (1 - k) + passabasso(n, 6000) * k) * k * np.minimum(1, (d - x) / 0.06)
def impatto():
    x = t(1.4); return np.sin(2 * np.pi * 42 * x) * np.exp(-x * 3) + passabasso(rng.standard_normal(len(x)), 900) * np.exp(-x * 6) * 0.8

accordi = [[57, 60, 64, 71], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 69]]
bassi = [33, 29, 36, 31]
for i in range(17):
    a = i % 4
    add(pad(accordi[a], 2.4), i * 2.0, 0.11 if i * 2 < 8 else 0.08)
for k in range(int(DUR / BEAT)):
    s = k * BEAT; a = int(s // 2) % 4
    if 8.5 <= s < 29.5 and not 8.5 <= s < 10:
        add(kick(), s, 0.55)
        add(hat(), s + BEAT / 2, 0.09, 0.3); add(hat(), s + BEAT * 0.75, 0.05, -0.3)
        if k % 2: add(clap(), s, 0.16)
        add(bass(bassi[a] + 12), s + BEAT / 2, 0.16, 0)
    elif 2.0 <= s < 10 and k % 2 == 0:
        add(kick(), s, 0.28)
arp = [76, 72, 79, 71]
for j, s in enumerate(np.arange(0.5, 33.0, 1.0)):
    add(campana(arp[j % 4] + (0 if s < 29 else 5)), s, 0.035, 0.5 if j % 2 else -0.5)
for s in (4.0, 7.5, 10.0, 13.0, 16.5, 20.0, 25.0, 29.5):
    add(whoosh(), s - 0.8, 0.30); add(impatto(), s, 0.42)
for s in (8.5, 11.5, 15.0, 18.5, 21.5, 23.0, 24.0):
    add(whoosh(0.3), s - 0.3, 0.18)
for s in (25.9, 27.0, 28.3, 32.3):
    add(campana(88), s, 0.12)
mix[: SR // 3] *= np.linspace(0, 1, SR // 3)[:, None]
mix[-SR:] *= np.linspace(1, 0, SR)[:, None]
mix = np.tanh(mix * 1.2); mix *= 0.89 / np.abs(mix).max()
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
