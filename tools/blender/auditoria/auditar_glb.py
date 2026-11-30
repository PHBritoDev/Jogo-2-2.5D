"""Auditoria de GLB de personagem com Blender (bpy).
Uso: python3 tools/blender/auditoria/auditar_glb.py <arquivo.glb> <pasta_saida> [--render]
Gera <nome>.json (malhas, triângulos, ossos, morph targets, materiais, texturas, clipes,
problemas detectados) e, com --render, PNGs frente/lado/costas em Workbench.
"""
import sys, os, json, math
import bpy, bmesh
from mathutils import Vector

def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def bbox_mundo(objs):
    """Caixa da malha AVALIADA (pose atual do esqueleto), não do bound_box de repouso."""
    dg = bpy.context.evaluated_depsgraph_get()
    mn = Vector((1e9,)*3); mx = Vector((-1e9,)*3)
    for o in objs:
        if o.type != 'MESH': continue
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        for v in me.vertices:
            w = ev.matrix_world @ v.co
            mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
        ev.to_mesh_clear()
    return mn, mx

def auditar(caminho):
    limpar()
    bpy.ops.import_scene.gltf(filepath=caminho)
    objs = list(bpy.context.scene.objects)
    # o importador glTF cria 'Icosphere' como forma de exibição dos ossos: não faz parte do GLB
    meshes = [o for o in objs if o.type == 'MESH' and o.users_collection and o.users_collection[0] == bpy.context.scene.collection or (o.type == 'MESH' and o.parent and o.parent.type == 'ARMATURE')]
    meshes = [o for o in meshes if not o.name.startswith('Icosphere')]
    arms = [o for o in objs if o.type == 'ARMATURE']
    rel = {'arquivo': os.path.basename(caminho), 'tamanho_mb': round(os.path.getsize(caminho)/1e6, 2),
           'malhas': [], 'armatures': [], 'clipes': [], 'imagens': [], 'problemas': []}
    tris_total = 0
    for o in meshes:
        me = o.data
        bm = bmesh.new(); bm.from_mesh(me)
        tris = sum(len(f.verts)-2 for f in bm.faces)
        bordas_abertas = sum(1 for e in bm.edges if e.is_boundary)
        nao_manifold = sum(1 for e in bm.edges if not e.is_manifold)
        bm.free()
        tris_total += tris
        sk = [k.name for k in me.shape_keys.key_blocks] if me.shape_keys else []
        # vértices sem peso (skin)
        sem_peso = 0
        if o.vertex_groups and any(m.type == 'ARMATURE' for m in o.modifiers):
            for v in me.vertices:
                if not any(g.weight > 1e-4 for g in v.groups): sem_peso += 1
        rel['malhas'].append({'nome': o.name, 'verts': len(me.vertices), 'tris': tris,
            'materiais': [m.name for m in me.materials if m], 'shape_keys': sk,
            'uv': len(me.uv_layers), 'bordas_abertas': bordas_abertas, 'arestas_nao_manifold': nao_manifold,
            'verts_sem_peso': sem_peso, 'escala': [round(x, 4) for x in o.scale]})
        if sem_peso: rel['problemas'].append(f'{o.name}: {sem_peso} vértices sem peso de osso (ficam parados/esticam)')
    for a in arms:
        ossos = [b.name for b in a.data.bones]
        rel['armatures'].append({'nome': a.name, 'ossos': len(ossos), 'lista': ossos})
    for act in bpy.data.actions:
        fr = act.frame_range
        rel['clipes'].append({'nome': act.name, 'frames': [round(fr[0]), round(fr[1])]})
    for img in bpy.data.images:
        if img.size[0]:
            rel['imagens'].append({'nome': img.name, 'px': list(img.size)})
    mn, mx = bbox_mundo(meshes)
    rel['altura_m'] = round(mx.z - mn.z, 4); rel['bbox'] = [list(map(lambda x: round(x, 3), mn)), list(map(lambda x: round(x, 3), mx))]
    rel['tris_total'] = tris_total
    face = [k for m in rel['malhas'] for k in m['shape_keys']]
    ossos_face = [b for a in rel['armatures'] for b in a['lista'] if any(t in b.lower() for t in ('eye', 'jaw', 'lid', 'mouth', 'olho', 'boca'))]
    rel['facial'] = {'shape_keys': face, 'ossos_faciais': ossos_face}
    if not face and not ossos_face: rel['problemas'].append('sem morph targets nem ossos faciais: não pisca nem fala')
    return rel, meshes

def render(meshes, saida, nome):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'TEXTURE'
    sc.display.shading.show_cavity = True
    sc.render.resolution_x = 640; sc.render.resolution_y = 800
    sc.render.film_transparent = False
    mn, mx = bbox_mundo(meshes); c = (mn + mx)/2; h = max(mx.z-mn.z, mx.x-mn.x, mx.y-mn.y)
    cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam_d.ortho_scale = h*1.1
    cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
    outs = []
    for rot, tag in ((0, 'frente'), (90, 'lado'), (180, 'costas')):
        a = math.radians(rot)
        # glTF importa com -Y para a frente do personagem (frente glTF +Z → Blender -Y)
        cam.location = c + Vector((math.sin(a)*h*3, -math.cos(a)*h*3, 0))
        cam.rotation_euler = (math.radians(90), 0, a)
        p = os.path.join(saida, f'{nome}_{tag}.png'); sc.render.filepath = p
        bpy.ops.render.render(write_still=True); outs.append(p)
    return outs

if __name__ == '__main__':
    args = sys.argv[1:]
    glb, saida = args[0], args[1]; os.makedirs(saida, exist_ok=True)
    rel, meshes = auditar(glb)
    nome = os.path.splitext(os.path.basename(glb))[0]
    if '--render' in args: rel['renders'] = render(meshes, saida, nome)
    with open(os.path.join(saida, nome + '.json'), 'w') as f: json.dump(rel, f, ensure_ascii=False, indent=1)
    resumo = {k: rel[k] for k in ('arquivo', 'tamanho_mb', 'tris_total', 'altura_m')}
    resumo.update(malhas=len(rel['malhas']), ossos=sum(a['ossos'] for a in rel['armatures']), clipes=len(rel['clipes']),
                  imagens=[f"{i['px'][0]}x{i['px'][1]}" for i in rel['imagens']], problemas=rel['problemas'])
    print('RESUMO', json.dumps(resumo, ensure_ascii=False))
