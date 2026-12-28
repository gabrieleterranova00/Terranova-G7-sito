# python -I gemini.py <file> <tipo, es. video/mp4> "<domanda>" gemini-3-flash-preview,gemini-2.5-flash  (la chiave la aggiunge la rete, qui non c'è)
import base64,json,urllib.request,time,sys
f,mt,q,ms=sys.argv[1:5]; v=base64.b64encode(open(f,"rb").read()).decode()
b=json.dumps({"contents":[{"parts":[{"inline_data":{"mime_type":mt,"data":v}},{"text":q}]}]}).encode()
for m in ms.split(","):
    try:
        r=urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",b,{"Content-Type":"application/json"}),timeout=100)
        print("##",f,m); print(json.load(r)["candidates"][0]["content"]["parts"][-1]["text"]); break
    except Exception as e: print("ERR",m,e); time.sleep(3)
