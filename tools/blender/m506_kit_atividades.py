# Mod 506 — peças das atividades que não são luta (AtividadesKit.glb):
#   Comporta (arco de basalto com calha de ferro por onde a lava desce), Grade (a chapa que fecha a calha),
#   Pedestal + Volante (o que o herói gira), Bengala, Trouxa, Lampiao (o que os congelados da gruta carregam), Chave.
# Usa as ferramentas do kit da noite (m500_kit_cerco.py), sem repetir as peças dele.
# Uso: blender -b --python m506_kit_atividades.py -- <saída.glb> [foto.png]
import os, re
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm500_kit_cerco.py'), encoding='utf-8').read()
exec(compile(base[:base.index('M1, M2, M3')], 'm500-ferramentas', 'exec'))
BAS, BAS2, FE, FE2, BR = (.20, .17, .16), (.27, .22, .20), (.17, .16, .165), (.30, .24, .20), (.58, .38, .16)
COURO, PANO, PANO2 = (.33, .19, .10), (.34, .27, .20), (.42, .16, .12)
VID = mat('Vidro', .2, 0, (1.0, .62, .22), 1.6)

# ---- Comporta: vão de 11 m; a origem fica no chão, no meio do caminho ----
for s in (-1, 1):
    x = s * 6.3
    caixa((2.3, 2.5, .8), (x, 0, -.1), PED, BAS, bev=.08, cortes=2, torto=.12)
    for i, (w, z, h) in enumerate(((1.75, 1.35, 2.2), (1.55, 3.5, 2.2), (1.4, 5.6, 2.1))):
        caixa((w, w * 1.05, h), (x + .05 * (i - 1), .04 * i, z), PED, BAS2 if i % 2 else BAS, bev=.09, cortes=3, torto=.16, rot=(0, 0, .03 * (i - 1)))
    for z in (2.45, 4.6): caixa((1.95, 1.95, .2), (x, 0, z), FER, FE, bev=.03)
    for z in (2.45, 4.6):
        for k in (-1, 1): tubo((x + k * .6, -1.0, z), (x + k * .6, -1.05, z), .09, FER, FE2, lados=8)
    caixa((2.2, 2.3, .5), (x, 0, 6.85), PED, BAS, bev=.08, cortes=2, torto=.1)
    tubo((x, .2, 7.1), (x * 1.05, .3, 9.3), .55, PED, BAS, r2=.06, lados=6, var=.4)
    tubo((x * 1.09, .1, 7.05), (x * 1.18, .2, 8.4), .32, PED, BAS2, r2=.04, lados=5, var=.4)
# viga e calha
caixa((13.6, 1.5, .7), (0, .35, 7.0), PED, BAS2, bev=.08, cortes=5, torto=.14)
caixa((11.4, .16, .95), (0, -.62, 6.95), FER, FE, bev=.03); caixa((11.4, 1.0, .14), (0, -.2, 6.5), FER, FE, bev=.03)
for i in range(7):
    x = -5.1 + i * 1.7; caixa((.16, .3, 1.15), (x, -.74, 6.95), FER, FE2, bev=.02); tubo((x, -.9, 7.2), (x, -.95, 7.2), .07, FER, BR, lados=8)
for i in range(5): pedra(.55, (-4.6 + i * 2.3, .5, 7.45), (1, .8, .6), PED, BAS, torto=.35)
junta('Comporta')
# ---- Grade: chapas que descem na frente da calha ----
for i in range(6):
    caixa((1.78, .13, 1.5), (-4.5 + i * 1.8, 0, 0), FER, FE2 if i % 2 else FE, bev=.03)
    tubo((-4.5 + i * 1.8, -.08, -.7), (-4.5 + i * 1.8, -.08, -1.15), .16, FER, FE, r2=.02, lados=4)
for z in (-.45, .45): caixa((11, .1, .16), (0, -.1, z), FER, FE2, bev=.02)
for i in range(11): tubo((-5 + i, -.14, .45), (-5 + i, -.2, .45), .06, FER, BR, lados=8)
junta('Grade')

# ---- Pedestal e volante ----
torno([(.02, 0), (.62, 0), (.64, .12), (.46, .2), (.34, .5), (.3, .8), (.36, .95), (.3, 1.04), (.02, 1.06)], (0, 0, 0), PED, BAS2, lados=10)
for z in (.16, .92): anel(.42 if z < .5 else .35, .045, (0, 0, z), FER, FE)
tubo((0, 0, .95), (0, -.32, 1.22), .1, FER, FE); tubo((0, -.28, 1.18), (0, -.42, 1.31), .13, FER, BR, r2=.1)
junta('Pedestal')
anel(.56, .055, (0, 0, 0), FER, FE2, n=36, l=10); anel(.17, .05, (0, 0, 0), FER, BR, n=20)
for i in range(6):
    a = i / 6 * math.tau; c, s = math.cos(a), math.sin(a); tubo((c * .1, s * .1, 0), (c * .56, s * .56, 0), .034, FER, FE)
    tubo((c * .56, s * .56, 0), (c * .76, s * .76, 0), .04, MAD, COURO, r2=.048); pedra(.055, (c * .78, s * .78, 0), (1, 1, 1), FER, BR, sub=1, torto=0)
torno([(.0, -.07), (.12, -.06), (.13, .06), (.05, .12), (0, .13)], (0, 0, 0), FER, BR, lados=12)
junta('Volante')

# ---- Bengala: origem no punho, cabo para cima ----
p = [(0, 0, -.86), (.012, 0, -.55), (-.008, 0, -.2), (0, 0, .02)]
for a, b in zip(p, p[1:]): tubo(a, b, .021, MAD, COURO, r2=.024, veio=(6, 6, 1), var=.4)
for i in range(7):
    a0, a1 = i / 7 * 3.4, (i + 1) / 7 * 3.4; q = lambda a: (.07 - .07 * math.cos(a), 0, .02 + .07 * math.sin(a)); tubo(q(a0), q(a1), .024, MAD, COURO)
tubo((0, 0, -.86), (0, 0, -.93), .026, FER, BR, r2=.018); anel(.027, .008, (0, 0, .0), FER, BR, n=14)
junta('Bengala')
# ---- Trouxa: origem no meio das costas (o corpo fica em +Y) ----
bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=14, radius=.27, location=(0, -.2, -.06)); o = bpy.context.object
for v in o.data.vertices:
    k = 1 + .1 * noise.noise(v.co * 7) + .05 * math.sin(math.atan2(v.co.y, v.co.x) * 9) * max(0, v.co.z * 3); v.co *= k
o.scale = (1.15, .8, 1.05); bpy.ops.object.shade_smooth(); fim(o, FLO, PANO, var=.35, esc=6)
torno([(.0, 0), (.07, .0), (.05, .05), (.09, .12), (.11, .15), (.04, .13), (0, .1)], (0, -.2, .2), FLO, PANO2, lados=14)
tubo((-.36, -.2, .27), (.36, -.2, .27), .075, FLO, PANO2, lados=12); anel(.082, .014, (-.2, -.2, .27), MAD, COURO, (0, math.pi / 2, 0)); anel(.082, .014, (.2, -.2, .27), MAD, COURO, (0, math.pi / 2, 0))
for s in (-1, 1): tubo((s * .15, -.05, .24), (s * .17, .04, -.12), .018, MAD, COURO, lados=6)
junta('Trouxa')
# ---- Lampião: pendurado pela alça (origem no punho) ----
anel(.07, .008, (0, 0, -.03), FER, FE, (math.pi / 2, 0, 0), n=18)
torno([(0, 0), (.03, 0), (.09, -.05), (.1, -.07), (0, -.07)], (0, 0, -.09), FER, FE, lados=8); torno([(0, 0), (.1, 0), (.11, .035), (0, .035)], (0, 0, -.42), FER, FE, lados=8)
for i in range(4):
    a = i / 4 * math.tau + .78; tubo((math.cos(a) * .09, math.sin(a) * .09, -.15), (math.cos(a) * .09, math.sin(a) * .09, -.4), .009, FER, BR, lados=6)
torno([(0, 0), (.055, .0), (.066, .1), (.05, .2), (0, .22)], (0, 0, -.385), VID, (1, .7, .35), lados=14)
junta('Lampiao')
# ---- Chave de ferro ----
anel(.07, .016, (0, 0, .1), FER, BR, (math.pi / 2, 0, 0), n=20); tubo((0, 0, .04), (0, 0, -.2), .016, FER, FE2)
caixa((.075, .02, .03), (.045, 0, -.18), FER, FE2, bev=.004); caixa((.05, .02, .03), (.035, 0, -.12), FER, FE2, bev=.004)
junta('Chave')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    pos = {'Comporta': (0, 0, 0), 'Grade': (0, -1.2, 5.6), 'Pedestal': (-3, -6, 0), 'Volante': (-3, -6.42, 1.31), 'Bengala': (-1, -7, 1.3), 'Trouxa': (.4, -7, 1), 'Lampiao': (1.7, -7, 1.4), 'Chave': (2.8, -7, 1)}
    for n, p in pos.items(): bpy.data.objects[n].location = p
    bpy.data.objects['Volante'].rotation_euler = (.9, 0, 0)
    for n in ('Bengala', 'Trouxa', 'Lampiao', 'Chave'): bpy.data.objects[n].scale = (1.6,) * 3
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .37, .42, 1)
    l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.4; o = bpy.data.objects.new('s', l); o.rotation_euler = (.8, .2, .5); s.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.lens = 32; o = bpy.data.objects.new('c', c); o.location = (3, -16, 4.6); o.rotation_euler = (1.5, 0, .18); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1280, 760; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
