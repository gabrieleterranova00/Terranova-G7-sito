from casa import *
def mix_(a,b,u):return a+(b-a)*u
def mat_viso(n,col):
    """pelle con guance e naso arrossati"""
    m=bpy.data.materials.get(n)
    if m:return m
    m=mat(n,col,.46,.04,120,sss=.35);t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;tc=t.nodes.new('ShaderNodeTexCoord');src=b.inputs['Base Color'].links[0].from_socket;c=tuple((v/255)**2.2 for v in col);ro=(c[0]*1.0,c[1]*.50,c[2]*.46,1)
    for p,r0,f in(((.165,.125,-.060),.095,.62),((.165,-.125,-.060),.095,.62),((.215,0,-.03),.060,.55),((0,.215,-.01),.07,.45),((0,-.215,-.01),.07,.45)):
        d=t.nodes.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=p;L(tc.outputs['Object'],d.inputs[0]);g=t.nodes.new('ShaderNodeMapRange');g.interpolation_type='SMOOTHSTEP';g.inputs['From Min'].default_value=0;g.inputs['From Max'].default_value=r0;g.inputs['To Min'].default_value=f;g.inputs['To Max'].default_value=0;L(d.outputs['Value'],g.inputs['Value'])
        mx=t.nodes.new('ShaderNodeMixRGB');L(g.outputs[0],mx.inputs['Fac']);L(src,mx.inputs['Color1']);mx.inputs['Color2'].default_value=ro;src=mx.outputs['Color']
    L(src,b.inputs['Base Color']);return m
def mat_capelli(n,col):
    """ciocche con le striature dei capelli"""
    m=bpy.data.materials.get(n)
    if m:return m
    m=mat(n,col,.56);t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,26,1);no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;no.inputs['Detail'].default_value=3;L(tc.outputs['UV'],mp.inputs[0]);L(mp.outputs[0],no.inputs['Vector'])
    bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.75;bu.inputs['Distance'].default_value=.008;L(no.outputs['Fac'],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);r=t.nodes.new('ShaderNodeValToRGB');c=[(v/255)**2.2 for v in col];r.color_ramp.elements[0].position=.34;r.color_ramp.elements[0].color=(*[v*.42 for v in c],1);r.color_ramp.elements[1].position=.66;r.color_ramp.elements[1].color=(*[min(1,v*1.7) for v in c],1);L(no.outputs['Fac'],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);return m
def pelo(o,lun=.030,n=700,figli=16,verso=(-.35,0,-.75),spess=.0016,ciuffo=.25,disord=.006):
    """pelliccia vera, pettinata"""
    if o.type=='CURVE':
        dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));q=bpy.data.objects.new(o.name+'m',me);S.collection.objects.link(q);q.parent=o.parent;q.matrix_local=o.matrix_local.copy();bpy.data.objects.remove(o);o=q
    k=Ve(o.scale);o.data.transform(__import__('mathutils').Matrix.Diagonal((*k,1)));o.scale=(1,1,1)
    m=o.modifiers.new('pelo','PARTICLE_SYSTEM');p=m.particle_system.settings;p.type='HAIR';p.count=n;p.use_advanced_hair=True;p.hair_step=3;p.hair_length=lun;p.normal_factor=.62*lun/4;p.factor_random=.16*lun/4;p.object_align_factor=[v*lun/4 for v in verso];p.child_type='INTERPOLATED';p.child_percent=2;p.rendered_child_count=figli;p.roughness_2=disord;p.roughness_endpoint=.008;p.clump_factor=ciuffo;p.root_radius=1.;p.tip_radius=.15;p.radius_scale=spess;p.material=1;p.render_step=3;p.display_step=2;return o
def P2(o,p):o.location=p
class Bocca:
    """bocca vera: taglio nel viso, labbra, denti, lingua. posa(apertura 0..1, larghezza -1..1, angoli -1 triste..1 sorriso)"""
    def __init__(s,p,cranio,nome,pelle):
        from mathutils.bvhtree import BVHTree
        s.cr=cranio;q=cranio.scale;s.bvh=BVHTree.FromPolygons([Ve((v.co.x*q[0],v.co.y*q[1],v.co.z*q[2])) for v in cranio.data.vertices],[tuple(f.vertices) for f in cranio.data.polygons])
        LB=mat('labbra'+nome,tuple(int(a*b) for a,b in zip(pelle,(.80,.60,.57) if nome!='giulia' else (.80,.42,.42))) if nome!='sagoma' else pelle,.36,sss=.3);IN=mat('boccadentro',(64,14,18),.55);RG=mat('riga',(70,24,22),.6)
        # stampo che scava il viso
        s.n=36;me=bpy.data.meshes.new('stampo');n=s.n;F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)];me.from_pydata([(.1+.001*(i//n),.001*cos(2*pi*(i%n)/n),.001*sin(2*pi*(i%n)/n)) for i in range(2*n)],[],F);me.materials.append(IN);s.st=bpy.data.objects.new('stampo',me);S.collection.objects.link(s.st);s.st.parent=p.testa;s.st.hide_render=True;s.st.display_type='WIRE';s.st['stampo']=1
        m=cranio.modifiers.new('bocca','BOOLEAN');m.operation='DIFFERENCE';m.object=s.st;m.solver='EXACT';m.material_mode='TRANSFER';s.mod=m
        V=[Ve((.19,y,-.11)) for y in np.linspace(-.05,.05,9)]
        s.su=tubo('labsu',V,.0052,LB);s.gi=tubo('labgiu',V,.0070,LB);s.ri=tubo('riga',V,.0026,RG)
        for k,o in enumerate((s.su,s.gi,s.ri)):
            o.parent=p.testa;o.data.resolution_u=6
            for j,g in enumerate(o.data.splines[0].bezier_points):u=abs(j-4)/4;g.radius=(1.05-.62*u**2.2) if k<2 else 1-.5*u**3
        DE=mat('denti',(246,242,230),.3);s.de=[]
        for v in(1,):
            for j in range(-4,4):
                o=cono('d',.0066,.0061,.024,DE,14,.003);o.scale=(.55,1,1);o.parent=p.testa;s.de.append((o,v,(j+.5)*.0118))
        s.li=palla('lingua',.030,mat('linguap',(196,82,88),.38,sss=.3));s.li.parent=p.testa
    def sup(s,y,z):
        h=s.bvh.ray_cast(Ve((.6,y,z)),Ve((-1,0,0)))[0];return h.x if h else .18
    def posa(s,ap,la,ang):
        w=.053*(1+.26*la)*(1+.05*ap);h=.070*ap;zc=-.110;tondo=max(0,-la)
        def bordo(u):
            k=max(0,1-u*u);f=mix_(k**.62,k**.5,tondo);arco=-.013*ang*k*(1-.75*min(1,ap*1.4));return zc+.006*ang+arco+.30*h*f,zc+.006*ang+arco-.70*h*f
        U=[-cos(pi*j/8) for j in range(9)];A=[];B_=[];C=[]
        for u in U:
            a,b=bordo(u);k=1-u*u;y=w*u;cup=.0016*(1-min(1,abs(abs(u)-.33)/.33))*(1-tondo);g=.0030*k;av=.0016+.004*tondo*min(1,ap*2)
            A.append(Ve((s.sup(y,a+g)+av-.0010,y,a+g+cup)));B_.append(Ve((s.sup(y,b-g)+av+.0006*k,y,b-g*1.35)));C.append(Ve((s.sup(y,(a+b)/2)+.0058,y*.97,(a+b)/2)))
        piega(s.su,A);piega(s.gi,B_);piega(s.ri,C);ch=ap<.05;via=s.su.hide_render;s.ri.hide_render=via or not ch;s.mod.show_render=s.mod.show_viewport=not ch
        for o in[s.li]+[d[0] for d in s.de]:o.hide_render=ch or via
        if ch:return
        n=s.n
        for i in range(n):
            a_=2*pi*(i+.5)/n;u=cos(a_)*.985;a,b=bordo(u);z=a if sin(a_)>0 else b;y=w*u;x=s.sup(y,z);s.st.data.vertices[i].co=(x-.075,y*.96,z);s.st.data.vertices[n+i].co=(x+.05,y,z)
        s.st.data.update();a,b=bordo(0)
        for o,v,y in s.de:
            x=s.sup(y,a if v>0 else b)-.0150-1.2*y*y;o.location=(x,y,a-.0005-.0035*min(1,ap*1.6)+.05*abs(y) );o.hide_render=via or abs(y)>w*.86 or ap<.10
        s.li.scale=(.95,min(1.0,w/.040),.42+.18*ap);s.li.location=(s.sup(0,b)-.036,0,b-.002+.006*max(0,la))
class Persona:
    def __init__(s,nome='luca',pelle=(238,186,156),cap=(86,54,36),maglia=(54,92,190),pant=(72,102,150),riv=(118,146,188),scarpe=(190,44,44),stile='ciuffi',maniche=False,barba=False,occhiali=False,gonna=False):
        s.nome=nome;s.maniche=maniche;s.gonna=gonna;W=mat('pelle'+nome,pelle,.46,.04,120,sss=.35);WV=mat_viso('viso'+nome,pelle) if nome!='sagoma' else W;N=mat_capelli('cap'+nome,cap);BLU=mat('tsh'+nome,maglia,.8,.35,220);s.E=mat('nero',(14,12,16),.12,coat=1);OC=mat('occhio',(250,250,250),.08,coat=1);J=mat('je'+nome,pant,.9,.7,240);JC=mat('jc'+nome,riv,.9,.7,240);CI=mat('cintura',(74,44,28),.45,.2,90);SC=mat('sc'+nome,scarpe,.5,.1,120);SU=mat('suola',(236,232,222),.6)
        s.r=bpy.data.objects.new(nome,None);S.collection.objects.link(s.r);A=[]
        # guarda verso +x del mondo (Blender +X); alto circa 1,72
        s.testa=bpy.data.objects.new('testa',None);S.collection.objects.link(s.testa);s.testa.parent=s.r
        t=palla('cranio',.215,WV,64);t.scale=(.94,1,1.02);t.parent=s.testa
        for v in t.data.vertices:          # guance piene, mento piu' stretto
            h=-v.co.z/.215
            if h>0:v.co.y*=1+.06*sin(pi*min(1,h*1.5))-.20*h*h;v.co.x*=1-.05*h*h;v.co.z*=1+.10*h
            else:v.co.y*=1-.05*h*h;v.co.z*=1+.02*-h
        s.pup=[];s.pal=[];s.cig=[]
        for lato in(-1,1):
            o=tubo('or2',[Ve((.006+.020*cos(a),lato*(.236+.004*sin(a)),-.016+.034*sin(a))) for a in np.linspace(-1.9,1.9,7)],.0065,WV);o.parent=s.testa;o=palla('or',.046,WV);o.scale=(.60,.38,1.05);o.rotation_euler=(0,0,lato*.25);o.location=(0,lato*.218,-.016);o.parent=s.testa
            w=palla('bianco',.060,OC);w.scale=(.42,.98,1.12);w.location=(.178,lato*.076,.012);w.parent=s.testa
            IR=mat('iride',(112,62,30),.12,coat=1);ir=palla('iri',.034,IR);ir.scale=(.42,1,1);ir.parent=s.testa;s.pup.append((ir,lato,(.1985,0,.006)));p=palla('pup',.0195,s.E);p.scale=(.42,1,1);p.parent=s.testa;s.pup.append((p,lato,(.2075,0,.006)));cg=tubo('palp',[Ve((.186,lato*.022,.040)),Ve((.198,lato*.050,.072)),Ve((.190,lato*.100,.072)),Ve((.162,lato*.136,.036))],.0075,mat('bordo'+nome,tuple(int(v*.62) for v in pelle),.5));g=cg.data.splines[0].bezier_points;g[0].radius=.4;g[3].radius=.5;cg.parent=s.testa;pa=palla('palpebra',.0635,W);pa.scale=(.43,.92,1.16);pa.location=(.1785,lato*.076,.012);pa.parent=s.testa;bo=pa.modifiers.new('b','BOOLEAN') if 0 else None;s.pal.append(pa)
            l=palla('luce',.008,mat('puntino',(255,255,255),.1,emi=3));l.location=(.215,lato*.071+.009,.02);l.parent=s.testa;s.pup.append((l,lato,(.2165,.010,.019)))
            b=tubo('ciglio',[Ve((.197,lato*.040,.117)),Ve((.186,lato*.080,.103)),Ve((.165,lato*.118,.073))],.0150,mat('ciglia'+nome,tuple(int(v*.72) for v in cap),.6));q=b.data.splines[0].bezier_points;q[0].radius=1.1;q[2].radius=.45;b.parent=s.testa;s.cig.append(b)
        na=palla('nasino',.026,mat('naso'+nome,tuple(int(a*b) for a,b in zip(pelle,(1,.84,.82))) if nome!='sagoma' else pelle,.42,sss=.35));na.scale=(.95,1.05,.88);na.location=(.212,0,-.035);na.parent=s.testa
        s.bocca=Bocca(s,t,nome,pelle)
        # capelli: calotta piena fino alla nuca + ciocche morbide spettinate
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=220,v_segments=110,radius=.232);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<.075+.07*max(0,v.co.x/.232)-.22*max(0,-v.co.x/.232)],context='VERTS');me=bpy.data.meshes.new('cap');bm.to_mesh(me);bm.free();c=ogg('cap',me,N,True);c.scale=(.97,1.03,1.05);c.location=(-.006,0,.004);c.parent=s.testa;so=c.modifiers.new('s','SOLIDIFY');so.thickness=.03 if nome=='sagoma' else .012;so.offset=1
        if stile=='ciuffi':c.hide_render=True;c.scale=(.01,.01,.01)
        if stile=='corti':c.hide_render=True;c.scale=(.01,.01,.01)
        if stile=='ciuffi':      # taglio vero: ciocche curve che partono dalla riga e si spettinano in avanti
            rr=np.random.default_rng(12);n=330;ga=pi*(3-sqrt(5));k=0
            for i in range(n):
                z=1-2*(i+.5)/n;q=sqrt(1-z*z);no=Ve((q*cos(i*ga),q*sin(i*ga),z));x,y=no.x,no.y
                lim=.50+.06*cos(y*7) if x>.42 else mix_(.50,-.02,min(1,(.42-x)/.42)) if x>0 else mix_(-.02,-.62,min(1,-x/.7))
                if z<lim:continue
                P=Ve((no.x*.212-.004,no.y*.222,no.z*.226));su=max(0,z);av=max(0,x)
                tg=Ve((.55*av+.10,.30*y+.20,.75*su+.12)) if z>.25 else Ve((-.45,.05*y,-.95))
                d=(no*(.62 if z>.25 else .10)+tg+Ve(rr.normal(size=3)*(.13 if z>.25 else .10))).normalized();lu=(.095+.060*su*(.6+.6*av))*rr.uniform(.80,1.22) if z>.25 else .100*rr.uniform(.8,1.2)
                cu=Ve((.55,.25,-.30)) if z>.25 and x>.25 else Ve((.10,.25*copysign(1,y),.05)) if z>.25 else no*-.42
                P1=P+d*lu*.5+no*.012;P2=P+d*lu+cu*lu*.42
                o=tubo('ciocca',[P-no*.012,P1,P2],.030 if z>.25 else .021,N);o.data.bevel_resolution=4;o.data.resolution_u=8;g=o.data.splines[0].bezier_points;g[0].radius=.95;g[1].radius=.80;g[2].radius=.05;o.parent=s.testa;k+=1
        if stile=='lunghi':      # capelli lunghi e lisci, con la riga in mezzo
            rr=np.random.default_rng(7)
            for i in range(34):
                an=-2.25+4.5*i/33;cx,cy=-cos(an),sin(an);x0,y0=cx*.10,cy*.10;ra=.232+.012*rr.normal()
                pp=[Ve((x0,y0,.222)),Ve((cx*ra*.86,cy*ra*.95,.12)),Ve((cx*ra*1.0,cy*ra*1.06,-.06)),Ve((cx*ra*.86-.02,cy*ra*.98,-.26)),Ve((cx*ra*.72-.03,cy*ra*.86,-.44+.03*rr.normal()))]
                o=tubo('ciocca',pp,.036,N);q=o.data.splines[0].bezier_points;q[0].radius=.8;q[3].radius=.8;q[4].radius=.25;o.parent=s.testa
            for l in(-1,1):
                for j in range(4):o=tubo('frangia',[Ve((.05,l*.01,.232)),Ve((.150,l*(.045+.035*j),.175-.012*j)),Ve((.178-.02*j,l*(.085+.040*j),.085-.035*j)),Ve((.135-.03*j,l*(.165+.018*j),-.02-.05*j))],.024,N);o.data.splines[0].bezier_points[3].radius=.3;o.parent=s.testa
        if stile=='corti':      # corti e grigi, pettinati all'indietro
            rr=np.random.default_rng(5);n=420;ga=pi*(3-sqrt(5))
            for i in range(n):
                z=1-2*(i+.5)/n;q=sqrt(1-z*z);no=Ve((q*cos(i*ga),q*sin(i*ga),z));x,y=no.x,no.y
                lim=.60+.10*abs(y) if x>.35 else mix_(.55,.05,min(1,(.35-x)/.40)) if x>-.05 else mix_(.05,-.60,min(1,(-.05-x)/.6))
                if z<lim:continue
                P=Ve((no.x*.208-.004,no.y*.219,no.z*.224));tg=Ve((-1,.10*y,.25)) if z>.3 else Ve((-.45,0,-.9));tg=(tg-no*tg.dot(no)).normalized();d=(tg+no*.30+Ve(rr.normal(size=3)*.10)).normalized();lu=.080*rr.uniform(.8,1.2)
                o=tubo('ciocca',[P-no*.010,P+d*lu*.5,P+d*lu-no*.022],.021,N);o.data.bevel_resolution=3;o.data.resolution_u=6;g=o.data.splines[0].bezier_points;g[0].radius=.95;g[1].radius=.85;g[2].radius=.08;o.parent=s.testa
        if barba:
            bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=220,v_segments=110,radius=.226);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>-.055-.05*max(0,v.co.x/.226)+.06*abs(v.co.y)/.226+.006*sin(v.co.y*210)*sin(v.co.y*77) or v.co.x<-.05],context='VERTS');me=bpy.data.meshes.new('barba');bm.to_mesh(me);bm.free();o=ogg('barba',me,N,True);o.scale=(.97,1.0,1.06);o.parent=s.testa;so=o.modifiers.new('s','SOLIDIFY');so.thickness=.025 if nome=='sagoma' else .006;so.offset=1
            if nome!='sagoma':pelo(o,.045,1100,16,(.10,0,-.70),.0034,.7,.018)
        if occhiali:
            LE=mat('montatura',(18,18,22),.25,coat=1);s.lenti=mat('lenti'+nome,(150,205,230),.08,emi=.01);s.lenti.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.22
            for l in(-1,1):
                o=palla('lente',.07,s.lenti);o.scale=(.10,1.12,.86);o.location=(.232,l*.080,.010);o.parent=s.testa
                o=tubo('mont',[Ve((.236,l*.080+.082*copysign(abs(cos(a))**.6,cos(a)),.010+.064*copysign(abs(sin(a))**.6,sin(a)))) for a in np.linspace(0,2*pi,17)[:-1]],.0085,LE,True);o.parent=s.testa;o=tubo('asta',[Ve((.228,l*.160,.02)),Ve((.12,l*.212,.02)),Ve((0,l*.222,.01))],.007,LE);o.parent=s.testa
            o=tubo('ponte',[Ve((.238,-.012,.02)),Ve((.243,0,.026)),Ve((.238,.012,.02))],.008,LE);o.parent=s.testa
        s.collo=tubo('collo',[Ve((0,0,1.20)),Ve((0,0,1.28)),Ve((0,0,1.36))],.036,W);s.collo.parent=s.r
        s.busto=bpy.data.objects.new('busto',None);S.collection.objects.link(s.busto);s.busto.parent=s.r
        bm=bmesh.new();V=[];sez=((.012,.172,.126),(.035,.174,.128),(.22,.158,.112),(.36,.168,.110),(.43,.160,.098),(.47,.115,.078),(.485,.055,.055)) if nome!='luca' else ((-.062,.182,.136),(-.050,.186,.139),(.03,.178,.130),(.14,.164,.118),(.25,.166,.118),(.34,.180,.118),(.405,.182,.106),(.445,.150,.090),(.472,.100,.072),(.487,.058,.058));K=40
        for z,ry,rx in sez:V.append([bm.verts.new((rx*cos(2*pi*i/K),ry*copysign(abs(sin(2*pi*i/K))**.85,sin(2*pi*i/K)),z)) for i in range(K)])
        for a,b in zip(V,V[1:]):
            for i in range(K):bm.faces.new((a[i],a[(i+1)%K],b[(i+1)%K],b[i]))
        me=bpy.data.meshes.new('maglia');bm.to_mesh(me);bm.free();m=ogg('maglia',me,BLU,True);m.parent=s.busto
        if nome=='luca':
            ol=tubo('orlo',[Ve((.1385*cos(a),.1855*copysign(abs(sin(a))**.9,sin(a)),-.055)) for a in np.linspace(0,2*pi,25)[:-1]],.0055,BLU,True);ol.parent=s.busto
            for v in me.vertices:      # pieghe morbide della stoffa
                a=atan2(v.co.y,v.co.x);f=max(0,1-abs(v.co.z-.06)/.20);v.co*=1;k_=1+.022*f*sin(5*a+9*v.co.z)+.016*max(0,1-abs(v.co.z-.34)/.10)*sin(7*a+2);v.co.x*=k_;v.co.y*=k_
        bac=palla('bacino',.165,J);bac.scale=(.76,1.04,.66);bac.location=(0,0,-.005);bac.parent=s.busto
        ce=tubo('cinta',[Ve((.126*cos(a),.168*sin(a),-.008)) for a in np.linspace(0,2*pi,17)[:-1]],.016,CI,True);ce.parent=s.busto;fb=scat('fibbia',-.006,-.02,-.026,.006,.02,.026,mat('ottone',(190,160,100),.25,met=1),.004);fb.location=(.143,0,-.008);fb.parent=s.busto
        if nome=='luca':ce.scale=fb.scale=(.5,.5,.5);fb.location=(0,0,0)
        for l in(-1,1):
            tk=tubo('tasca',[Ve((.118,l*.060,-.030)),Ve((.108,l*.092,-.062)),Ve((.078,l*.140,-.072))],.0045,JC);tk.parent=s.busto;q=m.modifiers.new('s','SUBSURF');q.levels=q.render_levels=2;q=m.modifiers.new('t','SOLIDIFY');q.thickness=.012
        g=tubo('girocollo',[Ve((.056*cos(a),.056*sin(a),.487)) for a in np.linspace(0,2*pi,13)[:-1]],.011,BLU if nome!='luca' else mat('orloluca',(28,50,112),.8,.3,220),True);g.parent=s.busto
        if nome=='luca':
            for a_,b_ in(((.1215,.045,.335),(.1185,.050,.262)),((.1185,.050,.262),(.1205,.088,.255)),((.1205,.088,.255),(.1120,.112,.264)),((.1120,.112,.264),(.1130,.108,.335)),((.1130,.108,.335),(.1215,.045,.335))):o=tubo('taschino',[Ve(a_),(Ve(a_)+Ve(b_))/2,Ve(b_)],.0032,mat('orloluca',(28,50,112),.8,.3,220));o.parent=s.busto
        if gonna:
            g=cono('gonna',.215,.150,.30,BLU,40,.02);g.scale=(.80,1,1);g.location=(0,0,-.10);g.parent=s.busto
        z=[Ve((0,0,0))]*3;s.L={}
        for l in(-1,1):
            s.L['man',l]=tubo('manica',z,(.056 if nome!='luca' else .064) if not maniche else .050,BLU);s.L['br',l]=tubo('braccio',[Ve((0,0,0))]*4,.030 if nome!='luca' else .034,W);s.L['mano',l]=palla('mano',.046,W);s.L['ga',l]=tubo('gamba',z,(.070 if nome!='luca' else .074) if not gonna else .036,J);s.L['ri',l]=tubo('risvolto',[Ve((0,0,0))]*2,.079 if not gonna else .040,JC);s.L['pi',l]=palla('piede',.072,SC);s.L['pi',l].scale=(1.55,.84,.66);s.L['su',l]=palla('suola',.074,SU);s.L['su',l].scale=(1.6,.88,.28)
            if nome!='sagoma':
                pu=palla('punta',.050,mat('gomma',(232,226,212),.5));pu.scale=(.80,1.16,1.05);pu.location=(.036,0,-.010);pu.parent=s.L['pi',l]
                for k in range(3):la=tubo('laccio',[Ve((-.006-.013*k,-.030,.0605)),Ve((-.004-.013*k,0,.0745)),Ve((-.006-.013*k,.030,.0605))],.0048,mat('laccio',(244,240,232),.8));la.parent=s.L['pi',l]
            for j in range(4):s.L['di',l,j]=tubo('dito',z,.0125,W)
            if nome=='luca':       # mano piu' piena e orologio al polso sinistro
                s.L['mano',l].data.transform(__import__('mathutils').Matrix.Scale(1.10,4))
        for o in s.L.values():o.parent=s.r
        s.orolo=None
        if nome=='luca':
            s.orolo=bpy.data.objects.new('orologio',None);S.collection.objects.link(s.orolo);s.orolo.parent=s.r;cz=tubo('cinturino',[Ve((.0365*cos(a),.0365*sin(a),0)) for a in np.linspace(0,2*pi,13)[:-1]],.0085,mat('cinturino',(34,26,24),.6),True);cz.parent=s.orolo;q=cono('cassa',.021,.021,.014,mat('acciaio',(210,212,218),.2,met=1),24,.003);q.rotation_euler=(0,pi/2,0);q.location=(.043,0,0);q.parent=s.orolo;q=cono('quadrante',.017,.017,.003,mat('quadrante',(16,22,40),.1,coat=1),24,.001);q.rotation_euler=(0,pi/2,0);q.location=(.0512,0,0);q.parent=s.orolo
        s.posa()
    def posa(s,x=0,z=0,passo=0,giu=0,mano=None,gira=0,inc=0,sguardo=0,sed=0,mani={},testa=0,pup=(0,0),parla=0,chiusi=.0,rab=0,rollio=0):
        """passo: fase della camminata in radianti (0 = fermo), giu: accovacciato 0..1"""
        s.r.location=B(x,0,z);s.r.rotation_euler=(0,0,gira);an=.80-.42*giu-.27*sed;cam=sin(passo) if passo else 0;on=.018*abs(cos(passo)) if passo else 0;an+=on
        s.busto.location=(0,0,an-.03);s.busto.rotation_euler=(0,.40*giu+inc,.05*cam);R=s.busto.rotation_euler.to_matrix();T=lambda v:s.busto.location+R@Ve(v)
        t=T((0,0,.485));h=t+R@Ve((.02,0,.245));s.testa.location=h;s.testa.rotation_euler=(.04*cam+rollio,.10*giu+.02+testa,sguardo);s.viso(pup,parla,chiusi,rab);piega(s.collo,[t-Ve((0,0,.03)),(t+h)/2-Ve((0,0,.05)),h-Ve((0,0,.12))])
        for l in(-1,1):
            f=l*cam;sp=T((0,l*.150,.405));p=s.L;an_=Ve((0,l*.085,an))
            pie=Ve((.17*f,l*.092,.040+.07*max(0,cos(passo)*l) if passo else .040));gi=(an_+pie)/2+Ve((.03+.05*max(0,-f)+.24*giu,l*(.01+.05*giu),0))
            if sed:pie=Ve((.50,l*.10,.04));gi=Ve((.44,l*.105,an+.035))
            piega(p['ga',l],[an_,gi,pie+Ve((-.012,0,.045))]);ba=pie+Ve((-.012,0,.045));dv=(gi-ba).normalized();piega(p['ri',l],[ba,ba+dv*.055]);p['pi',l].location=pie+Ve((.035,0,.012));p['su',l].location=pie+Ve((.037,0,-.020))
            if l in mani:m=Ve(mani[l])
            elif mano is not None and l==1:m=Ve(mano)
            else:m=sp+Ve((.05-.16*f+.20*giu,l*(.10+.02*giu),-.52+.20*giu))
            go=(sp+m)/2+Ve((-.05,l*.055,-.01));d=(m-go).normalized();piega(p['man',l],[sp-Ve((0,l*.072,.004)),go if s.maniche else sp+(go-sp)*.3,go+(m-go)*.82 if s.maniche else sp+(go-sp)*.58]);piega(p['br',l],[go+(m-go)*.45,go+(m-go)*.5,go+(m-go)*.6,m] if s.maniche else [sp+(go-sp)*.3,go,go+(m-go)*.6,m]);p['mano',l].location=m
            if s.orolo and l==1:s.orolo.location=go+(m-go)*.78;s.orolo.rotation_mode='QUATERNION';s.orolo.rotation_quaternion=d.to_track_quat('Z','X')
            p['mano',l].scale=(.8,.62,1)
            for j in range(4):
                b=m+Ve(((j-1.5)*.021,0,0))+d*.02;e=b+d*(.062 if j in(1,2) else .05)+Ve(((j-1.5)*.006,-l*.008,0))
                if j==3:b=m+Ve((.03,0,0));e=b+d*.03+Ve((.03,0,0))
                piega(p['di',l,j],[b,(b+e)/2+Ve((.004,0,0)),e])
    def viso(s,pup,parla,chiusi,rab):
        for i,o in enumerate(s.pup):
            o,l,b=o;o.location=(b[0]-3.2*(pup[0]**2+pup[1]**2),l*.073+b[1]+pup[0],b[2]+pup[1])
        for o in s.pal:o.hide_render=chiusi<.05;o.rotation_euler=(0,-.35*(1-chiusi),0);o.location[0]=.183;o.location[2]=.012+.090*(1-chiusi)
        s.bocca.posa(*(parla if isinstance(parla,(tuple,list)) else (parla,0,-.5)))
def Luca():return Persona()
def Giulia():return Persona('giulia',pelle=(244,198,170),cap=(126,62,34),maglia=(238,172,36),pant=(240,192,164),riv=(244,240,232),scarpe=(240,236,226),stile='lunghi',gonna=True)
def Aldo():return Persona('aldo',pelle=(214,166,138),cap=(112,108,108),maglia=(44,50,62),pant=(40,42,50),riv=(52,54,62),scarpe=(30,26,26),stile='corti',maniche=True,barba=True,occhiali=True)
class Otto:
    def __init__(s):
        M=mat('pelo',(150,90,44),.8,.9,90);C=mat('pelo2',(206,152,92),.8,.8,90);D=mat('orecchie',(98,54,28),.85,.9,90);N=mat('naso',(18,14,16),.15,coat=1);R=mat('collare',(205,32,40),.4,coat=.4);OC=mat('occhio',(250,250,250),.08,coat=1);G=mat('grigio',(196,176,150),.85,.9,90)
        s.r=bpy.data.objects.new('otto',None);S.collection.objects.link(s.r)
        def q(n,r,m,sc,lo,ro=(0,0,0),pa=None):o=palla(n,r,m);o.scale=sc;o.location=lo;o.rotation_euler=ro;o.parent=pa or s.r;return o
        s.fur=[(q('corpo',.17,M,(.95,.92,1.35),(-.05,0,.27),(0,.28,0)),.034,1500),(q('petto',.13,C,(.75,.8,1.35),(.045,0,.28),(0,.15,0)),.040,900),(q('sedere',.17,M,(1.1,1.15,.8),(-.13,0,.13)),.034,1200)]
        for l in(-1,1):
            o=tubo('zampa',[Ve((.06,l*.075,.30)),Ve((.085,l*.082,.17)),Ve((.09,l*.082,.035))],.042,M);o.parent=s.r;s.fur.append((o,.022,500));s.fur.append((q('coscia',.10,M,(1.2,.6,1),(-.08,l*.145,.11)),.030,500));q('zampetta',.052,C,(1.3,.95,.65),(.115,l*.082,.033));q('piedone',.05,C,(1.6,.9,.6),(.03,l*.155,.03))
        s.coda=tubo('coda',[Ve((-.25,0,.10)),Ve((-.36,.05,.12)),Ve((-.42,.13,.20))],.026,M);s.coda.parent=s.r
        s.testa=bpy.data.objects.new('tot',None);S.collection.objects.link(s.testa);s.testa.parent=s.r;s.testa.location=(.05,0,.60);t=s.testa
        s.fur.append((q('cranioo',.155,M,(1,1.04,.98),(0,0,0),pa=t),.024,1500));s.fur.append((q('muso',.088,G,(1.15,1.15,.82),(.125,0,-.045),pa=t),.010,900));q('naso',.032,N,(.9,1.25,.85),(.222,0,-.012),pa=t);s.fur.append((q('macchia',.05,C,(.5,.7,1.2),(.125,0,.075),pa=t),.018,300))
        for l in(-1,1):
            q('ob',.040,OC,(.5,.95,1.05),(.131,l*.062,.044),pa=t);q('oi',.025,mat('iride',(112,62,30),.12,coat=1),(.5,1,1),(.144,l*.060,.040),pa=t);q('op',.0165,N,(.5,1,1),(.1495,l*.060,.040),pa=t);q('ol',.006,mat('puntino',(255,255,255),.1,emi=3),(1,1,1),(.158,l*.060+.007,.050),pa=t)
            s.fur.append((q('ore',.085,D,(.38,.62,1.45),(.0,l*.168,-.020),(l*.22,0,l*.1),pa=t),.026,450));b=s.__dict__.setdefault('sop',{})[l]=tubo('sop',[Ve((.137,l*.035,.100)),Ve((.126,l*.066,.094)),Ve((.110,l*.094,.074))],.007,D);b.parent=t
        b=tubo('boc',[Ve((.185,-.05,-.083)),Ve((.214,0,-.066)),Ve((.185,.05,-.083))],.005,N);b.parent=t
        s.mand=palla('mand',.070,C);s.mand.parent=t;s.gola=palla('gola',.062,mat('goladentro',(120,22,30),.45));s.gola.parent=t;s.ling=palla('ling',.045,mat('lingua',(170,52,60),.4));s.ling.parent=t;s.den=[]
        for l in(-1,1):
            for j,(dx,dz) in enumerate(((.195,-.082),(.170,-.088))):
                d=cono('dente',.011,.001,.045 if j==0 else .03,mat('denti',(246,242,230),.3),12,.001);d.rotation_euler=(pi,0,0);d.location=(dx,l*(.040+.016*j),dz);d.parent=t;s.den.append(d)
        c=tubo('coll',[Ve((.02+.118*cos(a),.115*sin(a),.455-.045*cos(a))) for a in np.linspace(0,2*pi,13)[:-1]],.018,R,True);c.parent=s.r;q('med',.026,mat('oro',(230,180,70),.2,met=1),(.4,1,1),(.158,0,.385))
        for o,lu,n in s.fur:pelo(o,lu,n)
    def posa(s,x,z,gira=0,t=0,test=0,y=0,inc=0,apri=0,rab=0):
        s.r.location=B(x,y,z);s.r.rotation_euler=(0,-inc,gira);s.testa.rotation_euler=(.10*sin(t*1.3)*(1-rab),.05*sin(t*2)*(1-rab)-.08-.25*apri,test);s.mand.scale=(1.20,.95,.42);s.mand.location=(.105,0,-.082-.105*apri);s.mand.rotation_euler=(0,.55*apri,0);s.gola.hide_render=apri<.08;s.gola.scale=(1.05,.95,.30+1.05*apri);s.gola.location=(.100,0,-.070-.045*apri);s.ling.scale=(1.3,.75,.25);s.ling.location=(.132,0,-.072-.082*apri);s.ling.rotation_euler=(0,.5*apri,0)
        for o in s.den+[s.ling]:o.hide_render=apri<.08
        for l,o in s.sop.items():piega(o,[Ve((.139,l*.030,.100-.036*rab)),Ve((.130,l*.066,.094-.004*rab)),Ve((.110,l*.100,.074+.040*rab))]);a=.10*sin(t*9);piega(s.coda,[Ve((-.25,0,.10)),Ve((-.36,.05+a,.12)),Ve((-.42,.11+2*a,.20))])

class Cuccia:
    """Otto accucciato nella sua cesta"""
    def __init__(s):
        M=mat('pelo',(150,90,44),.8,.9,90);C=mat('pelo2',(206,152,92),.8,.8,90);V=mat('cesta',(112,70,140),.9,.8,200);V2=mat('cusc',(176,140,190),.95,.8,150);R=mat('collare',(205,32,40),.4,coat=.4)
        o=tubo('bordo',[B(3.78+.50*cos(a),.10,.66+.36*sin(a)) for a in np.linspace(0,2*pi,17)[:-1]],.085,V,True);p=palla('cuscino',.47,V2);p.scale=(1,.70,.16);p.location=B(3.78,.07,.66)
        s.r=bpy.data.objects.new('dorme',None);S.collection.objects.link(s.r);s.r.location=B(3.80,.10,.66)
        def q(r,m,sc,lo,ro=(0,0,0),pa=None):o=palla('cq',r,m);o.scale=sc;o.location=lo;o.rotation_euler=ro;o.parent=pa or s.r;return o
        s.corpo=pelo(q(.20,M,(1.45,.95,.78),(-.10,.04,.13)),.034,2200);pelo(q(.13,M,(1.1,.8,.9),(-.28,-.08,.11)),.030,800);q(.05,C,(1.5,.9,.6),(.13,-.17,.04));q(.05,C,(1.5,.9,.6),(.24,-.13,.04))
        t=tubo('codina',[Ve((-.36,0,.10)),Ve((-.34,-.16,.07)),Ve((-.20,-.23,.06))],.024,M);t.parent=s.r
        s.O=Otto();s.testa=s.O.testa;s.testa.parent=s.r
        for o in list(s.O.r.children):
            if o is not s.testa:bpy.data.objects.remove(o)
        c=tubo('col2',[Ve((.12+.03*cos(a),.01+.105*sin(a),.17+.095*cos(a))) for a in np.linspace(0,2*pi,13)[:-1]],.016,R,True);c.parent=s.r
    def posa(s,t,sveglio=0):
        s.corpo.scale=(1,1,1+.04*sin(t*1.7));s.testa.location=(.22,-.03,.15+.16*sveglio);s.testa.rotation_euler=(.25*(1-sveglio),.10-.15*sveglio,-.95);s.testa.scale=(.92,)*3
        for l,o in s.O.sop.items():piega(o,[Ve((.137,l*.035,.100)),Ve((.126,l*.066,.094)),Ve((.110,l*.094,.074))])
        s.O.mand.hide_render=s.O.ling.hide_render=True
        for d in s.O.den:d.hide_render=True
