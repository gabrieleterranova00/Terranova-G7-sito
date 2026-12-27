import cv2,numpy as np,sys,os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
q="0.6 1.6 2.6 3.4 4.2 5.2 6.6 7.6 8.4 9.2 9.6 10 10.6 12".split() if len(sys.argv)<5 else sys.argv[4].split(",")
n,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for t in q:
    i=cv2.imread(f"s/{n}-{t}.png"); i=cv2.resize(i,(w,int(w*i.shape[0]/i.shape[1])),interpolation=3); cv2.putText(i,t,(6,16),0,.45,(80,200,255),1); I.append(i)
while len(I)%c: I.append(I[0]*0)
cv2.imwrite(f"s-{n}.png",np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]))
