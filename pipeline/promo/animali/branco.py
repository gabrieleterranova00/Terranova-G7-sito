import cv2,json,numpy as np,onnxruntime as o
from scipy import ndimage as nd
S="/tmp/claude-0/s/968278816548/scratchpad/";s=o.InferenceSession(S+"modelli/isnet-general-use.onnx");a=cv2.imread("mat/6-branco-x4.png");C=[];M=[];E=[]
for x0,x1 in((4,100),(96,192),(184,272),(440,530),(531,621),(618,718)):
    cx=(x0+x1)//2;u0=max(0,cx-60);u1=min(720,u0+120);u0=u1-120;c=a[596*4:816*4,u0*4:u1*4];q=cv2.resize(c,(1024,1024))[:,:,::-1].astype(np.float32)/255-.5;m=s.run(None,{s.get_inputs()[0].name:q.transpose(2,0,1)[None]})[0][0,0];m=((m-m.min())/(m.max()-m.min())).clip(0,1);m=cv2.resize(m,(480,880));L=c.max(2)/255.
    xx=np.arange(480)/4+u0;m=m*((xx>x0)&(xx<x1));l,k=nd.label(m>.4);z=nd.sum(m>.4,l,range(1,k+1));m=np.maximum(m,cv2.GaussianBlur(nd.binary_fill_holes(nd.binary_closing(np.pad(m>.35,40),iterations=22))[40:-40,40:-40].astype(np.float32),(0,0),1.2)*(np.arange(880)[:,None]<300));m*=cv2.GaussianBlur(nd.binary_dilation(l==1+int(np.argmax(z)),iterations=3).astype(np.float32),(0,0),1.5)
    f=c.astype(np.float32)/255;b=cv2.GaussianBlur(f[...,0]-f[...,2],(0,0),2.5);w=(cx-u0)*4;r=np.full_like(b,-9);r[150:260,w-60:w+60]=b[150:260,w-60:w+60];e=[]
    for _ in(0,1):
        y,x=np.unravel_index(np.argmax(r),r.shape);e.append([round(x/480,4),round(y/880,4),round(float(r[y,x]),2)]);r[y-40:y+40,max(0,x-24):x+24]=-9
    C.append(c);M.append((m*255).astype(np.uint8));E.append(sorted(e))
cv2.imwrite("comp/a/branco.jpg",np.hstack(C),[1,93]);cv2.imwrite("comp/a/branco-s.png",np.hstack(M));E[0][1]=[.595,.25,.3];E[5][0]=[.413,.252,.3];E=[[[float(k) for k in q] for q in e] for e in E];json.dump(E,open("mat/occhi-branco.json","w"));print(E)
v=np.hstack(C).astype(np.float32);m=np.hstack(M)[...,None]/255.;v=v*m+np.array([90,20,160])*(1-m)
for i,e in enumerate(E):
    for x,y,_ in e:cv2.circle(v,(int(x*480+i*480),int(y*880)),12,(0,255,255),2)
cv2.imwrite("mat/br.jpg",cv2.resize(v,None,fx=.55,fy=.55))
