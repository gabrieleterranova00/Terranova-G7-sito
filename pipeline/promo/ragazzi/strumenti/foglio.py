import cv2,glob,re,sys,numpy as np
d,out,n,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); f=sorted(glob.glob(d+"/at-*.png"),key=lambda x:float(re.search(r"at-([\d.]+)s",x)[1])); h=w*16//9; im=[]
for x in f:
    a=cv2.resize(cv2.imread(x),(w,h),interpolation=cv2.INTER_AREA); cv2.putText(a,re.search(r"at-([\d.]+)s",x)[1],(5,18),0,.55,(0,0,255),2); im.append(a)
while len(im)%n: im.append(np.zeros((h,w,3),np.uint8))
cv2.imwrite(out,np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
