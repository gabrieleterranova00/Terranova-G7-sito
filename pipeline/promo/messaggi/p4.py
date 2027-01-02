import sys,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor as E
def f(t):
    from sopra import fotogramma
    return cv2.resize(fotogramma(t),(300,533),interpolation=3)
if __name__=='__main__':
    import sopra;from sopra import *
    T=eval(sys.argv[2])
    with E(4) as e:r=list(e.map(f,T))
    for a,t in zip(r,T):cv2.putText(a,'%.2f'%t,(5,523),0,.6,(0,0,255),2)
    n=int(sys.argv[3]);cv2.imwrite(sys.argv[1],np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
