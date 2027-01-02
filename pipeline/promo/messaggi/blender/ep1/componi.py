# componi.py parte quante -> spezzone pNN.mp4 con i fotogrammi di Blender in tutto/ e le scritte sopra
import sys,os,time,subprocess
os.environ.setdefault('PIASTRE','tutto')
from sopra import fotogramma,N
import imageio_ffmpeg
i,n=int(sys.argv[1]),int(sys.argv[2]);a,b=N*i//n,N*(i+1)//n;t0=time.time();os.makedirs('parti',exist_ok=True)
p=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-threads','2','-pix_fmt','yuv420p','-color_range','tv','parti/p%02d.mp4'%i],stdin=subprocess.PIPE)
for f in range(a,b):
    p.stdin.write(fotogramma(f/30).tobytes())
    if (f-a)%60==0:print(i,f-a,b-a,round(time.time()-t0),flush=True)
p.stdin.close();p.wait();print(i,'FINE',round(time.time()-t0),flush=True)
