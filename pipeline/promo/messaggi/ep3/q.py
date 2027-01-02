import sys
from multiprocessing import Pool
def f(a):
    import cv2,time
    from sopra import fotogramma as quadro
    t,m=a;s=time.time()
    try:x=quadro(t)
    except Exception as e:
        import traceback;traceback.print_exc();import numpy as np;x=np.zeros((1920,1080,3),'u1')
    x=cv2.resize(x,(270,480),interpolation=cv2.INTER_AREA);cv2.putText(x,'%.2f'%t,(6,20),0,.6,(0,255,255),2);return x
if __name__=='__main__':
    import cv2,numpy as np
    T=eval(sys.argv[2]);n=int(sys.argv[3])
    with Pool(4) as p:R=p.map(f,[(t,0) for t in T],chunksize=1)
    while len(R)%n:R.append(np.zeros_like(R[0]))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+n]) for i in range(0,len(R),n)]))
