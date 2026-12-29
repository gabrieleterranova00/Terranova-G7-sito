import sys,glob,numpy as np,soundfile as sf,sherpa_onnx
from scipy.signal import resample_poly,argrelmin
from scipy.ndimage import gaussian_filter1d as g
D="/tmp/claude-0/s/968278816548/scratchpad/promo/asr/sherpa-onnx-whisper-small/"
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+"small-encoder.int8.onnx",decoder=D+"small-decoder.int8.onnx",tokens=glob.glob(D+"*tokens.txt")[0],language="it",task="transcribe",num_threads=1)
a,sr=sf.read("gem/m4.wav");a=a if a.ndim==1 else a.mean(1);a=resample_poly(a,1,3).astype(np.float32);sr=16000;h=80;n=len(a)//h;e=g(np.sqrt((a[:n*h].reshape(n,h)**2).mean(1)),2.2)
for k in sys.argv[1:]:
    t0,t1=map(float,k.split("-"));i,j=int(t0*200),int(t1*200);m=[i]+[x for x in argrelmin(e[i:j],order=8)[0]+i if e[x]<.5*max(e[max(0,x-40):x+40])]
    o=[f"## {k}"]
    for x in m:
        s=r.create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(3200,np.float32),a[max(0,x*h-320):int(t1*sr)+1600],np.zeros(4800,np.float32)]));r.decode_stream(s);o.append(f"  {x/200:.2f} {s.result.text.strip()}")
    print("\n".join(o),flush=True)
