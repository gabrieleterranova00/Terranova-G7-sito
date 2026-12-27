import json,sys,numpy as np
d=json.load(open(sys.argv[1])); P=d["P"]; T=np.array(d["T"]); ip=np.array([i/10 for i,q in enumerate(P) if q]); C=np.array([q for q in P if q])
f=np.where((T>=6.3)&(T<=155.8))[0]; Q=np.array([np.interp(T[f],ip,C[:,k]) for k in range(7)]).T; D=Q[:,3:6]-Q[:,:3]
yaw=np.degrees(np.arctan2(D[:,0],-D[:,2])); pit=np.degrees(np.arctan2(D[:,1],np.hypot(D[:,0],D[:,2]))); v=np.linalg.norm(np.diff(Q[:,:3],axis=0),axis=1)*30; wy=np.diff(yaw)*30; wp=np.diff(pit)*30; fv=np.diff(Q[:,6])*30
print("max vel %.1f  max rot %.0f  max rot vert %.0f  max zoom %.0f  max acc %.1f  max acc rot %.0f"%(v.max(),np.abs(wy).max(),np.abs(wp).max(),np.abs(fv).max(),np.abs(np.diff(v)*30).max(),np.abs(np.diff(wy)*30).max()))
if len(sys.argv)>2:
    for k in range(0,len(v),int(sys.argv[2])): print(f"{f[k]/30:5.1f} p{T[f[k]]:5.1f} v{v[k]:5.2f} yaw{yaw[k]:6.1f} w{wy[k]:6.1f} pit{pit[k]:5.1f} fov{Q[k,6]:5.1f} x{Q[k,0]:5.2f} z{Q[k,2]:6.2f}")
