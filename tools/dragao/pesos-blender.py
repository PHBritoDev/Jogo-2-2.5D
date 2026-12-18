# Mod 439 — pesos de skin do Gaspar pelo Blender (calor dos ossos / "Automatic Weights"), sem tocar na malha.
# Uso (de graça, sem janela):
#   blender -b --factory-startup --python tools/dragao/pesos-blender.py -- Dragao.glb tools/dragao/ossos.json saida.json
# Lê o esqueleto medido (ossos.json, espaço do GLB: +Y cima, +Z frente), monta a armadura, faz o parent com pesos
# automáticos e grava, por vértice do Blender, a posição (espaço do GLB) e os 4 maiores pesos por nome de osso.
# A malha do GLB é ligada aos pesos pela POSIÇÃO no script Node (tools/dragao/assar-pesos.mjs).
import bpy, sys, json
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
glb, bones_json, out = argv[0], argv[1], argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
mesh = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
for o in list(bpy.context.scene.objects):
    if o is not mesh and o.type != 'MESH':
        pass
# aplica a transformação do import (glTF Y-up → Blender Z-up fica no objeto)
bpy.context.view_layer.objects.active = mesh
mesh.select_set(True)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# cópia de trabalho com os vértices soldados (as costuras de UV viram uma malha só: o calor corre sem buracos)
work = mesh.copy(); work.data = mesh.data.copy(); bpy.context.scene.collection.objects.link(work)
bpy.ops.object.select_all(action='DESELECT'); work.select_set(True); bpy.context.view_layer.objects.active = work
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.0004)
bpy.ops.object.mode_set(mode='OBJECT')

G = lambda p: Vector((p[0], -p[2], p[1]))  # GLB (x, y, z) → Blender (x, −z, y)
spec = json.load(open(bones_json))
arm_data = bpy.data.armatures.new('DG'); arm = bpy.data.objects.new('DG', arm_data); bpy.context.scene.collection.objects.link(arm)
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
eb = {}
for b in spec:
    e = arm_data.edit_bones.new(b['n']); e.head = G(b['h']); e.tail = G(b['t'])
    if (e.tail - e.head).length < 0.004: e.tail = e.head + Vector((0, 0, 0.01))
    if b['p']: e.parent = eb[b['p']]
    eb[b['n']] = e
bpy.ops.object.mode_set(mode='OBJECT')

bpy.ops.object.select_all(action='DESELECT'); work.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')

names = [g.name for g in work.vertex_groups]
res = []; empty = 0
for v in work.data.vertices:
    ws = sorted(((names[g.group], g.weight) for g in v.groups if g.weight > 1e-4), key=lambda q: -q[1])[:4]
    if not ws: empty += 1
    c = v.co
    res.append([round(c.x, 5), round(c.z, 5), round(-c.y, 5), [[n, round(w, 4)] for n, w in ws]])
json.dump({'verts': res, 'empty': empty}, open(out, 'w'))
print('PESOS_OK', len(res), 'sem peso:', empty)
