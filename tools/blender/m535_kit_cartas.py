# Mod 535 — a estrada da torre (CartasKit.glb), Ato IV: Marco, Ferraduras, Posto, Mirante, Arvore, Pedra9, Banco, Caixa, Monte, Quilometro e Rocha.
#   Mesmas medidas e mesma origem das peças lisas que saíram de estrada-cartas3d.js.
#   Eixos: x igual ao do jogo, y = -z do jogo, z = altura.
# Uso: blender -b --python m535_kit_cartas.py -- <saída.glb> [foto.png]
import os
aqui = os.path.dirname(os.path.abspath(__file__)); via = open(os.path.join(aqui, 'm533_kit_via.py'), encoding='utf-8').read()
exec(compile(via[:via.index("# ============ Edito")], "m533-via-ferramentas", "exec"))
random.seed(5350); rnd = random.random
C1, C2, C3, MUSGO, CL, CL2 = (.50, .49, .50), (.58, .56, .56), (.39, .38, .40), (.33, .40, .20), (.90, .85, .72), (.78, .70, .54)
def papel(p, rot, s=1, c=CL):
    a, b = .15 * s, .105 * s; me = bpy.data.meshes.new('p'); me.from_pydata([(-a, -b, 0), (0, -b, .02 * s), (a, -b, 0), (a, b, 0), (0, b, .02 * s), (-a, b, 0)], [], [(0, 1, 4, 5), (1, 2, 3, 4)]); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    bpy.context.view_layer.update(); tinta(o, PAC, c, var=.18, esc=9); pecas.append(o)
def chao(n, x0, x1, y0, y1, z=.04): [papel((x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), z + rnd() * .03), (rnd() * .3 - .15, rnd() * .3 - .15, rnd() * 6), .9 + rnd() * .3, (CL, CL2)[rnd() < .3]) for _ in range(n)]
def galho(pts, r0, r1, cor, l=7): 
    n = len(pts) - 1
    for i, (a, b) in enumerate(zip(pts, pts[1:])): tubo(a, b, r0 + (r1 - r0) * i / n, MAD, cor, r2=r0 + (r1 - r0) * (i + 1) / n, lados=l, var=.55, esc=2.6, veio=(3, 3, .6))

# ============ Marco: pilar com a corneta e a tabuleta da encruzilhada ============
caixa((1.1, .9, .3), (0, 0, .0), PED, C3, bev=.05, cortes=2, torto=.05, topo=MUSGO); caixa((.84, .66, .16), (0, 0, .22), PED, C1, bev=.04, cortes=2, torto=.02)
caixa((.68, .5, 1.5), (0, 0, 1.02), PED, C2, bev=.045, cortes=3, torto=.03, var=.34); caixa((.84, .64, .12), (0, 0, 1.82), PED, C1, bev=.035, cortes=2, torto=.015)
torno([(0, -.24), (.36, -.24), (.39, -.2), (.39, .2), (.36, .24), (0, .24)], (0, 0, 1.9), PED, C2, lados=20, var=.3, topo=MUSGO); R(pi / 2)
corda([(cos(a) * .2, -.27, 2.05 + seno(a) * .13) for a in [k * .5 for k in range(-1, 9)]], .028, OUR, OU, 7); tubo((-.2, -.27, 1.97), (-.33, -.28, 1.93), .03, OUR, OU, r2=.075, lados=12)
galho([(1.6, .02, -.4), (1.57, .02, .9), (1.62, .02, 1.9), (1.6, .02, 2.75)], .095, .065, M3, 9); tubo((1.6, .02, 2.75), (1.6, .02, 2.88), .085, MAD, M1, r2=.02, lados=8)
for i in range(3): tabua((1.5 + .06 * (i % 2), .05, .2), (1.6, -.055, 2.005 + i * .2), i, rot=(0, .08, 0))
for s in (-1, 1): caixa((.05, .03, .62), (1.6 + s * .55, -.015, 2.2 - s * .045), MAD, M3, rot=(0, .08, 0), bev=.008)
corda([(1.52, -.05, 1.7), (1.7, -.06, 1.78), (1.68, .1, 1.74), (1.52, .1, 1.7), (1.52, -.05, 1.7)], .02, COU, COR, 5)
pedra(.24, (1.45, .1, .02), (1.2, 1, .7), PED, C3, sub=2, topo=MUSGO); pedra(.17, (1.86, -.1, .0), (1.1, 1, .7), PED, C1, sub=2); pedra(.2, (-.7, -.3, .02), (1.3, 1, .7), PED, C1, sub=2, topo=MUSGO)
junta('Marco')

# ============ Ferraduras: a rocha onde cada carteiro pregava uma ferradura ============
rocha = pedra(2.2, (0, .15, 1.15), (1.32, .82, 1.12), PED, C1, sub=4, torto=.5, var=.42, esc=.9, topo=MUSGO)
for x, y, z, r in ((-2.5, .3, .1, .95), (2.4, .5, .2, 1.05), (-1.2, 1.6, .2, .9), (1.3, -1.5, .05, .5), (-2.0, -1.2, .0, .42)): pedra(r, (x, y, z), (1.2, 1, .85), PED, (C1, C3)[r < .9], sub=3, torto=.45, var=.4, topo=MUSGO)
bpy.context.view_layer.update(); mi = rocha.matrix_world.inverted()
for i in range(23):
    x, z = -1.2 + (i % 6) * .47 + .1 * (rnd() - .5) + .12 * (i // 6 % 2), .85 + (i // 6) * .46 + .08 * (rnd() - .5); ok, p, n, _ = rocha.ray_cast(mi @ Vector((x, -6, z)), (mi.to_3x3() @ Vector((0, 1, 0))).normalized())
    if not ok: continue
    p = rocha.matrix_world @ p; n = (rocha.matrix_world.to_3x3().inverted().transposed() @ n).normalized(); q = n.to_track_quat('Y', 'Z')
    def ferradura(c=((.36, .20, .13), (.30, .29, .30), (.45, .27, .16))[i % 3]):
        pts = [(cos(a) * .12, .03, seno(a) * .14) for a in [pi * (-.32 + k * 1.64 / 9) for k in range(10)]]
        for a, b in zip(pts, pts[1:]): tubo(a, b, .026, FER, c, lados=5)
        for k in (2, 4, 6, 8): caixa((.018, .03, .018), (pts[k][0], .055, pts[k][2]), FER, FE, bev=0)
    e = q.to_euler(); grupo(ferradura, tuple(p + n * .0), (e.x, e.y, e.z))
junta('Ferraduras')

# ============ Posto da Muda: 11 x 7,5, sem telhado; porta do lado -x ============
W, H = 11, 7.5; hf = lambda f: (lambda x: 1.7 + 1.25 * noise.noise(Vector((x * .42, f, 0))) + 1.0 * noise.noise(Vector((x * 1.1, f, 3))) + .9 * (abs(x) > 3.6))
PC = (C1, C2, C3)
def muro(x0, x1, f, alt=None, buraco=None):
    parede(x0, x1, 0, .55, alt or hf(f), .36, .74, PC)
    caixa((x1 - x0, .5, .7), ((x0 + x1) / 2, 0, -.33), PED, C3, bev=.02, cortes=2, torto=.05)
grupo(lambda: muro(-W / 2, W / 2, 1.2), (0, H / 2, 0)); grupo(lambda: muro(-W / 2, W / 2, 7.7), (0, -H / 2, 0)); grupo(lambda: muro(-H / 2, H / 2, 4.1), (W / 2, 0, 0), (0, 0, pi / 2))
frente = lambda x: 3.05 if abs(x) < 2.9 else 2.5
grupo(lambda: muro(-H / 2, -1.1, 0, frente), (-W / 2, 0, 0), (0, 0, pi / 2)); grupo(lambda: muro(1.1, H / 2, 0, lambda x: 2.9 - .5 * max(0, x - 1.8)), (-W / 2, 0, 0), (0, 0, pi / 2))
caixa((.7, 2.9, .3), (-W / 2, 0, 2.62), MAD, M3, bev=.04, cortes=3, torto=.03, var=.5); [caixa((.62, .16, 2.5), (-W / 2, s * 1.08, 1.25), MAD, M1, bev=.03, cortes=2, torto=.02, var=.45, veio=(3, 3, .5)) for s in (-1, 1)]
def porta(): [tabua((.24, .07, 2.3), (-.8 + k * .25, 0, 1.15), k) for k in range(7)]; [caixa((1.8, .04, .12), (0, -.05, z), FER, FE, bev=.01) for z in (.45, 1.8)]; anel(.09, .018, (.6, -.08, 1.1), FER, FE, rot=(pi / 2, 0, 0), n=14, l=5)
grupo(porta, (-W / 2 + 1.35, 1.6, .02), (.16, 0, 1.2))
# telhado caído: três tesouras de pé, vigas no chão, um canto ainda com telha
for i, x in enumerate((1.6, 3.4, 5.1)): caixa((.2, H + .5, .22), (x, 0, 2.75 + .1 * i), MAD, M3, bev=.03, cortes=3, torto=.05, var=.5); [tubo((x, s * 3.6, 2.85 + .1 * i), (x, .1 * s, 4.35), .1, MAD, M1, lados=7, var=.5) for s in ((-1, 1) if i else (1,))]
for y, z in ((.9, 4.05), (1.9, 3.6), (2.9, 3.15)): tubo((1.2, y, z), (5.6, y, z + .08), .07, MAD, M3, lados=6, var=.5)
def agua():
    for i in range(16):
        for j in range(5): 
            if noise.noise(Vector((i * .4, j * .6, 5))) + .25 * (i / 16) > -.05: tubo((2.0 + i * .23, 3.95 - j * .62, 2.92 + j * .29), (2.0 + i * .23, 3.2 - j * .62, 3.27 + j * .29), .1, BRA, TEL if (i * 5 + j) % 3 else TEL2, r2=.12, lados=6, var=.45)
agua()
for a, b, r in (((-4.2, -2.2, .1), (2.4, .6, 1.9), .13), ((-3.4, 2.6, .12), (.4, -1.2, .2), .12), ((-1.6, 3.2, .1), (1.2, 1.0, 1.3), .1)): tubo(a, b, r, MAD, M3, lados=8, var=.5, veio=(1, 1, 1))
for i in range(38): a = rnd() * 6; x, y = -4 + rnd() * 5.5, -3 + rnd() * 6; tubo((x, y, .05), (x + .34 * cos(a), y + .34 * seno(a), .09), .1, BRA, TEL if i % 3 else TEL2, r2=.11, lados=6, var=.45)
for i in range(26): s = (-1, 1)[i % 2]; bloco((.35 + .4 * rnd(), .3 + .2 * rnd(), .24 + .12 * rnd()), (-5 + rnd() * 10, s * (H / 2 + .7 + rnd() * 1.3), .06), PC[i % 3], rnd() * 3)
# balcão, livro, prateleira das cartas
for i in range(5): tabua((.66, .05, 1.0), (1.3 + i * .66, -1.27, .52), i)
for i in range(3): tabua((3.5, .27, .07), (2.62, -1.4 - i * .28, 1.0), i + 1)
for x in (1.0, 4.25): caixa((.14, .8, .98), (x, -1.66, .5), MAD, M3, bev=.02, var=.4)
caixa((.5, .36, .07), (3.5, -1.55, 1.07), COU, COR, rot=(0, 0, .3), bev=.015); papel((3.42, -1.57, 1.12), (0, 0, .3), 1.3); papel((3.66, -1.5, 1.12), (0, 0, .3), 1.3, CL2); torno([(0, 0), (.05, 0), (.055, .06), (.02, .08), (.025, .1), (0, .1)], (2.0, -1.5, 1.04), VID, (.12, .14, .2), lados=10); tubo((2.02, -1.5, 1.12), (2.12, -1.46, 1.36), .008, PAC, CL, r2=.02, lados=5)
for k in range(8): caixa((.05, .42, 2.0), (1.2 + k * .5, 3.2, 1.05), MAD, M3, bev=.008, var=.4)
for z in (.08, .47, .86, 1.25, 1.64, 2.03): tabua((3.6, .44, .05), (2.95, 3.2, z), int(z * 9))
for k in range(7):
    for j in range(5):
        for q in range((k * 3 + j * 5) % 4): papel((1.45 + k * .5 + .04 * (q % 2), 2.98, .125 + j * .39 + q * .022), (0, 0, pi / 2 + .2 * (rnd() - .5)), 1, (CL, CL2)[q % 2])
def saco(k=1, c=(.40, .25, .14)): torno([(0, 0), (.28 * k, .02), (.36 * k, .16 * k), (.33 * k, .36 * k), (.2 * k, .52 * k), (.1 * k, .58 * k), (.17 * k, .68 * k), (.05 * k, .66 * k), (0, .6 * k)], (0, 0, 0), COU, c, lados=14, var=.5, esc=4); anel(.11 * k, .022 * k, (0, 0, .58 * k), COU, COR2, n=12, l=5)
for x, y, k, t in ((-7.4, 1.2, 1, 0), (-8.0, .3, .9, 1.3), (-6.7, 2.2, 1.1, 0), (-8.6, 1.9, .8, 1.45), (-7.7, -1.9, 1, 1.2), (4.7, -.4, 1.1, 0), (4.3, .4, .95, .3), (4.9, .5, .9, 0)): grupo(lambda: saco(k), (x, y, .32 * k * (t > 1)), (t, 0, x * 2.1))
chao(26, -9.6, -5.9, -2.8, 2.8, .16); chao(34, -4.8, 4.8, -3, 3)
def fardo(): caixa((1.0, .55, .5), (0, 0, .25), BRA, PAL, bev=.05, cortes=3, torto=.05, var=.5, esc=7); [caixa((.03, .57, .52), (s * .28, 0, .25), COU, COR, bev=.008) for s in (-1, 1)]
for x, y, z, a in ((7.2, 2.2, 0, .3), (7.5, 1.3, 0, .1), (7.3, 1.8, .5, 1.2)): grupo(fardo, (x, y, z + .1), (0, 0, a))
# curral, cocho e varão com sela esquecida
for i in range(9):
    f = lambda i: (W / 2 + 4 + cos(i / 8 * pi) * 4.5, 1 - seno(i / 8 * pi) * 4.5); x, y = f(i); t = .35 if i % 3 == 1 else .05; tubo((x, y, -.4), (x - t * 1.3, y, 1.4), .11, MAD, M3 if i % 2 else M1, r2=.09, lados=8, var=.5, veio=(3, 3, .5))
    if i < 8 and i != 3: x2, y2 = f(i + 1); [tubo((x, y, z), (x2, y2, z + (-.45 if i == 5 else .05)), .06, MAD, M1, lados=6, var=.5, veio=(1, 1, 1)) for z in (.55, 1.05)]
for x in (-W / 2 - 4.3, -W / 2 - 2.1): tubo((x, -3.4, -.4), (x, -3.4, 1.2), .085, MAD, M3, lados=8, var=.5); anel(.1, .015, (x, -3.5, .9), FER, FE, rot=(pi / 2, 0, 0), n=12, l=4)
tubo((-W / 2 - 4.6, -3.4, 1.1), (-W / 2 - 1.8, -3.4, 1.06), .07, MAD, M1, lados=8, var=.5)
def sela(): caixa((.5, .74, .1), (0, 0, 0), COU, COR, bev=.045, cortes=3, torto=.03, var=.4); torno([(0, .05), (.06, .04), (.05, .14), (.075, .17), (0, .18)], (.2, 0, .04), COU, COR2, lados=10); [caixa((.34, .05, .5), (0, s * .36, -.26), COU, (.27, .15, .08), rot=(s * .12, 0, 0), bev=.02) for s in (-1, 1)]; [(corda([(0, s * .4, -.45), (0, s * .42, -.72)], .015, COU, COR2, 4), anel(.07, .014, (0, s * .42, -.8), FER, FE, rot=(pi / 2, 0, 0), n=12, l=4)) for s in (-1, 1)]
grupo(sela, (-W / 2 - 3.2, -3.4, 1.2))
for s in (-1, 1): tabua((1.9, .07, .42), (-W / 2 - 3.0, -5.0 + s * .3, .36), s + 2); caixa((.07, .6, .42), (-W / 2 - 3.0 + s * .92, -5.0, .36), MAD, M3, bev=.012)
caixa((1.85, .55, .05), (-W / 2 - 3.0, -5.0, .2), MAD, M3, bev=0); [caixa((.12, .8, .16), (-W / 2 - 3.0 + s * .6, -5.0, .06), MAD, M3, bev=.015) for s in (-1, 1)]
for k in range(3): tabua((.05, 1.98, .245), (-W / 2 - .31, -1.8, 2.1 + k * .25), k)  # placa do posto (as letras entram no jogo)
for y in (-2.6, -1.0): corda([(-W / 2 - .3, y, 2.72), (-W / 2 - .1, y, 3.0)], .02, FER, FE, 5)
junta('Posto')

# ============ Mirante: mureta em arco com um vão ============
for i in range(11):
    if i == 5: continue
    a = (i - 5) * .16; x, y = seno(a) * 7.5, 7.5 - cos(a) * 7.5
    def trecho(i=i):
        for j in range(2):
            for k in range(2): bloco((.6 + .06 * rnd(), .52, .33), (-.31 + k * .62 + (.0 if j else .06), 0, .06 + j * .32), PC[(i + j + k) % 3])
        if i % 3 != 1: bloco((1.3, .66, .14), (0, 0, .6), C2, (rnd() - .5) * .05); 
        if i in (4, 6): bloco((.6, .62, .5), (.3 if i == 4 else -.3, 0, .84), C1); bloco((.76, .76, .12), (.3 if i == 4 else -.3, 0, 1.13), C3); pedra(.2, (.3 if i == 4 else -.3, 0, 1.36), (1, 1, 1), PED, C2, sub=2, topo=MUSGO)
        bloco((1.3, .5, .6), (0, 0, -.35), C3)
    grupo(trecho, (x, y, 0), (0, 0, a))
for i in range(9): pedra(.16 + .16 * rnd(), (-6 + i * 1.4, 2.6 - abs(i - 4) * .1 - 1.2 * rnd(), .0), (1.2, 1, .7), PED, PC[i % 3], sub=2, topo=MUSGO)
junta('Mirante')

# ============ Arvore dos Avisos ============
CS = (.30, .235, .185); galho([(0, 0, -.6), (.05, 0, .4), (.12, .05, 1.6), (-.06, .1, 3.0), (.1, .02, 4.3), (.02, .05, 5.6), (.2, .0, 7.0)], 1.02, .34, CS, 13)
for i in range(9): a = i / 9 * TAU + .3 * rnd(); q = 1.7 + .9 * rnd(); galho([(cos(a) * .55, seno(a) * .55, .95), (cos(a) * 1.0, seno(a) * 1.0, .35), (cos(a + .2) * q, seno(a + .2) * q, -.18)], .3, .07, CS, 7)
pontas = []
def ramo(p, d, L, r, nivel):
    pts = [p]; v = Vector(d).normalized(); q = Vector(p)
    for k in range(4): v = (v + Vector((rnd() - .5, rnd() - .5, rnd() - .35)) * .55).normalized(); q = q + v * L / 4; pts.append(tuple(q))
    galho(pts, r, r * .35, CS, (8, 6, 4)[nivel]); pontas.extend((Vector(a).lerp(Vector(b), .5), nivel) for a, b in zip(pts[1:], pts[2:]))
    if nivel < 2:
        for k in range(3 if nivel else 3): j = 1 + (k + 1) % 4; ramo(pts[j], (v.x + (rnd() - .5) * 2.4, v.y + (rnd() - .5) * 2.4, .35 + rnd() * .6), L * .58, r * (.62 - .1 * j), nivel + 1)
for i in range(8): a = i * 2.39996; ramo((.08, .03, 4.2 + (i % 4) * .85), (cos(a), seno(a), .55 + .25 * (i % 3)), 3.4 + (i % 3) * .7, .27, 0)
for i in range(190): p, n = pontas[int(rnd() * len(pontas))]; L = .1 + .3 * rnd(); x, y = p.x + (rnd() - .5) * .3, p.y + (rnd() - .5) * .3; tubo((x, y, p.z), (x, y, p.z - L), .006, COU, (.55, .42, .28), lados=3); papel((x, y, p.z - L - .1), (pi / 2 + (rnd() - .5) * .8, (rnd() - .5) * .6, rnd() * 6), 1.05, (CL, CL2, CL, (.72, .36, .28))[int(rnd() * 4)])
for i in range(36): a, z = rnd() * TAU, .9 + rnd() * 1.7; r = 1.02 - .1 * z; papel((cos(a) * r + .1, seno(a) * r + .03, z), (pi / 2, (rnd() - .5) * .5, a + pi / 2), 1.1, (CL, CL2)[i % 2])
for z in (1.0, 1.9): anel(.93 - .07 * (z - 1), .025, (.08, .03, z), COU, (.55, .42, .28), rot=(.06, .05, 0), n=22, l=5)
chao(46, -4, 4, -4, 4, .22)
for k in range(9): a = -1.9 + k * .16; torno([(0, 0), (.05, 0), (.05, .1 + .03 * (k % 3)), (0, .11 + .03 * (k % 3))], (cos(a) * 1.9, seno(a) * 1.9, .16), PAC, CL, lados=8); pedra(.02, (cos(a) * 1.9, seno(a) * 1.9, .31 + .03 * (k % 3)), (1, 1, 2.2), FOG, (1, .8, .4), sub=1, torto=0)
junta('Arvore')

# ============ Pedra9 e Banco ============
caixa((.78, .54, .22), (0, 0, .0), PED, C3, bev=.05, cortes=1, torto=.04, topo=MUSGO); caixa((.56, .3, 1.02), (0, 0, .56), PED, C2, bev=.035, cortes=3, torto=.02, var=.34); torno([(0, -.15), (.26, -.15), (.28, -.12), (.28, .12), (.26, .15), (0, .15)], (0, 0, 1.08), PED, C2, lados=20, var=.3, topo=MUSGO); R(pi / 2); pedra(.18, (.42, -.1, .0), (1.2, 1, .7), PED, C1, sub=2, topo=MUSGO)
junta('Pedra9')
for i in range(3): tabua((1.9, .16, .06), (0, -.17 + i * .17, .47), i)
for i in range(2): tabua((1.9, .05, .15), (0, .3 + i * .03, .72 + i * .19), i + 1, rot=(-.16, 0, 0))
for s in (-1, 1): caixa((.12, .46, .1), (s * .74, 0, .4), MAD, M3, bev=.015); caixa((.12, .09, 1.1), (s * .74, .27, .44), MAD, M3, rot=(-.13, 0, 0), bev=.018, var=.45); caixa((.12, .1, .5), (s * .74, -.18, .18), MAD, M3, bev=.018); caixa((.09, .4, .05), (s * .82, -.04, .68), MAD, M1, bev=.012)
corda([(.45, .1, .52), (.52, -.12, .52), (.56, -.22, .42), (.55, -.24, .2)], .05, TIN, (.55, .16, .14), 6); torno([(0, 0), (.05, 0), (.06, .1), (.05, .1), (0, .02)], (-.6, 0, .5), BRA, BAR, lados=12)
junta('Banco')

# ============ Caixa dos pedidos ============
galho([(0, .02, -.4), (.02, .02, .6), (0, .02, 1.3)], .11, .09, M3, 9); pedra(.26, (.05, .1, .0), (1.3, 1, .6), PED, C3, sub=2, topo=MUSGO); pedra(.17, (-.22, -.1, .0), (1.2, 1, .7), PED, C1, sub=2)
VR, VR2 = (.44, .10, .08), (.33, .07, .06); PIN = mat('Pintura', .55)
caixa((.66, .5, .54), (0, 0, 1.52), PIN, VR, bev=.03, cortes=3, torto=.008, var=.35, esc=5); caixa((.72, .56, .06), (0, 0, 1.26), PIN, VR2, bev=.012); caixa((.5, .02, .3), (0, -.255, 1.42), PIN, VR2, bev=.006); anel(.03, .008, (.17, -.27, 1.42), OUR, OU, rot=(pi / 2, 0, 0), n=10, l=4)
caixa((.42, .05, .07), (0, -.255, 1.64), OUR, OU, bev=.012); caixa((.34, .03, .022), (0, -.275, 1.645), FER, (.03, .03, .03), bev=0); papel((.06, -.31, 1.65), (.25, 0, .1), 1)
for s in (-1, 1):
    for k in range(7): x = -.45 + k * .15; tubo((x, s * .0, 2.04), (x, s * .42, 1.8), .075, MAD, (M1, M3, M2)[k % 3], r2=.085, lados=6, var=.45)
tubo((-.55, 0, 2.06), (.55, 0, 2.06), .05, MAD, M3, lados=7)
corda([(.36, -.1, 1.45), (.42, -.1, 1.45), (.42, -.1, 1.78)], .016, FER, FE, 5); caixa((.03, .18, .13), (.42, -.19, 1.74), PIN, (.75, .52, .16), bev=.008)  # bandeirinha: tem carta
for i in range(2): tabua((1.0, .04, .22), (0, -.115, .94 + i * .215), i)  # tábua do letreiro
galho([(.9, -.2, -.3), (.9, -.2, .95)], .07, .06, M1, 8); tabua((.62, .46, .05), (.9, -.2, .98), 1, rot=(.35, 0, 0)); caixa((.62, .05, .07), (.9, -.42, .93), MAD, M3, rot=(.35, 0, 0), bev=.008); caixa((.38, .28, .04), (.9, -.2, 1.025), COU, COR2, rot=(.35, 0, 0), bev=.008); papel((.815, -.2, 1.055), (.35, 0, 0), .62); papel((1.0, -.2, 1.055), (.35, 0, 0), .62); corda([(1.08, -.3, 1.0), (1.2, -.35, .85), (1.16, -.36, .7)], .006, COU, COR, 4); tubo((1.16, -.36, .7), (1.15, -.37, .55), .012, MAD, M2, lados=5)
junta('Caixa')

# ============ Monte de cartas, Quilometro (pedra caiada) e Rocha ============
pedra(1.0, (0, 0, -.35), (1.35, 1.05, .85), PAC, CL2, sub=3, torto=.35, var=.4, esc=5)
for i in range(120): y = rnd(); a = i * 2.39996; q = math.sqrt(1 - y * y); papel((cos(a) * q * 1.35, seno(a) * q * 1.05, -.33 + y * .88), ((rnd() - .5) * .7 - seno(a) * q * .7, (rnd() - .5) * .7 + cos(a) * q * .7, rnd() * 6), 1.2, (CL, CL2, CL, (.80, .74, .60))[i % 4])
junta('Monte')
caixa((.42, .3, 1.35), (0, 0, .5), PED, C1, bev=.035, cortes=2, torto=.025, var=.36); caixa((.45, .33, .24), (0, 0, 1.26), PED, (.86, .83, .76), bev=.04, cortes=1, torto=.02, var=.25); pedra(.17, (.27, -.12, .02), (1.2, 1, .7), PED, C3, sub=1, topo=MUSGO); pedra(.13, (-.26, -.1, .02), (1.2, 1, .7), PED, C1, sub=1)
junta('Quilometro')
o = pedra(1, (0, 0, 0), (1, 1, .66), PED, C1, sub=3, torto=.62, var=.42, esc=1.7, topo=MUSGO)
junta('Rocha')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; pos = {'Posto': (0, 6, 0), 'Arvore': (15, 5, 0), 'Mirante': (-14, 4, 0), 'Ferraduras': (-13, -8, 0), 'Marco': (-7.5, -9, 0), 'Pedra9': (-3.8, -9, 0), 'Banco': (-1.4, -9, 0), 'Caixa': (1.8, -9, 0), 'Monte': (5, -9, 0), 'Quilometro': (7.6, -9, 0), 'Rocha': (10, -9, .3)}
    for n, p in pos.items(): O[n].location = p
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = 36; o = O.new('c', c); o.location = (0, -34, 13); o.rotation_euler = (1.24, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1900, 900; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
