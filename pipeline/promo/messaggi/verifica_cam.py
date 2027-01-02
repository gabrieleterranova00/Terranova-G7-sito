from film import *
Y=[camera(i/30).yaw for i in range(int(DUR*30)+1)];d=np.diff(Y);print('gira solo a destra:',d.min()>=-1e-6,'max gradi/fot',d.max().round(1))
V=[veloce(i/30) for i in range(N)];print('fotogrammi con scia',sum(v>26 for v in V),'| px/fot max',round(max(V)),[round(i/30,1) for i in range(0,N) if V[i]>90][::4])
a,b=camera(0),camera(DUR);print('loop',np.abs(a.p-b.p).max().round(4),(b.yaw-a.yaw).round(3),a.pitch-b.pitch)
