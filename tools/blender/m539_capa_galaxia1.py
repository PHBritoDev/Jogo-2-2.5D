# Mod 539 — a arte da tela "Galáxia 1": a Ganância do tamanho de uma catedral atrás de um morro de moedas e o herói pequeno diante dela.
#   Modelos do próprio jogo (NewGanancia1.glb e Prota_otimizado_2K.glb). Sai em duas camadas do mesmo quadro, para a tela mexer com o olhar:
#   <pasta>/fundo.png (sala, Ganância, morro) e <pasta>/frente.png (herói e moedas da frente, com transparência).
# Uso: blender -b --python m539_capa_galaxia1.py -- <pasta> [largura] [pose]
import bpy, math, random, sys, os
from mathutils import Vector, noise, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; PASTA = os.path.abspath(A[0]); LARG = int(A[1]) if len(A) > 1 else 2048; RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.makedirs(PASTA, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(539); rnd = random.random; seno, cos, TAU = math.sin, math.cos, math.tau
def camada(n): c = bpy.data.collections.new(n); S.collection.children.link(c); return c
FUNDO, FRENTE = camada('fundo'), camada('frente')
def poe(o, c):
    for q in list(o.users_collection): q.objects.unlink(o)
    c.objects.link(o)
def material(n, cor, metal=0, rug=.5, emite=0, luz=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rug
    if emite: b.inputs['Emission Color'].default_value = (*(luz or cor), 1); b.inputs['Emission Strength'].default_value = emite
    return m
OURO, OURO2, PEDRA = material('Ouro', (.95, .58, .16), 1, .28), material('Ouro2', (.75, .38, .08), 1, .4), material('Pedra', (.05, .038, .03), .1, .7)
def traz(arq, anim, t, alto, lugar, giro, col):
    antes = set(bpy.data.objects); acoes = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=os.path.join(RAIZ, arq)); novos = [o for o in bpy.data.objects if o not in antes]; arm = next(o for o in novos if o.type == 'ARMATURE')
    a = next(x for x in bpy.data.actions if x not in acoes and x.name.split('.')[0].startswith(anim)); ad = arm.animation_data
    for tr in list(ad.nla_tracks): ad.nla_tracks.remove(tr)
    ad.action = a
    if hasattr(ad, 'action_slot') and a.slots: ad.action_slot = a.slots[0]
    f0, f1 = a.frame_range; S.frame_set(int(f0 + (f1 - f0) * t)); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in novos:
        if o.type != 'MESH' or not o.data.materials: continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); n = bpy.data.objects.new(arq[:6], me); n.matrix_world = o.matrix_world.copy(); col.objects.link(n); out.append(n)
    for o in novos: bpy.data.objects.remove(o)
    bpy.context.view_layer.update(); vs = [o.matrix_world @ v.co for o in out for v in o.data.vertices]; lo, hi = min(v.z for v in vs), max(v.z for v in vs); k = alto / (hi - lo); cx, cy = (min(v.x for v in vs) + max(v.x for v in vs)) / 2, (min(v.y for v in vs) + max(v.y for v in vs)) / 2
    M = Matrix.Translation(lugar) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -cy, -lo))
    for o in out: o.matrix_world = M @ o.matrix_world
    return out
# ---- o morro de moedas ----
def morro(x, y): return 3.4 * math.exp(-((x - 3) ** 2 / 190 + (y - 13) ** 2 / 60)) + 2.0 * math.exp(-((x + 13) ** 2 / 70 + (y - 11) ** 2 / 50)) + 1.5 * math.exp(-((x - 17) ** 2 / 60 + (y - 8) ** 2 / 40)) + .5 * noise.noise(Vector((x * .3, y * .3, 1)))
def moeda():
    vs, fs, n = [], [], 20
    for r, z in ((0, .05), (.36, .05), (.38, .075), (.47, .075), (.5, .05), (.5, -.05), (.47, -.075), (0, -.075)): vs += [(cos(i / n * TAU) * r, seno(i / n * TAU) * r, z) for i in range(n)]
    for j in range(7): fs += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    me = bpy.data.meshes.new('moeda'); me.from_pydata(vs, [], [tuple(reversed(f)) for f in fs]); me.materials.append(OURO); return me
MO = moeda()
def joga(p, rot, k, col): o = bpy.data.objects.new('m', MO); o.location = p; o.rotation_euler = rot; o.scale = (k,) * 3; col.objects.link(o)
def chao(f, x0, x1, y0, y1, n, mat, col):
    vs = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n, f(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n) - .12) for j in range(n + 1) for i in range(n + 1)]; me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); me.materials.append(mat); o = bpy.data.objects.new('c', me); col.objects.link(o)
chao(morro, -34, 34, -3, 24, 90, OURO2, FUNDO)
for _ in range(8200):
    x, y = -26 + 52 * rnd(), -2 + 20 * rnd() ** .9; joga((x, y, morro(x, y) + .05 * rnd()), ((rnd() - .5) * 1.5, (rnd() - .5) * 1.5, rnd() * 6), .34 + .2 * rnd(), FUNDO)
for _ in range(150): t = rnd() * TAU; r = 5 + 9 * rnd(); joga((3 + cos(t) * r, 9 + rnd() * 9, 6 + rnd() * 16), (rnd() * 6, rnd() * 6, rnd() * 6), .3 + .25 * rnd(), FUNDO)
# ---- a Ganância, a coroa de pontas atrás dela e a sala ----
G = traz('NewGanancia1.glb', A[2] if len(A) > 2 else 'Idle_14', float(A[3]) if len(A) > 3 else .3, 30, (4.5, 21, -11.5), 0, FUNDO)
def tubo(a, b, r, r2, m, col, n=10): a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r2, depth=(b - a).length, location=(a + b) / 2, rotation=(b - a).to_track_quat('Z', 'Y').to_euler()); o = bpy.context.object; o.data.materials.append(m); poe(o, col); return o
C = Vector((4.5, 27, 14.5)); BR = material('Brasa', (1, .55, .12), 0, .5, 9, (1, .46, .08))
for R, r, m in ((9.6, .34, OURO), (8.7, .1, BR), (11.4, .14, OURO)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=10, location=C, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(m); poe(o, FUNDO)
for i in range(24): a = i / 24 * TAU + TAU / 48; L = 4.6 if i % 3 == 0 else 2.2; d = Vector((cos(a), 0, seno(a))); tubo(C + d * 9.6, C + d * (11.4 + L), .42 if i % 3 == 0 else .24, .02, OURO, FUNDO, 6)
for s in (-1, 1):
    for k in range(5):
        x, y = 4.5 + s * (15 + k * 3.2), 30 + k * 5 - abs(k - 1) * 2
        for w in range(6): a = w / 6 * TAU; tubo((x + cos(a) * 1.1, y + seno(a) * 1.1, -6), (x + cos(a) * 1.0, y + seno(a) * 1.0, 40), .62, .55, PEDRA, FUNDO, 8)
        for z in (3, 14, 25): bpy.ops.mesh.primitive_torus_add(major_radius=1.75, minor_radius=.24, location=(x, y, z)); o = bpy.context.object; o.data.materials.append(OURO2); poe(o, FUNDO)
# olhos acesos: duas brasas pequenas no rosto, achadas pela altura da cabeça
# ---- frente: herói no alto do primeiro monte e moedas perto da câmera ----
def perto(x, y): return .5 + 1.0 * math.exp(-((x + 1.2) ** 2 / 9 + (y + 9.5) ** 2 / 5)) - .045 * (x + 1.2) ** 2 * .35 + .12 * noise.noise(Vector((x * .8, y * .8, 4)))
chao(perto, -9, 7, -13.5, -7, 60, OURO2, FRENTE)
for _ in range(3600): x, y = -9 + 16 * rnd(), -13.5 + 6.3 * rnd(); joga((x, y, perto(x, y) + .02), ((rnd() - .5) * 1.4, (rnd() - .5) * 1.4, rnd() * 6), .17 + .07 * rnd(), FRENTE)
H = traz('Prota_otimizado_2K.glb', 'Combat_Stance', .1, 1.86, (-1.2, -9.4, perto(-1.2, -9.4) - .02), math.pi - .35, FRENTE)
# ---- luz ----
def luz(tipo, p, alvo, e, cor, tam=1, col=None):
    d = bpy.data.lights.new('l', tipo); d.energy = e; d.color = cor; o = bpy.data.objects.new('l', d); o.location = p; o.rotation_euler = (Vector(alvo) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); (col or S.collection).objects.link(o)
    if tipo == 'AREA': d.size = tam
    if tipo == 'SPOT': d.spot_size = 1.1; d.spot_blend = .8; d.shadow_soft_size = tam
luz('AREA', (4.5, 34, 20), (4.5, 10, 8), 15000, (1, .55, .18), 14); luz('AREA', (-14, 8, 22), (4, 20, 12), 7000, (1, .72, .40), 8); luz('AREA', (22, 12, 10), (6, 20, 12), 5200, (1, .30, .10), 6); luz('AREA', (4, 7, 4.5), (4.5, 20, 13), 2600, (1, .55, .18), 7); luz('SPOT', (-3, 2, 17), (3.6, 20, 15.5), 26000, (1, .80, .58), 1.5)
luz('AREA', (-4.5, -4.5, 6), (-1.2, -9.4, 2), 520, (1, .62, .25), 2.5); luz('AREA', (3.5, -6, 4), (-1.2, -9.4, 2), 380, (1, .42, .14), 2); luz('AREA', (-5, -15, 4), (-1.2, -9.4, 1.5), 130, (.62, .72, 1), 3)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; nt = W.node_tree; nt.nodes['Background'].inputs[0].default_value = (.030, .014, .006, 1); nt.nodes['Background'].inputs[1].default_value = 1
c = bpy.data.cameras.new('c'); c.lens = 34; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); cam.location = (-1.6, -16.2, 2.35); cam.rotation_euler = (Vector((.2, 6, 5.5)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = cam
S.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
S.eevee.taa_render_samples = 96; S.eevee.use_raytracing = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'; S.view_settings.exposure = -.35
S.render.resolution_x, S.render.resolution_y = LARG, LARG * 9 // 16; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
def tira(nome, some, vazio): some.hide_render = True; S.render.film_transparent = vazio; S.render.filepath = os.path.join(PASTA, nome); bpy.ops.render.render(write_still=True); some.hide_render = False
# névoa de ouro só no fundo
v = nt.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = .0042; v.inputs['Color'].default_value = (1, .62, .3, 1); v.inputs['Anisotropy'].default_value = .5; nt.links.new(v.outputs[0], nt.nodes['World Output'].inputs['Volume']); S.eevee.volumetric_end = 90
tira('fundo.png', FRENTE, False); nt.links.remove(nt.nodes['World Output'].inputs['Volume'].links[0]); tira('frente.png', FUNDO, True)
