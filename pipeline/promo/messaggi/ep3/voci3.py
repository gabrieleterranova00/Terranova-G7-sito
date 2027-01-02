import sys
sys.path.insert(0,'.')
import json,urllib.request,re,base64,wave,time
U="https://generativelanguage.googleapis.com/v1beta/models/"
def go(m,v,t,o):
    b={"contents":[{"parts":[{"text":t}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}}}
    try:
        r=json.load(urllib.request.urlopen(urllib.request.Request(U+m+":generateContent",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=90));c=r["candidates"][0]
        if 'content' not in c:print(o,m,'vuoto',c.get('finishReason'),flush=True);return 0
        d=base64.b64decode(c["content"]["parts"][0]["inlineData"]["data"]);w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d[44:] if d[:4]==b'RIFF' else d);w.close();print(o,m,'ok',round(len(d)/48000,1),flush=True);return 1
    except urllib.error.HTTPError as e:
        x=e.read().decode();print(o,m,e.code,re.findall(r'"quotaId": "([^"]+)"',x),re.findall(r'retryDelay": "([^"]+)',x),flush=True);return 0
L1="""[whispering, tense] Apre! Ma abbraccia solo Otto.

Me... non mi ha nemmeno guardato.

Controllo tutta la casa. Corridoio. Camera. Salone. Vuoti!

Ma Otto annusa qualcosa. Nell'angolo.

Una foto. C'è Aldo, seduto sul nostro divano!"""
L2="""[whispering, tense] Con Otto in braccio. E in mano... il guinzaglio che avevo perso!

Ma se Aldo è nella foto... chi l'ha scattata?

Nel riflesso... un'ombra!

È ancora... in casa.

Otto si gira... e scodinzola.

Dietro la tenda... c'è qualcuno."""
if __name__=='__main__':
    M="gemini-3.8-flash-lite-tts"
    print(go(M,"Puck",L1,"A1.wav"))
