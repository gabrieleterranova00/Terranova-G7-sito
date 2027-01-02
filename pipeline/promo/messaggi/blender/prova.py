import sys;sys.path.insert(0,'/tmp/claude-0/s/595573486360/scratchpad/blend')
import casa;casa.pulisci()
from casa import *;casa.S=bpy.context.scene;S=bpy.context.scene
import gente;gente.S=S;gente.casa=casa
from gente import *
import time
def motore(w,h,sp,th):
    S.render.engine='CYCLES';c=S.cycles;c.samples=sp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.max_bounces=5;c.diffuse_bounces=3;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
    S.render.resolution_x,S.render.resolution_y=w,h;S.render.threads_mode='FIXED';S.render.threads=th;S.render.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25
def camera(x,y,z,yaw,pitch,roll,f):
    o=S.camera
    if not o:
        d=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',d);S.collection.objects.link(o);S.camera=o;d.sensor_fit='VERTICAL';d.sensor_height=24;d.clip_start=.02;d.dof.use_dof=True;d.dof.aperture_fstop=1.6
    o.data.dof.aperture_fstop=2.2;o.data.lens=f/1920*24;o.location=B(x,y,z);o.rotation_euler=(radians(90-pitch),radians(roll),-radians(yaw));return o
def scena():
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.035,.06,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
    G={}
    G['porta']=pianerottolo();G['porta'].location=B(12.93,0,.45);G['porta'].rotation_euler=(0,0,radians(-98))
    lu=palla('plafo',.17,mat('plaf',(255,240,206),.5,emi=7));lu.scale=(1,1,.35);lu.location=B(15.0,2.58,.9);G['lam']=luce('pl','AREA',B(15.0,2.50,.9),62,(1,.90,.72),.5,B(15.0,0,.9))
    G['rim']=luce('rim','AREA',B(13.35,2.3,2.3),22,(.55,.75,1),.5,B(14.9,1.2,.9))
    lc=cono('paral',.15,.10,.22,mat('paralume',(255,176,90),.6,emi=3.2));lc.location=B(9.0,1.25,.36);tubo('stelo',[B(9.0,0,.36),B(9.0,.6,.36),B(9.0,1.2,.36)],.014,mat('nero',(14,12,16),.12));cono('base',.13,.11,.03,mat('nero',(14,12,16),.12),sm=.01).location=B(9.0,.015,.36);G['casa']=luce('lc','POINT',B(9.0,1.3,.6),55,(1,.62,.30),.12);G['blu']=luce('lb','AREA',B(11.6,2.4,.9),7,(.30,.48,1),.8,B(11.6,0,.9))
    G['fr']=luce('fr','AREA',B(16.7,1.9,1.7),9,(.78,.90,1),1.2,B(14.8,1.1,.9))
    G['g']=guinz(mat('rosso',(214,26,38),.35,coat=.5),mat('acciaio',(210,212,218),.2,met=1))
    G['l']=Luca();G['o']=Otto();return G
def ease(a,b,t):
    u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)
def mix(a,b,u):return a+(b-a)*u
def prepara(G):
    R=mat('rosso',(214,26,38),.35,coat=.5);P=[]
    for i in range(26):
        a=i*pi/4;P.append(Ve((.055*sin(a)+.012*cos(i),.006*i/5-.015,-.20+.17*cos(a))))
    G['m']=tubo('inmano',P+[Ve((.03,0,-.40)),Ve((.05,.01,-.52))],.0115,R);G['m'].parent=G['l'].r
DURA=3.2
def quadro(G,t):
    """0-1,55 cammina; 1,55-2,0 si china e prende; 2,0-2,45 si rialza; poi guarda il guinzaglio e noi"""
    u=min(1,max(0,t/1.55));u=u+.10*sin(pi*u)*(1-u);x=mix(13.05,14.70,u);z=mix(.90,1.20,ease(.45,1.5,t));ca=1-ease(1.35,1.6,t);fase=t*2*pi/.78
    giu=ease(1.5,1.9,t)*(1-ease(2.02,2.48,t));pre=t>1.97;L=G['l']
    # mano: pende, scende al guinzaglio, lo solleva davanti al petto
    rip=Ve((.06+.14*sin(fase)*ca,.25,.66+.02*sin(t*3)));giu_=Ve((.34,.20,.085));su=Ve((.27,.17,.80));m=rip.lerp(giu_,ease(1.5,1.92,t)) if t<1.97 else giu_.lerp(su,ease(2.0,2.55,t))
    L.posa(x,z,fase*ca if ca>.02 else 0,giu,tuple(m),0,.34*giu+.05*ca,.10*ease(2.2,2.5,t)*(1-ease(2.75,3.0,t)));L.testa.rotation_euler[1]+=.20*ease(.9,1.4,t)*(1-ease(2.1,2.5,t))+.16*ease(2.3,2.6,t)*(1-ease(2.75,3.05,t))
    for o in G['g']:o.hide_render=pre
    G['m'].hide_render=not pre;G['m'].location=m;G['m'].rotation_euler=(.10*sin(t*8)*exp(-max(0,t-2.4)*1.5),.10*sin(t*7+1)*exp(-max(0,t-2.4)*1.5),.5)
    G['o'].posa(13.98,.36,.05,t,mix(.5,-.15,ease(.1,1.5,t))+.0);G['o'].testa.rotation_euler[1]-=.15*(1-giu)
    c=camera(mix(16.80,16.52,ease(0,DURA,t)),mix(1.06,1.20,ease(0,2,t)),.93,mix(270.6,272,t/DURA),mix(10,5,ease(0,1.9,t))+3*giu,0,mix(1120,1240,t/DURA));c.data.dof.focus_distance=max(.5,c.location.x-x-.1)
if __name__=='__main__':
    G=scena();prepara(G);D='/tmp/claude-0/s/595573486360/scratchpad/blend/'
    if sys.argv[1]=='foto':
        motore(360,640,14,4)
        for i,t in enumerate([float(v) for v in sys.argv[2].split(',')]):quadro(G,t);S.render.filepath=D+'f%d.png'%i;bpy.ops.render.render(write_still=True)
    else:
        motore(720,1280,26,4);os.makedirs(D+'cl',exist_ok=True);n=int(DURA*15)
        for i in range(n):
            t0=time.time();f=D+'cl/%03d.png'%i
            if os.path.exists(f):continue
            quadro(G,i/15);S.render.filepath=f;bpy.ops.render.render(write_still=True);print('QUADRO',i,n,round(time.time()-t0,1),flush=True)
