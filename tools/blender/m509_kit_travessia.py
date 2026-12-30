# Mod 509 — pedras da travessia do Ato VI (TravessiaKit.glb): Arco (arco natural de arenito por onde se passa voando),
#   AgulhaA e AgulhaB (torres finas de pedra, mais estreitas embaixo, como as de Ennedi, no Chade). Origem no chão.
#   A pedra é modelada como volume, remalhada e comida pelo vento: camadas horizontais duras e moles, com beirais.
# Uso: blender -b --python m509_kit_travessia.py -- <saída.glb> [foto.png]
import bpy, math, sys
from mathutils import Vector, noise
args = sys.argv[sys.argv.index('--') + 1:]; OUT = args[0]; FOTO = args[1] if len(args) > 1 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
m = bpy.data.materials.new('Arenito'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .94
a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
lerp = lambda x, y, k: x + (y - x) * k
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (v - a) / (b - a))))

def camada(z, sem):
    """-1 (mole, recuada) a 1 (dura, em beiral): bancos de espessura desigual."""
    q = z * .5 + 2.2 * noise.noise(Vector((sem, 0, z * .09))); s = math.sin(q * 3.1 + sem); return sm(-.25, .1, s) * 1.5 - .75 + .25 * math.sin(q * 11)
CORES = [(.66, .39, .23), (.76, .49, .29), (.82, .58, .37), (.70, .43, .25), (.86, .66, .45)]
def rocha(nome, bolas, voxel, sem, alvo, eixo):
    """bolas: (x, y, z, raio). eixo(co) = ponto do miolo, para saber para que lado é 'fora'."""
    mb = bpy.data.meshes.new(nome); objs = []
    for (x, y, z, r) in bolas:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z)); objs.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = nome
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; bpy.ops.object.modifier_apply(modifier='r')
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .6; s.iterations = 9; bpy.ops.object.modifier_apply(modifier='s')
    me = o.data; val = []
    for v in me.vertices:
        co = v.co.copy(); fora = co - eixo(co); fora.z = 0; fora = fora.normalized() if fora.length > .01 else Vector((1, 0, 0)); S = Vector((sem * 7, 0, 0))
        c = camada(co.z + .5 * noise.noise(co * .11 + S), sem); racha = abs(noise.noise(Vector((co.x * .33, co.y * .33, co.z * .05)) + S)); grao = noise.noise(co * .9 + S)
        d = c * .3 + noise.noise(co * .14 + S) * 1.7 - max(0, .09 - racha) * 9 + grao * .34 + noise.noise(co * 2.1 + S) * .16
        v.co += fora * d; v.co.z += noise.noise(co * .5 + S * 2) * .3; val.append((c, racha, grao))
    dc = o.modifiers.new('d', 'DECIMATE'); 
    if 'Col' not in me.color_attributes: me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    col = me.color_attributes['Col']; me.calc_loop_triangles(); nor = [v.normal.copy() for v in me.vertices]
    for i, v in enumerate(me.vertices):
        c, racha, grao = val[i]; q = v.co.z * .3 + .8 * noise.noise(Vector((v.co.x * .05, v.co.y * .05, v.co.z * .2 + sem))); k = q % 1; j = int(math.floor(q)) % 5; A, B = CORES[j], CORES[(j + 1) % 5]
        cor = [lerp(A[n], B[n], sm(.55, 1, k)) for n in range(3)]; esc = (1 - .42 * sm(.08, 0, racha)) * (.86 + .14 * c) * (1 + .16 * grao); up = nor[i].z
        cor = [x * esc for x in cor]; cor = [lerp(cor[n], (.86, .66, .43)[n], .75 * sm(.45, .85, up)) for n in range(3)]  # areia pousada em cima
        cor = [lerp((.80, .58, .36)[n], cor[n], sm(-.5, 3.2, v.co.z)) for n in range(3)]  # pé coberto de areia
        if up < -.3: cor = [x * .7 for x in cor]
        col.data[i].color_srgb = (*[max(0, min(1, x)) for x in cor], 1)
    dc.ratio = min(1, alvo / sum(len(p.vertices) - 2 for p in me.polygons)); bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth_by_angle(angle=.75) if hasattr(bpy.ops.object, 'shade_smooth_by_angle') else bpy.ops.object.shade_smooth()
    me.materials.clear(); me.materials.append(m); return o

# ---- Arco: vão livre de 21 m de largura por 20 m de altura; pernas de ~7 m; topo a 28 m ----
B = []
for i in range(41):
    t = i / 40; a = math.pi * t; x = -math.cos(a) * 14.4; z = math.sin(a) ** .8 * 24.4; g = 3.9 - 1.0 * math.sin(a) + (1.5 if t < .5 else .5) * abs(math.cos(a)) ** 3
    B.append((x * (1.04 if t < .5 else 1), .8 * math.sin(t * 5), z, g))
for s, g in ((-1, 5.2), (1, 4.4)):
    for z in (-3, 0, 3): B.append((s * 15.2, 0, z, g - z * .12))
B += [(-19.5, 1.5, 0, 3.6), (-22, -.5, -.8, 2.6), (19, -1.4, -.4, 2.7), (-8.5, .6, 25.3, 2.6), (-11.5, .2, 23.6, 2.8)]
rocha('Arco', B, .42, 3.1, 17000, lambda c: Vector((14.4 * (1 if c.x > 0 else -1) if c.z < 14 else c.x * .72, 0, c.z)))
# ---- Agulhas: pé cavado pelo vento, cabeça mais larga; 38 e 33 m ----
def agulha(nome, alt, sem, incl, cab):
    B = []
    for i in range(27):
        t = i / 26; z = -2 + t * (alt - 1); g = 4.0 - .8 * math.exp(-((z - 5) / 4.5) ** 2) - .8 * t + cab * math.exp(-((t - .8) / .12) ** 2) - (1.5 * sm(.92, 1, t))
        B.append((incl * t * t * 4 + .5 * math.sin(t * 7 + sem), .6 * math.sin(t * 5 + sem * 2), z, max(1.1, g)))
    B += [(3.9, 2.1, -.6, 2.2), (-3.4, -2.6, -.9, 2.6), (1, -4.3, -1, 1.9)]
    rocha(nome, B, .4, sem, 9000, lambda c: Vector((incl * (c.z / alt) ** 2 * 4 if c.z > 0 else 0, 0, c.z)))
agulha('AgulhaA', 38, 5.7, .35, 1.5); agulha('AgulhaB', 33, 9.2, -.5, .7)

print('TRI', {o.name: (sum(len(p.vertices) - 2 for p in o.data.polygons), [round(x, 1) for x in o.dimensions]) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; O['AgulhaA'].location = (34, 6, 0); O['AgulhaB'].location = (-36, 9, 0)
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; l = bpy.data.lights.new('s', 'SUN'); o = O.new('s', l); o.rotation_euler = (.8, .2, .5); s.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.lens = 32; o = O.new('c', c); o.location = (0, -92, 14); o.rotation_euler = (1.54, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1400, 760; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
