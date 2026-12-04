import bpy,sys,math,json,numpy as np,mathutils
args=sys.argv[sys.argv.index('--')+1:]; GLB=args[0]; OUT=args[1]; POSES=json.loads(args[2]) if len(args)>2 else []
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me_o=bpy.data.objects['output_unwrapped']; me=me_o.data
if arm.animation_data: arm.animation_data.action=None
G=lambda p: mathutils.Vector((p[0],-p[2],p[1]))   # glTF -> Blender
# ---- rig da asa (lado direito, coordenadas glTF; o esquerdo é espelho em X)
import os; HERE=os.path.dirname(os.path.abspath(__file__)); SPEC=json.load(open(os.path.join(HERE,'spec.json')))
OLD={'Bone_059','Bone_092','Bone_091','Bone_090','Bone_050','Bone_049','Bone_048','Bone_058','Bone_057','Bone_080','Bone_079','Bone_082','Bone_081','Bone_085','Bone_084','Bone_083','Bone_053','Bone_052','Bone_051'}
bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='EDIT'); eb=arm.data.edit_bones
mw=arm.matrix_world; inv=mw.inverted()
for side,sx in (('R',1),('L',-1)):
  for name,par,h,t in SPEC['bones']:
    b=eb.new('Wing%s_%s'%(side,name)); b.head=inv@G((h[0]*sx,h[1],h[2])); b.tail=inv@G((t[0]*sx,t[1],t[2])); b.roll=0
  for name,par,h,t in SPEC['bones']:
    b=eb['Wing%s_%s'%(side,name)]; b.parent=eb[par if par=='UpperChest' else 'Wing%s_%s'%(side,par)]; b.use_connect=False
bpy.ops.object.mode_set(mode='OBJECT')
# ---- pesos calculados em weights.py (campo de "asa" suavizado no espaço: costuras de UV recebem o mesmo peso, sem rasgos)
final=json.load(open(os.path.join(HERE,'out','weights.json'))); assert len(final)==len(me.vertices)
for g in [g for g in me_o.vertex_groups if g.name in OLD]: me_o.vertex_groups.remove(g)
for side in ('R','L'):
  for n,_,_,_ in SPEC['bones']: me_o.vertex_groups.new(name='Wing%s_%s'%(side,n))
gi={g.name:g for g in me_o.vertex_groups}
for i,it in enumerate(final):
  v=me.vertices[i]
  for g in list(v.groups): me_o.vertex_groups[g.group].remove([i])
  for k,w in it: gi[k].add([i],w,'REPLACE')
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/greed_wings.blend')
# ---- poses de teste
sc=bpy.context.scene; sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x=800; sc.render.resolution_y=800
sc.display.shading.light='STUDIO'; sc.display.shading.color_type='TEXTURE'
wd=bpy.data.worlds.new('w'); wd.color=(1,1,1); sc.world=wd
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=3.4
VIEWS=[(v,{'back':(0,6,1.0),'front':(0,-6,1.0),'side':(6,0,1.0),'top':(0,0.01,7),'q':(4,4.5,2.6)}[v]) for v in (args[3].split(',') if len(args)>3 else ['back','front','side','top'])]
def shot(tag):
  for vn,pos in VIEWS:
    cam.location=pos; d=mathutils.Vector((0,0,1.1))-mathutils.Vector(pos); cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=OUT+'/%s_%s.png'%(tag,vn); bpy.ops.render.render(write_still=True)
pb=arm.pose.bones
for P in POSES:
  for b in pb: b.matrix_basis.identity()
  for side,sx in (('R',1),('L',-1)):
    for bn,axis,ang in P['rot']:
      b=pb['Wing%s_%s'%(side,bn)]; ax=mathutils.Vector(axis); ax.x*=sx  # eixo em glTF; espelhado
      axb=G(ax); a=math.radians(ang)*(sx if P.get('mirrorAng',True) else 1)
      R=mathutils.Matrix.Rotation(a,4,axb)
      Mw=arm.matrix_world@b.matrix; loc=Mw.to_translation(); Mn=mathutils.Matrix.Translation(loc)@R@mathutils.Matrix.Translation(-loc)@Mw
      b.matrix=arm.matrix_world.inverted()@Mn; bpy.context.view_layer.update()
  shot(P['tag'])
