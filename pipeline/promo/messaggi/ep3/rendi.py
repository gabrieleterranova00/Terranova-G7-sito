import sys,time,subprocess,numpy as np
from sopra import fotogramma,N
i=int(sys.argv[1]);n=int(sys.argv[2]);a,b=N*i//n,N*(i+1)//n;t0=time.time()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-threads','1','-pix_fmt','yuv420p','p%02d.mp4'%i],stdin=subprocess.PIPE)
for f in range(a,b):
    p.stdin.write(fotogramma(f/30).tobytes())
    if (f-a)%50==0:print(i,f-a,b-a,round(time.time()-t0),flush=True)
p.stdin.close();p.wait();print(i,'FINE',round(time.time()-t0),flush=True)
