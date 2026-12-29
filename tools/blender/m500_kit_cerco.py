# Mod 500 — kit da noite na estalagem e do castelo (Ato III). Gera CercoKit.glb com objetos nomeados:
#   Braseiro (cesto de ferro sobre base de pedra, com lenha),
#   Tabua (uma tábua pregada), Oleo (jarro de óleo), Ano (cristal com os anos roubados) + AnoBase, ParedeGelo (a porta do
#   castelo fechada) e Tronco (cerejeira derrubada).
# Uso: blender -b --python m500_kit_cerco.py -- <saída.glb> [foto.png]
import bpy, math, random, sys
from mathutils import Vector, noise
args = sys.argv[sys.argv.index('--') + 1:]; OUT = args[0]; FOTO = args[1] if len(args) > 1 else None
random.seed(500)
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rough=.85, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m
MAD = mat('Madeira'); PED = mat('Pedra', .95); FER = mat('Ferro', .5, .75)
GEL = mat('Gelo', .12, 0, (.30, .58, .92), .30); ANO = mat('Ano', .1, 0, (.45, .80, 1.0), 1.5); FLO = mat('Flor', .9)

def tinta(o, m, base, var=.22, esc=2.2, veio=None, topo=None):
    me = o.data
    if 'Col' not in me.color_attributes: me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    col = me.color_attributes['Col']; mw = o.matrix_world; nm = mw.to_3x3()
    for p in me.polygons:
        up = (nm @ p.normal).normalized().z
        for li in p.loop_indices:
            v = mw @ me.vertices[me.loops[li].vertex_index].co
            q = Vector((v.x * (veio[0] if veio else 1), v.y * (veio[1] if veio else 1), v.z * (veio[2] if veio else 1)))
            k = 1 - var * (noise.noise(q * esc) * .5 + .5) - var * .5 * (noise.noise(q * esc * 4) * .5 + .5)
            c = [min(1, base[i] * k) for i in range(3)]
            if topo and up > .55: c = [c[i] + (topo[i] - c[i]) * min(1, (up - .55) * 2.6) for i in range(3)]
            col.data[li].color = (*c, 1)
    me.materials.clear(); me.materials.append(m)

pecas = []
def fim(o, m, cor, bev=0, **k):
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    bpy.context.view_layer.update(); tinta(o, m, cor, **k); pecas.append(o); return o
def caixa(s, loc, m, cor, rot=(0, 0, 0), bev=.012, cortes=0, torto=0, **k):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if cortes:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=cortes); bpy.ops.object.mode_set(mode='OBJECT')
        for v in o.data.vertices: v.co += Vector((noise.noise(v.co * 3.1 + Vector((loc[0], 0, 9))), noise.noise(v.co * 3.3 + Vector((4, loc[2], 0))), noise.noise(v.co * 2.9 + Vector((7, 1, loc[1]))))) * torto
    return fim(o, m, cor, bev, **k)
def tubo(a, b, r, m, cor, r2=None, lados=10, **k):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler())
    return fim(bpy.context.object, m, cor, **k)
def anel(r, f, loc, m, cor, rot=(0, 0, 0), n=28, l=8, **k):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=f, major_segments=n, minor_segments=l, location=loc, rotation=rot); return fim(bpy.context.object, m, cor, **k)
def pedra(r, loc, s, m, cor, sub=2, torto=.18, **k):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = bpy.context.object
    for v in o.data.vertices: v.co *= 1 + torto * noise.noise(v.co * (1.7 / r) + Vector(loc) * 3)
    o.scale = s; return fim(o, m, cor, **k)
def torno(perfil, loc, m, cor, lados=32, **k):
    vs, fs, n = [], [], len(perfil)
    for i in range(lados):
        a = i / lados * math.tau
        for r, z in perfil: vs.append((math.cos(a) * r, math.sin(a) * r, z))
    for i in range(lados):
        for j in range(n - 1): a = i * n + j; b = ((i + 1) % lados) * n + j; fs.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); o.location = loc
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth(); return fim(o, m, cor, **k)
def cristal(alt, r, loc, incl, m, cor, giro=0, lados=6, ponta=.32, bev=None, **k):
    vs = []; fs = []
    for z, q in ((0, .72), (alt * .18, 1), (alt * (1 - ponta), .86)):
        for i in range(lados):
            a = i / lados * math.tau + giro; w = q * (1 + .16 * math.sin(i * 2.7 + giro * 5)); vs.append((math.cos(a) * r * w, math.sin(a) * r * w, z + (.06 * alt * math.sin(i * 1.9) if q == .86 else 0)))
    vs.append((r * .12, -r * .08, alt)); t = len(vs) - 1
    for j in range(2):
        for i in range(lados): a = j * lados + i; b = j * lados + (i + 1) % lados; fs.append((a, b, b + lados, a + lados))
    for i in range(lados): fs.append((2 * lados + i, 2 * lados + (i + 1) % lados, t))
    fs.append(tuple(reversed(range(lados))))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = incl; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    return fim(o, m, cor, .02 * min(1, r * 3) if bev is None else bev, **k)
def junta(nome):
    global pecas
    bpy.ops.object.select_all(action='DESELECT')
    for o in pecas: o.select_set(True)
    bpy.context.view_layer.objects.active = pecas[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = nome; o.data.name = nome
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); pecas = []; return o

M1, M2, M3 = (.36, .23, .13), (.27, .17, .10), (.46, .31, .18)
P1, NEVE, F1, B1, G1 = (.42, .43, .46), (.92, .95, .99), (.13, .13, .14), (.62, .40, .16), (.60, .82, .96)

# ---- Braseiro ----
for i in range(9):
    a = i / 9 * math.tau; pedra(.24, (math.cos(a) * .52, math.sin(a) * .52, .12), (1, .85, .7), PED, P1, topo=NEVE)
for i in range(3):
    a = i / 3 * math.tau + .5; c, s = math.cos(a), math.sin(a)
    tubo((c * .5, s * .5, .05), (c * .3, s * .3, .78), .035, FER, F1); tubo((c * .3, s * .3, .78), (c * .56, s * .56, 1.28), .03, FER, F1); tubo((c * .56, s * .56, 1.28), (c * .68, s * .68, 1.40), .03, FER, F1, r2=.008)
torno([(.06, .74), (.24, .76), (.40, .86), (.50, 1.0), (.55, 1.12), (.51, 1.12), (.45, 1.0), (.36, .90), (.2, .82), (.02, .80)], (0, 0, 0), FER, F1)
for z, r in ((1.12, .54), (.98, .50)): anel(r, .022, (0, 0, z), FER, (.2, .19, .18))
anel(.27, .02, (0, 0, .42), FER, F1)
for i in range(7):
    a = i * .9; tubo((math.cos(a) * .36, math.sin(a) * .36, .92), (-math.cos(a) * .12, -math.sin(a) * .12, 1.24 + .03 * (i % 3)), .055, MAD, (.12, .08, .06), lados=8, var=.5)
junta('Braseiro')

# ---- Tábua e óleo ----
caixa((2.5, .055, .26), (0, 0, 0), MAD, M3, cortes=3, torto=.03, veio=(.5, 5, 7), bev=.01, var=.34)
for x in (-1.1, 1.1):
    for z in (-.06, .06): tubo((x, .02, z), (x, .05, z), .02, FER, F1, lados=8)
junta('Tabua')
torno([(.0, 0), (.15, 0), (.2, .05), (.23, .18), (.2, .32), (.1, .42), (.075, .48), (.1, .53), (.085, .535), (.05, .48), (.0, .47)], (0, 0, 0), PED, (.45, .24, .13), var=.3)
anel(.075, .02, (.0, .16, .42), PED, (.40, .21, .12), rot=(0, math.pi / 2, 0), n=18); tubo((0, 0, .49), (0, 0, .58), .05, MAD, (.7, .55, .36)); anel(.205, .012, (0, 0, .3), MAD, (.6, .5, .32), n=24)
junta('Oleo')

# ---- Ano: o cristal que guarda a vida roubada ----
for i in range(10):
    a = i / 10 * math.tau; pedra(.27, (math.cos(a) * .58, math.sin(a) * .58, .10), (1, .8, .62), PED, (.26, .29, .36), topo=(.62, .78, .92))
for i in range(9):
    a = i * .698 + .2; d = .38 + .1 * (i % 3); cristal(.55 + .32 * ((i * 5) % 4) / 3, .11 + .03 * (i % 2), (math.cos(a) * d, math.sin(a) * d, .05), (-math.sin(a) * .42, math.cos(a) * .42, 0), GEL, G1, giro=i)
junta('AnoBase')
cristal(2.15, .36, (0, 0, .15), (.03, -.02, 0), ANO, (.72, .92, 1.0), giro=.3, var=.16); cristal(1.35, .2, (.27, .1, .15), (-.1, .22, 0), ANO, (.62, .87, 1.0), giro=1.1, var=.16); cristal(1.1, .17, (-.24, -.14, .15), (.14, -.24, 0), ANO, (.62, .87, 1.0), giro=2, var=.16)
junta('Ano')

# ---- A porta do castelo, fechada com gelo (11 m x 8,5 m, 2 m de fundo) ----
for i in range(46):
    x = -5.6 + 11.2 * ((i * .618) % 1); h = 5.2 + 3.4 * (1 - abs(x) / 6.4) + random.uniform(-1.1, .9); y = random.uniform(-.7, .7)
    cristal(h, random.uniform(.52, .92), (x, y, -.2), (random.uniform(-.10, .10) + y * .06, x * .018 + random.uniform(-.07, .07), 0), GEL, (.50 + .14 * random.random(), .74, .93), giro=random.random() * 6, lados=6 + i % 2, var=.28, esc=.7, bev=0)
for i in range(30):
    x = random.uniform(-6, 6); cristal(random.uniform(.8, 2.4), random.uniform(.2, .42), (x, random.choice((-1, 1)) * random.uniform(.9, 1.5), -.1), (random.uniform(-.5, .5), random.uniform(-.4, .4), 0), GEL, G1, giro=i, var=.2, bev=0)
for i in range(16): pedra(random.uniform(.35, .7), (random.uniform(-6.2, 6.2), random.choice((-1, 1)) * random.uniform(1.1, 1.8), 0), (1.3, 1, .5), PED, NEVE, var=.06)
junta('ParedeGelo')

# ---- Cerejeira derrubada ----
P = [(-3.1, 0, .42), (-1.7, .08, .46), (-.2, -.05, .52), (1.2, .1, .60), (2.5, 0, .78)]
for i in range(4): tubo(P[i], P[i + 1], .36 - i * .06, MAD, (.22, .15, .13), r2=.30 - i * .06, lados=12, var=.4, veio=(.8, 5, 5))
tubo((-3.16, 0, .42), (-3.10, 0, .42), .33, MAD, (.72, .50, .32), lados=12)
flor = []
def galho(a, d, comp, r, n):
    a = Vector(a); b = a + d * comp; b.z = max(.12, b.z); tubo(a, b, r, MAD, (.22, .15, .13), r2=r * .55, lados=7, var=.4)
    if n:
        for k in range(3): galho(a + (b - a) * (.55 + .22 * k), (d + Vector((random.uniform(-.8, .8), random.uniform(-.8, .8), random.uniform(-.25, .7)))).normalized(), comp * .62, r * .5, n - 1)
    else: flor.append(b)
for i, (x, y, z) in enumerate(((.6, .1, .7), (1.2, -.1, .75), (1.8, .1, .85), (2.4, 0, .9), (2.5, .05, .8))): galho((x, y, z), Vector((.55, (-1) ** i * .75, .42 + .1 * i)).normalized(), 1.5, .13, 2)
for p in flor:
    for k in range(5): pedra(random.uniform(.1, .2), (p.x + random.uniform(-.28, .28), p.y + random.uniform(-.28, .28), max(.08, p.z + random.uniform(-.2, .24))), (1, 1, .7), FLO, (.95, .62 + random.random() * .14, .74 + random.random() * .1), sub=1, torto=.4, var=.12)
junta('Tronco')

# ---- O trenó onde os demônios levam gente ----
for s in (-1, 1):
    tubo((-1.5, s * .55, .07), (1.45, s * .55, .07), .05, MAD, M2, lados=8, veio=(.6, 5, 5)); tubo((1.45, s * .55, .07), (1.85, s * .55, .26), .05, MAD, M2, lados=8); tubo((1.85, s * .55, .26), (1.98, s * .55, .62), .045, MAD, M2, r2=.03, lados=8)
    for x in (-1.1, 0, 1.1): caixa((.09, .09, .34), (x, s * .55, .22), MAD, M1)
    caixa((2.9, .1, .08), (0, s * .55, .41), MAD, M1, cortes=2, torto=.012, veio=(.6, 5, 5))
for i in range(9): caixa((.26, 1.36, .05), (-1.3 + i * .325, 0, .475), MAD, M3 if i % 2 else M1, rot=(0, 0, (i % 3 - 1) * .02), cortes=1, torto=.014, veio=(5, .6, 5))
tubo((1.98, -.56, .6), (1.98, .56, .6), .035, MAD, M2, lados=8)
caixa((.14, .14, 1.25), (-1.15, 0, 1.1), MAD, M2, cortes=2, torto=.02, veio=(6, 6, .6)); anel(.12, .025, (-1.05, 0, 1.45), FER, F1, rot=(0, math.pi / 2, 0), n=16)
for i in range(12):
    q = i / 11; anel(.055, .016, (-1.0 + q * 1.0, .06 * math.sin(i), 1.36 - .82 * q + .05 * math.sin(q * 3.1)), FER, F1, rot=(math.pi / 2 if i % 2 else 0, .6, 0), n=10, l=5)
junta('Treno')

# ---- Posto da vigia, abandonado (aberto na frente, −y) ----
for x in (-1.25, 1.25):
    for y in (-.8, .8): caixa((.15, .15, 2.4 if y < 0 else 2.15), (x, y, 1.2 if y < 0 else 1.07), MAD, M1, cortes=2, torto=.02, veio=(6, 6, .6))
for i in range(8): caixa((2.75, .05, .235), (0, .84, .16 + i * .245), MAD, M3 if i % 3 else M1, rot=(0, (i % 3 - 1) * .008, 0), cortes=2, torto=.014, veio=(.5, 5, 6))
for s in (-1, 1):
    for i in range(5): caixa((.05, 1.7, .235), (s * 1.29, 0, .16 + i * .245), MAD, M1 if i % 2 else M3, cortes=2, torto=.014, veio=(5, .5, 6))
for i in range(7): caixa((.46, 2.25, .05), (-1.42 + i * .473, 0, 2.36), MAD, M1 if i % 2 else M2, rot=(-.14, 0, 0), cortes=1, torto=.014, veio=(5, .5, 5))
caixa((3.4, 2.3, .15), (0, .02, 2.46), PED, NEVE, rot=(-.14, 0, 0), cortes=4, torto=.09, var=.05, bev=.05)
caixa((2.2, .42, .07), (0, .55, .5), MAD, M3, cortes=2, torto=.012, veio=(.5, 5, 5))
for x in (-.9, .9): caixa((.1, .36, .48), (x, .55, .24), MAD, M2)
for i in range(7): pedra(.3 + .1 * (i % 3), (-1.5 + i * .5, .95 + .1 * (i % 2), .04), (1.3, 1, .6), PED, NEVE, var=.05)
junta('Posto')

nomes = [o.name for o in bpy.data.objects]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True)
print('KIT', [(o.name, len(o.data.polygons)) for o in bpy.data.objects])
if FOTO:
    sc = bpy.context.scene; lay = {'Braseiro': (-6, 0, 0), 'Tabua': (-1.2, 0, .8), 'Oleo': (-1.2, -.4, 0), 'AnoBase': (1.2, 0, 0), 'Ano': (1.2, 0, 0), 'Tronco': (5.6, 0, 0), 'ParedeGelo': (0, 12, 0), 'Treno': (-9.2, 1, 0), 'Posto': (-9, 6, 0)}
    for n, l in lay.items(): bpy.data.objects[n].location = l
    for v, e, c in (((40, 0, 30), 3.2, (1, .93, .84)), ((60, 0, 210), 1.3, (.6, .75, 1))):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(q) for q in v]; sc.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .13, .19, 1); sc.world = w
    c = bpy.data.cameras.new('c'); c.lens = 32; o = bpy.data.objects.new('c', c); o.location = (0, -13, 4.6); o.rotation_euler = (math.radians(80), 0, 0); sc.collection.objects.link(o); sc.camera = o
    try: sc.render.engine = 'BLENDER_EEVEE'
    except TypeError: sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.render.resolution_x, sc.render.resolution_y = 1500, 760; sc.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
