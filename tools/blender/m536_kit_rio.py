# Mod 536 — o rio seco (RioKit.glb), Ato VI: Bloco, Coluna, Grade, Acude, Canal, Placa, Kasria, Horta, Boca, Respiro, Zemmam, Poco, Poste, BarcoMadeira,
#   BarcoFerro, Pier, Cisterna, Marco e Rocha. Mesmas medidas e mesma origem das peças lisas que saíram de rio-vendido3d.js.
#   Eixos: x igual ao do jogo, y = -z do jogo, z = altura.
# Uso: blender -b --python m536_kit_rio.py -- <saída.glb> [foto.png]
import os
aqui = os.path.dirname(os.path.abspath(__file__)); cartas = open(os.path.join(aqui, 'm535_kit_cartas.py'), encoding='utf-8').read()
exec(compile(cartas[:cartas.index('# ============ Marco: ')], 'm535-ferramentas', 'exec'))
random.seed(5360); rnd = random.random
A1, A2, A3, AREIA = (.52, .39, .26), (.60, .46, .31), (.41, .30, .20), (.62, .47, .30)   # arenito
L1, L2, L3 = (.56, .40, .26), (.64, .47, .31), (.44, .31, .20)                             # barro cru
FUR = (.36, .17, .10); FUR2 = (.24, .13, .09); AZ, AZ2 = (.20, .40, .46), (.60, .62, .56); CZ = (.46, .37, .28)
FEG = mat('Ferrugem', .85, .2); ESC = mat('Escuro', 1)
def abre(vs, fs, m, cor, **k):  # malha solta, cor por face: cor(i) -> rgb
    me = bpy.data.meshes.new('q'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('q', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); tinta(o, m, (1, 1, 1), **k); c = me.color_attributes['Col']
    for p in me.polygons:
        q = cor(p.index)
        for li in p.loop_indices: w = c.data[li].color; c.data[li].color = (w[0] * q[0], w[1] * q[1], w[2] * q[2], 1)
    pecas.append(o); return o
_i = via.index('def pano('); exec(compile(via[_i:via.index('caixa((3.2, 1.4, .1)', _i)], 'm533-pano', 'exec'))
def monte(x, y, z, r, h, k=1, cor=AREIA): pedra(r, (x, y, z), (k, 1, h / r), BRA, cor, sub=3, torto=.25, var=.12, esc=2); bpy.ops.object.shade_smooth()

# ============ Bloco e Coluna: o entulho da porta leste ============
caixa((1.6, 1.1, 1.0), (0, 0, 0), PED, A2, bev=.06, cortes=3, torto=.1, var=.4, topo=AREIA); caixa((1.3, .2, .16), (0, -.5, .3), PED, A3, bev=.03, cortes=1, torto=.03); junta('Bloco')
def col(y0, L): torno([(0, y0), (.5, y0)] + [(.5 - .01 * k, y0 + L * k / 6) for k in range(7)] + [(0, y0 + L)], (0, 0, 0), PED, A2, lados=22, var=.4); [tubo((cos(a) * .5, seno(a) * .5, y0 + .05), (cos(a) * .46, seno(a) * .46, y0 + L - .05), .045, PED, A1, lados=5) for a in [k / 11 * TAU for k in range(11)]]
grupo(lambda: (col(-1.7, 1.6), torno([(0, 1.7), (.8, 1.7), (.82, 1.5), (.6, 1.3), (.5, 1.2), (0, 1.2)], (0, 0, 0), PED, A1, lados=22, var=.35), col(.05, 1.15)), (0, 0, .32), (pi / 2 + .06, 0, .3)); monte(.2, 0, -.05, 1.6, .28, 1.2); junta('Coluna')

# ============ Grade do leste: 34 m, pilares de 7,4 m ============
for i in range(35): x = -17 + i; tubo((x, 0, -.3), (x, 0, 6.35), .075, FEG, FUR if i % 3 else FUR2, lados=6, var=.5); tubo((x, 0, 6.35), (x, 0, 6.95), .11, FEG, FUR2, r2=.01, lados=6); (i % 2) or anel(.17, .03, (x + .5, 0, 5.1), FEG, FUR, rot=(pi / 2, 0, 0), n=12, l=4)
for z in (.5, 3.4, 5.8): caixa((34, .2, .2), (0, 0, z), FEG, FUR2, bev=.03, cortes=4, torto=.015, var=.5)
for s in (-1, 1):
    x = s * 17.8; [caixa((1.6 + .05 * (k % 2), 1.6 + .05 * (k % 2), .74), (x, 0, .1 + k * .75), PED, (A1, A2, A3)[(k * 2) % 3], bev=.05, cortes=2, torto=.035, var=.36) for k in range(9)]; caixa((2.1, 2.1, .3), (x, 0, 6.9), PED, A3, bev=.06, cortes=2, torto=.03); caixa((1.7, 1.7, .3), (x, 0, 7.2), PED, A2, bev=.08, cortes=2, torto=.03); pedra(.55, (x, 0, 7.75), (1, 1, 1), PED, A1, sub=3, torto=.06)
    monte(x, -.9, -.1, 1.7, .5, 1.3)
for i in range(3): tabua((4.6, .06, .74), (0, -.18, 3.66 + i * .75), i)
for s in (-1, 1): caixa((.14, .06, 2.3), (s * 1.9, -.13, 4.4), FER, FE, bev=.015)
junta('Grade')

# ============ Acude: muro de margem a margem (76 m), comporta de 7 m presa por uma barra de ouro ============
G = 7; LM = 34.5
for sd in (-1, 1):
    cx = sd * (G / 2 + LM / 2)
    for j in range(5):
        n = 21; 
        for i in range(n):
            q = LM / n; x = cx - LM / 2 + (i + .5) * q + (q * .5 if j % 2 else 0)
            if abs(x - cx) > LM / 2 - .3: continue
            caixa((q - .03, 3.2 + .16 * (4 - j) + .06 * rnd(), .82), (x, 0, -.25 + j * .84), PED, (A1, A2, A3)[int(rnd() * 3)], bev=.05, cortes=1, torto=.05, var=.4, topo=None if j < 4 else AREIA)
    caixa((LM, 2.4, 2.2), (cx, 0, -.6), PED, A3, bev=0); caixa((LM + .1, 3.7, .26), (cx, 0, 3.72), PED, A2, bev=.05, cortes=4, torto=.05, var=.35, topo=AREIA)
    for k in range(6):
        x = cx - LM / 2 + 1.2 + k * (LM - 2.4) / 5
        for y in (-1, 1): caixa((1.0, .9, 3.9), (x, y * 1.85, 1.3), PED, A3, rot=(y * .16, 0, 0), bev=.06, cortes=2, torto=.05, var=.36)
        caixa((1.0, .5, .75), (x, -1.4, 4.15), PED, A1, bev=.05, cortes=1, torto=.04, topo=AREIA)
    for k in range(4): x = cx - 12 + k * 8 * 1.0; tubo((x, -1.66, 1.1), (x, -2.35, 1.0), .22, BRA, L3, lados=10, var=.5); caixa((.5, .03, 1.5), (x, -1.75, .25), PED, (.33, .30, .24), bev=0)  # bicas secas e a marca d'água
    monte(cx - sd * 6, -2.6, -1.3 + .9, 5, .8, 1.8); monte(cx + sd * 9, 2.4, -.4, 4, .9, 1.9)
    x = sd * (G / 2 + .1); [caixa((1.1, 3.5, .8), (x, 0, -.2 + k * .8), PED, (A2, A1)[k % 2], bev=.05, cortes=2, torto=.035, var=.36) for k in range(8)]; caixa((.2, .3, 6.2), (x - sd * .5, -.2, 2.6), FER, FE, bev=.02)
caixa((G + 2.6, 3.7, .9), (0, 0, 5.75), PED, A2, bev=.08, cortes=4, torto=.05, var=.36, topo=AREIA); caixa((G + 3.2, 4.0, .24), (0, 0, 6.3), PED, A3, bev=.05, cortes=4, torto=.03, topo=AREIA)
for i in range(6): caixa((G - .5, .16, .42), (0, .2, 3.16 + i * .44), MAD, (M1, M3)[i % 2], bev=.02, cortes=3, torto=.02, var=.5)
for x in (-2.4, 0, 2.4): caixa((.18, .06, 2.7), (x, .08, 4.3), FER, FE, bev=.012); [pedra(.05, (x, .04, 3.2 + k * .5), (1, .6, 1), FER, FE, sub=1, torto=0) for k in range(5)]
caixa((G + 1.2, .36, .36), (0, -1.76, 4.9), OUR, OU, bev=.05, cortes=2, torto=.006, var=.2)
for s in (-1, 1): caixa((.5, .5, .7), (s * (G / 2 + .35), -1.76, 4.9), FER, FE, bev=.04); anel(.24, .05, (s * (G / 2 + .35), -1.76, 4.4), FER, FE, rot=(0, pi / 2, 0), n=14, l=5)
grupo(lambda: (caixa((.7, .24, .62), (0, 0, 0), OUR, OU, bev=.05, var=.2), anel(.24, .06, (0, 0, .36), FER, FE, rot=(pi / 2, 0, 0), n=16, l=6), caixa((.07, .02, .2), (0, -.125, -.04), FER, (.04, .03, .02), bev=0)), (0, -2.06, 4.62))
torno([(0, -.12), (.85, -.12), (.85, .12), (0, .12)], (0, -1.9, 7.1), MAD, M1, lados=22, var=.5); R(pi / 2); anel(.86, .06, (0, -1.9, 7.1), FER, FE, rot=(pi / 2, 0, 0), n=24, l=6)
for k in range(8): a = k / 8 * TAU; tubo((cos(a) * .3, -2.04, 7.1 + seno(a) * .3), (cos(a) * 1.15, -2.04, 7.1 + seno(a) * 1.15), .05, MAD, M3, lados=6)
for s in (-1, 1): caixa((.24, .3, 1.5), (s * 1.0, -1.6, 6.95), MAD, M3, bev=.03, var=.4)
junta('Acude')

caixa((3.4, 3.72, .5), (0, 0, .1), PED, A3, bev=.03, cortes=2, torto=.03); [caixa((.46, 1.8 + .06 * k, 1.1), (s * 1.5, -.93 + k * 1.86, .5), PED, (A1, A2)[(k + (s > 0)) % 2], bev=.05, cortes=2, torto=.05, var=.4, topo=AREIA) for s in (-1, 1) for k in (0, 1)]; monte(.2, .3, .28, 1.2, .3, .9); junta('Canal')
tabua((2.3, .06, .38), (0, -.09, 1.38), 0); tabua((2.3, .06, .38), (0, -.09, 1.76), 1); tabua((2.3, .06, .38), (0, -.09, 2.14), 2); [galho([(s * .8, .02, -.4), (s * .8, .02, 2.5)], .09, .08, M3, 8) for s in (-1, 1)]; pedra(.24, (.8, -.1, .02), (1.3, 1, .7), PED, A1, sub=2); pedra(.2, (-.8, -.05, .02), (1.3, 1, .7), PED, A3, sub=2); junta('Placa')

# ============ Kasria: o pente de pedra que dividia a água, regas e canal ============
caixa((7.9, 1.7, .5), (0, 0, .22), PED, A2, bev=.05, cortes=4, torto=.03, var=.36)
for i in range(8): caixa((.34, 1.5, 1.0), (-3.5 + i, 0, .92), PED, (A1, A3)[i % 2], bev=.07, cortes=2, torto=.04, var=.36); 
for i in range(7): caixa((.62, .1, .02), (-3 + i, -.2, .48), PED, (.30, .27, .22), bev=0)
def rega(L): 
    for s in (-1, 1): [caixa((.24, L / 5 + .05, .3), (s * .42, (k + .5) * L / 5, .12), BRA, (L1, L2)[(k + (s > 0)) % 2], bev=.06, cortes=1, torto=.07, var=.4, esc=3) for k in range(5)]
    caixa((.6, L, .05), (0, L / 2, .06), BRA, L3, bev=0, cortes=3, torto=.03, var=.5, esc=5)
for i in range(7): grupo(lambda: rega(8 + (i % 3) * 1.5), (-3 + i, .75, 0), (0, 0, (3 - i) * .2))
grupo(lambda: rega(16.5), (0, -17.2, 0)); grupo(lambda: torno([(0, 0), (.3, 0), (.42, .3), (.36, .62), (.22, .72), (.26, .8), (.2, .8), (0, .6)], (0, 0, 0), BRA, BAR, lados=18, var=.4), (-4.7, -1.0, .1)); grupo(lambda: torno([(0, 0), (.24, 0), (.34, .24), (.28, .5), (.18, .58), (.2, .64), (0, .5)], (0, 0, 0), BRA, BAR, lados=16, var=.4), (4.8, -.8, .25), (1.4, 0, .5))
junta('Kasria')
def mur(L): [caixa((L / 3 + .06, .4, .6 - .12 * (k == 1)), ((k - 1) * L / 3, 0, .16), BRA, (L1, L2, L3)[k], bev=.1, cortes=2, torto=.1, var=.4, esc=3) for k in range(3)]
mur(4); grupo(lambda: mur(3.2), (-2, 1.6, 0), (0, 0, pi / 2)); [galho([(-1.6 + k * .7, .8 + .25 * (k % 2), 0), (-1.55 + k * .7, .85, .35), (-1.4 + k * .7 + .2 * (k % 2), .9, .55 + .1 * (k % 3))], .025, .008, (.50, .40, .24), 4) for k in range(5)]; junta('Horta')
for s in (-1, 1): [caixa((.85, 1.3, .54), (s * 1.3, 0, -.1 + k * .54), PED, (A1, A2, A3)[(k + (s > 0)) % 3], bev=.06, cortes=2, torto=.05, var=.36) for k in range(5)]
for k in range(7): a = pi * (k + .5) / 7; caixa((.62, 1.36, .56), (cos(a) * 1.45, 0, 2.35 + seno(a) * .95), PED, (A2, A1)[k % 2], rot=(0, pi / 2 - a, 0), bev=.05, cortes=1, torto=.04, var=.36)
caixa((2.0, .1, 3.4), (0, .5, 1.3), ESC, (.03, .022, .015), bev=0); monte(0, .1, -.1, 1.4, .5); monte(-2.6, .2, .0, 1.5, 1.2); monte(2.6, .3, .0, 1.6, 1.4); junta('Boca')
torno([(1.15, -.5), (1.2, .5), (1.45, .62), (1.9, .45), (2.5, .12), (2.9, -.25)], (0, 0, 0), BRA, L2, lados=22, var=.4, esc=2); torno([(0, .06), (1.18, .06)], (0, 0, 0), ESC, (.03, .022, .015), lados=22); [bloco((.45, .3, .24), (cos(k) * 1.4, seno(k) * 1.4, .62), (A1, A2, A3)[k % 3], k + 1.5) for k in range(6)]; junta('Respiro')
for s in (-1, 1): galho([(s * 1.5, .02, -.4), (s * 1.5, .02, 2.55)], .12, .1, M3, 9); pedra(.26, (s * 1.5, -.1, .02), (1.3, 1, .7), PED, A1, sub=2)
for i in range(6): tabua((3.1, .06, .32), (0, -.09, .72 + i * .32), i)
for k in range(9): tubo((-1.6 + k * .4, -.42, 2.62), (-1.6 + k * .4, .45, 2.86), .1, MAD, (M1, M3)[k % 2], lados=6, var=.45)
junta('Zemmam')

# ============ Poco de 35 metros ============
for j in range(3): 
    for i in range(14): a = (i + .5 * (j % 2)) / 14 * TAU; caixa((.64, .34, .3), (cos(a) * 1.4, seno(a) * 1.4, .12 + j * .3), PED, (A1, A2, A3)[(i + j * 2) % 3], rot=(0, 0, a + pi / 2), bev=.05, cortes=1, torto=.04, var=.36)
for i in range(12): a = i / 12 * TAU; caixa((.8, .5, .16), (cos(a) * 1.42, seno(a) * 1.42, .98), PED, (A2, A1)[i % 2], rot=(0, 0, a + pi / 2), bev=.04, cortes=1, torto=.02, var=.3)
torno([(0, .16), (1.25, .16)], (0, 0, 0), ESC, (.02, .016, .012), lados=20)
for s in (-1, 1): galho([(s * 1.62, 0, -.3), (s * 1.55, 0, 1.4), (s * 1.42, 0, 2.55)], .13, .1, M3, 9); galho([(s * 1.5, 0, 2.2), (s * 1.4, -.3, 2.62)], .07, .05, M3, 6); galho([(s * 1.5, 0, 2.2), (s * 1.4, .3, 2.62)], .07, .05, M3, 6)
tubo((-1.75, 0, 2.52), (1.75, 0, 2.52), .1, MAD, M1, lados=10, var=.5); torno([(.12, -.12), (.26, -.12), (.2, 0), (.26, .12), (.12, .12)], (0, 0, 2.52), MAD, M3, lados=18, var=.4); R(0, pi / 2); COR_ = (.62, .50, .32)
corda([(0, -.24, 2.5), (.0, -.24, 1.35)], .028, COU, COR_, 5)
grupo(lambda: (torno([(0, 0), (.17, 0), (.21, .3), (.18, .3), (.15, .05), (0, .05)], (0, 0, 0), MAD, M2, lados=14, var=.5), anel(.205, .016, (0, 0, .25), FER, FE, n=16, l=4), anel(.18, .016, (0, 0, .06), FER, FE, n=16, l=4), corda([(cos(a) * .2, 0, .3 + seno(a) * .24) for a in [k * pi / 7 for k in range(8)]], .012, FER, FE, 4)), (0, -.24, .82))
for i in range(6): anel(.44 - i * .012, .05, (2.25 + .03 * (i % 2), -.4, .06 + i * .09), COU, COR_, n=18, l=5, var=.4)
corda([(2.1, -.8, .5), (1.7, -.5, 1.06), (1.0, -.3, 1.1), (.2, -.24, 1.4)], .03, COU, COR_, 5); grupo(lambda: anfora(0, 0, 0, 1.0), (-2.2, -.7, 0)); grupo(lambda: anfora(0, 0, 0, .8), (-2.0, -1.2, .14), (pi / 2, 0, 1.0)); monte(0, 1.9, -.1, 1.6, .4, 1.5)
junta('Poco')
galho([(0, 0, -.4), (.02, 0, .9), (0, 0, 2.45)], .2, .16, M3, 10); [corda([(cos(a) * .19, seno(a) * .19, z + .02 * k) for k, a in enumerate([j * .7 for j in range(10)])], .022, TIN, c, 5) for z, c in ((.8, (.55, .16, .14)), (1.05, (.75, .58, .22)), (2.0, (.20, .40, .46)))]; tabua((.66, .05, .5), (0, -.2, 1.6), 1)
for k in range(5): a = k * 1.3; pano(lambda u, v, a=a, k=k: (cos(a) * (.18 + v * .1) + (u - .5) * .1, seno(a) * (.18 + v * .1) + (u - .5) * .1, 2.2 - .1 * (k % 2) - v * .55), 1, 3, TIN, ((.55, .16, .14), (.78, .70, .54), (.20, .40, .46), (.75, .58, .22), (.70, .62, .48))[k])
for k in range(6): pedra(.2, (cos(k) * .3, seno(k) * .3, .04), (1.2, 1, .7), PED, (A1, A2, A3)[k % 3], sub=2)
junta('Poste')

# ============ Barcos: casco de 16 x 4,2 x 2,4; borda a 2,04 ============
LB, BB, HB, ZB = 16, 4.2, 2.4, 2.04; NU, NV = 26, 9
def casco(u, v):  # u -1 popa .. 1 proa; v 0 quilha .. 1 borda
    boca = (1 - max(0, u) ** 2.6) * (1 - .32 * max(0, -u) ** 3); perfil = seno(min(1, v * 1.02) * pi / 2) ** (.62 + .5 * abs(u)); return (u * LB / 2 * (.86 + .14 * v), perfil * boca * BB / 2, ZB - HB * (1 - v) * (1 - .5 * max(0, u) ** 4) + .75 * max(0, u) ** 3 * v + .2 * max(0, -u) ** 3 * v)
def barco(ferro):
    m = FEG if ferro else MAD; f = lambda i, j, s: noise.noise(Vector((i * .33 + s * 7 + ferro * 3, j * .5, 4)))
    for s in (-1, 1):
        vs = [(lambda p: (p[0], s * p[1], p[2]))(casco(-1 + 2 * i / NU, j / NV)) for j in range(NV + 1) for i in range(NU + 1)]; fs, cs = [], []
        for j in range(NV):
            for i in range(NU):
                if f(i, j, s) > (.38 if s < 0 else .3) and 1 < j < NV - 1 and 2 < i < NU - 3: continue   # tábuas que faltam
                a = j * (NU + 1) + i; fs.append((a, a + 1, a + NU + 2, a + NU + 1)); q = noise.noise(Vector((i * .5, j * .9, s * 5 + 2))); k = .86 + .14 * ((i * 7 + j * 3) % 5) / 4
                c = (FUR if q > -.1 else FUR2 if q > -.35 else (.44, .30, .20)) if ferro else (AZ if q > -.12 and j > 3 else AZ2 if j == 3 and q > -.2 else CZ if j > 1 else (.30, .24, .19)); cs.append([x * k for x in c])
        abre(vs, fs, m, lambda i: cs[i], var=.42, esc=3)
        pts = [(lambda p: (p[0], s * (p[1] + .02), p[2] + .02))(casco(-1 + 2 * i / 16, 1)) for i in range(17)]; corda(pts, .09, m, FUR2 if ferro else M2, 6)
        for i in range(2, 15): u = -1 + 2 * i / 16; corda([(lambda p: (p[0], s * p[1] * .95, p[2] + .04))(casco(u, j / 5)) for j in range(6)], .055, m, FUR2 if ferro else M3, 5)
    for i in range(20):
        if noise.noise(Vector((i * .7, 3 + ferro, 0))) > .22: continue
        u = -.86 + i * .078; p = casco(u, .8); caixa((.56, p[1] * 1.92, .06), (p[0], 0, p[2] - .1), m, (FUR, FUR2)[i % 2] if ferro else (CZ, M2, (.52, .43, .33))[i % 3], rot=(.02 * (i % 3 - 1), 0, 0), bev=.01, cortes=1, torto=.02, var=.45)
    x = -3.2; w, d, h = 2.8, 2.3, 2.1; z = 2.0; pal = (FUR, (.48, .32, .22)) if ferro else (AZ2, AZ)
    for s in (-1, 1):
        caixa((w, .07, .95), (x, s * d / 2, z + .45), m, pal[0], bev=.012, cortes=2, torto=.02, var=.45); [caixa((.13, .08, .8), (x + q * (w / 2 - .06), s * d / 2, z + 1.32), m, pal[1], bev=.01) for q in (-1, -.05, 1)]; caixa((w, .08, .22), (x, s * d / 2, z + 1.8), m, pal[1], bev=.012)
    caixa((.07, d, .95), (x + w / 2, 0, z + .45), m, pal[0], bev=.012, cortes=2, torto=.02, var=.45); caixa((.07, d, .22), (x + w / 2, 0, z + 1.8), m, pal[1], bev=.01); [caixa((.08, .1, .8), (x + w / 2, y, z + 1.32), m, pal[1], bev=.01) for y in (-.35, .4)]; caixa((w + .5, d + .5, .09), (x + .05, 0, z + 1.95), m, FUR2 if ferro else CZ, rot=(.05, .03, 0), bev=.02, cortes=3, torto=.04, var=.45)
    tubo((x - .7, .3, z + 1.95), (x - .7, .32, z + 3.0), .16, FEG, FUR2, lados=10, var=.5)
    galho([(1.8, 0, .4), (1.95, 0, 3.4), (2.35, 0, 7.4)], .13, .07, FUR if ferro else M1, 8); galho([(2.0, 0, 3.2), (4.6, .3, 4.3)], .08, .05, FUR2 if ferro else M3, 7); [corda([(2.33, 0, 7.2), (q[0], q[1], 2.2)], .016, FER, FE, 4) for q in ((6.6, .4), (0.2, 1.9), (0.2, -1.9))]; corda([(4.5, .3, 4.28), (4.52, .3, 3.0)], .016, FER, FE, 4); caixa((.1, .1, .2), (4.52, .3, 2.95), FER, FE, bev=.02)
    if not ferro:  # rede de pesca largada na borda
        rede = lambda u, v: (2.6 + u * 2.6, 1.95 + .28 * seno(v * pi) + .12 * seno(u * 9) * v, 2.25 - v * (1.5 + .3 * seno(u * 7))); [corda([rede(i / 9, j / 5) for j in range(6)], .012, COU, (.62, .54, .38), 3) for i in range(10)]; [corda([rede(i / 9, j / 5) for i in range(10)], .012, COU, (.62, .54, .38), 3) for j in range(1, 6)]; [pedra(.09, rede(i / 5, 1), (1, 1, 1), MAD, (.62, .24, .14), sub=1) for i in range(6)]
    else: [corda([(6.9, s * .5, 2.4), (7.3, s * .9, 1.2), (7.0, s * 1.2, .5)], .045, FEG, FUR2, 5) for s in (1,)]; grupo(lambda: (tubo((0, 0, 0), (0, 0, 1.2), .07, FEG, FUR2, lados=8), corda([(-.55, 0, .35), (-.3, 0, .05), (0, 0, 0), (.3, 0, .05), (.55, 0, .35)], .07, FEG, FUR2, 6), anel(.12, .03, (0, 0, 1.3), FEG, FUR2, rot=(pi / 2, 0, 0), n=12, l=5)), (7.0, 1.4, .55), (.9, .3, 0))
    monte(-1, 0, .75, 3.2, .8, 1.7);
barco(False); junta('BarcoMadeira'); barco(True); junta('BarcoFerro')
monte(-5, .8, -.1, 3.2, .8, 1.5); monte(3, 2.2, -.1, 3, .7, 1.8); monte(2, -2.0, -.15, 2.6, .6, 2.2); junta('Duna')

# ============ Pier, Cisterna, Marco, Rocha ============
for i in range(9):
    for s in (-1, 1): galho([(i * 3, s * 1.3, -1), (i * 3 + .06, s * 1.3, 1.2), (i * 3, s * 1.32, 2.6 + (.9 if (i + (s > 0)) % 3 == 0 else 0))], .2, .15, (M3, CZ)[i % 2], 9); anel(.2, .03, (i * 3, s * 1.31, 2.2), COU, COR_, n=14, l=4)
    caixa((.18, 3.1, .2), (i * 3, 0, 2.4), MAD, M3, bev=.03, var=.45); i < 8 and i % 2 == 0 and tubo((i * 3, -1.3, .5), (i * 3 + 3, -1.3, 2.2), .07, MAD, M1, lados=7, var=.5)
for s in (-1, 1): caixa((24.4, .16, .2), (12, s * 1.0, 2.44), MAD, M3, bev=.02, cortes=3, torto=.03, var=.45)
for i in range(62):
    if (i * 7) % 17 in (3, 9) or 40 < i < 43: continue
    caixa((.35, 2.9 + .2 * (rnd() - .5), .07), (-.4 + i * .39, .06 * (rnd() - .5), 2.57), MAD, (CZ, M2, (.52, .43, .33), M1)[(i * 3) % 4], rot=((rnd() - .5) * .05, (rnd() - .5) * .05, (rnd() - .5) * .06), bev=.012, var=.45)
grupo(lambda: [anel(.4 - i * .012, .045, (0, 0, .05 + i * .08), COU, COR_, n=16, l=5) for i in range(4)], (15, .6, 2.6)); grupo(lambda: (caixa((.7, .5, .06), (0, 0, .03), MAD, M1), [caixa((.7, .05, .4), (0, s * .24, .2), MAD, M3, bev=.01) for s in (-1, 1)], [caixa((.05, .5, .4), (s * .34, 0, .2), MAD, M1, bev=.01) for s in (-1, 1)]), (6, -.5, 2.6), (0, 0, .4)); corda([(24, 1.32, 2.5), (24.5, 1.5, 1.2), (25.2, 1.2, .15), (26.4, .6, .06)], .035, COU, COR_, 5); monte(12, 1.6, -.2, 4, .8, 2.6)
junta('Pier')
def jarro(k=1, c=BAR): torno([(0, 0), (.3 * k, .02), (.56 * k, .35 * k), (.66 * k, .8 * k), (.58 * k, 1.25 * k), (.36 * k, 1.52 * k), (.3 * k, 1.62 * k), (.4 * k, 1.74 * k), (.32 * k, 1.74 * k), (.24 * k, 1.6 * k), (0, 1.5 * k)], (0, 0, 0), BRA, c, lados=20, var=.42, esc=2.4); anel(.6 * k, .03 * k, (0, 0, 1.1 * k), BRA, (.46, .24, .14), n=22, l=4)
for i in range(9):
    a = i / 9 * TAU
    if i == 7: grupo(lambda: jarro(.95), (cos(a) * 2.7, seno(a) * 2.7, .55), (1.45, 0, a)); continue
    grupo(lambda: jarro(.9 + .14 * (i % 3), (BAR, (.50, .29, .18), (.62, .40, .25))[i % 3]), (cos(a) * 2.6, seno(a) * 2.6, -.08), (.03 * (i % 3 - 1), .03, i))
    if i % 3 == 0: torno([(0, .06), (.42, .04), (.44, 0), (0, 0)], (cos(a) * 2.6, seno(a) * 2.6, 1.6 + .0), MAD, M2, lados=14, var=.4)
torno([(0, -.2), (1.4, -.2), (1.45, .62), (1.62, .7), (1.62, .84), (1.3, .84), (1.25, .3), (0, .3)], (0, 0, 0), PED, A2, lados=26, var=.4); torno([(0, .34), (1.25, .34)], (0, 0, 0), PED, (.36, .29, .20), lados=20)
for x, y in ((-3.3, -2.3), (3.3, -2.3), (-3.3, 2.3), (3.3, 2.3)): galho([(x, y, -.4), (x * .99, y * .99, 3.3)], .1, .075, M3, 8)
tol = lambda u, v: (-3.5 + 7 * u, -2.6 + 5.2 * v, 3.3 - .75 * seno(u * pi) * seno(v * pi) + .05 * seno(u * 17) * seno(v * pi)); o = pano(tol, 18, 14, PAN, (.46, .13, .10), borda=lambda i, j: i in (0, 17) or j in (0, 13))
for x, y in ((-3.4, -2.5), (3.4, -2.5), (-3.4, 2.5), (3.4, 2.5)): corda([(x, y, 3.3), (x * 1.5, y * 1.45, 0)], .018, COU, COR_, 4); tubo((x * 1.5, y * 1.45, -.15), (x * 1.53, y * 1.48, .2), .04, MAD, M3, lados=6)
junta('Cisterna')
for i in range(9): q = 1 - i * .09; pedra(q, ((rnd() - .5) * .28, (rnd() - .5) * .28, .42 + i * .6 * (1.05 - i * .035)), (1.2, 1, .52), PED, (A1, A2, A3)[i % 3], sub=3, torto=.3, var=.4)
[pano(lambda u, v, a=a: (cos(a) * (.12 + v * .6) + (u - .5) * .12, seno(a) * (.12 + v * .6) + (u - .5) * .12, 4.42 - v * .7 + .1 * seno(v * 6)), 1, 4, TIN, c) for a, c in ((.4, (.55, .16, .14)), (2.3, (.78, .70, .54)), (4.3, (.20, .40, .46)))]; [pedra(.3, (cos(k * 1.1) * 1.4, seno(k * 1.1) * 1.4, .08), (1.2, 1, .6), PED, (A2, A3)[k % 2], sub=2) for k in range(6)]
junta('Marco')
# rocha de arenito em camadas: placas empilhadas, comidas pelo vento
for j in range(5): q = (.98, .82, .94, .7, .74)[j]; o = pedra(q, (.06 * (j % 2), .05 * (j % 3), -.3 + j * .24), (1.05, .95, .24), PED, (A1, A3, A2, A3, A2)[j], sub=3, torto=.4, var=.34, topo=AREIA)
junta('Rocha')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
if FOTO:
    O = bpy.data.objects; pos = {'Acude': (0, 30, 2), 'Grade': (-18, 14, 0), 'BarcoMadeira': (12, 12, 0), 'BarcoFerro': (30, 10, 0), 'Pier': (-34, 3, 0), 'Kasria': (3, -4, 0), 'Cisterna': (15, 0, 0), 'Poco': (22, -4, 0), 'Boca': (-10, -8, 0), 'Respiro': (-16, -9, 0), 'Zemmam': (-22, -8, 0), 'Placa': (-26, -9, 0), 'Marco': (-30, -8, 0), 'Rocha': (27, -8, 0), 'Poste': (25, -8, 0), 'Bloco': (12, -11, .4), 'Coluna': (16, -11, 0), 'Canal': (20, -12, 0), 'Horta': (8, -13, 0)}
    for n, p in pos.items(): O[n].location = p
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = 33; o = O.new('c', c); o.location = (0, -50, 24); o.rotation_euler = (1.15, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 2400, 1150; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
