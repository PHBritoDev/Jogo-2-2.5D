import bpy,sys,math,json,mathutils
args=sys.argv[sys.argv.index('--')+1:]; GLB,OUT,POSES,VIEWS=args[0],args[1],json.loads(args[2]),args[3].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=GLB)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
if arm.animation_data: arm.animation_data.action=None
G=lambda p: mathutils.Vector((p[0],-p[2],p[1]))
sc=bpy.context.scene; sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x=700; sc.render.resolution_y=700
sc.display.shading.light='STUDIO'; sc.display.shading.color_type='TEXTURE'; wd=bpy.data.worlds.new('w'); wd.color=(1,1,1); sc.world=wd
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=3.4
VP={'back':(0,6,1.0),'front':(0,-6,1.0),'side':(6,0,1.0),'top':(0,0.01,7),'q':(4,4.5,2.6),'qf':(4,-4.5,2.0)}
pb=arm.pose.bones
for P in POSES:
  for b in pb: b.matrix_basis.identity()
  bpy.context.view_layer.update()
  for side,sx in (('R',1),('L',-1)):
    for bn,axis,ang in P['rot']:
      b=pb['Wing%s_%s'%(side,bn)]; ax=mathutils.Vector(axis); ax.x*=sx; axb=G(ax); a=math.radians(ang)*sx
      Mw=arm.matrix_world@b.matrix; loc=Mw.to_translation(); Mn=mathutils.Matrix.Translation(loc)@mathutils.Matrix.Rotation(a,4,axb)@mathutils.Matrix.Translation(-loc)@Mw
      b.matrix=arm.matrix_world.inverted()@Mn; bpy.context.view_layer.update()
  for v in VIEWS:
    pos=VP[v]; cam.location=pos; d=mathutils.Vector((0,0,1.1))-mathutils.Vector(pos); cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=OUT+'/%s_%s.png'%(P['tag'],v); bpy.ops.render.render(write_still=True)
