# Mod 537 — o deserto da Ganância (DesertoKit.glb), Ato VI: Ossada, Ruinas, Caravana, Obelisco, Seca (árvore morta) e Rocha.
#   Mesmas medidas e mesma origem das peças lisas que saíram de desert-deep3d.js. Eixos: x igual ao do jogo, y = -z do jogo, z = altura.
# Uso: blender -b --python m537_kit_deserto.py -- <saída.glb> [foto.png]
import os
aqui = os.path.dirname(os.path.abspath(__file__)); rio = open(os.path.join(aqui, 'm536_kit_rio.py'), encoding='utf-8').read()
exec(compile(rio[:rio.index('# ============ Bloco e Coluna')], 'm536-ferramentas', 'exec'))
random.seed(5370); rnd = random.random
OS, OS2, OS3 = (.76, .69, .55), (.64, .55, .41), (.48, .39, .28); OSS = mat('Osso', .8); AR = (.70, .46, .28); AREIA = AR
V1, V2, V3 = (.66, .46, .29), (.74, .54, .35), (.52, .35, .22)   # pedra da cidade
def osso(pts, r0, r1, cor=OS, l=9): 
    n = len(pts) - 1
    for i, (a, b) in enumerate(zip(pts, pts[1:])): tubo(a, b, r0 + (r1 - r0) * i / n, OSS, cor, r2=r0 + (r1 - r0) * (i + 1) / n, lados=l, var=.4, esc=1.2)

# ============ Ossada do colosso: 62 m, cabeça em -Y ============
LC = 62
def esp(t): return 2.2 + 3.5 * seno(t * pi) - (max(0, (t * 15 - 12)) * .9)
for i in range(24):
    t = i / 23; y = LC / 2 - t * LC; z = esp(t) ; r = 1.25 - .35 * abs(t - .55) * 1.6 - (.55 * (1 - t) ** 3)
    grupo(lambda: (torno([(0, -1.38), (.75 * r, -1.38), (.98 * r, -1.2), (.7 * r, 0), (.98 * r, 1.2), (.75 * r, 1.38), (0, 1.38)], (0, 0, 0), OSS, OS, lados=14, var=.4, esc=1.2), R(pi / 2),
        caixa((.34 * r, 1.0 * r, 2.3 * r), (0, .25 * r, 1.5 * r), OSS, OS2, rot=(-.35, 0, 0), bev=.12 * r, cortes=2, torto=.1, var=.4), [caixa((1.7 * r, .5 * r, .4 * r), (s * 1.1 * r, .1, .35 * r), OSS, OS2, rot=(0, -s * .45, s * .2), bev=.1 * r, cortes=2, torto=.08, var=.4) for s in (-1, 1)]), (0, y, z), (.12 * cos(i * 1.7), .1 * seno(i * 2.3), .06 * seno(i)))
for i in range(9):
    z0 = -18 + i * 4.4; sp = 9 - abs(i - 3.5) * .8; h = 11 - abs(i - 3.5) * 1.1
    for s in (-1, 1):
        a, b, c = Vector((s * .8, -z0, 5)), Vector((s * sp * 1.2, -(z0 + 1), h + 3)), Vector((s * sp, -(z0 + 2.5), -1.2)); fimt = {(2, 1): .55, (6, -1): .42, (7, 1): .75}.get((i, s), 1)
        pts = [tuple(a * (1 - q) ** 2 + b * 2 * q * (1 - q) + c * q * q) for q in [fimt * k / 11 for k in range(12)]]; osso(pts, .52, .26 if fimt == 1 else .36, OS if (i + s) % 3 else OS2, 9)
        if fimt < 1: grupo(lambda: osso([(-2.2, 0, .1), (-.8, .5, .5), (.8, .5, .5), (2.0, 0, .12)], .34, .2, OS2), (s * (sp + 1.5), -(z0 + 3.5), -.3), (0, 0, i * 1.0))
yc = -(LC / 2 + 4)  # crânio
o = pedra(3.9, (0, yc + 1.4, 4.0), (.98, .95, .86), OSS, OS, sub=4, torto=.12, var=.4, esc=.8); pedra(1.5, (0, yc + 3.6, 6.2), (1.2, 1.5, .8), OSS, OS2, sub=3, torto=.2, var=.4)
abre([(sx * w, yy, zz) for yy, w, z0, z1 in ((yc - 1.2, 2.75, 1.6, 5.9), (yc - 3.4, 2.15, 1.7, 5.0), (yc - 5.6, 1.85, 1.8, 4.3), (yc - 7.4, 1.6, 1.9, 3.9), (yc - 8.4, .95, 2.1, 3.3)) for sx, zz in ((-1, z0), (-1.08, (z0 + z1) / 2), (-.55, z1), (0, z1 + .28), (.55, z1), (1.08, (z0 + z1) / 2), (1, z0))],
    [(j * 7 + i, j * 7 + (i + 1) % 7, (j + 1) * 7 + (i + 1) % 7, (j + 1) * 7 + i) for j in range(4) for i in range(7)] + [tuple(range(28, 35))], OSS, lambda i: (OS, OS2, OS)[i % 3], var=.4, esc=.8)
o = pecas[-1]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; b = o.modifiers.new('s', 'SUBSURF'); b.levels = 2; bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.shade_smooth()
for s in (-1, 1):
    pedra(1.25, (s * 3.0, yc - .9, 4.35), (.55, 1.0, .82), ESC, (.07, .045, .03), sub=3, torto=.08); corda([(s * (3.2 + .25 * seno(a)), yc - .9 + cos(a) * 1.35, 4.35 + seno(a) * 1.12) for a in [k / 12 * TAU for k in range(13)]], .34, OSS, OS2, 8); caixa((.9, 3.2, .7), (s * 2.9, yc - .8, 5.55), OSS, OS, rot=(.25, s * .3, 0), bev=.25, cortes=3, torto=.15, var=.4)
    pedra(.5, (s * .85, yc - 7.5, 3.55), (.8, 1.3, .7), ESC, (.07, .045, .03), sub=2)
    osso([(s * 2.4, yc + 2.2, 6.4), (s * 4.6, yc + 3.6, 8.0), (s * 6.2, yc + 6.0, 8.6), (s * 6.9, yc + 8.8, 7.8), (s * 6.8, yc + 10.6, 6.4)], 1.0, .08, OS3, 13); [anel(1.0 - k * .17, .1, (s * (2.9 + k * .85), yc + 2.6 + k * .55, 6.8 + k * .55), OSS, OS2, rot=(-.5, s * .9, 0), n=14, l=5) for k in range(3)]
    osso([(s * 3.4, yc + 1.8, 2.9), (s * 3.5, yc - .8, 2.0), (s * 2.4, yc - 2.8, 1.9)], .55, .42, OS2, 9)
    for k in range(9): y = yc - 2.0 - k * .66; w = 2.45 - .11 * k; g = 1.9 if k in (6, 7) else 1.05; tubo((s * w, y, 2.0), (s * (w + .06), y - .14, 2.0 - g), .3 if g > 1.5 else .25, OSS, (.82, .76, .62), r2=.03, lados=8, var=.3)
    caixa((.7, 7.6, 1.0), (s * 1.9, yc - 3.6, -.1), OSS, OS2, rot=(-.06, 0, s * .12), bev=.25, cortes=4, torto=.2, var=.4); [tubo((s * (2.1 - .12 * k), yc - 2.6 - k * .95, .3), (s * (2.1 - .12 * k), yc - 2.7 - k * .95, 1.25), .22, OSS, OS, r2=.03, lados=7) for k in range(6)]
for x, y, r, h in ((0, yc + 2, 6.4, 1.2), (-8.2, 6, 4, .9), (8, -6, 4.5, .9), (0, 20, 5, 1.6), (-7.5, -14, 3.5, .8), (3, 29, 4, 1.5)): monte(x, y, -.05, r, h, 1.25, AR)
junta('Ossada')

# ============ Cidade engolida ============
for i in range(9):
    a = i / 9 * pi * 1.6 - .4; r = 13 + (i % 3) * 2.5; h = 3 + (i * 7 % 5) * 1.6; x, y = cos(a) * r, -seno(a) * r
    def coluna(h=h, i=i):
        caixa((2.1, 2.1, .5), (0, 0, -.2), PED, V3, bev=.07, cortes=2, torto=.05, var=.36); torno([(0, .05), (1.12, .05), (1.14, .2), (.95, .3), (1.02, .42), (.84, .52), (0, .52)], (0, 0, 0), PED, V2, lados=22, var=.34); n = max(2, int(h / 1.15)); q = (h - .5) / n
        for k in range(n): torno([(0, 0), (.83 - .012 * k, 0), (.85 - .012 * k, .06), (.83 - .014 * k, q - .07), (.8 - .014 * k, q - .01), (0, q - .01)], (.03 * seno(k * 3 + i), .03 * cos(k * 2 + i), .5 + k * q), PED, (V1, V2)[k % 2], lados=20, var=.4, esc=1.8)
        if h > 6: torno([(0, 0), (.78, 0), (.95, .3), (1.3, .75), (1.32, .95), (0, .95)], (0, 0, h), PED, V2, lados=22, var=.34); [grupo(lambda: (torno([(0, 0), (.16, .1), (.2, .5), (.05, .85), (0, .85)], (0, 0, 0), PED, V1, lados=7)), (cos(b) * .85, seno(b) * .85, h + .02), (0, .55, b)) for b in [j / 8 * TAU for j in range(8)]]
        else: pedra(.62, (.15, .1, h), (1.1, 1, .45), PED, V1, sub=2, torto=.4, var=.4)
        monte(.6, .4, -.2, 2.3, .55, 1.2, AR)
    grupo(coluna, (x, y, 0), ((.05 if i % 2 else -.04), (.07 if i % 3 == 2 else -.05 * (i % 3 == 0)), i * .7))
# portal: dois pilares, arco de aduelas e um muro caído com janela
for s, h in ((-1, 8), (1, 6.2)):
    for k in range(int(h / .8)): caixa((1.66 + .05 * (k % 2), 1.66 + .05 * (k % 2), .78), (s * 4.5 + .04 * seno(k * 3), 14, .05 + k * .8), PED, (V1, V2, V3)[(k + (s > 0)) % 3], rot=(0, .012 * s * k * (s > 0), .02 * seno(k)), bev=.05, cortes=2, torto=.05, var=.38)
    caixa((2.2, 2.2, .4), (s * 4.5 + (.06 if s > 0 else 0), 14, .05 + int(h / .8) * .8), PED, V3, bev=.06, cortes=2, torto=.03)
for k in range(9):
    a = pi - .1 - k * .24; caixa((1.6, 1.5, 1.06), (cos(a) * 4.5, 14, 8.0 + seno(a) * 4.0), PED, (V2, V1)[k % 2], rot=(0, pi - a, 0), bev=.06, cortes=2, torto=.05, var=.38)
for i in range(4): caixa((1.4, .5, .5), (-4.5, 13.1, 2.0 + i * 1.3), PED, V3, bev=.05, cortes=2, torto=.05); 
def casa():
    parede(-3.6, 3.6, 0, .7, lambda x: 4.6 + .9 * seno(x * 1.3) if abs(x + .4) > .9 else 1.3, .55, 1.1, (V1, V2, V3)); caixa((2.3, .9, .4), (-.4, 0, 3.7), PED, V3, bev=.05, cortes=2, torto=.04)
    for s in (-1, 1): tubo((s * 2.4, -.2, 3.3), (s * 2.4, -1.5, 3.4), .13, MAD, M3, lados=8, var=.5)
grupo(casa, (10.5, 5, -.3), (.08, 0, 1.15)); grupo(casa, (-12, -9, -1.2), (-.14, 0, .4))
def domo():  # cúpula meio enterrada
    torno([(2.9, -.4), (3.0, .5), (2.75, 1.4), (2.1, 2.25), (1.1, 2.85), (.25, 3.05), (.2, 3.5), (.32, 3.7), (.1, 4.2), (0, 4.2)], (0, 0, 0), PED, (.30, .46, .46), lados=30, var=.45, esc=1.4); anel(3.0, .16, (0, 0, .5), OUR, OU, n=34, l=6, var=.4); torno([(3.25, -1), (3.25, .4), (2.9, .45)], (0, 0, 0), PED, V2, lados=30, var=.36)
grupo(domo, (-3.4, -2.6, -.3), (.2, -.16, 0)); monte(-3.4, -4.4, -.2, 4.4, 1.2, 1.4, AR)
for i in range(16): x, y = seno(i * 2.3) * 11.5, -(cos(i * 1.7) * 9 - 4); caixa((1.2 + (i % 3) * .5, 1 + (i % 4) * .3, .7 + (i % 2) * .4), (x, y, .1), PED, (V1, V2, V3)[i % 3], rot=(.2 * seno(i), .25 * cos(i * 2), i * .8), bev=.06, cortes=2, torto=.09, var=.4, topo=AR)
def estatua():  # cabeça da rainha caída
    pedra(1.5, (0, 0, .7), (.82, .9, 1.1), PED, V2, sub=4, torto=.06, var=.3); caixa((.3, .5, .62), (0, -1.36, .62), PED, V2, rot=(.2, 0, 0), bev=.1, cortes=2, torto=.03)
    for s in (-1, 1): pedra(.26, (s * .47, -1.14, .92), (1.25, .5, .5), PED, V3, sub=2, torto=.05); caixa((.62, .16, .1), (s * .5, -1.2, 1.14), PED, V2, rot=(0, s * .12, s * .2), bev=.03); caixa((.4, 1.2, 2.1), (s * 1.15, .1, .2), PED, V1, rot=(0, s * -.1, 0), bev=.12, cortes=3, torto=.06, var=.4)
    caixa((.6, .16, .1), (0, -1.24, .1), PED, V3, bev=.04); torno([(1.22, 1.55), (1.36, 1.6), (1.36, 1.95), (1.22, 2.0)], (0, 0, -.0), OUR, OU, lados=26, var=.4); [tubo((cos(a) * 1.3, seno(a) * 1.22, 1.95), (cos(a) * 1.42, seno(a) * 1.34, 2.65 + .25 * (k % 2)), .17, OUR, OU, r2=.02, lados=5, var=.4) for k, a in enumerate([j / 11 * TAU for j in range(11)]) if k != 4]
grupo(estatua, (4.5, -4.8, .2), (-.5, .42, .5)); monte(4.6, -3.6, -.15, 3, .8, 1.3, AR)
junta('Ruinas')

# ============ Caravana perdida ============
for i in range(8): tabua((2.4, .53, .07), (0, -2.0 + i * .555, .72), i)
for s in (-1, 1):
    for z in (.92, 1.18, 1.44): (s, z) == (1, 1.44) or tabua((.06, 4.4, .23), (s * 1.18, 0, z), int(z * 9))
    for y in (-2.1, -.7, .7, 2.1): caixa((.09, .09, .95), (s * 1.25, y, 1.12), MAD, M3, bev=.012)
def roda(r=.8): anel(r, .075, (0, 0, 0), MAD, M2, n=24, l=6, var=.5); anel(r + .06, .02, (0, 0, 0), FER, FE, n=24, l=5); tubo((0, 0, -.2), (0, 0, .2), .13, MAD, M3, lados=10); [tubo((cos(a) * .1, seno(a) * .1, 0), (cos(a) * r, seno(a) * r, 0), .035, MAD, M1, lados=6) for a in [k / 10 * TAU for k in range(10)] if not (r < .8 and 1 < a < 2)]
for x, y, z, rot in ((1.42, -1.4, .75, (0, pi / 2, 0)), (-1.42, -1.4, .75, (0, pi / 2, 0)), (1.42, 1.4, .72, (0, pi / 2, 0)), (-1.75, 1.7, .32, (.25, .28, 0))): grupo(lambda: roda(.8 if y < 0 or x > 0 else .78), (x, y, z), rot)
for y in (-1.4, 1.4): tubo((-1.45, y, .74), (1.45, y, .74), .07, MAD, M3, lados=8)
for s in (-1, 1): corda([(s * .5, -2.2, .7), (s * .48, -3.6, .5), (s * .42, -5.2, .15)], .06, MAD, M1, 7)
for k in range(4): y = -1.9 + k * 1.27; k == 2 or corda([(cos(a) * 1.22, y, 1.5 + seno(a) * 1.35) for a in [pi * j / 8 for j in range(9 if k != 3 else 6)]], .035, MAD, M2, 6)
o = pano(lambda u, v: (cos(pi * (.05 + .95 * u)) * 1.27, -2.05 + 2.7 * v, 1.5 + seno(pi * (.05 + .95 * u)) * (1.38 - .3 * seno(v * pi * 2) ** 2) - .05 * seno(u * 23)), 16, 10, PAN, (.66, .55, .38), var=.35)
pano(lambda u, v: (-1.2 - .9 * v - .1 * seno(u * 8), .7 + 1.7 * u, 1.5 - 1.25 * v + .1 * seno(u * 11) * v), 8, 6, PAN, (.60, .48, .32), var=.4)
def cx(k=0): caixa((.7, .7, .6), (0, 0, .3), MAD, (M1, M2)[k % 2], bev=.02, var=.45); [caixa((.74, .74, .07), (0, 0, z), MAD, M3, bev=.012) for z in (.05, .55)]; [caixa((.07, .74, .6), (s * .33, 0, .3), MAD, M3, bev=.01) for s in (-1, 1)]
for i in range(4): grupo(lambda: cx(i), (2.5 + (i % 2) * .85, 1 - i * .75, 0 if i != 3 else .1), (.3 if i == 3 else 0, 0, i * .35))
grupo(lambda: cx(1), (.4, .9, .76), (0, 0, .2)); grupo(lambda: torno([(0, 0), (.3, 0), (.38, .4), (.3, .85), (0, .85)], (0, 0, 0), MAD, M2, lados=16, var=.5), (-.5, 1.2, .76)); [grupo(lambda: anfora(0, 0, 0, 1.1), (x, y, .1), (pi / 2, 0, a)) for x, y, a in ((2.2, -1.6, .4), (3.0, -2.1, 2.0))]
for k in range(26): a = k * 2.4; q = .1 * math.sqrt(k); torno([(0, 0), (.055, 0), (.055, .014), (0, .014)], (2.4 + cos(a) * q * 1.6, 2.1 + seno(a) * q, .08), OUR, OU, lados=8); R(.4 * cos(k), .4 * seno(k * 3))
grupo(lambda: (osso([(-.9, 0, .2), (0, .1, .34), (.9, 0, .3)], .09, .07, OS2, 6), [osso([(x, .05, .3), (x + .05, s * .4, .3), (x + .1, s * .45, -.05)], .04, .02, OS, 5) for x in (-.4, -.1, .2, .5) for s in (-1, 1)], pedra(.2, (1.3, 0, .25), (1.6, .8, .8), OSS, OS, sub=2, torto=.15)), (0.2, -6.4, 0), (0, 0, 1.4))  # o animal que puxava
monte(-1.2, .4, .1, 2.4, .8, .8, AR); monte(.8, 2.6, .1, 2, .7, 1.6, AR)
junta('Caravana')

# ============ Obelisco (9 m), Seca e Rocha ============
def tronco(z0, z1, a0, a1, cor, m=PED):  # tronco de pirâmide de quatro lados
    vs = [(sx * a, sy * a, z) for a, z in ((a0, z0), ((a0 + a1) / 2, (z0 + z1) / 2), (a1, z1)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; fs = [(j * 4 + i, j * 4 + (i + 1) % 4, (j + 1) * 4 + (i + 1) % 4, (j + 1) * 4 + i) for j in range(2) for i in range(4)] + [(3, 2, 1, 0), (8, 9, 10, 11)]
    abre(vs, fs, m, lambda i: cor, var=.36, esc=1.4)
caixa((2.5, 2.5, .5), (0, 0, .15), PED, V3, bev=.08, cortes=2, torto=.05); caixa((2.0, 2.0, .45), (0, 0, .6), PED, V1, bev=.06, cortes=2, torto=.04)
tronco(.8, 7.6, .72, .47, V2); tronco(7.6, 7.75, .56, .56, V3); tronco(7.75, 9.0, .47, .02, OU, OUR)
for z in (2.4, 5.9): q = .72 - (z - .8) / 6.8 * .25 + .025; tronco(z, z + .16, q, q, OU, OUR)
for f in range(4):  # riscos dos dois lados da runa que acende
    for s in (-1, 1): grupo(lambda: caixa((.05, .05, 2.9), (s * .27, -.6, 4.2), PED, (.34, .22, .14), rot=(-.037, 0, 0), bev=0), (0, 0, 0), (0, 0, f * pi / 2))
[pedra(.35, (cos(k * 2) * 1.5, seno(k * 2) * 1.5, .1), (1.3, 1, .6), PED, (V1, V3)[k % 2], sub=2, torto=.3) for k in range(4)]; monte(.4, 1.1, -.05, 2.2, .7, 1.4, AR)
for o in pecas: o.rotation_euler.z += 0
junta('Obelisco')
CS = (.36, .27, .20); galho([(0, 0, -.5), (.06, 0, .5), (.24, .05, 1.5), (.14, .1, 2.6), (.3, .06, 3.4)], .36, .17, CS, 9)
def r2(p, d, L, r, n):
    pts = [p]; v = Vector(d).normalized(); q = Vector(p)
    for k in range(3): v = (v + Vector((rnd() - .5, rnd() - .5, rnd() - .3)) * .6).normalized(); q = q + v * L / 3; pts.append(tuple(q))
    galho(pts, r, r * .3, CS, (6, 4)[n]); 
    if n < 1: [r2(pts[1 + k % 2], (v.x + (rnd() - .5) * 2.2, v.y + (rnd() - .5) * 2.2, .5), L * .55, r * .5, 1) for k in range(3)]
for i, z in enumerate((1.9, 2.5, 3.0, 3.35)): a = i * 2.39996; r2((.22, .08, z), (cos(a), seno(a), .75), 2.1 - .15 * i, .13, 0)
for i in range(4): a = i * 1.7; galho([(cos(a) * .2, seno(a) * .2, .3), (cos(a) * .9, seno(a) * .9, -.15)], .13, .03, CS, 5)
junta('Seca')
for j in range(6): q = (1.0, .8, .95, .72, .82, .5)[j]; pedra(q, (.09 * seno(j * 2), .09 * cos(j * 3), -.34 + j * .23), (1.0, .95, .27), PED, (V1, V3, V2, V3, V1, V2)[j], sub=3, torto=.45, var=.34, topo=AR)
junta('Rocha')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; pos = {'Ossada': (-8, 20, 0), 'Ruinas': (22, 10, 0), 'Caravana': (6, -14, 0), 'Obelisco': (-32, -6, 0), 'Seca': (13, -14, 0), 'Rocha': (17, -14, .4)}
    O['Ossada'].rotation_euler = (0, 0, 1.2)
    for n, p in pos.items(): O[n].location = p
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = 33; o = O.new('c', c); o.location = (0, -50, 22); o.rotation_euler = (1.17, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 2000, 960; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
