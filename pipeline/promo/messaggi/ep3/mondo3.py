# aggiunge al mondo degli episodi 1 e 2 la parete davanti del salone, il bastone della tenda e una cornice
import pickle,mondo as m,numpy as np
L=pickle.load(open('../ep2/mondo.pkl','rb'));m.rg=np.random.default_rng(31)
ver=(112,86,58)
m.quad('fro',(7,2.6,3.995),(-7,0,0),(0,-2.6,0),120,lambda h,w:m.parete(h,w,ver,120))
m.scatola('asta',(6.49,2.31,1.95),) if 0 else None
m.scatola('asta',(6.49,2.315,1.95,6.53,2.35,3.99),(60,110,140))
m.quad('inizio',(13.0,2.6,1.795),(-6,0,0),(0,-2.6,0),40,ver) if 0 else None
pickle.dump(L+[q.__dict__ for q in m.Q],open('mondo.pkl','wb'),4);print(len(L),len(m.Q))
