# Código original do exemplo: modelo e render em 3D (Blender). Não roda aqui e o palco é 2D. Leia para copiar ritmo, pose, luz e tempo de queda.

# ======== clay.py ========
"""Amostra massinha: chef e torre de hambúrguer. python clay.py saida pct amostras quadros(a:b:passo ou lista)"""
import bpy,bmesh,math,random,sys,os,time,numpy as np
from mathutils import Vector,noise,Euler
from skimage import measure
D=bpy.data
def lin(h): c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
BOIL=[]
def clay(n,col,rough=.5,sss=.12,bump=1.15,spec=.35,check=None,col2=None,scale=1.):
    m=D.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],mp.inputs[0]); BOIL.append(mp)
    def nz(s,d=2,r=.5): t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s*scale; t.inputs['Detail'].default_value=d; t.inputs['Roughness'].default_value=r; L.new(mp.outputs[0],t.inputs['Vector']); return t.outputs[0]
    def ma(op,a,bv):
        t=N.new('ShaderNodeMath'); t.operation=op
        for i,v in enumerate((a,bv)):
            if isinstance(v,(int,float)): t.inputs[i].default_value=v
            else: L.new(v,t.inputs[i])
        return t.outputs[0]
    # digitais: anéis distorcidos, só em manchas
    w=N.new('ShaderNodeTexWave'); w.wave_type='RINGS'; w.inputs['Scale'].default_value=13*scale; w.inputs['Distortion'].default_value=7; w.inputs['Detail'].default_value=1; w.inputs['Detail Scale'].default_value=.6; L.new(mp.outputs[0],w.inputs['Vector'])
    mask=N.new('ShaderNodeMapRange'); mask.inputs['From Min'].default_value=.5; mask.inputs['From Max'].default_value=.64; L.new(nz(2.6),mask.inputs[0])
    h=ma('ADD',ma('MULTIPLY',nz(3.2,1),.9),ma('ADD',ma('MULTIPLY',nz(24,3,.6),.13),ma('MULTIPLY',ma('MULTIPLY',w.outputs[1],mask.outputs[0]),.05)))
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.75*bump; bp.inputs['Distance'].default_value=.11; L.new(h,bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    c1=N.new('ShaderNodeMix'); c1.data_type='RGBA'; A,B=c1.inputs[6],c1.inputs[7]; c=lin(col); A.default_value=tuple(v*.78 for v in c[:3])+(1,); B.default_value=tuple(min(1,v*1.12) for v in c[:3])+(1,); L.new(nz(4.5,3),c1.inputs[0]); out=c1.outputs[2]
    if check:
        k=N.new('ShaderNodeTexChecker'); k.inputs['Scale'].default_value=check; L.new(tc.outputs['Object'],k.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(k.outputs[1],mx.inputs[0]); L.new(out,mx.inputs[6]); mx.inputs[7].default_value=lin(col2); out=mx.outputs[2]
    L.new(out,b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.12,.05,.03); b.inputs['Subsurface Scale'].default_value=1.
    return m
def link(o,mat,par,loc,rot=(0,0,0)):
    S.collection.objects.link(o); o.data.materials.append(mat); o.parent=par; o.location=loc; o.rotation_euler=rot; return o
def empty(n,par=None,loc=(0,0,0)): o=D.objects.new(n,None); S.collection.objects.link(o); o.parent=par; o.location=loc; return o
def dent(me,a,s,seed):
    for v in me.vertices: p=v.co*s+Vector((seed,seed*1.7,0)); v.co+=v.normal*noise.noise(p)*a
def blob(n,s,mat,par=None,loc=(0,0,0),rot=(0,0,0),d=.02,seg=48,shape=None):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1); me=D.meshes.new(n); bm.to_mesh(me); bm.free()
    for v in me.vertices:
        if shape: v.co=shape(v.co)
        v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    me.update(); dent(me,d,2.6/max(s),hash(n)%97); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return link(D.objects.new(n,me),mat,par,loc,rot)
def disc(n,r,h,mat,par=None,loc=(0,0,0),e=2.6,d=.02,wav=0,wn=9,prof=None):
    """disco macio (superelipse) com borda irregular"""
    nu,nv=112,26; vs=[];fs=[]; sd=(hash(n)%97)
    for j in range(nv+1):
        a=-math.pi/2+math.pi*j/nv; c,s=abs(math.cos(a))**(2/e),math.copysign(abs(math.sin(a))**(2/e),math.sin(a))
        for i in range(nu):
            t=2*math.pi*i/nu; rr=r*(1+.035*noise.noise((math.cos(t)*1.3+sd,math.sin(t)*1.3,0))+ (wav*.35*math.sin(wn*1.6*t+1)*c)); x=rr*c*math.cos(t); y=rr*c*math.sin(t); z=s*h/2
            if prof: z,k=prof(s,c); x*=k; y*=k
            z+=wav*(c**3)*math.sin(wn*t+sd)*r*.8; vs.append((x,y,z))
    for j in range(nv):
        for i in range(nu): fs.append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
    me=D.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); dent(me,d,3.2,sd); me.polygons.foreach_set('use_smooth',[True]*len(fs)); return link(D.objects.new(n,me),mat,par,loc)
def box(n,s,mat,par=None,loc=(0,0,0),rot=(0,0,0),bev=.05,d=.012,sub=3,drop=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=4,affect='EDGES',profile=.5)
    bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>max(s)/12],cuts=10,use_grid_fill=True)
    me=D.meshes.new(n); bm.to_mesh(me); bm.free()
    if drop:
        for v in me.vertices: q=max(0,math.hypot(v.co.x,v.co.y)-s[0]*.47); v.co.z-=q*drop; v.co.x*=1-q*.12; v.co.y*=1-q*.12
    dent(me,d,2.,hash(n)%97); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return link(D.objects.new(n,me),mat,par,loc,rot)
def tube(n,mat,par=None,res=6):
    c=D.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res; c.use_fill_caps=True; c.resolution_u=10; return link(D.objects.new(n,c),mat,par,(0,0,0))
def settube(o,pts,rad):
    c=o.data; 
    if not c.splines: s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=3; s.use_endpoint_u=True
    for p,q,r in zip(c.splines[0].points,pts,rad): p.co=(*q,1); p.radius=r
def cap(X,a,b,r1,r2): a=np.array(a);b=np.array(b); t=np.clip(((X-a)@(b-a))/((b-a)@(b-a)),0,1); return np.linalg.norm(X-(a+t[...,None]*(b-a)),axis=-1)-(r1+(r2-r1)*t)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def sdf(n,fn,lo,hi,mat,par=None,loc=(0,0,0),h=.025,d=.012):
    ax=[np.arange(lo[i],hi[i],h) for i in range(3)]; X=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v,f,_,_=measure.marching_cubes(fn(X),0,spacing=(h,)*3); v+=np.array(lo)
    me=D.meshes.new(n); me.from_pydata(v.tolist(),[],f[:,::-1].tolist()); me.update(); dent(me,d,3,hash(n)%97); me.polygons.foreach_set('use_smooth',[True]*len(f)); o=link(D.objects.new(n,me),mat,par,loc); m=o.modifiers.new('s','SMOOTH'); m.iterations=4; return o
def eld(X,c,s): s=np.array(s); return (np.linalg.norm((X-np.array(c))/s,axis=-1)-1)*s.min()
import builtins; hash=lambda s:sum(ord(c)*(i+3) for i,c in enumerate(s))
C=clay; SKIN=C('pele','#e9a078',.48,.2);NOSE=C('nariz','#e07a5c',.42,.25);WHITE=C('branco','#efe6d2',.6,.08);RED=C('verm','#c8372d',.45);BLACK=C('preto','#1b1412',.28,0,.5,.6);HAIR=C('cabelo','#a4501d',.5,.05,1.5)
EYE=C('olho','#f7f2e6',.22,.05,.25,.6);BUN=C('pao','#d98a3d',.4,.12,.8);BUNI=C('miolo','#f0cf94',.6);MEAT=C('carne','#6b3420',.55,.05,2.6);CHE=C('queijo','#f6b221',.35,.2,.6);TOM=C('tomate','#d63a28',.3,.2,.7);LET=C('alface','#7fae3a',.42,.15,1.);SEED=C('gerg','#f7e6bd',.5,.05,.4);MOUTH=C('boca','#5a1a1a',.4,.1,.4);BLUE=C('azul','#3f6f86',.5)
YEL=C('lencoam','#2f7f86',.5)
# ---- chef
root=empty('root',None,(-.72,.35,.0)); body=empty('corpo',root,(0,0,.9))
sdf('torso',lambda X:smin(eld(X,(0,0,.05),(.86,.68,.8)),eld(X,(0,0,.78),(.56,.46,.5)),.3),(-1.1,-.95,-.9),(1.1,.95,1.45),WHITE,body)
for i in range(3):
    for s in(-1,1): z=.12+i*.33; blob(f'bot{i}{s}',(.062,.04,.062),YEL,body,(s*.17-.02,-.70+.05*i+.10*(i==2),z),d=.004,seg=20)
sc=tube('lenco',YEL,body); settube(sc,[(.42*math.cos(a),-.03+.38*math.sin(a),1.12+.03*math.sin(3*a)) for a in np.linspace(-1.6,4.7,14)],[.13]*14)
for s in(-1,1): blob(f'laco{s}',(.17,.07,.1),YEL,body,(s*.14,-.47,1.03),(0,s*.45,0),d=.02,seg=24)
blob('no',(.075,.07,.075),YEL,body,(0,-.52,1.06),d=.008,seg=20)
head=empty('cab',body,(0,0,1.2)); 
sdf('cabeca',lambda X:smin(smin(eld(X,(0,0,.52),(.5,.47,.52)),eld(X,(0,-.03,.28),(.55,.49,.36)),.2),np.minimum(eld(X,(-.58,.02,.45),(.12,.09,.17)),eld(X,(.58,.02,.45),(.12,.09,.17))),.07),(-.85,-.75,-.25),(.85,.7,1.2),SKIN,head)
blob('nariz',(.155,.2,.27),NOSE,head,(0,-.6,.44),(.22,0,0),d=.014)
eyes=[];pup=[];lid=[];brow=[]
for s in(-1,1):
    e=blob(f'olho{s}',(.165,.12,.19),EYE,head,(s*.175,-.41,.66),d=.003); eyes.append(e); p=blob(f'pup{s}',(.066,.035,.075),BLACK,e,(0,-.108,0),d=.002,seg=24); pup.append(p); blob(f'bri{s}',(.018,.012,.02),EYE,p,(-.022,-.03,.028),d=0,seg=12)
    l=blob(f'palp{s}',(.182,.137,.207),SKIN,head,(s*.175,-.408,.66),d=.003,shape=lambda c:c if c.z>-.02 else Vector((c.x,c.y,-.02))); lid.append(l)
    b=tube(f'sob{s}',HAIR,head); brow.append(b)
    sdf(f'big{s}',lambda X,s=s:smin(smin(cap(X,(0,0,0),(s*.20,-.03,-.04),.09,.10),cap(X,(s*.20,-.03,-.04),(s*.42,.0,.0),.10,.06),.05),smin(cap(X,(s*.42,.0,.0),(s*.60,.02,.08),.06,.045),cap(X,(s*.60,.02,.08),(s*.60,.02,.23),.045,.03),.03),.04),(-.8,-.25,-.3),(.8,.35,.4),HAIR,head,(0,-.55,.27),h=.018,d=.02)
    for i in range(3): blob(f'cab{s}{i}',(.1,.13,.11),HAIR,head,(s*(.5+.02*i),.12+.12*i,.62-.13*i+.02),d=.03,seg=20)
mouth=blob('boca',(.12,.06,.07),MOUTH,head,(0,-.465,.045),d=.004)
hat=empty('chapeu',head,(0,.02,.9)); disc('fita',.5,.34,WHITE,hat,(0,0,.1),4)
def puff(X):
    d=eld(X,(0,0,.5),(.56,.52,.3))
    for i in range(7): a=i*2*math.pi/7+.3; d=smin(d,eld(X,(.42*math.cos(a),.4*math.sin(a),.5+.05*math.sin(i*2.3)),(.29,.29,.29)),.07)
    return smin(d,eld(X,(0,0,.72),(.42,.4,.2)),.12)
sdf('fofo',puff,(-.95,-.95,.05),(.95,.95,1.1),WHITE,hat)
arms=[tube(f'braco{s}',WHITE,None,8) for s in(-1,1)]
def hand(s):
    h=empty(f'mao{s}')
    def f(X):
        d=eld(X,(0,0,0),(.13,.155,.165))
        for i in range(4): y=-.12+i*.08; d=smin(d,cap(X,(-s*.01,y,.08),(s*-.09,y*1.15,.27-.03*abs(i-1.5)),.058,.052),.025)
        return smin(d,cap(X,(0,-.1,-.02),(-s*.12,-.2,.09),.06,.052),.03)
    sdf(f'mm{s}',f,(-.35,-.35,-.3),(.35,.35,.45),SKIN,h,h=.016,d=.006); c=disc(f'punho{s}',.165,.13,WHITE,h,(0,0,-.17),3,d=.01); return h
hands=[hand(-1),hand(1)]
# ---- torre
TX,TY,TZ=.98,.15,1.03
def bunp(s,c): return (.0+s*.12 if s<0 else .40*s**.9*1.0,1)
def top(n): 
    o=disc(n,.68,.4,BUN,None,e=2.25,prof=lambda s,c:((s*.12),1) if s<0 else (.47*s,1),d=.012)
    random.seed(4)
    for i in range(34):
        a=i*2.39996; q=math.sqrt((i+.5)/34)*.84; r=.68*q; z=.47*(1-q**2.25)**(1/2.25)+.004; blob(f'g{i}',(.05,.03,.022),SEED,o,(r*math.cos(a),r*math.sin(a),z),(-q*math.sin(a)*.9,q*math.cos(a)*.9,random.random()*3),d=0,seg=10)
    return o
lay=[];defs=[('base',.24),('c1',.26),('q1',.07),('t1',.12),('a1',.1),('c2',.26),('q2',.07),('t2',.12),('a2',.1),('c3',.26),('q3',.07)]
z=0
for n,h in defs:
    if n=='base': o=disc(n,.64,h,BUN,None,e=3)
    elif n[0]=='c': o=disc(n,.66,h,MEAT,None,e=3.2,d=.045)
    elif n[0]=='q': o=box(n,(1.2,1.2,.07),CHE,None,bev=.028,drop=.75,d=.012); 
    elif n[0]=='t': o=disc(n,.62,h,TOM,None,e=4)
    else: o=disc(n,.70,.07,LET,None,wav=.055,wn=9,d=.02)
    lay.append([o,z+h/2,h,random.Random(n).uniform(-.06,.06),random.Random(n+'y').uniform(0,1.5 if n[0]!='q' else .5)]); z+=h
TOPZ=z; bun=top('topo')
# ---- cenário
WALL=C('parede','#5f8a84',.8,0,1.3,.15,scale=.5);WOOD=C('madeira','#8a5230',.6,0,1.2);WOOD2=C('madeira2','#a9683c',.6,0,1.2);TILE=C('azulejo','#e2cfa6',.35,0,.8);TILE2=C('azulejo2','#c4694a',.35,0,.8);COP=C('cobre','#b9653a',.3,0,.8,.8);CUR=C('cortina','#d9523c',.7,.05);CREAM=C('creme','#ecd9ae',.55);GR=C('verde','#4f7f3d',.5);TEAL=C('teal','#2f6b70',.45)
box('par',(12,.3,14),WALL,None,(0,3.4,3),bev=.02,d=.05)
for i in range(13):
    for j in range(2): box(f'az{i}{j}',(.56,.12,.56),TILE if (i+j)%2 else TILE2,None,(-3.6+i*.6,3.2,1.0+j*.6),bev=.05,d=.012)
box('regua',(9,.2,.16),WOOD2,None,(0,3.15,2.1))
# janela
box('jan',(1.95,.2,2.5),WOOD2,None,(-1.72,3.2,4.15),bev=.08,d=.03)
sky=D.materials.new('ceu'); sky.use_nodes=True; b=sky.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=lin('#ffd9a0'); b.inputs['Emission Strength'].default_value=2.3; b.inputs['Base Color'].default_value=lin('#ffd9a0')
for i in(0,1):
    for j in(0,1): box(f'vid{i}{j}',(.74,.05,1.0),sky,None,(-2.14+i*.84,3.09,3.6+j*1.12),bev=.03,d=0)
for k,s in enumerate((-1,1)):
    for i in range(4): blob(f'cor{k}{i}',(.2,.13,1.25),CUR,None,(-1.72+s*(.70+.2*i),2.98,4.2-.05*i),(0,s*(.05+.02*i),0),d=.07,shape=lambda c:Vector((c.x*(1.15-.25*c.z)/max(.35,math.sqrt(max(.0,1-c.z*c.z)))**.75,c.y,c.z)))
t=tube('varao',WOOD); settube(t,[(-3.1,2.9,5.45),(-1.7,2.9,5.47),(-.3,2.9,5.45)],[.05]*3)
box('peit',(2.3,.5,.14),WOOD2,None,(-1.72,3.0,2.86)); disc('vaso',.2,.34,TILE2,None,(-2.1,2.9,3.1),4)
for i in range(9): a=i*.7; blob(f'fol{i}',(.09,.05,.2),GR,None,(-2.1+.16*math.cos(a),2.85+.1*math.sin(a),3.4+.05*(i%3)),(.3*math.sin(a),.7*math.cos(a),0),d=.02,seg=16)
# prateleira e panelas
box('prat',(2.5,.7,.15),WOOD,None,(1.75,2.95,4.35),d=.03)
for i,(x,r,h,m) in enumerate(((.85,.21,.5,TEAL),(1.35,.17,.36,CREAM),(1.8,.22,.6,TILE2),(2.3,.18,.42,CHE))): disc(f'pote{i}',r,h,m,None,(x,2.85,4.43+h/2),5,d=.02); disc(f'tam{i}',r*.85,.1,WOOD2,None,(x,2.85,4.47+h),3)
for i,(x,r,m) in enumerate(((1.0,.3,COP),(1.72,.36,BLACK),(2.4,.27,COP))):
    c=tube(f'cabo{i}',m); settube(c,[(x,2.75,4.22),(x+.02,2.75,3.9),(x,2.75,3.65)],[.045,.05,.05]); o=disc(f'pan{i}',r,.16,m,None,(x,2.75,3.65-r*.85),4); o.rotation_euler=(math.pi/2,0,0)
# luminária
c=tube('fio',BLACK); settube(c,[(.35,1.2,9),(.35,1.2,7.5),(.35,1.2,6.35)],[.025]*3); lum=disc('lum',.62,.5,TEAL,None,(.35,1.2,6.12),prof=lambda s,c:(.3*s,1-.42*(s*.5+.5)))
bulb=D.materials.new('lamp'); bulb.use_nodes=True; b=bulb.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=lin('#ffd48a'); b.inputs['Emission Strength'].default_value=9; blob('lampada',(.2,.2,.18),bulb,None,(.35,1.2,5.83),d=0)
# mesa com toalha
CL=C('toalha','#e9dcc0',.75,.05,1.,check=2.6,col2='#c2412f',scale=.7); box('mesa',(9,3.0,.3),CL,None,(0,-.35,.72),bev=.12,d=.03); box('saia',(9,.12,3),CL,None,(0,-1.82,-.75),bev=.05,d=.05)
disc('prato',.92,.09,TEAL,None,(TX,TY,.93),3,d=.01); disc('prato2',.7,.06,CREAM,None,(TX,TY,.975),3,d=.01)
# frente: ketchup, faca, tomate
disc('ket',.21,.75,RED,None,(-1.55,-1.2,1.24),4,d=.02); blob('bico',(.09,.09,.2),RED,None,(-1.55,-1.2,1.72)); disc('rot',.216,.28,CREAM,None,(-1.55,-1.2,1.2),6,d=.01)
blob('tomt',(.26,.26,.22),TOM,None,(-1.0,-1.35,1.07)); 
for i in range(5): a=i*1.257; blob(f'tc{i}',(.1,.035,.02),GR,None,(-1.0+.07*math.cos(a),-1.35+.07*math.sin(a),1.29),(0,.2,a),d=.005,seg=14)
# ---- luz
def area(n,loc,tgt,e,size,col): l=D.lights.new(n,'AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]; o=D.objects.new(n,l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
area('key',(-4.2,-5.5,7.2),(0,0,2.2),620,2.2,'#ffe2bd'); area('fill',(5,-6,3),(0,0,2),120,5,'#9fc4e8'); area('rim',(3.4,2.4,6.2),(0,.2,2.4),330,1.3,'#ffc27a'); area('riml',(-3.4,2.2,5.2),(-.6,.3,2.4),260,1.2,'#ffd9a8')
p=D.lights.new('pl','POINT'); p.energy=150; p.shadow_soft_size=.25; p.color=lin('#ffcb82')[:3]; o=D.objects.new('pl',p); S.collection.objects.link(o); o.location=(.35,1.2,5.55)
S.world=D.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=lin('#5a6a80'); S.world.node_tree.nodes['Background'].inputs[1].default_value=.35
cam=D.cameras.new('c'); cam.lens=66; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.dof.use_dof=True; cam.dof.aperture_fstop=.32; co=D.objects.new('cam',cam); S.collection.objects.link(co); S.camera=co
R=S.render; R.engine='CYCLES'; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.denoising_quality='BALANCED'; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.08; S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.glossy_bounces=2; S.cycles.transmission_bounces=0; S.cycles.caustics_reflective=False
R.resolution_x,R.resolution_y=1080,1920; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.35; R.use_persistent_data=True; R.threads_mode='FIXED'
# ---- animação
cl=lambda x:max(0,min(1,x)); ss=lambda a,b,t:(lambda k:k*k*(3-2*k))(cl((t-a)/(b-a))); mx=lambda a,b,k:a+(b-a)*k; mv=lambda a,b,k:tuple(mx(p,q,k) for p,q in zip(a,b))
LAND=2.12; TIP=3.62; HIT0=4.0; GAP=.17
drop=['topo','a2','q3','c3','t2'] # ordem em que caem na cabeça
def frame(t,fi):
    for i,m in enumerate(BOIL): m.inputs['Location'].default_value=tuple((((fi//2)*(7+k)+i*3)%5-2)*.012 for k in range(3))
    J=lambda k,a:(((fi*7919+k*104729)%1000)/500-1)*a
    trem=ss(.1,.5,t)*(1-ss(LAND-.1,LAND,t))
    hs=[HIT0+i*GAP for i in range(len(drop))]; imp=sum(math.exp(-(t-h)*13) for h in hs if t>=h)
    look_up=1-ss(LAND,LAND+.12,t); relief=ss(LAND+.1,LAND+.3,t)*(1-ss(2.86,2.95,t)); panic=ss(2.9,3.0,t)*(1-ss(HIT0-.02,HIT0+.05,t)); after=ss(HIT0,HIT0+.05,t)
    # balanço da torre
    A=ss(2.62,3.4,t); sway=A*.62*math.sin((t-2.7)*2*math.pi/1.02); 
    if t>TIP: sway=None
    root.scale=(1+.035*imp,1+.035*imp,1-.07*imp+.045*trem-.04*relief); root.location.x=-.72+.05*trem-.12*panic
    lean=.10*trem-.05*relief+(-.13*panic+.05*(sway or 0)*panic); body.rotation_euler=(0,lean+J(1,.004),0)
    head.rotation_euler=(-.14*trem+.05*relief-.1*panic+.12*imp, .12*trem-.06*relief+.10*panic, .42*trem*1+.55*panic-.0*after+.12*relief)
    head.location.z=1.2-.06*imp
    sq=1.
    for h in hs: 
        if t>=h: sq-=.12*(1-math.exp(-(t-h)*16))
    hat.scale=(1+.35*(1-sq),1+.35*(1-sq),max(.34,sq*1.0-.12*imp)); hat.rotation_euler=(0,-.10*trem+.12*math.sin(t*9)*panic,0)
    # olhos
    lx,lz=.05*trem+.055*panic+.02*relief*0,.05*trem+.03*panic*(1 if not sway else 1)-.0*relief
    if after: k=ss(4.95,5.05,t); lx,lz=0,mx(.055,-.004,k)
    if panic>.5: lz=.045
    wide=.22*panic+.12*after*(1-ss(4.95,5.1,t))
    for i,s in enumerate((-1,1)):
        eyes[i].scale=(1+wide*.7,1,1+wide); pup[i].location=(lx,-.108+abs(lx)*.35,lz); pup[i].scale=(1-.3*panic,)*1+(1,1-.3*panic)
        bl=relief*1.0; 
        for b in(1.0,5.22): bl=max(bl,1. if b<=t<b+.09 else 0)
        o=mx(-1.35+.35*trem*0,.62,bl); o=mx(o,-.55,ss(4.95,5.05,t)*(1-bl)); lid[i].rotation_euler=(o,0,0) ; lid[i].scale=(1+wide*.6,1.02,1+wide*.8)
        up=.0+.07*panic+.035*after*(1-ss(4.95,5.05,t))+.02*relief; inn=.04*trem-.07*panic-.05*relief
        settube(brow[i],[(s*.05,-.5,.89+up-inn),(s*.18,-.51,.93+up+.02),(s*.34,-.44,.89+up+inn*.6)],[.045,.062,.04])
    # boca
    if t<2.0: a=max((.15<t<.37),(.43<t<.75)*.7,(.81<t<1.0)*.5,(1.09<t<2.)*(.45+.45*abs(math.sin((t-1.09)*9)))) ; w,h=.85-.2*a,.25+.95*a
    elif relief>.3: w,h=1.5,.5
    elif panic>.3: w,h=.7+J(3,.08),1.3
    elif after: k=ss(4.95,5.05,t); w,h=mx(.8,.75,k),mx(1.0,.22,k)
    else: w,h=1,.3
    mouth.scale=(w,1,h); mouth.location=(0,-.45,.125-.012*(h>1))
    # torre
    def base_pose(zc,sw): u=zc/TOPZ; return (TX+sw*(u**1.6)+J(5,.004),TY,TZ+zc-abs(sw)*.12*u*u),sw*.42*u
    press=.10*math.exp(-(t-LAND)*9)*math.cos((t-LAND)*26) if t>=LAND else 0
    sw=sway if sway is not None else 0
    hx,hz=-.72,None; stack=root.location.z+.9+(1.2-.06*imp)*root.scale.z+.9*root.scale.z*1.0
    top_hat=(.9+(1.2-.06*imp)+.9+.92*hat.scale.z)*root.scale.z
    items=[(o,zc,h,j,r) for o,zc,h,j,r in lay]; names=[d[0] for d in defs]
    tip_sw=.62*math.sin((TIP-2.7)*2*math.pi/1.02)
    acc=0; hh={'topo':.42,'a2':.12,'q3':.07,'c3':.26,'t2':.12}; pos={}
    for i,n in enumerate(drop): pos[n]=acc+(.13 if n=='topo' else hh[n]/2); acc+=hh[n]
    # objetos na cabeça
    def place(o,n,zc,j,r,p0=None,rot0=0):
        p,rt=base_pose(zc*(1-press),sw if sway is not None else tip_sw) if p0 is None else (p0,rot0)
        if t<=TIP: o.location=(p[0]+j,p[1],p[2]); o.rotation_euler=(0,rt,r); return
        if n in drop:
            i=drop.index(n); th=HIT0+i*GAP; ts=TIP+i*GAP*.62
            q=(hx+.03*((i*37)%5-2)+root.location.x+.72,.35-.05,top_hat+pos[n]+.0)
            if t>=th: bb=math.exp(-(t-th)*14); o.location=(q[0]+.03*math.sin(t*3+i)*.4,q[1],q[2]-.03*bb); o.scale=(1+.12*bb,1+.12*bb,1-.25*bb); o.rotation_euler=(.03,(.10*((i%2)*2-1))*(1+bb*.6),r); return
            k=cl((t-ts)/(th-ts)); a=cl(k/.72); sp=math.sin(math.pi*a); o.location=(mx(p[0],q[0],ss(0,1,a)),mx(p[1],q[1],a)-.35*sp,mx(p[2],q[2],ss(0,.8,k))+1.15*math.sin(math.pi*k**.8)); o.rotation_euler=(.5*sp,rt*(1-a)-1.0*sp,r+k); o.scale=(1,1,1+.12*math.sin(math.pi*k))
        else:
            i=names.index(n)
            if i<=3: k=1-math.exp(-(t-TIP)*5); w=.05*math.sin((t-TIP)*14)*math.exp(-(t-TIP)*3); o.location=(mx(p[0],TX+.05*i*(1 if i%2 else -1),k)+w*i*.3,p[1],TZ+zc); o.rotation_euler=(0,w+[0,.02,.03,.05][i],r)
            else: # caem para a direita/frente e saem
                q=t-TIP-.05*(8-i); q=max(0,q); o.location=(p[0]+1.9*q,p[1]-1.2*q,p[2]+1.6*q-6.5*q*q); o.rotation_euler=(2*q,rt+5*q,r)
    for (o,zc,h,j,r),n in zip(items,names): place(o,n,zc,j,r)
    # pão de cima nas mãos -> torre
    hold=1-ss(LAND+.06,LAND+.3,t); kd=ss(.9,LAND,t)
    if t<LAND: 
        zt=TOPZ+.13; bp=(mx(TX-.25,TX,kd)+J(7,.012)*trem,TY,TZ+zt+mx(.52,0,kd**1.4)+.02*math.sin(t*22)*trem); br=(0,-.10*(1-kd)+.03*math.sin(t*17)*trem,0); bun.location=bp; bun.rotation_euler=br
    else: place(bun,'topo',TOPZ+.13+.0,0,0); bp=tuple(bun.location)
    # mãos
    hp=[(-1.62,-.25,2.12+.05*math.sin(t*15)),(bp[0]-.36,bp[1]-.66,bp[2]-.06)] if t<LAND+.06 else [(-1.62,-.25,2.0),(TX-.36,TY-.66,TZ+TOPZ+.07)]
    hr=[(0,-1.0,0),(.35,.35,.5)]
    rest=[(-1.32,-.42,1.42),(-.12,-.52,1.42)]; rr=[(0,.5,0),(0,-.5,0)]
    face=[(-1.45,-.35,2.5+.12*math.sin(t*20)),(.12,-.45,2.55+.12*math.sin(t*20+2))]; fr=[(-.2,-.35,0),(-.2,.35,0)]
    sag=[(-1.62,-.2,1.62+.04*imp),(.2,-.38,1.62+.04*imp)]; sr=[(0,-1.2,0),(0,1.2,0)]
    for i,s in enumerate((-1,1)):
        q,r=mv(rest[i],hp[i],hold),mv(rr[i],hr[i],hold); q,r=mv(q,face[i],panic),mv(r,fr[i],panic); q,r=mv(q,sag[i],after),mv(r,sr[i],after); hands[i].location=q; hands[i].rotation_euler=r
        import mathutils; M=Euler(r).to_matrix(); wr=Vector(q)+M@Vector((0,0,-.2)); sh=Vector((root.location.x+s*.47+lean*.9,.25,.9*root.scale.z+.86*root.scale.z)); d=(wr-sh); el=(sh+wr)/2+Vector((s*.22*(1-hold*.7),-.12,-.22*(1-min(1,d.length/1.9))-.05))
        settube(arms[i],[tuple(sh),tuple(mv(sh,el,.6)),tuple(el),tuple(mv(el,wr,.6)),tuple(wr)],[.2,.185,.165,.15,.14])
    # câmera
    k=ss(0,2.2,t); pan=ss(2.6,3.6,t); fin=ss(4.0,4.9,t); y=-13.2+.7*k-.3*pan-.4*fin; sh=imp*.03
    co.location=(.12-.18*fin,y,3.15+sh); tg=Vector((.12-.22*fin,.2,3.0+.12*fin+sh)); co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler(); cam.dof.focus_distance=-y-.1
if __name__=='__main__':
    out,pct,spp,fr=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; R.threads=int(os.environ.get('TH','4')); R.resolution_percentage=pct; S.cycles.samples=spp; R.image_settings.file_format='JPEG'; R.image_settings.quality=95; os.makedirs(out,exist_ok=True)
    if os.environ.get('REG'): R.use_border=True; R.use_crop_to_border=True; R.border_min_x,R.border_max_x,R.border_min_y,R.border_max_y=150/1080,570/1080,1-1300/1920,1-1020/1920
    L=list(range(*map(int,fr.split(':')))) if ':' in fr else [int(x) for x in fr.split(',')]; t0=time.time()
    for i in L:
        fp=f'{out}/{i:04d}.jpg'
        if os.path.exists(fp): continue
        frame(i/12,i); R.filepath=fp; bpy.ops.render.render(write_still=True)
    print('T/quadro',(time.time()-t0)/max(1,len(L)))
