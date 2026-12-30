# Mod 510 — peças da defesa de Eldória (GuinchoKit.glb), Ato VII:
#   Guincho (tambor com corrente enrolada, manivela e estacas; frente para -Y no Blender, +Z no jogo),
#   Arpao (ponta de ferro com farpas, deitada para -Y) e Elo (um elo grosso de corrente).
# Usa as ferramentas do kit da noite (m500_kit_cerco.py).
# Uso: blender -b --python m510_kit_guincho.py -- <saída.glb> [foto.png]
import os
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm500_kit_cerco.py'), encoding='utf-8').read()
exec(compile(base[:base.index('M1, M2, M3')], 'm500-ferramentas', 'exec'))
random.seed(510)
M, Mb, Mc = (.36, .22, .12), (.45, .29, .16), (.24, .15, .09)
FE, FE2 = (.13, .12, .13), (.27, .25, .25)
sen, cos, TAU = math.sin, math.cos, math.tau
veio = (1, 6, 6)

def elo(c, r, esc=1, giro=0):
    """Um elo em volta do ponto c, deitado no plano que gira com `giro`."""
    pts = []
    for k in range(14):
        a = k / 14 * TAU; x = cos(a) * .09 * esc; z = sen(a) * .09 * esc + (.07 * esc if sen(a) > 0 else -.07 * esc)
        pts.append((c[0] + x * cos(giro), c[1] + x * sen(giro), c[2] + z))
    for k in range(14): tubo(pts[k], pts[(k + 1) % 14], r, FER, FE2 if k % 3 else FE, lados=7)

# ---- Guincho: 2,1 m de largura, 1,9 m de altura ----
for s in (-1, 1):
    x = s * .82
    caixa((.2, 2.3, .2), (x, 0, .12), MAD, M, bev=.025, cortes=3, torto=.018, veio=(6, 1, 6))               # sapata
    caixa((.17, .19, 1.72), (x, .42, .86), MAD, Mb, rot=(.34, 0, 0), bev=.022, cortes=3, torto=.014, veio=(6, 6, 1))
    caixa((.17, .19, 1.72), (x, -.42, .86), MAD, M, rot=(-.34, 0, 0), bev=.022, cortes=3, torto=.014, veio=(6, 6, 1))
    caixa((.21, .74, .15), (x, 0, .52), MAD, Mc, bev=.02, cortes=2, torto=.012, veio=(6, 1, 6))
    torno([(.12, -.13), (.2, -.12), (.21, .12), (.12, .13)], (0, 0, 0), FER, FE2, lados=20); pecas[-1].rotation_euler = (0, math.pi / 2, 0); pecas[-1].location = (x, 0, 1.16)  # mancal
    for y in (-1.0, 1.0):                                                                                     # estacas cravadas
        tubo((x + s * .02, y * .96, -.35), (x + s * .1, y * 1.12, .62), .045, FER, FE, r2=.05, lados=8); torno([(0, 0), (.09, .0), (.1, .05), (.07, .09), (0, .1)], (x + s * .1, y * 1.12, .6), FER, FE2, lados=12)
    for y, z in ((.42, .5), (-.42, .5), (0, .52)): pedra(.035, (x + s * .11, y, z), (.6, 1, 1), FER, FE2, sub=1, torto=0)
caixa((1.7, .16, .16), (0, .74, .24), MAD, M, bev=.02, cortes=2, torto=.012, veio=veio); caixa((1.7, .16, .16), (0, -.74, .24), MAD, Mb, bev=.02, cortes=2, torto=.012, veio=veio)
# tambor e discos
torno([(0, -.7), (.24, -.7), (.24, .7), (0, .7)], (0, 0, 0), MAD, Mc, lados=26, veio=(1, 6, 6)); pecas[-1].rotation_euler = (0, math.pi / 2, 0); pecas[-1].location = (0, 0, 1.16)
for s in (-1, 1):
    torno([(.2, -.04), (.52, -.04), (.55, 0), (.52, .04), (.2, .04)], (0, 0, 0), FER, FE, lados=32); pecas[-1].rotation_euler = (0, math.pi / 2, 0); pecas[-1].location = (s * .6, 0, 1.16)
    for i in range(12): a = i / 12 * TAU; pedra(.03, (s * .65, cos(a) * .44, 1.16 + sen(a) * .44), (.7, 1, 1), FER, FE2, sub=1, torto=0)
tubo((-1.12, 0, 1.16), (1.12, 0, 1.16), .06, FER, FE2, lados=14)
# corrente enrolada: duas camadas
for v in range(9):
    x = -.5 + v * .125
    for i in range(13):
        a = i / 13 * TAU + v * .2; r = .33
        if i % 2: caixa((.055, .2, .075), (x, cos(a) * r, 1.16 + sen(a) * r), FER, FE2, rot=(a + math.pi / 2, 0, 0), bev=0)
        else: caixa((.09, .19, .045), (x, cos(a) * r, 1.16 + sen(a) * r), FER, FE, rot=(a + math.pi / 2, 0, 0), bev=0)
# manivelas de quatro braços
for s in (-1, 1):
    for i in range(4):
        a = i / 4 * TAU + .4; tubo((s * 1.08, 0, 1.16), (s * 1.08, cos(a) * .62, 1.16 + sen(a) * .62), .035, MAD, Mb, r2=.028, lados=8)
        tubo((s * 1.08, cos(a) * .56, 1.16 + sen(a) * .56), (s * 1.34, cos(a) * .56, 1.16 + sen(a) * .56), .03, MAD, Mc, lados=8)
    torno([(0, -.07), (.1, -.06), (.1, .06), (0, .07)], (0, 0, 0), FER, FE2, lados=14); pecas[-1].rotation_euler = (0, math.pi / 2, 0); pecas[-1].location = (s * 1.08, 0, 1.16)
# trava de dente e calço
caixa((.09, .5, .09), (.42, -.5, 1.42), FER, FE, rot=(.7, 0, 0), bev=.015)
junta('Guincho')
# ---- Arpão: 1,5 m, ponta para -Y ----
tubo((0, .75, 0), (0, -.35, 0), .045, FER, FE2, lados=10); tubo((0, -.3, 0), (0, -.8, 0), .12, FER, FE, r2=.004, lados=4)
for i in range(3): a = i / 3 * TAU; tubo((cos(a) * .05, -.42, sen(a) * .05), (cos(a) * .24, -.08, sen(a) * .24), .035, FER, FE2, r2=.006, lados=6)
anel(.09, .026, (0, .82, 0), FER, FE2, (0, math.pi / 2, 0))
junta('Arpao')
elo((0, 0, 0), .035); junta('Elo')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; O['Arpao'].location = (2.4, -.6, 1); O['Elo'].location = (2.4, -1, 1.8); O['Elo'].scale = (2, 2, 2)
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; l = bpy.data.lights.new('s', 'SUN'); o = O.new('s', l); o.rotation_euler = (.8, .2, .5); s.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.lens = 38; o = O.new('c', c); o.location = (3.2, -6, 2.9); o.rotation_euler = (1.25, 0, .4); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1100, 760; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
