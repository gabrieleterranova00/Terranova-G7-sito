# Voce fissa dei video SEVENFROST: Gemini TTS, voce "Puck", vivace. Non è la voce di una persona reale.
# Uso: python voce-fissa.py <testo.txt> <cartella uscita>   (serve GEMINI_API_KEY, oppure una rete che aggiunge la chiave da sola)
# Nel testo le indicazioni vanno SOLO fra parentesi quadre e in inglese: [cheerful] [lively] [whispering] [excited] [warm] [confident] [sincere].
# Mai una riga di istruzioni prima del testo: il modello la legge ad alta voce. Evitare [amazed]: a volte la pronuncia.
# Dopo ogni generazione controllare la trascrizione: ogni ripresa è un po' diversa, conviene farne due e scegliere.
import sys, os, json, re, base64, wave, subprocess, urllib.request
import numpy as np, soundfile as sf
MODELLO, VOCE, PAUSA = "gemini-3.8-flash-tts", "Puck", .6
testo, cart = open(sys.argv[1]).read(), sys.argv[2]; os.makedirs(cart, exist_ok=True)
testa = {"Content-Type": "application/json"}
if os.environ.get("GEMINI_API_KEY"): testa["x-goog-api-key"] = os.environ["GEMINI_API_KEY"]
corpo = {"contents": [{"parts": [{"text": testo}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOCE}}}}}
r = urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODELLO}:generateContent", json.dumps(corpo).encode(), testa), timeout=110)
d = json.load(r)["candidates"][0]["content"]["parts"][0]["inlineData"]; b = base64.b64decode(d["data"]); g = f"{cart}/grezza.wav"
if b[:4] == b"RIFF": open(g, "wb").write(b)
else:
    m = re.search(r"rate=(\d+)", d["mimeType"]); w = wave.open(g, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(m[1]) if m else 24000); w.writeframes(b); w.close()
# accorcia le pause oltre PAUSA secondi
a, sr = sf.read(g); a = a if a.ndim == 1 else a.mean(1); h = sr // 200; n = len(a) // h
v = 20 * np.log10(np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); z = v < np.percentile(v, 90) - 34; pezzi, p, i = [], 0, 0
while i < n:
    j = i
    while j < n and z[j]: j += 1
    if (j - i) / 200 > PAUSA: pezzi.append(a[int(p * sr):int((i / 200 + PAUSA / 2) * sr)]); p = j / 200 - PAUSA / 2
    i = max(i, j) + 1
pezzi.append(a[int(p * sr):]); f = int(.004 * sr)
for k, x in enumerate(pezzi): x = x.copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); pezzi[k] = x
sf.write(f"{cart}/stretta.wav", np.concatenate(pezzi), sr)
FILTRO = "aresample=48000,highpass=f=80,equalizer=f=190:t=q:w=1:g=1.5,equalizer=f=400:t=q:w=1.2:g=-2,equalizer=f=3400:t=q:w=1:g=2,treble=g=2:f=9000,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120:makeup=2,loudnorm=I=-15.5:TP=-1.5:LRA=8"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{cart}/stretta.wav", "-af", FILTRO, "-ar", "48000", f"{cart}/voce.wav"], check=True)
