# scontorna la Verticale (foto in palestra) e rende netta la stampa: python verticale.py <foto> <uscita>
import cv2,numpy as np,sys
from scipy import ndimage as nd
a=cv2.imread(sys.argv[1]); L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
m=np.full(a.shape[:2],cv2.GC_BGD,"u1")
P=np.array([(378,72),(400,62),(630,62),(650,75),(800,135),(860,260),(905,375),(775,440),(755,430),(757,700),(765,960),(700,985),(300,985),(268,960),(285,700),(285,430),(262,440),(135,375),(180,260),(235,135)]); cv2.fillPoly(m,[P],cv2.GC_PR_FGD)
P2=np.array([(410,100),(620,100),(780,165),(850,350),(765,400),(725,380),(730,700),(740,930),(500,950),(300,930),(310,700),(315,380),(270,400),(180,350),(255,165)]); cv2.fillPoly(m,[P2],cv2.GC_FGD)
cv2.grabCut(a,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
g=(m==1)|(m==3); g=nd.binary_opening(nd.binary_fill_holes(g),iterations=3); l,n=nd.label(g); g=l==1+np.argmax(nd.sum(g,l,range(1,n+1)))
q=g.astype('u1'); cv2.fillPoly(q,[np.array([(325,50),(396,50),(396,84),(325,107)])],0); cv2.fillPoly(q,[np.array([(846,238),(862,272),(894,362),(846,362)])],1); g=q>0
cv2.imwrite(sys.argv[2],np.dstack([a,g.astype("u1")*255])); ys,xs=np.nonzero(g); print(xs.min(),xs.max(),ys.min(),ys.max())
v=(a*g[...,None]+np.array([200,120,40])*(~g[...,None])).astype("u1"); cv2.imwrite("t1.png",v)
