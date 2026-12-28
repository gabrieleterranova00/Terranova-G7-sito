# Monta chiude.mp4 dai fotogrammi delle riprese B1, B2 e C: python fondi.py, dalla cartella di lavoro.
import cv2,glob,numpy as np,subprocess,sys
import os; S=os.environ.get('RIPRESE','ripr/').rstrip('/')+'/'; Q='ripr/B2/'
lin=lambda a:(a.astype(np.float32)/255)**2.2
def b2(i):
    f=sorted(glob.glob(f'{Q}{i:04d}*.jpg')); 
    if len(f)==1: return cv2.imread(f[0])
    assert len(f) in (3,7),(i,len(f)); return (np.clip(np.mean([lin(cv2.imread(x)) for x in f],0),0,1)**(1/2.2)*255+.5).astype(np.uint8)
NB1,NB2,MIX=90,171,11
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 60 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset fast -crf 12 -g 30 -bf 0 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 chiude.mp4'.split(),stdin=subprocess.PIPE)
w=lambda a:p.stdin.write((a if a.shape[0]==1920 else cv2.resize(a,(1080,1920))).tobytes())
for i in range(NB1): w(cv2.imread(f'{S}B1/{i:04d}.jpg'))
A0,A1,LU=(268,370,491,642),(268,346,474,654),16
def allinea(a,i):   # negli ultimi fotogrammi il G7 d'oro va a mettersi dove nasce quello di luce
    k=np.clip((i-(NB2-LU))/LU,0,1); k=k*k*(3-2*k)
    if k<=0: return a
    a=a if a.shape[0]==1920 else cv2.resize(a,(1080,1920)); z=1+k*(A1[3]/A0[3]-1); x0,y0,x1,y1=A0[0]+A0[2]/2,A0[1]+A0[3]/2,A1[0]+A1[2]/2,A1[1]+A1[3]/2
    return cv2.warpAffine(a,np.float32([[z,0,x0+k*(x1-x0)-z*x0],[0,z,y0+k*(y1-y0)-z*y0]]),(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
for i in range(NB2): w(allinea(b2(i),i))
nc=len(glob.glob(S+'C/*.jpg'))
for i in range(nc):
    a=cv2.imread(f'{S}C/{i:04d}.jpg')
    if i<MIX: k=(i+1)/(MIX+1); k=k*k*(3-2*k); a=(np.clip(lin(a)*k+lin(allinea(b2(NB2+i),NB2+i))*(1-k),0,1)**(1/2.2)*255+.5).astype(np.uint8)
    w(a)
p.stdin.close(); p.wait(); print(NB1+NB2+nc)
