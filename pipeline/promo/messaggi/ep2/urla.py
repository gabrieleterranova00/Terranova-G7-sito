import json,urllib.request,re,base64,wave,sys,time
U="https://generativelanguage.googleapis.com/v1beta/models/"
def go(m,v,t,o):
    b={"contents":[{"parts":[{"text":t}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}}}
    try:
        r=json.load(urllib.request.urlopen(urllib.request.Request(U+m+":generateContent",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=60));c=r["candidates"][0]
        if 'content' not in c:print(o,m,'vuoto',c.get('finishReason'));return 0
        d=base64.b64decode(c["content"]["parts"][0]["inlineData"]["data"]);w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d[44:] if d[:4]==b'RIFF' else d);w.close();print(o,m,'ok',len(d)/48000);return 1
    except urllib.error.HTTPError as e:
        x=e.read().decode();print(o,m,e.code,re.findall(r'"quotaId": "([^"]+)"',x),re.findall(r'retryDelay": "([^"]+)',x));return 0
L="[screaming at the top of his lungs, terrified, desperate, voice breaking] Giulia! Giuliaaa! Apri! Apri la portaaa!"
G="[shrieking in pure terror, sobbing, voice breaking] Aiuto! Aiutooo! C'è qualcunooo!"
M=["gemini-3.8-flash-tts","gemini-3.1-flash-tts-preview","gemini-3.8-flash-lite-tts"]
for v,t,n in(("Puck",L,"UL"),("Leda",G,"UG")):
    for i,m in enumerate(M):go(m,v,t,f"{n}{i}.wav")
