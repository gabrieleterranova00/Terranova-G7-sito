import sys,json,urllib.request,urllib.error,re,base64,wave
U="https://generativelanguage.googleapis.com/v1beta/models/"
def go(v,t,o,m="gemini-3.8-flash-tts"):
    b={"contents":[{"parts":[{"text":t}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}}}
    try:
        r=json.load(urllib.request.urlopen(urllib.request.Request(U+m+":generateContent",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=100));c=r["candidates"][0]
        if 'content' not in c:print(o,m,'vuoto',c.get('finishReason'),flush=True);return 0
        d=base64.b64decode(c["content"]["parts"][0]["inlineData"]["data"]);w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d[44:] if d[:4]==b'RIFF' else d);w.close();print(o,m,'ok',round(len(d)/48000,1),flush=True);return 1
    except urllib.error.HTTPError as e:
        x=e.read().decode();print(o,m,e.code,re.findall(r'"quotaId": "([^"]+)"',x),re.findall(r'"quotaValue": "([^"]+)"',x),re.findall(r'retryDelay": "([^"]+)',x),flush=True);return 0
L1="""[whispering, tense, American English] I just got a text.

From... me!

Same name. Same number. But I... never sent it!

And the date... is tomorrow.

It just says: open the door!

Three of us live here. My sister Giulia. She hasn't talked to me in months. Otto, my dog. Fourteen years old. And me.

We're not expecting anyone.

Ten fourteen p.m.

Someone's knocking!

I walk over. The handle... turns on its own.

I reach for it... and Otto bites me! He's never done that before.

Who's there?

Through the peephole, I only see Aldo, my neighbor. He's just getting home. Then he stops... and stares right at me.

My phone lights up.

The dog was wrong.

The door was closed! How do they know about the dog?

Another knock!

What would you do? Open it... or not?

Another text.

Don't look... at the window."""
if __name__=='__main__':go("Puck",L1,"en/L1.wav")
