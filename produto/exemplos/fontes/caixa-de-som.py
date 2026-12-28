# Caixa de som portátil, inteira e em partes, com a mesma câmera e a mesma luz.
import bpy, math, sys
from mathutils import Vector
S=bpy.context.scene
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
S.render.engine='CYCLES'; S.cycles.samples=int(sys.argv[-2]); S.cycles.use_denoising=True; S.cycles.device='CPU'
R=int(sys.argv[-1]); S.render.resolution_x=R; S.render.resolution_y=R; S.render.film_transparent=True; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
def mat(n,cor,metal=0,rug=.5,emi=0,coat=0):
  m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*cor,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=coat
  if emi: b.inputs['Emission Color'].default_value=(*cor,1); b.inputs['Emission Strength'].default_value=emi
  return m
def tecido():
  m=mat('tecido',(.02,.16,.2),0,.85); n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(110,34,1); c=n.nodes.new('ShaderNodeTexChecker'); c.inputs['Scale'].default_value=1; c.inputs['Color1'].default_value=(.8,.035,.19,1); c.inputs['Color2'].default_value=(.3,.008,.06,1); bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02
  n.links.new(t.outputs['UV'],mp.inputs['Vector']); n.links.new(mp.outputs['Vector'],c.inputs['Vector']); n.links.new(c.outputs['Color'],b.inputs['Base Color']); n.links.new(c.outputs['Fac'],bp.inputs['Height']); n.links.new(bp.outputs['Normal'],b.inputs['Normal']); return m
preto=mat('borracha',(.012,.014,.018),0,.55); graf=mat('grafite',(.045,.05,.06),.3,.38); rosa=mat('rosa',(1,.5,.12),0,.35,0,.4); cobre=mat('cobre',(.9,.42,.16),1,.25); verde=mat('placa',(.01,.22,.1),0,.4,0,.3); prata=mat('prata',(.75,.77,.8),1,.25); cone=mat('cone',(.03,.03,.035),0,.6); luz=mat('luz',(1,.55,.2),0,.4,2.2); branco=mat('branco',(.9,.9,.88),0,.4); azul=mat('azul',(.03,.2,.65),0,.35,0,.3); tec=tecido()
G={}
def por(g,o,m,suave=True,chanfro=0):
  o.data.materials.append(m)
  if chanfro: b=o.modifiers.new('b','BEVEL'); b.width=chanfro; b.segments=5; b.limit_method='ANGLE'
  if suave:
    for p in o.data.polygons: p.use_smooth=True
    w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=True
  G.setdefault(g,[]).append(o); return o
def cil(g,r,h,z,m,x=0,y=0,ch=.02,v=128): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z+h/2),vertices=v); return por(g,bpy.context.object,m,True,ch)
def cubo(g,sx,sy,sz,x,y,z,m,ch=.01,rot=0): bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+sz/2),rotation=(0,0,rot)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return por(g,o,m,False,ch)
def anel(g,R,r,z,m): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=(0,0,z),major_segments=128,minor_segments=24); return por(g,bpy.context.object,m)
def torno(g,perf,m,z=0):
  me=bpy.data.meshes.new('t'); N=128; vs=[];fs=[]
  for i in range(N):
    a=2*math.pi*i/N
    for r,h in perf: vs.append((r*math.cos(a),r*math.sin(a),h+z))
  k=len(perf)
  for i in range(N):
    for j in range(k-1): fs.append((i*k+j,((i+1)%N)*k+j,((i+1)%N)*k+j+1,i*k+j+1))
  me.from_pydata(vs,[],fs); o=bpy.data.objects.new('t',me); S.collection.objects.link(o); return por(g,o,m)
def oco(g,r,h,z,m): # casca com parede
  return torno(g,[(r-.09,0),(r,0),(r,h),(r-.09,h),(r-.09,0)],m,z)
# base: metade de baixo do corpo, em tecido, com pé de borracha e filete de luz
cil('base',.99,.14,0,preto,ch=.05); anel('base',.985,.028,.17,luz); oco('base',1,.62,.2,tec); anel('base',.955,.05,.82,graf); cil('base',.9,.02,.3,preto)
# bateria: quatro células presas em um suporte
cil('bateria',.8,.09,0,graf,ch=.03)
for a in range(5):
  t=a*2*math.pi/5+.3; x,y=.47*math.cos(t),.47*math.sin(t); cil('bateria',.225,.46,.09,rosa,x,y,.03,64); cil('bateria',.226,.07,.42,branco,x,y,.004,64); cil('bateria',.09,.05,.55,prata,x,y,.01,48)
# placa
cil('placa',.84,.055,0,verde,ch=.01)
for x,y,sx,sy,sz,m,r in [(-.12,-.12,.36,.36,.07,preto,.2),(.42,-.28,.2,.28,.06,preto,0),(-.5,-.3,.14,.2,.09,prata,.5),(.3,.35,.28,.16,.06,preto,.3),(-.35,.4,.2,.2,.05,prata,.1)]: cubo('placa',sx,sy,sz,x,y,.055,m,.008,r)
for x,y in [(.12,-.58),(.28,-.6),(-.32,-.62),(.62,.02),(-.68,.05),(.02,.6)]: cil('placa',.065,.17,.055,azul if x>0 else cobre,x,y,.012,40)
anel('placa',.8,.012,.056,cobre)
# alto-falante
cil('falante',.42,.24,0,prata,ch=.04); cil('falante',.34,.1,.22,preto); torno('falante',[(.36,.28),(.5,.36),(.8,.56)],graf); cil('falante',.88,.05,.54,graf,ch=.015); anel('falante',.7,.085,.6,preto); torno('falante',[(.66,.6),(.5,.53),(.27,.44)],cone); bpy.ops.mesh.primitive_uv_sphere_add(radius=.3,location=(0,0,.36),segments=64,ring_count=32); o=bpy.context.object; o.scale.z=.8; por('falante',o,cobre)
for a in range(8): t=a*math.pi/4+.2; cil('falante',.035,.03,.585,prata,.83*math.cos(t),.83*math.sin(t),.006,24)
# topo: metade de cima, com painel e botões
oco('topo',1,.62,0,tec); anel('topo',.985,.028,.65,rosa); cil('topo',.98,.12,.66,graf,ch=.05); cil('topo',.62,.02,.78,preto,ch=.008); anel('topo',.62,.018,.8,luz)
cubo('topo',.3,.075,.03,0,0,.795,branco,.012); cubo('topo',.075,.3,.03,0,0,.795,branco,.012)
for t in (math.pi,0): cubo('topo',.13,.05,.03,.42*math.cos(t),0,.795,branco,.01)
def esconder(so):
  for g,os in G.items():
    for o in os: o.hide_render = g not in so
def mover(g,z):
  for o in G[g]: o.location.z += z
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; cam.data.lens=85
def mira(z,d,el=16):
  a=math.radians(el); cam.location=(0,-d*math.cos(a),z+d*math.sin(a)); cam.rotation_euler=(Vector((0,0,z))-cam.location).to_track_quat('-Z','Y').to_euler()
def area(p,e,t,c): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=c; o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector((0,0,.5))-Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
area((-3.5,-4,5),420,2.5,(1,.95,.88)); area((4.5,1.5,2.2),380,1.6,(1,.62,.35)); area((-4.5,2,2.5),320,1.8,(.5,.85,1)); area((1.5,-6,1.2),90,3,(1,1,1))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.5,1); w.node_tree.nodes['Background'].inputs[1].default_value=.45
def tirar(n): S.render.filepath=f'/tmp/r3/{n}.png'; bpy.ops.render.render(write_still=True)
for g in ['base','bateria','placa','falante','topo']: esconder([g]); mira(.38,7.4); tirar(g)
mover('topo',.84); esconder(['base','topo']); mira(.8,7.4); tirar('inteira')
