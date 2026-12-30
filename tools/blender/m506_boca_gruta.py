# Mod 506 — a boca da gruta do carrasco (Ato III): paredão de rocha numa peça só, com neve em cima, garganta, pingentes e as
#   duas folhas do portão de ferro. Troca o paredão antigo, que era feito de bolas facetadas pelo código do jogo.
# Uso: blender -b --python m506_boca_gruta.py -- <saída.glb> [foto.png]
import os
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm500_kit_cerco.py'), encoding='utf-8').read()
exec(compile(base[:base.index('M1, M2, M3')], 'm500-ferramentas', 'exec'))
RO, NEVE = (.25, .28, .33), (.86, .91, .97)
FE, FE2, BR = (.13, .135, .145), (.24, .22, .21), (.46, .33, .16)

def ruido(x, y, z, e): return noise.noise(Vector((x, y, z)) * e)
def crista(x, y, z, e): return 1 - 2 * abs(noise.noise(Vector((x, y, z)) * e))
def vao(a):  # contorno da boca: 3,1 m de lado e 4,1 de alto, com pedra irregular
    k = 1 + .07 * math.sin(a * 5.3 + 1) + .05 * math.sin(a * 11 + .4); return math.cos(a) * 3.15 * k, math.sin(a) * 4.1 * k
# leque de pedra: de a = -8° a 188°, da garganta (s < 0) até a crista e as costas do morro (s = 1)
NA, NF, NG = 96, 34, 9; vs, fs = [], []
for i in range(NA + 1):
    a = math.radians(-8 + 196 * i / NA); x0, z0 = vao(a); dx, dz = math.cos(a), math.sin(a) + .12
    borda = 10.2 + 1.6 * ruido(math.cos(a) * 2, 3, math.sin(a) * 2, 1.1) + 1.1 * max(0, math.sin(a)) * crista(dx * 3, 1, 0, 1.3)
    for j in range(NG): # garganta: entra 5 m no morro
        t = 1 - j / NG; k = 1 - .1 * t + .05 * ruido(x0, t * 6, z0, .8); vs.append((x0 * k, .4 + 5.2 * t + .2 * ruido(x0, t * 4, z0, .9), z0 * k))
    for j in range(NF + 1):
        t = j / NF; r = borda * (t ** 1.12) ; x = x0 + dx * r * (1.02 if abs(dx) > .6 else .9); z = z0 + dz * r * .78
        y = -1.1 * math.sin(min(1, t * 3.2) * math.pi) * .75 + 5.6 * t ** 2.2 # beiço para a frente e morro para trás
        faixa = z * .62 + .35 * ruido(x, 0, z, .22); degrau = (faixa - math.floor(faixa)); y += .55 * (degrau ** 3) * min(1, t * 5) # camadas da rocha
        d = .95 * crista(x, y, z, .23) + .5 * crista(x + 9, y, z, .55) + .2 * ruido(x, y, z, 1.5); f = min(1, .15 + t * 4)
        vs.append((x + .45 * ruido(x, 5, z, .4) * f, y - d * f * .85, max(-.7, z + .5 * ruido(x, 9, z, .45) * f)))
L = NG + NF + 1
for i in range(NA):
    for j in range(L - 1): q = i * L + j; fs.append((q, q + 1, q + L + 1, q + L))
me = bpy.data.meshes.new('r'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('r', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
if sum(p.normal.y for p in me.polygons) > 0: me.flip_normals()
# faces grandes quebradas em planos, como pedra lascada
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .52; bpy.ops.object.modifier_apply(modifier='d')
tinta(o, PED, RO, var=.5, esc=.55); col = me.color_attributes['Col']
for p in me.polygons:
    n = p.normal; c = p.center; dentro = c.y > .3 and abs(c.x) < 3.4 and c.z < 4.4
    for li in p.loop_indices:
        v = me.vertices[me.loops[li].vertex_index].co; k = list(col.data[li].color)[:3]; fenda = .72 + .5 * max(0, min(1, crista(v.x, v.y, v.z, .23)))
        k = [x * fenda for x in k]; ne = 0 if dentro else max(0, min(1, (n.z - .42 + .25 * ruido(v.x, v.y, v.z, .7)) * 3.2)); pe = max(0, 1 - v.z / 1.0) * .55 * (0 if dentro else 1); ne = max(ne, pe)
        if dentro: esc = max(.12, 1 - (v.y - .2) / 4.2); k = [k[0] * esc * .8, k[1] * esc * .95, k[2] * esc * 1.25]
        col.data[li].color = (*[k[q] + (NEVE[q] - k[q]) * ne for q in range(3)], 1)
for p in me.polygons: p.use_smooth = False
pecas.append(o)
# rochas soltas no pé
for x, y, r in ((-5.3, -2.3, .75), (-6.4, -1.6, 1.1), (5.6, -2.0, .95), (6.9, -1.3, .7), (-4.5, -3.1, .38), (4.6, -3.0, .45)):
    pedra(r, (x, y, r * .35), (1.2, 1, .8), PED, RO, torto=.45, var=.45, esc=1.4, topo=NEVE)
junta('Boca')
# pingentes de gelo na boca
random.seed(506)
for i in range(19):
    a = math.radians(24 + 132 * i / 18 + random.uniform(-3, 3)); x, z = vao(a); h = random.uniform(.35, 1.15); tubo((x * .97, -.12 + random.uniform(-.15, .2), z * .985 + .12), (x * .97 + .02, -.1, z * .985 - h), random.uniform(.07, .13), GEL, (.72, .88, 1), r2=.006, lados=7, var=.12)
junta('Pingentes')
# portão: duas folhas de barras com cinta, ponta e tranca. Origem na dobradiça, no chão; a folha abre para +X.
def folha(nome, s):
    W = 2.72; alto = lambda x: 4.05 * math.sqrt(max(.02, 1 - ((W - x) / 3.15) ** 2)) - .12  # segue o arco da boca
    for i in range(8):
        x = .14 + i * (W - .2) / 7; h = alto(x); tubo((s * x, 0, .06), (s * x, 0, h), .042, FER, FE, lados=7); tubo((s * x, 0, h - .02), (s * x, 0, h + .2), .06, FER, FE2, r2=.004, lados=4)
    for z in (.32, 1.55, 2.5): 
        x0 = .06 if alto(.14) > z else next(k * .02 for k in range(200) if alto(k * .02) > z + .05); caixa((W - x0 + .02, .07, .13), (s * (x0 + W) / 2, 0, z), FER, FE2, bev=.012)
        for i in range(8):
            x = .14 + i * (W - .2) / 7
            if x > x0: tubo((s * x, -.03, z), (s * x, -.075, z), .034, FER, BR, lados=7)
    caixa((.09, .09, 2.2), (s * .05, 0, 1.15), FER, FE, bev=.012)
    if s > 0: caixa((.62, .16, .52), (W - .22, -.05, 1.55), FER, FE2, bev=.03); torno([(0, 0), (.11, 0), (.09, .03), (0, .03)], (W - .22, -.13, 1.58), FER, BR, lados=14); caixa((.035, .02, .15), (W - .22, -.17, 1.52), FER, (.02, .02, .02))
    junta(nome)
folha('FolhaE', 1); folha('FolhaD', -1)
print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    bpy.data.objects['FolhaE'].location = (-2.75, .25, 0); bpy.data.objects['FolhaD'].location = (2.75, .25, 0)
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .5, 1)
    c = bpy.data.cameras.new('c'); c.lens = 30; o = bpy.data.objects.new('c', c); o.location = (6, -19, 3.4); o.rotation_euler = (1.6, 0, .3); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x = 1200; s.render.resolution_y = 700; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
