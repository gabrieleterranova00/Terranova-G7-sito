# ingrandimento x4 con realesr-general (srvgg.onnx), a tasselli: python sr.py ingresso uscita x0 y0 x1 y1
import sys,cv2,numpy as np,onnxruntime as ort
i,o=sys.argv[1:3]; a=cv2.imread(i); x0,y0,x1,y1=map(int,sys.argv[3:7]); a=a[y0:y1,x0:x1]
so=ort.SessionOptions(); so.intra_op_num_threads=2; s=ort.InferenceSession("/tmp/claude-0/s/968278816548/scratchpad/sr/srvgg.onnx",so); n=s.get_inputs()[0]; print(n.name,n.shape,n.type)
T,P=192,16; h,w=a.shape[:2]; b=cv2.copyMakeBorder(a,P,P+T,P,P+T,cv2.BORDER_REFLECT_101)[:,:,::-1].astype(np.float32)/255; out=np.zeros(((h+T)*4,(w+T)*4,3),np.float32)
for y in range(0,h,T):
    for x in range(0,w,T):
        t=b[y:y+T+2*P,x:x+T+2*P].transpose(2,0,1)[None]; r=s.run(None,{n.name:t})[0][0].transpose(1,2,0); out[y*4:(y+T)*4,x*4:(x+T)*4]=r[P*4:(P+T)*4,P*4:(P+T)*4]
r=(np.clip(out[:h*4,:w*4],0,1)*255)[:,:,::-1].astype(np.uint8); cv2.imwrite(o,r); print(o,r.shape)
