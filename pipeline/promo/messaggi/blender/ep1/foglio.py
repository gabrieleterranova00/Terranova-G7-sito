import sys,glob,cv2,numpy as np
F=sorted(glob.glob(sys.argv[1]+'/*.jpg'),key=lambda f:(f[-8:-4],f[-9]));n=int(sys.argv[2]);R=[]
for f in F:
    a=cv2.resize(cv2.imread(f),(216,384),interpolation=cv2.INTER_AREA);cv2.putText(a,'%s %.2f'%(f[-9],int(f[-8:-4])/30),(6,18),0,.5,(0,255,255),1);R.append(a)
while len(R)%n:R.append(R[0]*0)
cv2.imwrite('foglio.jpg',np.vstack([np.hstack(R[i:i+n]) for i in range(0,len(R),n)]))
