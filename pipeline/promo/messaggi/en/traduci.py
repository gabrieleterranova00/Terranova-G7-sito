import re,pickle,sys
def leggi(n,f):return open(f'ep{n}/{f}').read()
TUTTI=[("'sta scrivendo...'","'typing...'"),("••• ••• 2214","••• ••• 1014"),("'DAL FUTURO'","'FROM THE FUTURE'"),("'12 MESSAGGI'","'12 MESSAGES'")]
ORE=[(f"'22:{m}'",f"'10:{m} PM'") for m in(14,16,17,19,21)]
SOTTO='''def _gruppi():return monta.gruppi(VX,stacca=STACCA)
GR=[(g[0][2],[(a,b) for a,b,_ in g]) for g in _gruppi()+PRE]
GR.sort(key=lambda v:v[1][0][0])
def sottotitoli(sf,t):
    for i,(chi,g) in enumerate(GR):
        a,z=g[0][0]-.05,(GR[i+1][1][0][0]-.05 if i+1<len(GR) else DUR);z=min(z,g[-1][0]+1.5,LIM)
        if not a<=t<z:continue
        s=' '.join(x for _,x in g)
        if s.startswith(SALTA):return
        k=sf.getCanvas();F=fnt(64);R=[];cur=[]
        for T,x in g:
            if cur and F.measureText(' '.join(q for _,q in cur)+' '+x)>860:R.append(cur);cur=[]
            cur.append((T,x))
        R.append(cur);y=1478-(len(R)-1)*38
        for r in R:
            x=540-F.measureText(' '.join(q for _,q in r))/2
            for T,q in r:
                if t>=T-.05:
                    u=rush(T-.05,T+.12,t);p=P_(K(4,6,14),15);p.setAlphaf(u*.92);k.drawString(q,x,y+14*(1-u),F,p);p=P_(OROc if chi=='G' else skia.ColorWHITE);p.setAlphaf(u);k.drawString(q,x,y+14*(1-u),F,p)
                x+=F.measureText(q+' ')
            y+=78
        return
'''
CFG={1:dict(fine='def fotogramma',pre='[]',lim='DUR-.10',st=('open the door!','The dog was',"Don't look"),sa=('open the door!','The dog was',"Don't look",'at the window'),
 r=[("'DOMANI'","'TOMORROW'"),("anello(k,500,455,255,100","anello(k,500,455,300,104"),("'Apri la porta'","'Open the door'"),("90,620,760,250","90,620,800,250"),("'Ha sbagliato\\nil cane.'","'The dog\\nwas wrong.'"),("'Non guardare\\nla finestra.'","'Don\\'t look\\nat the window.'"),("('APRI',.50","('OPEN',.50"),("('LA PORTA',.50","('THE DOOR',.43"),("'IO',1.05,2.2,1.45","'ME',1.0,2.2,.72"),("tx='22:14'","tx='10:14'"),("'QUALCUNO'","'SOMEONE'"),("'APRO',100,'MI PIACE'","'OPEN IT',88,'LIKE'"),("'NON APRO',70,'COMMENTA'","'DON\\'T OPEN',58,'COMMENT'"),("'PARTE 2'","'PART 2'"),("'nel mio profilo'","'on my profile'"),("'IO',175-f.measureText('IO')/2","'ME',175-f.measureText('ME')/2"),("'CHI MI SCRIVE'","'WHO\\'S TEXTING ME'"),("'EPISODIO 1'","'EPISODE 1'")]),
2:dict(fine='def fotogramma',pre='[]',lim='DUR-.10',st=('They start','in my house',"Don't trust"),sa=('They start','in my house',"Don't trust"),
 r=[("'Ha sbagliato\\nil cane.'","'The dog\\nwas wrong.'"),("'Non guardare\\nla finestra.'","'Don\\'t look\\nat the window.'"),("'Non fidarti\\ndi lui.'","'Don\\'t\\ntrust him.'"),("'PARTONO'","'THEY START'"),("'DA CASA MIA!'","'IN MY HOUSE!'"),("'IO',1.15,4.75,1.55","'ME',1.1,4.75,.98"),("'CHI?',1.05,15.6,-.42","'WHO?',.90,15.5,-.58"),("'METTI MI PIACE'","'HIT LIKE'"),("'per la '","'for '"),("'PARTE 3'","'PART 3'"),("'EPISODIO 2'","'EPISODE 2'")]),
3:dict(fine='\n# =============== la foto',pre='PROE',lim='tPp+1.95',st=("They're still",'Behind the','The curtain'),sa=("They're still",'Behind the'),
 r=[("'Non guardare\\nla finestra.'","'Don\\'t look\\nat the window.'"),("'Non fidarti\\ndi lui.'","'Don\\'t\\ntrust him.'"),("'È ancora\\nin casa.'","'They\\'re still\\nin the house.'"),("'PARTE 4'","'PART 4'"),("('SCOPRO','CHI È'),'MI PIACE'","('SEE WHO','IT IS'),'LIKE'"),("('SCAPPO',),'COMMENTA'","('RUN',),'COMMENT'"),("fnt(84 if i==0 else 92)","fnt(74 if i==0 else 92)"),("'MIA SORELLA È CHIUSA'","'MY SISTER IS TRAPPED'"),("'IN CASA CON QUALCUNO'","'INSIDE WITH SOMEONE'"),("('DIETRO',.50","('BEHIND',.50"),("('LA TENDA',.50","('THE CURTAIN',.385"),("'CORRIDOIO',.86,(12.45,.05,1.42)","'HALLWAY',.86,(12.05,.05,1.42)"),("'CAMERA',.66","'BEDROOM',.49"),("'SALONE',.86,(3.55,.05,3.78)","'LIVING ROOM',.50,(3.35,.05,3.72)"),("'EPISODIO 3'","'EPISODE 3'")])}
for n,C in CFG.items():
    s=leggi(n,'sopra.py');i=s.index('def _gruppi():');j=s.index(C['fine'],i)
    s=s[:i]+f"from tempi import VE as VX,monta{',PROE' if n==3 else ''}\nSTACCA,SALTA,PRE,LIM={C['st']!r},{C['sa']!r},{C['pre']},{C['lim']}\n"+SOTTO+s[j:]
    for a,b in TUTTI[:2]+TUTTI[2:]+C['r']:
        if a not in s:print('MANCA',n,a)
        s=s.replace(a,b)
    for a,b in ORE:s=s.replace(a,b)
    s=s.replace("drawString('10:14 PM',88,72","drawString('10:14',88,72")      # barra di stato
    a="f=fnt(92);yy=y+118";assert a in s;s=s.replace(a,"f=fnt(92);f=fnt(92*min(1,(w-96)/max(f.measureText(r) for r in txt.split('\\n'))));yy=y+118")
    open(f'en{n}/sopra.py','w').write(s)
    L=pickle.load(open(f'ep{n}/mondo.pkl','rb'));sys.path.insert(0,f'ep{n}')
    import os,skia,numpy as np
    m=open(f'ep{n}/mondo.py').read().replace("'GENNAIO'","'JANUARY'");open(f'en{n}/mondo.py','w').write(m)
    q=[q for q in L if q['n']=='cal'][0];g={'skia':skia,'np':np};exec('import numpy as np,skia\nfrom math import *\nrg=np.random.default_rng(5)\nFN=lambda z,w=900:skia.Font(skia.Typeface.MakeFromFile("ep1/m%d.ttf"%w),z)\n'+m[m.index('def testo('):m.index('FN=lambda')]+m[m.index('def cal('):m.index('def oro(')],g)
    v=g['testo'](q['h'],q['w'],g['cal'],(232,228,216));old=q['a'];print(n,'calendario',old.dtype,old.min(),old.max(),v.min(),v.max(),'scala',float(np.median(old))/float(np.median(v)))
    k_=float(np.median(old))/float(np.median(v));q['a']=(v*k_).astype(old.dtype);pickle.dump(L,open(f'en{n}/mondo.pkl','wb'),4)
    u=leggi(n,'suono.py')
    if n==2:
        a=u.index("for p_,g_ in(('Preme'");b=u.index('\n',a);u=u[:a]+u[b+1:]
    if n==3:
        a=u.index("for v_ in VO:          #");b=u.index("vo=voce(L)*.135");u=u[:a]+u[b:]
        a=u.index("U_,S_=np.zeros");b=u.index("\ngr=lambda",a);u=u[:a]+"""U_,S_=np.zeros(N+R),np.zeros(N+R)
for d_,a_,b_ in((0,.94,1.50),(.60,1.79,2.82),(1.66,3.27,4.50)):x=carica('../en/UL.wav',a_,b_);i=int((tU0-.03+d_)*R);U_[i:i+len(x)]+=x
for d_,a_,b_ in((0,.86,1.36),(.50,1.98,3.36)):x=carica('../en/UG.wav',a_,b_);i=int((tS0-.02+d_)*R);S_[i:i+len(x)]+=x"""+u[b:]
        u=u.replace("for v_ in VO:a,b=v_[0]","from tempi import VE\nfor v_ in VE:a,b=v_[0]")
    open(f'en{n}/suono.py','w').write(u)
