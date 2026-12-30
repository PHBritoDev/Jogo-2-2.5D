# Mod 508 — peças das cinco lutas do Coliseu (ArenaKit.glb), Ato V:
#   Jaula (origem no fundo), Cadeado, Poco (a boca do poço por onde ela desce), Tampa (a grade de onde sai o fogo),
#   Elo (um elo de corrente), Escudo (o escudo de ouro da quarta luta) e Trava (o ferro que prende as asas).
# Usa as ferramentas do kit da noite (m500_kit_cerco.py).
# Uso: blender -b --python m508_kit_arena.py -- <saída.glb> [foto.png]
import os
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm500_kit_cerco.py'), encoding='utf-8').read()
exec(compile(base[:base.index('M1, M2, M3')], 'm500-ferramentas', 'exec'))
random.seed(508)
P1, P2, P3 = (.46, .38, .29), (.58, .48, .36), (.30, .24, .18)
FE, FE2, OU, OU2 = (.13, .12, .13), (.24, .22, .22), (.70, .48, .15), (.88, .66, .26)
OUR = mat('Ouro', .28, .9); BRASA = mat('Brasa', .6, 0, (1.0, .32, .05), 2.2)
seno, cos, TAU = math.sin, math.cos, math.tau

# ---- Jaula: 2,3 m de altura, 1 m de raio ----
torno([(0, 0), (.98, 0), (1.04, .05), (1.04, .13), (.96, .17), (0, .17)], (0, 0, 0), FER, FE, lados=28, var=.3)
for i in range(6): tubo((-.9, -.75 + i * .3, .175), (.9, -.75 + i * .3, .175), .03, FER, FE2, lados=6) if abs(-.75 + i * .3) < .45 else None
for i in range(14):
    a = i / 14 * TAU; c, s = cos(a), seno(a); g = .038 if i % 7 else .055
    tubo((c * .95, s * .95, .12), (c * .97, s * .97, 1.72), g, FER, FE2 if i % 2 else FE, lados=8)
    ant = (c * .97, s * .97, 1.72)
    for k in range(1, 6):  # as grades fecham em cúpula
        t = k / 5; p = (c * .97 * cos(t * 1.45), s * .97 * cos(t * 1.45), 1.72 + .55 * seno(t * 1.45)); tubo(ant, p, g, FER, FE, lados=7); ant = p
for z in (.62, 1.22, 1.72): torno([(.93, z - .04), (1.02, z - .035), (1.02, z + .035), (.93, z + .04)], (0, 0, 0), FER, FE2, lados=28)
for i in range(14):
    a = i / 14 * TAU
    for z in (.62, 1.72): pedra(.034, (cos(a) * 1.03, seno(a) * 1.03, z), (1, 1, 1), FER, FE2, sub=1, torto=0)
torno([(.16, 2.2), (.2, 2.24), (.18, 2.34), (.06, 2.38), (0, 2.38)], (0, 0, 0), FER, FE, lados=14); anel(.13, .035, (0, 0, 2.5), FER, FE2, (math.pi / 2, 0, 0))
for s in (-1, 1): caixa((.05, .09, 1.5), (s * .3, -.975, .95), FER, FE2, bev=.01)  # a porta
caixa((.62, .07, .09), (0, -1.0, .98), FER, FE, bev=.015)
junta('Jaula')
# ---- Cadeado: 0,36 m, frente para -Y (vira +Z no jogo); origem no meio ----
torno([(0, -.09), (.15, -.09), (.18, -.06), (.18, .06), (.15, .09), (0, .09)], (0, 0, 0), OUR, OU, lados=20)
bpy.context.view_layer.update(); pecas[-1].rotation_euler = (math.pi / 2, 0, 0)
anel(.115, .032, (0, 0, .19), FER, FE2, (math.pi / 2, 0, 0)); torno([(0, 0), (.055, 0), (.045, .03), (0, .03)], (0, 0, 0), OUR, OU2, lados=12); pecas[-1].rotation_euler = (math.pi / 2, 0, 0); pecas[-1].location = (0, -.09, .02)
caixa((.03, .02, .1), (0, -.115, -.05), FER, FE, bev=.004)
for i in range(6): a = i / 6 * TAU; pedra(.018, (cos(a) * .145, -.095, seno(a) * .145), (1, 1, 1), OUR, OU2, sub=1, torto=0)
junta('Cadeado')
# ---- Poço: colar de pedra em volta da boca, com dentes de ferro virados para dentro ----
n = 14
for i in range(n):
    a = (i + .5) / n * TAU; w = 1.62 * TAU / n * .95
    caixa((.5, w, .3), (cos(a) * 1.58, seno(a) * 1.58, .06), PED, P2 if i % 3 else P1, rot=(.03 * (i % 3 - 1), 0, a), bev=.045, cortes=3, torto=.045, var=.34)
torno([(1.3, .0), (1.38, .02), (1.38, .19), (1.3, .2)], (0, 0, 0), FER, FE2, lados=36)
for i in range(18):
    a = i / 18 * TAU; tubo((cos(a) * 1.34, seno(a) * 1.34, .15), (cos(a) * 1.13, seno(a) * 1.13, .22), .04, FER, FE2, r2=.005, lados=6)
junta('Poco')
# ---- Tampa: grade redonda de ferro com moldura de pedra; origem no nível do chão ----
n = 20
for i in range(n):
    a = (i + .5) / n * TAU; caixa((.42, 2.05 * TAU / n * .95, .16), (cos(a) * 2.02, seno(a) * 2.02, .02), PED, P1 if i % 4 else P3, rot=(0, .02 * (i % 3 - 1), a), bev=.035, cortes=2, torto=.03, var=.34)
torno([(1.7, .02), (1.8, .03), (1.8, .11), (1.7, .12)], (0, 0, 0), FER, FE2, lados=40)
for i in range(-5, 6):
    x = i * .3; h = math.sqrt(max(0, 1.74 ** 2 - x * x)); caixa((.12, h * 2, .09), (x, 0, .06), FER, FE if i % 2 else FE2, bev=.02)
for y in (-.85, .85): caixa((math.sqrt(1.74 ** 2 - .85 ** 2) * 2, .16, .1), (0, y, .075), FER, FE2, bev=.02)
for x in range(-4, 5):
    for y in (-.85, .85): pedra(.045, (x * .3, y, .13), (1, 1, .7), FER, FE2, sub=1, torto=0)
junta('Tampa')
# ---- Elo ----
for s in (-1, 1): tubo((s * .075, 0, -.07), (s * .075, 0, .07), .028, FER, FE2, lados=8)
for z in (-1, 1):
    ant = (-.075, 0, z * .07)
    for k in range(1, 7): a = math.pi * k / 6; p = (-.075 * cos(a), 0, z * (.07 + .075 * seno(a))); tubo(ant, p, .028, FER, FE2, lados=8); ant = p
junta('Elo')
# ---- Escudo de ouro: 1,3 m de diâmetro, frente para -Y ----
def deita(): pecas[-1].rotation_euler = (math.pi / 2, 0, 0)
torno([(0, .19), (.1, .185), (.25, .15), (.45, .08), (.58, .02), (.63, .03), (.66, .0), (.63, -.03), (.45, .03), (.25, .1), (0, .14)], (0, 0, 0), OUR, OU, lados=44); deita()
torno([(0, .26), (.07, .25), (.13, .2), (.15, .15), (0, .15)], (0, 0, 0), OUR, OU2, lados=20); deita()
for r, y in ((.27, .155), (.5, .07)): torno([(r - .02, y), (r, y + .025), (r + .02, y - .005)], (0, 0, 0), OUR, OU2, lados=40); deita()
for i in range(12):
    a = i / 12 * TAU; g = i % 2 == 0; r0, r1 = .17, .47 if g else .4; tubo((cos(a) * r0, -.19, seno(a) * r0), (cos(a) * r1, -.09, seno(a) * r1), .035 if g else .02, OUR, OU2, r2=.004, lados=6)
    pedra(.028, (cos(a + .26) * .57, -.045, seno(a + .26) * .57), (1, 1, 1), OUR, OU2, sub=1, torto=0)
junta('Escudo')
# ---- Trava das asas: a barra onde as correntes prendem ----
torno([(0, -.8), (.07, -.78), (.09, -.7), (.06, -.62), (.06, .62), (.09, .7), (.07, .78), (0, .8)], (0, 0, 0), OUR, OU, lados=16); pecas[-1].rotation_euler = (0, math.pi / 2, 0)
for s in (-1, 1):
    anel(.12, .03, (s * .7, 0, .16), FER, FE2, (0, math.pi / 2, 0))
    torno([(.16, -.1), (.22, -.09), (.22, .09), (.16, .1)], (0, 0, 0), FER, FE, lados=20); pecas[-1].rotation_euler = (0, math.pi / 2, 0); pecas[-1].location = (s * .26, 0, -.02)
    for i in range(5): a = i / 5 * TAU; tubo((s * .26, cos(a) * .22, seno(a) * .22 - .02), (s * .26, cos(a) * .3, seno(a) * .3 - .02), .03, FER, FE2, r2=.004, lados=5)
junta('Trava')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; pos = {'Jaula': (-4.4, 0, 0), 'Cadeado': (-2.6, -1.5, 1), 'Poco': (-1.4, 0, 0), 'Tampa': (2.6, 0, 0), 'Elo': (-2.6, -1.5, 1.8), 'Escudo': (5.5, -1, 1.2), 'Trava': (5.5, -1, 2.6)}
    for n, p in pos.items(): O[n].location = p
    for n in ('Cadeado', 'Elo'): O[n].scale = (2, 2, 2)
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; l = bpy.data.lights.new('s', 'SUN'); o = O.new('s', l); o.rotation_euler = (.8, .2, .5); s.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.lens = 32; o = O.new('c', c); o.location = (.6, -11.5, 5.4); o.rotation_euler = (1.18, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1400, 760; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
