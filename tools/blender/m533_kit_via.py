# Mod 533 — a Via dos Contratados (ViaKit.glb), Ato V: Edito, Escola, Muro, Carroca, Mesa, Poste, MesaEditor e os túmulos
#   (altar, round, house, cippus, empty). Mesmas medidas e mesma origem das peças lisas que saíram de via-contratados3d.js.
#   Eixos: x igual ao do jogo, y = -z do jogo, z = altura.
# Uso: blender -b --python m533_kit_via.py -- <saída.glb> [foto.png]
import os
aqui = os.path.dirname(os.path.abspath(__file__)); feira = open(os.path.join(aqui, 'm533_kit_feira.py'), encoding='utf-8').read()
exec(compile(feira[:feira.index('# ============ Barraca')], 'm533-ferramentas', 'exec'))
random.seed(5330); rnd = random.random
TU1, TU2, TU3, MAR, MAR2, CAL, TEL, TEL2 = (.60, .52, .40), (.68, .60, .47), (.48, .41, .31), (.74, .71, .64), (.62, .58, .51), (.80, .74, .62), (.58, .28, .17), (.47, .21, .13)
PAL, PAL2, BAR = (.72, .58, .30), (.58, .45, .22), (.56, .31, .19)
TIN = mat('Tecido', .95); BRA = mat('Barro', .85)
def bloco(s, loc, c, rz=0, m=PED, bev=.03, torto=.03): caixa(s, loc, m, c, rot=(0, 0, rz), bev=bev, cortes=1, torto=torto, var=.32, esc=1.6)
def parede(x0, x1, y, esp, altura, fiada=.34, larg=.72, cores=(TU1, TU2, TU3)):
    """Blocos de pedra em fiadas desencontradas; `altura(x)` corta o topo quebrado."""
    z = 0; j = 0
    while z < 4:
        x = x0 - (larg * .5 if j % 2 else 0); teve = False
        while x < x1 - .05:
            a, b = max(x, x0), min(x + larg * (.9 + .2 * rnd()), x1)
            if b - a > .12 and z + fiada * .55 < altura((a + b) / 2): bloco((b - a - .012, esp * (.95 + .08 * rnd()), fiada - .012), ((a + b) / 2, y, z + fiada / 2 - .02), cores[int(rnd() * 3)]); teve = True
            x = b if b > a else x + larg
        if not teve: break
        z += fiada; j += 1
def telhas(x0, x1, y, z, prof, queda, nx=None):  # telha de barro: canal e capa
    n = nx or int((x1 - x0) / .2)
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n
        tubo((x, y + prof / 2, z), (x, y - prof / 2, z - queda), .085, BRA, TEL if (i * 7) % 3 else TEL2, r2=.1, lados=8, var=.4)
def anfora(x, y, z, k=1, c=BAR): torno([(0, 0), (.05 * k, .01 * k), (.16 * k, .22 * k), (.18 * k, .38 * k), (.12 * k, .52 * k), (.05 * k, .6 * k), (.05 * k, .7 * k), (.075 * k, .73 * k), (.05 * k, .73 * k)], (x, y, z), BRA, c, lados=14, var=.35); [corda([(x + s * .05 * k, y, z + .68 * k), (x + s * .13 * k, y, z + .64 * k), (x + s * .13 * k, y, z + .5 * k)], .013 * k, BRA, c, 5) for s in (-1, 1)]
def vela3(x, y, z):  # candelabro de três braços
    torno([(0, 0), (.1, 0), (.09, .02), (.025, .04), (.02, .2), (.035, .22), (.018, .24), (.018, .34), (0, .34)], (x, y, z), OUR, OU, lados=14)
    for k in (-1, 0, 1): 
        if k: corda([(x, y, z + .24), (x + k * .08, y, z + .22), (x + k * .15, y, z + .27), (x + k * .15, y, z + .33)], .011, OUR, OU, 5)
        torno([(0, 0), (.035, 0), (.04, .02), (.018, .02), (.018, .16), (0, .16)], (x + k * .15, y, z + .33), PAC, (.9, .84, .68), lados=10); pedra(.014, (x + k * .15, y, z + .51), (1, 1, 2.4), FOG, (1, .8, .4), sub=1, torto=0)
def pao(x, y, z, a=0): pedra(.12, (x, y, z + .055), (1.5, .9, .62), BRA, (.70, .45, .20), sub=2, torto=.06); R(0, 0, a); [caixa((.012, .13, .01), (x + (k * .07) * cos(a), y + (k * .07) * seno(a), z + .125), BRA, (.86, .66, .38), rot=(0, 0, a + .4), bev=0) for k in (-1, 0, 1)]
def taca(x, y, z): torno([(0, 0), (.04, 0), (.038, .008), (.01, .015), (.01, .08), (.035, .1), (.045, .15), (.038, .15), (.03, .11), (0, .1)], (x, y, z), OUR, OU, lados=12)
def prato(x, y, z, r=.15): torno([(0, .012), (r * .6, .01), (r, .03), (r, .022), (r * .6, 0), (0, 0)], (x, y, z), OUR, (.62, .43, .18), lados=18)

# ============ Edito: rocha com a cal pintada ============
pedra(1.75, (0, .3, .9), (1.5, .55, 1.05), PED, TU1, sub=3, torto=.35, var=.4, topo=(.5, .47, .36)); pedra(.8, (-1.9, .1, .1), (1.2, .8, .8), PED, TU3, sub=2, torto=.4, var=.4); pedra(.55, (1.9, -.3, .1), (1, .9, .8), PED, TU2, sub=2, torto=.4, var=.4)
caixa((2.86, .5, 1.86), (0, -.61, 1.55), PED, TU2, rot=(-.06, 0, 0), bev=.05, cortes=3, torto=.05, var=.35)
caixa((3.1, .7, .14), (0, -.62, 2.56), PED, TU3, rot=(-.06, 0, 0), bev=.04, cortes=2, torto=.03)
junta('Edito')

# ============ Escola vazia ============
r = 11
for i in range(44):
    a = i / 44 * TAU
    if abs(math.atan2(seno(a), cos(a))) < .32 or i % 7 == 3: continue
    h = 2.1 + .5 * ((i * 37) % 10) / 10; q = .28 if i % 9 == 0 else .03 * (i % 3 - 1); x, y = seno(a) * r, -cos(a) * r; t = (x + q * h * .6, y, h)
    tubo((x, y, -.9), t, .15, MAD, M3 if i % 3 else M1, r2=.13, lados=8, var=.5, veio=(3, 3, .5)); tubo(t, (t[0] + q * .3, y, h + .32), .13, MAD, M2, r2=.015, lados=8)
    b = (i + 1) / 44 * TAU
    if abs(math.atan2(seno(b), cos(b))) >= .32 and (i + 1) % 7 != 3:
        for z in (.7, 1.6): tubo((seno(a) * (r - .15), -cos(a) * (r - .15), z), (seno(b) * (r - .15), -cos(b) * (r - .15), z + .06 * (i % 2)), .05, MAD, M1, lados=6, var=.4)
        anel(.17, .02, (x, y, 1.62), COU, (.6, .48, .3), n=10, l=4)
for s in (-1, 1):  # portão
    x, y = s * r * seno(.33), -r * cos(.33); caixa((.34, .34, 4.4), (x, y, 1.5), MAD, M3, bev=.04, cortes=2, torto=.03, var=.45, veio=(3, 3, .5)); caixa((.5, .5, .3), (x, y, .1), PED, TU3, bev=.05, cortes=1, torto=.03); grupo(lambda: (torno([(0, .12), (.09, .1), (.12, .04), (.42, .02), (.45, 0)], (0, 0, 0), AC, ACO, lados=22), R(pi / 2), anel(.44, .03, (0, 0, 0), FER, FE, rot=(pi / 2, 0, 0), n=26, l=6)), (x, y - .2, 2.5))
caixa((8.4, .36, .34), (0, -r * cos(.33), 3.55), MAD, M1, bev=.04, cortes=3, torto=.03, var=.45, veio=(.5, 3, 3)); caixa((7.6, .2, .2), (0, -r * cos(.33), 3.05), MAD, M3, bev=.03, cortes=2, torto=.02, var=.4)
for s in (-1, 1):  # espadas de pau cruzadas na viga
    caixa((.11, .05, 1.5), (s * .22, -r * cos(.33) - .22, 3.3), MAD, M2, rot=(0, s * .8, 0), bev=.02, var=.4); caixa((.42, .07, .08), (-s * .2, -r * cos(.33) - .24, 2.9), MAD, M3, rot=(0, s * .8, 0), bev=.015)
for i in range(5):  # postes de treino vestidos de palha
    a = 2.2 + i * .55
    def boneco(i=i):
        caixa((.42, .42, .16), (0, 0, .02), PED, TU3, bev=.04); tubo((0, 0, -.3), (0, 0, 1.95), .1, MAD, M3, r2=.09, lados=9, var=.5); tubo((-.62, 0, 1.45), (.62, 0, 1.45), .05, MAD, M1, lados=7)
        torno([(.1, .72), (.2, .75), (.25, .95), (.24, 1.2), (.27, 1.42), (.2, 1.56), (.09, 1.6)], (0, 0, 0), BRA, PAL, lados=14, var=.5, esc=6)
        for z in (.84, 1.08, 1.34): anel(.25, .022, (0, 0, z), COU, COR2, n=16, l=5)
        for k in range(18): b = k / 18 * TAU; tubo((cos(b) * .2, seno(b) * .2, .78), (cos(b) * (.27 + .04 * (k % 3)), seno(b) * (.27 + .04 * (k % 2)), .58), .02, BRA, PAL2 if k % 2 else PAL, r2=.004, lados=4)
        for s in (-1, 1):
            for k in range(6): b = k / 6 * TAU; tubo((s * .5, cos(b) * .045, 1.45 + seno(b) * .045), (s * .72, cos(b) * .1, 1.45 + seno(b) * .1), .02, BRA, PAL, r2=.005, lados=4)
        torno([(0, 1.62), (.1, 1.64), (.155, 1.78), (.14, 1.92), (.07, 2.0), (0, 2.02)], (0, 0, 0), TIN, (.66, .57, .42), lados=14, var=.35); anel(.09, .016, (0, 0, 1.65), COU, COR2, n=12, l=4)
        for k in range(4): caixa((.03, .02, .3), (.1 - k * .07, -.25, 1.1 + .06 * (k % 2)), COU, COR2, rot=(0, .7 - .3 * k, 0), bev=0)  # cortes de treino
        if i in (1, 3): grupo(lambda: (torno([(0, .1), (.06, .09), (.09, .03), (.36, .015), (.38, 0)], (0, 0, 0), MAD, M2 if i == 1 else (.42, .16, .1), lados=20, var=.4), R(pi / 2), anel(.37, .025, (0, 0, 0), FER, FE, rot=(pi / 2, 0, 0), n=22, l=5)), (.6, -.14, 1.4), (.05, .2, .1))
    grupo(boneco, (seno(a) * 5.2, -cos(a) * 5.2, 0), (.12 if i == 2 else 0, 0, a * 2.3))
def pau(L=1.1): caixa((.075, .035, L * .78), (0, 0, L * .4), MAD, M2, bev=.014, var=.45, veio=(3, 3, .5)); caixa((.26, .05, .055), (0, 0, 0), MAD, M3, bev=.012); tubo((0, 0, 0), (0, 0, -.2), .024, COU, COR, lados=7); pedra(.034, (0, 0, -.22), (1, 1, 1), MAD, M3, sub=1)
for x in (-5.4, -3.0): caixa((.1, .1, 1.6), (x, 6.4, .75), MAD, M3, bev=.015, var=.4); caixa((.1, .6, .1), (x, 6.35, .05), MAD, M3, bev=.015)
for z in (.5, 1.25): caixa((2.6, .09, .1), (-4.2, 6.34, z), MAD, M1, bev=.015, var=.4)
for i in range(7): grupo(pau, (-5.15 + i * .32, 6.2, .3), (-.06, .04 * (i % 3 - 1), 0))
for i in range(5): grupo(pau, (-1 + i * .9 + (i % 2) * .3, 3 - i * 1.1, .06), (pi / 2, 0, i * 1.3))
for i in range(5): tabua((2.7, .185, .06), (3.6, 5.2 + i * .195, .8), i)
for x in (2.5, 4.7):
    for s in (-1, 1): caixa((.09, .09, .85), (x, 5.6 + s * .3, .4), MAD, M3, rot=(s * .15, 0, 0), bev=.012)
    caixa((.07, .7, .07), (x, 5.6, .35), MAD, M1, bev=.01)
for k in range(6): torno([(0, .0), (.07, 0), (.15, .06), (.17, .11), (.155, .11), (.13, .06), (0, .04)], (2.7 + (k % 3) * .75, 5.85 - (k // 3) * .45, .83), BRA, BAR if k % 2 else (.48, .27, .17), lados=16); pedra(.12, (2.7 + (k % 3) * .75, 5.85 - (k // 3) * .45, .9), (1, 1, .22), BRA, PAL, sub=1)
for i in range(2): tabua((2.5, .17, .06), (3.6, 4.6 + i * .18, .46), i + 2)
for x in (2.7, 4.5): caixa((.08, .36, .44), (x, 4.7, .22), MAD, M3, bev=.012)
def fardo(): caixa((1.0, .55, .5), (0, 0, .25), BRA, PAL, bev=.05, cortes=4, torto=.05, var=.5, esc=7); [caixa((.03, .57, .52), (s * .28, 0, .25), COU, COR, bev=.008) for s in (-1, 1)]
for x, y, z, a in ((7.4, 3.4, 0, .4), (7.7, 2.5, 0, .2), (7.5, 3.0, .5, .9), (-7.6, 2.0, 0, 1.2)): grupo(fardo, (x, y, z), (0, 0, a))
for x, y, k in ((5.9, 6.7, 1.2), (6.3, 6.3, 1), (-6.7, 6.0, 1.3)): anfora(x, y, 0, k)
for x in (-7.2, -6.8, -6.4): tubo((x, -1.0, .12), (x + .02, -.45, .12), .03, FER, FE, lados=7); [pedra(.11, (x, y, .12), (1, .8, 1), PED, TU3, sub=2) for y in (-1.02, -.43)]  # pesos
# muro da regra: 6,4 x 2,8, reboco na frente, tijolo de fora nas pontas, telha em cima
alt = lambda x: 2.75 if x < 2.3 else 2.75 - (x - 2.3) * 1.1
parede(-3.2, 3.2, 8.64, .44, alt); caixa((5.3, .06, 2.05), (-.35, 8.385, 1.5), PED, CAL, bev=.012, cortes=4, torto=.012, var=.28); caixa((1.7, .05, 1.2), (2.2, 8.385, .85), PED, TU2, bev=.012, cortes=2, torto=.01)
telhas(-3.35, 2.35, 8.5, 3.02, .62, .2); telhas(-3.35, 2.35, 8.86, 2.86, .5, -.16)
for i in range(7): bloco((.4 + .2 * rnd(), .3, .26), (3.4 + rnd() * 1.0, 8.2 + rnd() * .9, .1), (TU1, TU2, TU3)[i % 3], rnd() * 3)
junta('Escola')

# ============ Muro das crianças ============
alt = lambda x: 3.0 if x < -1.3 else 2.25 + .25 * seno(x * 3) if x < 2.8 else 1.9
parede(-3.6, 3.6, .02, .5, alt); caixa((6.3, .05, 2.05), (-.25, -.252, 1.07), PED, CAL, bev=.01, cortes=4, torto=.006, var=.3)
def lado(): parede(-1.5, 1.5, 0, .5, lambda x: 1.75 - .45 * (x + 1.5) / 3 * 1.6)
grupo(lado, (3.36, 1.75, 0), (0, 0, pi / 2))
for i in range(16): bloco((.35 + .3 * rnd(), .3 + .1 * rnd(), .24 + .1 * rnd()), (-3.2 + rnd() * 5.8, .7 + rnd() * 1.9, .1), (TU1, TU2, TU3)[i % 3], rnd() * 3)
tubo((-3.2, 2.6, .1), (1.0, .35, 1.9), .12, MAD, M3, lados=8, var=.5); tubo((-1.0, 2.9, .1), (2.3, .5, 1.3), .1, MAD, M1, lados=8, var=.5)
for i in range(14): a = rnd() * 3; tubo((-2.8 + i * .4, 1.2 + (i % 4) * .45, .1), (-2.8 + i * .4 + .32 * cos(a), 1.2 + (i % 4) * .45 + .32 * seno(a), .13), .085, BRA, TEL if i % 3 else TEL2, r2=.1, lados=8)
def cavalinho(): caixa((.26, .09, .1), (0, 0, .2), MAD, M2, bev=.03); caixa((.08, .06, .18), (.13, 0, .3), MAD, M2, rot=(0, .4, 0), bev=.02); caixa((.14, .06, .07), (.2, 0, .38), MAD, M2, bev=.02); [tubo((x, y, .17), (x * 1.2, y, .02), .016, MAD, M3, lados=5) for x in (-.1, .1) for y in (-.03, .03)]
grupo(cavalinho, (1.7, -.75, 0), (0, 0, .7)); grupo(cavalinho, (-2.2, -.9, .04), (pi / 2, 0, 2))
for i in range(5): tubo((.3 + i * .08, -.55 - .03 * (i % 2), .02), (.36 + i * .08, -.48, .02), .014, FER, (.06, .05, .05), lados=5)  # carvão de desenhar
junta('Muro')

# ============ Carroça das fichas ============
for i in range(9): tabua((.325, 1.66, .06), (-1.33 + i * .333, 0, 1.0), i)
for s in (-1, 1):
    for z in (1.16, 1.36, 1.56): tabua((3.0, .05, .17), (0, s * .84, z), int(z * 10))
    for x in (-1.4, -.5, .5, 1.4): caixa((.08, .09, .72), (x, s * .89, 1.3), MAD, M3, bev=.012)
    caixa((3.3, .12, .14), (0, s * .55, .9), MAD, M3, bev=.02, var=.4)
for z in (1.16, 1.36, 1.56): tabua((.05, 1.66, .17), (1.48, 0, z), int(z * 9))
for s in (-1, 1): corda([(1.6, s * .55, .9), (2.6, s * .5, .72), (3.8, s * .42, .4)], .055, MAD, M1, 7)
tubo((3.6, -.5, .45), (3.6, .5, .45), .045, MAD, M3, lados=7); tubo((-.8, -1.12, .58), (-.8, 1.12, .58), .06, MAD, M3, lados=8)
for s in (-1, 1):
    anel(.52, .055, (-.8, s * 1.0, .58), MAD, M2, rot=(pi / 2, 0, 0), n=26, l=6, var=.45); anel(.58, .02, (-.8, s * 1.0, .58), FER, FE, rot=(pi / 2, 0, 0), n=26, l=5); tubo((-.8, s * .88, .58), (-.8, s * 1.14, .58), .1, MAD, M3, lados=10)
    for k in range(10): a = k / 10 * TAU; tubo((-.8 + cos(a) * .08, s * 1.0, .58 + seno(a) * .08), (-.8 + cos(a) * .5, s * 1.0, .58 + seno(a) * .5), .024, MAD, M1, lados=6)
def cesta(r):
    for k in range(9): anel(r * (.78 + .22 * k / 8), .035, (0, 0, .04 + k * .062), MAD, (.62, .46, .26) if k % 2 else (.50, .35, .19), n=20, l=5)
    torno([(0, .02), (r * .8, .02), (r * .96, .45), (0, .45)], (0, 0, 0), MAD, (.3, .2, .1), lados=16)
def ficha(x, y, z, i): torno([(0, -.011), (.066, -.011), (.066, .011), (.05, .013), (0, .013)], (x, y, z), MAD, (.80, .60, .34) if i % 2 else (.70, .50, .26), lados=10); R(.5 * cos(i * 2.1), .5 * seno(i * 1.3))
grupo(lambda: (cesta(.48), [ficha(cos(k * 2.4) * .06 * math.sqrt(k), seno(k * 2.4) * .06 * math.sqrt(k), .52 + .1 * (1 - math.sqrt(k) / 7), k) for k in range(44)]), (-.7, 0, 1.03))
grupo(lambda: (cesta(.42), [pao(cos(k * 2.4) * .1 * math.sqrt(k), seno(k * 2.4) * .1 * math.sqrt(k), .46 + .12 * (1 - math.sqrt(k) / 3.3), k) for k in range(9)]), (.5, .25, 1.03))
for i in range(24): a = rnd() * TAU; q = 1.8 + rnd() * 4; ficha(cos(a) * q, seno(a) * q, .03, i)
for x in (-.45, 1.25): caixa((.08, .08, 1.35), (x, -.84, 1.85), MAD, M3, bev=.012, var=.4)
caixa((1.86, .05, .98), (.4, -.815, 2.05), MAD, M1, bev=.015, cortes=2, torto=.01, var=.4)
junta('Carroca')

# ============ Mesa do jantar: 26 m, tampo a 0,88 ============
for k in range(4): 
    for q in range(6): tabua((4.31, .31, .06), (-10.83 + q * 4.333, -.48 + k * .32, .85), k + q)
for k in range(9):
    x = -12.4 + k * 3.1
    for s in (-1, 1): caixa((.12, .12, .86), (x, s * .36, .4), MAD, M3, rot=(s * .14, 0, 0), bev=.015, var=.4)
    caixa((.1, 1.1, .1), (x, 0, .77), MAD, M1, bev=.015); caixa((.09, .8, .09), (x, 0, .22), MAD, M1, bev=.015)
    for b in (-1.05, 1.05): caixa((.09, .32, .44), (x, b, .22), MAD, M3, bev=.015, var=.4)
tubo((-12.4, 0, .22), (12.4, 0, .22), .045, MAD, M1, lados=6)
for b in (-1.05, 1.05):
    for q in range(6):
        for k in (-1, 1): tabua((4.31, .19, .06), (-10.83 + q * 4.333, b + k * .1, .47), q + k)
n = 120; vs = []; fs = []  # caminho de mesa vermelho com barra de ouro, caindo nas pontas
for i in range(n + 1):
    x = -13.1 + 26.2 * i / n; fora = max(0, abs(x) - 13.02)
    for j in range(7): y = (j / 6 - .5) * .56; vs.append((x, y, .888 + .006 * noise.noise(Vector((x * 2, y * 6, 0)))))
for i in range(n):
    for j in range(6): a = i * 7 + j; fs.append((a, a + 7, a + 8, a + 1))
me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; tinta(o, TIN, (.45, .09, .07), var=.35, esc=3); col = me.color_attributes['Col']
for p in me.polygons:
    if p.index % 6 in (0, 5):
        for li in p.loop_indices: col.data[li].color = (.72, .5, .2, 1)
pecas.append(o)
for k in range(9): vela3(-11.6 + k * 2.9, 0, .89)
for k in range(17):
    x = -12.4 + k * 1.55
    for s in (-1, 1): prato(x + .1 * s, s * .43, .885); taca(x + .28 + .1 * s, s * .36, .885)
    t = k % 4
    if t == 0: pao(x, 0, .9, k); pao(x + .3, .06, .9, k * 2)
    elif t == 1:  # assado no prato
        prato(x, 0, .89, .3); pedra(.17, (x, 0, 1.0), (1.35, .85, .75), BRA, (.46, .22, .09), sub=2, torto=.12, var=.4); [tubo((x + .1 * s, s * .1, 1.0), (x + .27, s * .14, 1.08), .035, BRA, (.5, .26, .11), r2=.016, lados=6) for s in (-1, 1)]; [pedra(.035, (x + cos(a) * .24, seno(a) * .2, .94), (1, 1, 1), FOL, (.5, .1, .08) if a % 2 else (.25, .4, .12), sub=1) for a in range(8)]
    elif t == 2: grupo(lambda: (torno([(0, .06), (.05, .05), (.06, 0), (.1, 0), (.07, .05), (.2, .12), (.23, .17), (.21, .17), (.17, .13), (0, .1)], (0, 0, 0), OUR, OU, lados=18), [pedra(.055, (cos(a * 2.4) * .045 * math.sqrt(a), seno(a * 2.4) * .045 * math.sqrt(a), .19 + .07 * (1 - math.sqrt(a) / 4)), (1, 1, 1), FOL, ((.5, .08, .07), (.62, .42, .1), (.3, .12, .3))[a % 3], sub=1, torto=.05) for a in range(15)]), (x, 0, .89))
    else: anfora(x - .1, 0, .885, .55, (.52, .29, .18))
junta('Mesa')
# ---- Poste de lanterna: luz a 2,7 m ----
tubo((0, 0, -.3), (0, 0, 2.95), .06, MAD, M3, r2=.045, lados=8, var=.4); torno([(0, .0), (.16, .0), (.13, .1), (.06, .14), (0, .14)], (0, 0, 0), PED, TU3, lados=12)
torno([(.0, 2.52), (.13, 2.52), (.15, 2.55), (.13, 2.57), (0, 2.57)], (0, 0, 0), FER, FE, lados=12); torno([(.17, 2.87), (.15, 2.9), (.06, 2.98), (.03, 3.02), (0, 3.02)], (0, 0, 0), FER, FE, lados=12)
for k in range(6): a = k / 6 * TAU; tubo((cos(a) * .13, seno(a) * .13, 2.56), (cos(a) * .15, seno(a) * .15, 2.88), .01, FER, FE, lados=5)
junta('Poste')

# ============ Mesa da Ganância: 3,2 x 1,4, tampo a 0,96, toldo a 3,4 ============
def pano(f, nx, ny, m, cor, var=.3, borda=None):
    vs = [f(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]; fs = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    me = bpy.data.meshes.new('pn'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('pn', me); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth(); tinta(o, m, cor, var=var, esc=2)
    if borda:
        c = me.color_attributes['Col']
        for p in me.polygons:
            i, j = p.index % nx, p.index // nx
            if borda(i, j):
                for li in p.loop_indices: c.data[li].color = (.76, .53, .2, 1)
    pecas.append(o); return o
caixa((3.2, 1.4, .1), (0, 0, .9), MAD, M3, bev=.02, var=.4)
for x in (-1.45, 1.45):
    for y in (-.55, .55): torno([(.0, 0), (.09, 0), (.1, .06), (.05, .12), (.07, .4), (.05, .7), (.08, .86), (0, .86)], (x, y, 0), MAD, M1, lados=12)
def toalha(u, v):  # cai na frente e dos lados, com pregas
    a = pi * 2 * u; L = 1.66; W = .76; ca, sa = cos(a), seno(a); k = 1 / max(abs(ca), abs(sa)); x, y = ca * k * L, sa * k * W
    if v < .35: q = v / .35; return (x * q, y * q, .958)
    q = (v - .35) / .65; f = .05 * q * (1 + .8 * seno(u * 90)); return (x * (1 + f / L * 1.0) + ca * f, y + sa * f * 1.4, .958 - q * .8 + .02 * seno(u * 45) * q)
pano(toalha, 144, 14, TIN, (.40, .07, .06), borda=lambda i, j: j in (12,))
caixa((.74, .56, .06), (-.37, -.1, 1.0), PAC, (.86, .78, .6), rot=(0, -.05, 0), bev=.012); caixa((.74, .56, .06), (.37, -.1, 1.0), PAC, (.86, .78, .6), rot=(0, .05, 0), bev=.012); caixa((1.56, .62, .025), (0, -.1, .972), COU, (.36, .08, .06), bev=.006)
for s in (-1, 1): [caixa((.52 - .1 * (k % 3), .012, .003), (s * .37, -.3 + k * .055, 1.034), COU, (.2, .13, .09), rot=(0, s * .05, 0), bev=0) for k in range(8)]
torno([(0, 0), (.07, 0), (.075, .03), (.05, .09), (.03, .11), (.04, .13), (.025, .13), (0, .1)], (1.05, -.3, .96), OUR, OU, lados=16); corda([(1.05, -.3, 1.05), (1.1, -.27, 1.25), (1.17, -.22, 1.45)], .006, PAC, CLR, 5); caixa((.05, .004, .26), (1.15, -.235, 1.4), PAC, (.9, .87, .8), rot=(0, .28, 0), bev=0)
vela3(-1.3, .1, .96); vela3(1.35, .25, .96)
for i in range(9): h = 3 + (i * 5) % 7; [torno([(0, 0), (.04, 0), (.04, .011), (0, .011)], (-1.15 + (i % 3) * .1 + .004 * k % .01, -.42 + (i // 3) * .1, .96 + k * .0125), OUR, OU, lados=10) for k in range(h)]
for x, y in ((-2.5, 1.6), (2.5, 1.6), (-2.5, -1.8), (2.5, -1.8)): tubo((x, y, -.3), (x, y, 3.5), .08, MAD, M3, r2=.07, lados=10, var=.4); torno([(0, .24), (.05, .2), (.09, .1), (.06, .02), (.1, 0), (0, 0)], (x, y, 3.48), OUR, OU, lados=14); torno([(0, 0), (.18, 0), (.16, .14), (0, .16)], (x, y, 0), PED, TU3, lados=12)
for y in (1.6, -1.8): tubo((-2.6, y, 3.42), (2.6, y, 3.42), .05, MAD, M1, lados=8)
pano(lambda u, v: (-2.62 + 5.24 * u, 1.75 - 3.7 * v, 3.5 - .3 * seno(pi * v) * (.55 + .45 * abs(seno(u * pi * 3))) + .02 * seno(u * 30)), 40, 20, TIN, (.42, .08, .07))
def saia(y, s): pano(lambda u, v: (-2.62 + 5.24 * u, y + s * .03 * seno(u * 44) * v, 3.49 - .42 * v - .13 * v * abs(seno(u * pi * 9))), 72, 6, TIN, (.40, .07, .06), borda=lambda i, j: j == 5)
saia(-1.95, 1); saia(1.75, -1)
for s in (-1, 1): pano(lambda u, v: (s * (2.55 - (.75 * u) * (1 - .8 * math.exp(-((v - .55) / .16) ** 2)) * (1 - .1 * v)), 1.68 + .09 * seno(u * 24 + v), 3.45 - 3.3 * v), 26, 26, TIN, (.36, .06, .06), borda=lambda i, j: i == 25 or j == 25)  # cortinas do fundo, presas no meio
junta('MesaEditor')

# ============ Túmulos (frente para -Y) ============
def moldura(w, d, z, h, c=MAR): caixa((w, d, h), (0, 0, z + h / 2), PED, c, bev=min(.05, h * .3), cortes=1, torto=.008, var=.3)
moldura(1.7, 1.7, -.15, .3, MAR2); moldura(1.5, 1.5, .15, .16); moldura(1.16, 1.16, .3, 1.6, MAR); moldura(1.36, 1.36, 1.86, .1); moldura(1.5, 1.5, 1.95, .14, MAR2)
for s in (-1, 1):
    tubo((s * .52, -.72, 2.2), (s * .52, .72, 2.2), .13, PED, MAR, lados=16); [anel(.13, .02, (s * .52, q * .72, 2.2), PED, MAR2, rot=(pi / 2, 0, 0), n=16, l=5) for q in (-1, 1)]
    caixa((.1, 1.2, 1.5), (s * .56, 0, 1.08), PED, MAR2, bev=.02)
pedra(.3, (0, 0, 2.12), (1.2, 1.6, .3), PED, MAR, sub=2)
for k in range(9): a = pi * k / 8; pedra(.055, (-.42 * cos(a), -.6, 1.78 - .16 * seno(a)), (1.2, .7, 1), FOL, (.42, .40, .30) if k % 2 else (.5, .46, .36), sub=1)
for k in range(8): tubo((-.2 + k * .06, -.86 - .05 * (k % 2), .17), (-.24 + k * .07, -.7, .25), .008, FOL, (.35, .42, .2), lados=4); pedra(.035, (-.2 + k * .06, -.88 - .05 * (k % 2), .18), (1, 1, .8), TIN, (.7, .28, .22) if k % 3 else (.8, .72, .5), sub=1)
junta('altar')
for j in range(4):
    for s, rot in ((0, 0), (1, pi / 2), (2, pi), (3, -pi / 2)):
        for i in range(5): u = -1.68 + i * .84 + (.2 if j % 2 else 0); c, q = cos(rot), seno(rot); X, Y = min(1.74, u), -1.9; bloco((.82 if i < 4 or j % 2 == 0 else .5, .3, .36), (X * c - Y * q, X * q + Y * c, .16 + j * .36), (TU1, TU2, MAR2)[(i + j + s) % 3], rot)
caixa((3.5, 3.5, 1.3), (0, 0, .7), PED, TU3, bev=0); caixa((4.35, 4.35, .16), (0, 0, 1.5), PED, MAR, bev=.04, cortes=2, torto=.01); caixa((1.7, .12, .98), (0, -2.045, .75), PED, MAR, bev=.02)
torno([(1.95, 1.56), (1.98, 1.66), (1.88, 1.74), (1.82, 1.8), (1.82, 3.1), (1.88, 3.14), (1.9, 3.36), (2.02, 3.44), (2.06, 3.56), (1.9, 3.6)], (0, 0, 0), PED, MAR, lados=36, var=.3)
for k in range(16): a = (k + .5) / 16 * TAU; caixa((.2, .1, 1.34), (cos(a) * 1.85, seno(a) * 1.85, 2.45), PED, MAR2, rot=(0, 0, a + pi / 2), bev=.02); caixa((.3, .16, .1), (cos(a) * 1.87, seno(a) * 1.87, 3.1), PED, MAR, rot=(0, 0, a + pi / 2), bev=.02)
for j in range(5): r0, r1, z0 = 2.05 - j * .39, 2.05 - (j + 1) * .39 + .06, 3.56 + j * .2; torno([(r0, z0), (r0, z0 + .05), (max(.05, r1), z0 + .25)], (0, 0, 0), BRA, TEL if j % 2 else TEL2, lados=30 - j * 3, var=.4)
torno([(0, 4.5), (.16, 4.5), (.18, 4.56), (.08, 4.62), (.2, 4.8), (.22, 4.95), (.1, 5.08), (.13, 5.12), (.04, 5.2), (0, 5.2)], (0, 0, 0), PED, MAR, lados=16)
junta('round')
moldura(3.0, 2.6, -.15, .3, MAR2); moldura(2.8, 2.4, .15, .14); caixa((2.4, 2.0, 2.0), (0, 0, 1.3), PED, MAR, bev=.03, cortes=2, torto=.01, var=.3)
for s in (-1, 1):
    for q in (-1, 1): torno([(.17, .28), (.18, .34), (.12, .4), (.115, 2.1), (.13, 2.16), (.18, 2.22), (.18, 2.28)], (s * 1.18, q * .98, 0), PED, MAR, lados=14); caixa((.4, .4, .07), (s * 1.18, q * .98, 2.3), PED, MAR2, bev=.015)
caixa((1.66, .1, .96), (0, -1.03, 1.25), PED, MAR2, bev=.02); moldura(2.86, 2.46, 2.33, .16); moldura(3.0, 2.6, 2.48, .08, MAR2)
def fronte(y): me = bpy.data.meshes.new('f'); me.from_pydata([(-1.42, y - .06, 2.55), (1.42, y - .06, 2.55), (0, y - .06, 3.3), (-1.42, y + .06, 2.55), (1.42, y + .06, 2.55), (0, y + .06, 3.3)], [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); o = bpy.data.objects.new('f', me); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; fim(o, PED, MAR)
fronte(-1.1); fronte(1.1); torno([(0, .05), (.2, .04), (.24, 0)], (0, 0, 0), PED, MAR2, lados=20); R(pi / 2); pecas[-1].location = (0, -1.17, 2.84)
for s in (-1, 1):
    for k in range(13): y = -1.26 + k * .21; tubo((s * .03, y, 3.4), (s * 1.6, y, 2.56), .09, BRA, TEL if (k * 5) % 3 else TEL2, r2=.105, lados=8, var=.4)
tubo((0, -1.36, 3.4), (0, 1.36, 3.4), .11, BRA, TEL2, lados=10); torno([(0, .3), (.05, .25), (.1, .12), (.05, .02), (.09, 0), (0, 0)], (0, -1.3, 3.46), PED, MAR, lados=14)
junta('house')
moldura(.86, .6, -.15, .28, MAR2); caixa((.6, .32, 1.3), (0, 0, .7), PED, MAR, bev=.03, cortes=2, torto=.012, var=.35)
torno([(0, -.16), (.3, -.16), (.3, .16), (0, .16)], (0, 0, 1.33), PED, MAR, lados=24); R(pi / 2); anel(.24, .02, (0, -.165, 1.34), PED, MAR2, rot=(pi / 2, 0, 0), n=22, l=5)
for k in range(5): caixa((.36 - .06 * (k % 2), .012, .025), (0, -.163, .95 - k * .11), PED, TU3, bev=0)
torno([(0, 0), (.06, 0), (.1, .05), (.11, .08), (.09, .08), (0, .04)], (.1, -.42, .1), BRA, BAR, lados=12)
junta('cippus')
moldura(2.5, 2.2, -.2, .25, MAR2)  # sarcófago aberto e vazio; frente da caixa em y = -0,04
for o in pecas[-1:]: o.location.y = .9
for y in (0.02, 1.8): caixa((2.2, .12, .72), (0, y, .42), PED, MAR, bev=.02, cortes=2, torto=.008, var=.3)
for x in (-1.1, 1.1): caixa((.12, 1.7, .72), (x, .91, .42), PED, MAR, bev=.02, cortes=1, torto=.008, var=.3)
caixa((2.1, 1.7, .04), (0, .9, .08), PED, TU3, bev=0); grupo(lambda: (caixa((2.5, 1.0, .16), (0, 0, 0), PED, MAR2, bev=.04, cortes=2, torto=.012, var=.3), tubo((-1.2, 0, .1), (1.2, 0, .1), .1, PED, MAR, lados=10)), (-.5, 2.35, .42), (-.95, .06, .12))
pedra(.8, (2.2, .8, .0), (1.5, 1, .6), PED, (.36, .26, .17), sub=3, torto=.3, var=.45); caixa((.05, .05, 1.3), (2.1, .6, .85), MAD, M2, rot=(.2, .25, 0), bev=.012); caixa((.24, .03, .3), (1.93, .74, .3), FER, FE, rot=(.2, .25, 0), bev=.02)
junta('empty')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; pos = {'Escola': (0, 6, 0), 'Mesa': (0, -9, 0), 'Muro': (-14, -13, 0), 'Carroca': (-6.5, -13.5, 0), 'MesaEditor': (0, -13, 0), 'altar': (4.8, -13, 0), 'round': (8.5, -12.5, 0), 'house': (12.5, -13, 0), 'cippus': (15, -13, 0), 'empty': (17.5, -13.5, 0), 'Edito': (-16, 0, 0), 'Poste': (14.5, -9, 0)}
    for n, p in pos.items(): O[n].location = p
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = 34; o = O.new('c', c); o.location = (1, -40, 15); o.rotation_euler = (1.24, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1900, 900; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
