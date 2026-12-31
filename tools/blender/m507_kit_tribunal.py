# Mod 507 — peças do tribunal de VÉRAXION (TribunalKit.glb), Ato IV:
#   Balanca (coluna e base), Travessa (o braço que inclina), Prato, Peso (pedra com argola), Laje (o chão que condena),
#   Martelo (o martelo do juiz, gigante), Tranca (pilar com correntes), Toco (o que sobra dele), Estante (contratos), Mesa (do escrivão), Banco (o banco dos réus).
# Usa as ferramentas do kit da noite (m500_kit_cerco.py).
# Uso: blender -b --python m507_kit_tribunal.py -- <saída.glb> [foto.png]
import os
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm500_kit_cerco.py'), encoding='utf-8').read()
exec(compile(base[:base.index('M1, M2, M3')], 'm500-ferramentas', 'exec'))
random.seed(507)
P1, P2, P3 = (.30, .30, .37), (.40, .40, .48), (.20, .20, .26)
FE, FE2, OU, OU2 = (.15, .15, .18), (.26, .26, .31), (.66, .47, .18), (.82, .62, .28)
W1, W2, W3 = (.26, .14, .08), (.36, .20, .11), (.17, .09, .055)
PAP, PAP2, CERA = (.80, .72, .55), (.68, .58, .41), (.42, .05, .06)
OUR = mat('Ouro', .32, .85); VER = mat('Verniz', .38); PAPEL = mat('Papel', .95); LUZ = mat('Luz', .3, 0, (.42, .26, .95), .55)
seno, cos, TAU = math.sin, math.cos, math.tau

# ---- Balança: 4,4 m, com a ponta da coluna em z = 4.05 ----
torno([(0, 0), (1.25, 0), (1.25, .14), (1.12, .2), (1.12, .34), (.92, .42), (.86, .62), (.5, .74), (0, .76)], (0, 0, 0), PED, P2, lados=16)
torno([(1.27, .05), (1.31, .08), (1.27, .11)], (0, 0, 0), OUR, OU, lados=32); torno([(1.13, .25), (1.17, .28), (1.13, .31)], (0, 0, 0), OUR, OU, lados=32)
torno([(.42, .72), (.44, .82), (.3, .92), (.22, 1.1), (.2, 1.5), (.27, 1.62), (.27, 1.7), (.18, 1.82), (.15, 2.7), (.2, 2.82), (.2, 2.9), (.13, 3.02), (.12, 3.72), (.22, 3.82), (.24, 3.95), (.1, 4.05), (0, 4.05)], (0, 0, 0), OUR, OU, lados=22)
for i in range(8):
    a = i / 8 * TAU; tubo((cos(a) * .2, seno(a) * .2, 1.12), (cos(a) * .165, seno(a) * .165, 2.68), .032, OUR, OU2, lados=6)
for i in range(4):  # garras da base
    a = i / 4 * TAU + .785; c, s = cos(a), seno(a); tubo((c * .35, s * .35, .95), (c * .85, s * .85, .62), .1, OUR, OU, r2=.07); pedra(.12, (c * .92, s * .92, .56), (1, 1, .8), OUR, OU2, sub=2, torto=.05)
for s in (-1, 1): caixa((.045, .16, .5), (s * .17, 0, 4.12), OUR, OU2, bev=.015)
cristal(.55, .1, (0, 0, 4.36), (0, 0, 0), LUZ, (.46, .34, .82)); anel(.16, .03, (0, 0, 4.4), OUR, OU2)
junta('Balanca')
# ---- Travessa: origem no eixo ----
def braco(s):
    ant = (0, 0, 0)
    for i in range(1, 9):
        t = i / 8; p = (s * 1.95 * t, 0, .26 * seno(t * math.pi) - .04 * t); tubo(ant, p, .1 - .05 * (t - .125), OUR, OU, r2=.1 - .05 * t, lados=10); ant = p
    anel(.09, .025, (s * 1.98, 0, -.1), OUR, OU2, (math.pi / 2, 0, 0), n=18)
    for k in (0, 1): tubo((s * (.35 + k * .5), 0, .16 + k * .07), (s * (.62 + k * .5), 0, .5 - k * .12), .03, OUR, OU2, r2=.012, lados=6)
for s in (-1, 1): braco(s)
bpy.ops.mesh.primitive_cylinder_add(vertices=22, radius=.2, depth=.24, rotation=(math.pi / 2, 0, 0)); fim(bpy.context.object, OUR, OU2, bev=.02)
tubo((0, -.13, 0), (0, -.13, -.95), .035, FER, FE2, r2=.008, lados=6)
junta('Travessa')
# ---- Prato: origem na argola do braço; o fundo fica em z = -1.98 ----
for i in range(3):
    a = i / 3 * TAU + .52; c, s = cos(a), seno(a); ant = (0, 0, 0)
    for k in range(1, 13):
        t = k / 12; anel(.04, .011, (c * .74 * (t - .04), s * .74 * (t - .04), -1.86 * (t - .04)), OUR, OU, (1.57 if k % 2 else .4, a, 0), n=10, l=5)
    tubo((0, 0, 0), (c * .74, s * .74, -1.86), .008, FER, FE2, lados=5)
torno([(0, -2.0), (.3, -1.99), (.6, -1.93), (.78, -1.83), (.82, -1.83), (.62, -1.97), (.3, -2.04), (0, -2.05)], (0, 0, 0), OUR, OU, lados=36); anel(.8, .026, (0, 0, -1.83), OUR, OU2, n=40)
junta('Prato')
# ---- Peso: bloco de pedra com cinta e argola; cabe na mão, altura 1 ----
torno([(0, 0), (.42, 0), (.46, .06), (.4, .58), (.32, .7), (0, .72)], (0, 0, 0), PED, P2, lados=8, var=.3)
torno([(.462, .2), (.478, .23), (.455, .3), (.44, .27)], (0, 0, 0), OUR, OU, lados=8); anel(.15, .035, (0, 0, .82), FER, FE2, (math.pi / 2, 0, 0)); tubo((0, 0, .68), (0, 0, .74), .09, FER, FE)
junta('Peso')
# ---- Laje: 2 x 2 m, com moldura; origem no topo ----
caixa((1.92, 1.92, .2), (0, 0, -.11), PED, P2, bev=.05, cortes=4, torto=.03, var=.32)
for s in (-1, 1):
    caixa((1.6, .05, .03), (0, s * .8, 0), OUR, OU, bev=.01); caixa((.05, 1.6, .03), (s * .8, 0, 0), OUR, OU, bev=.01)
    for q in (-1, 1): caixa((.17, .17, .045), (s * .8, q * .8, 0), OUR, OU2, rot=(0, 0, .785), bev=.015)
junta('Laje')
# ---- Martelo do juiz: cabeça deitada no eixo X, batendo para baixo; origem na face que bate ----
torno([(0, 0), (1.45, 0), (1.55, .1), (1.55, .42), (1.38, .55), (1.3, .75), (1.22, 1.2), (1.18, 1.9), (1.22, 2.6), (1.3, 3.05), (1.38, 3.25), (1.55, 3.38), (1.55, 3.7), (1.45, 3.8), (0, 3.8)], (0, 0, 0), VER, W2, lados=30, veio=(4, 4, .7), esc=1.2, var=.45)
for z in (.26, 3.54): torno([(1.56, z - .15), (1.64, z - .11), (1.64, z + .11), (1.56, z + .15)], (0, 0, 0), OUR, OU, lados=36)
for z in (1.25, 2.55): torno([(1.2, z - .08), (1.3, z - .05), (1.3, z + .05), (1.2, z + .08)], (0, 0, 0), OUR, OU2, lados=36)
for i in range(12):
    a = i / 12 * TAU; pedra(.085, (cos(a) * 1.65, seno(a) * 1.65, .26), (1, 1, 1), OUR, OU2, sub=2, torto=0); pedra(.085, (cos(a) * 1.65, seno(a) * 1.65, 3.54), (1, 1, 1), OUR, OU2, sub=2, torto=0)
torno([(0, -.03), (1.2, -.03), (1.3, .02), (0, .02)], (0, 0, 0), FER, FE2, lados=30)
tubo((0, -1.1, 1.9), (0, -1.75, 1.9), .52, OUR, OU, r2=.4, lados=16); tubo((0, -1.6, 1.9), (0, -7.2, 1.9), .27, VER, W1, r2=.32, lados=14, veio=(4, .6, 4), var=.4)
for y in (-3.2, -5.2): tubo((0, y, 1.9), (0, y - .28, 1.9), .36, OUR, OU, lados=16)
for i in range(9): anel(.32, .035, (0, -5.7 - i * .13, 1.9), MAD, W3, (math.pi / 2, 0, 0), n=16, l=6)
pedra(.46, (0, -7.4, 1.9), (1, 1, 1), OUR, OU2, sub=3, torto=0)
junta('Martelo')
# ---- Tranca: pilar com correntes que segura a porta do juiz ----
torno([(0, 0), (.95, 0), (.95, .22), (.8, .32), (.72, .5), (.6, .62), (0, .62)], (0, 0, 0), PED, P1, lados=8, var=.3)
for i, z in enumerate((1.05, 1.85, 2.62)): caixa((.98 - i * .05, .98 - i * .05, .78), (.02 * (i - 1), .015 * i, z), PED, P2 if i % 2 else P1, rot=(0, 0, .05 * (i - 1)), bev=.05, cortes=3, torto=.06, var=.34)
torno([(.6, 3.0), (.78, 3.08), (.78, 3.26), (.62, 3.34), (0, 3.34)], (0, 0, 0), PED, P2, lados=8)
def corrente(z0, z1, r, voltas, giro):
    n = int(voltas * 26)
    for i in range(n):
        t = i / n; a = t * voltas * TAU + giro; q = max(abs(cos(a)), abs(seno(a))); R = r / q * .93
        anel(.105, .032, (cos(a) * R, seno(a) * R, z0 + (z1 - z0) * t), FER, FE2 if i % 2 else FE, (1.57 if i % 2 else .25, 0, a + 1.57), n=10, l=5)
corrente(.95, 2.75, .56, 2, 0); corrente(2.7, 1.0, .58, 1.5, 1.6)
caixa((.5, .16, .58), (0, -.62, 1.85), FER, FE, bev=.05); anel(.17, .045, (0, -.62, 2.2), FER, FE2, (math.pi / 2, 0, 0)); tubo((0, -.69, 1.9), (0, -.72, 1.9), .09, OUR, OU, lados=14); caixa((.05, .03, .16), (0, -.715, 1.78), OUR, OU, bev=.005)
cristal(.7, .17, (0, 0, 3.32), (0, 0, .3), LUZ, (.46, .34, .82))
junta('Tranca')
torno([(0, 0), (.95, 0), (.95, .22), (.8, .32), (.72, .5), (.6, .56), (0, .5)], (0, 0, 0), PED, P1, lados=8, var=.3)
for i in range(9):
    a = i * 2.4; d = .35 + (i % 4) * .33; pedra(.3 - (i % 3) * .06, (cos(a) * d, seno(a) * d, .55 if d < .7 else .16), (1, .8, .7), PED, P2 if i % 2 else P1, sub=1, torto=.5)
for i in range(14):
    a = i * .42; d = 1.0 + i * .05; anel(.105, .032, (cos(a) * d, seno(a) * d, .05), FER, FE2, (.2 if i % 2 else 1.3, 0, a), n=10, l=5)
junta('Toco')
# ---- Estante de contratos: 2,6 m de largura, 4 m de altura ----
L, A, D = 2.6, 4.0, .62
for s in (-1, 1): caixa((.14, D, A), (s * (L / 2 - .07), 0, A / 2), VER, W1, bev=.02, veio=(5, 5, .6)); caixa((.24, D + .08, .22), (s * (L / 2 - .07), 0, .11), VER, W3, bev=.03); tubo((s * (L / 2 - .07), -.33, .3), (s * (L / 2 - .07), -.33, 3.6), .055, VER, W2, lados=8)
caixa((L, .06, A), (0, D / 2 - .03, A / 2), VER, W3); caixa((L + .2, D + .16, .16), (0, 0, A), VER, W2, bev=.04); caixa((L + .05, D + .06, .2), (0, 0, .1), VER, W1, bev=.02)
for i in range(7): t = i / 6 * 2 - 1; tubo((t * 1.1, -.2, A + .06), (t * 1.1, -.2, A + .3 + .28 * (1 - t * t)), .06, OUR, OU, r2=.01, lados=6)
for j in range(5):
    z = .22 + j * .75; caixa((L - .2, D - .06, .06), (0, 0, z), VER, W2, bev=.01, veio=(.6, 5, 5)); x = -L / 2 + .2
    while x < L / 2 - .24:
        if random.random() < .42:  # rolos de contrato empilhados, com lacre
            n = random.randint(2, 4)
            for k in range(n):
                for q in range(random.randint(1, 3)):
                    r = .062; tubo((x + .07 + k * .125 + (q % 2) * .06, -.24 - random.random() * .05, z + .09 + q * .108), (x + .07 + k * .125 + (q % 2) * .06, .2, z + .09 + q * .108), r, PAPEL, PAP if (k + q) % 3 else PAP2, lados=9)
                    if (k + q) % 2 == 0: tubo((x + .07 + k * .125 + (q % 2) * .06, -.3, z + .09 + q * .108), (x + .07 + k * .125 + (q % 2) * .06, -.28, z + .09 + q * .108), .035, FLO, CERA, lados=8)
            x += n * .125 + .08
        else:
            for k in range(random.randint(2, 5)):
                w, h = .06 + random.random() * .05, .38 + random.random() * .2
                if x + w > L / 2 - .15: break
                c = random.choice(((.23, .07, .08), (.10, .12, .24), (.20, .13, .08), (.12, .16, .13), (.17, .10, .20))); caixa((w, .4, h), (x + w / 2, -.04, z + .04 + h / 2), VER, c, bev=.01, var=.25)
                caixa((w * 1.02, .005, .03), (x + w / 2, -.243, z + .04 + h * .78), OUR, OU, bev=0); x += w + .008
            x += .03
junta('Estante')
# ---- Mesa do escrivão ----
caixa((2.3, 1.05, .1), (0, 0, .92), VER, W2, bev=.03, veio=(.5, 5, 5)); caixa((2.1, .9, .16), (0, 0, .8), VER, W1, bev=.02)
for s in (-1, 1): caixa((.5, .82, .74), (s * .8, 0, .38), VER, W1, bev=.03); [caixa((.4, .03, .28), (s * .8, -.42, .2 + k * .34), VER, W2, bev=.012) for k in (0, 1)]; [tubo((s * .8, -.44, .2 + k * .34), (s * .8, -.48, .2 + k * .34), .028, OUR, OU, lados=8) for k in (0, 1)]
for i in range(9):
    caixa((.3, .4, .012 + .05 * (i % 3)), (-.85 + (i % 5) * .2, -.1 + (i // 5) * .28, .98 + .02 * (i % 3)), PAPEL, PAP if i % 2 else PAP2, rot=(0, 0, .5 * noise.noise(Vector((i * 1.7, 2, 3)))), bev=0)
for i in range(6): tubo((.45 + (i % 3) * .13, -.2, 1.03 + (i // 3) * .11), (.45 + (i % 3) * .13, .28, 1.03 + (i // 3) * .11), .058, PAPEL, PAP if i % 2 else PAP2, lados=9)
torno([(0, 0), (.07, 0), (.075, .07), (.035, .1), (.035, .12), (0, .12)], (.2, -.32, .97), FER, FE2, lados=12); tubo((.2, -.32, 1.06), (.32, -.38, 1.42), .008, PAPEL, PAP, r2=.03, lados=5)
torno([(0, 0), (.1, 0), (.1, .02), (.03, .05), (.03, .16), (.05, .18), (0, .18)], (1.0, .25, .97), OUR, OU, lados=14); tubo((1.0, .25, 1.15), (1.0, .25, 1.34), .032, PAPEL, (.85, .8, .68), lados=9); torno([(0, 0), (.02, .02), (.012, .07), (0, .1)], (1.0, .25, 1.35), LUZ, (1, .85, .6), lados=8)
junta('Mesa')
# ---- Banco dos réus: estrado redondo com meia grade ----
torno([(0, 0), (1.7, 0), (1.72, .1), (1.6, .16), (1.6, .2), (0, .2)], (0, 0, 0), PED, P1, lados=24); torno([(1.45, .2), (1.5, .225), (1.38, .225), (1.33, .2)], (0, 0, 0), OUR, OU, lados=36)
for i in range(13):
    a = math.pi * (1 + i / 12); a = -math.pi / 2 + (i / 12 - .5) * 3.5; x, y = cos(a) * 1.55, seno(a) * 1.55; g = i % 3 == 0
    torno([(0, .18), (.1 if g else .055, .18), (.1 if g else .045, .3), (.05 if g else .03, .4), (.065 if g else .04, .7), (.05 if g else .03, 1.05), (.085 if g else .045, 1.12), (0, 1.16)], (x, y, 0), VER, W2 if g else W1, lados=10)
    if g: torno([(0, 1.24), (.09, 1.26), (.1, 1.34), (.04, 1.43), (0, 1.45)], (x, y, 0), OUR, OU, lados=12)
    if i < 12:
        b = -math.pi / 2 + ((i + 1) / 12 - .5) * 3.5; tubo((x, y, 1.18), (cos(b) * 1.55, seno(b) * 1.55, 1.18), .07, VER, W2, lados=10)
junta('Banco')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; pos = {'Balanca': (0, 0, 0), 'Travessa': (0, -.02, 4.12), 'Prato': (-1.98, 0, 4.0), 'Peso': (1.9, -2, 0), 'Laje': (4, -2.6, .2), 'Martelo': (9.2, 3, 1.5), 'Tranca': (4, 1, 0), 'Toco': (6.6, -2, 0), 'Estante': (-5, 1.4, 0), 'Mesa': (-5, -1.6, 0), 'Banco': (10.6, -2, 0)}
    for n, p in pos.items(): O[n].location = p
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; l = bpy.data.lights.new('s', 'SUN'); o = O.new('s', l); o.rotation_euler = (.8, .2, .5); s.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.lens = 30; o = O.new('c', c); o.location = (3.2, -16.5, 5); o.rotation_euler = (1.42, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1500, 720; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
