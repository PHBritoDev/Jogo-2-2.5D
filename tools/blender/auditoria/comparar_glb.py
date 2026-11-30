"""Render comparativo antes/depois de dois GLBs (mesma câmera, Workbench, pose de repouso).
Uso: python3 tools/blender/auditoria/comparar_glb.py antes.glb depois.glb saida.png [zoom=1.0] [alvo_z=0.5]
zoom>1 aproxima; alvo_z = altura relativa do centro (0 = pés, 1 = topo)."""
import bpy, sys, math
from mathutils import Vector
from PIL import Image

def render(glb, png, zoom, alvo, ang):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    for a in [o for o in bpy.data.objects if o.type == 'ARMATURE']:
        if a.animation_data: a.animation_data.action = None
        for pb in a.pose.bones: pb.matrix_basis.identity()
    ms = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    dg = bpy.context.evaluated_depsgraph_get(); mn = Vector((1e9,)*3); mx = Vector((-1e9,)*3)
    for o in ms:
        e = o.evaluated_get(dg); m = e.to_mesh()
        for v in m.vertices:
            w = e.matrix_world @ v.co; mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
        e.to_mesh_clear()
    h = mx.z - mn.z; c = Vector(((mn.x+mx.x)/2, (mn.y+mx.y)/2, mn.z + h*alvo))
    sc = bpy.context.scene; sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'TEXTURE'
    sc.display.shading.show_specular_highlight = True
    sc.render.resolution_x = 700; sc.render.resolution_y = 800
    cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = h*1.05/zoom
    cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
    a = math.radians(ang); cam.location = c + Vector((math.sin(a)*h*3, -math.cos(a)*h*3, 0))
    cam.rotation_euler = (math.radians(90), 0, a)
    sc.render.filepath = png; bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    a = sys.argv[1:]; antes, depois, out = a[0], a[1], a[2]
    zoom = float(a[3]) if len(a) > 3 else 1.0; alvo = float(a[4]) if len(a) > 4 else .5; ang = float(a[5]) if len(a) > 5 else 25
    render(antes, out + '.a.png', zoom, alvo, ang); render(depois, out + '.b.png', zoom, alvo, ang)
    A, B = Image.open(out + '.a.png').convert('RGB'), Image.open(out + '.b.png').convert('RGB')
    s = Image.new('RGB', (A.width*2, A.height)); s.paste(A, (0, 0)); s.paste(B, (A.width, 0)); s.save(out)
