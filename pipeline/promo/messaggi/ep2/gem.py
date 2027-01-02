TR=1
import json,base64,wave,urllib.request
U="https://generativelanguage.googleapis.com/v1beta/models/"
def go(m,v,text,out):
    b={"contents":[{"parts":[{"text":text}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}}}
    for k in range(TR):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(U+m+":generateContent",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=90))
            d=base64.b64decode(r["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]);w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d[44:] if d[:4]==b'RIFF' else d);w.close();print(out,round(len(d)/48000,1));return True
        except urllib.error.HTTPError as e:print(out,e.code,e.read().decode()[:160].replace('\n',' '))
        except Exception as e:print(out,e)
