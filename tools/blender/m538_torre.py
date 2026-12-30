# Mod 538 — a Torre do Tribunal por fora (TorreFora.glb) e o memorial (Memorial): torre gótica de oito lados em cinco andares, contrafortes com pináculos,
#   janelas em lanceta acesas, portal com porta de bronze, contratos de vinte metros pendurados e a balança de ouro atravessada no alto.
#   Origem no centro da base; o chão do jogo fica em z = 0,6. Porta em -Y (vira +Z no jogo). Eixos: x igual ao do jogo, y = -z do jogo, z = altura.
# Uso: blender -b --python m538_torre.py -- <saída.glb> [foto.png]
import os
aqui = os.path.dirname(os.path.abspath(__file__)); rio = open(os.path.join(aqui, 'm536_kit_rio.py'), encoding='utf-8').read()
exec(compile(rio[:rio.index('# ============ Bloco e Coluna')], 'm536-ferramentas', 'exec'))
random.seed(5380); rnd = random.random
T1, T2, T3, CLA, CLA2 = (.25, .245, .29), (.30, .29, .335), (.20, .195, .235), (.46, .44, .45), (.38, .36, .38)
LUZ = mat('LuzFria', .4, 0, (.24, .55, 1.0), .85); PAP = mat('Contrato', .9); BRZ = mat('Bronze', .42, .55); OVE = mat('OuroVelho', .5, .15, (.55, .28, .05), .45)
R8 = [10.3, 9.2, 8.25, 7.4, 6.7]; Z8 = [0, 15, 29, 42, 54, 65]; TG = math.tan(pi / 8)
def L(k, u, d, z): a = -pi / 2 + k * pi / 4; return (cos(a) * d - seno(a) * u, seno(a) * d + cos(a) * u, z)   # u ao longo da face, d para fora
def ogiva(w, h, n=6):  # arco apontado: lista (u, z) da base esquerda à direita
    r = w * 1.25; hz = h - math.sqrt(r * r - (r - w / 2) ** 2); e = [(-w / 2, 0)] + [(-w / 2 + r - r * cos(t), hz + r * seno(t)) for t in [math.acos((r - w / 2) / r) * i / n for i in range(n + 1)]]; return e + [(-u, z) for u, z in reversed(e[:-1])]
def meia(z, w, h):  # meia largura do vão na altura z
    if not 0 < z < h: return 0
    r = w * 1.25; hz = h - math.sqrt(r * r - (r - w / 2) ** 2)
    return w / 2 if z < hz else max(0, math.sqrt(max(0, r * r - (z - hz) ** 2)) - r + w / 2)
feitos = []
def lote():  # junta o que já foi feito e tira da cena: com milhares de objetos soltos cada operador fica lento
    global pecas
    if not pecas: return
    bpy.ops.object.select_all(action='DESELECT')
    for o in pecas: o.select_set(True)
    bpy.context.view_layer.objects.active = pecas[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.context.collection.objects.unlink(o); feitos.append(o); pecas = []
def fecha(nome):
    lote()
    for o in feitos: bpy.context.collection.objects.link(o); pecas.append(o)
    feitos.clear(); return junta(nome)
def face(k, R, z0, z1, furos=(), hb=.98, lb=1.75):
    """Parede de blocos almofadados: miolo claro, junta funda e escura."""
    vs, fs, cs = [], [], []; W = R * TG; n = max(1, round((z1 - z0) / hb)); h = (z1 - z0) / n
    for j in range(n):
        x = -W - (lb / 2 if j % 2 else 0)
        while x < W - .05:
            a, b = max(-W, x), min(W, x + lb); x += lb
            za, zb = z0 + j * h, z0 + (j + 1) * h; hw = max([meia((za + zb) / 2 - fz, fw, fh) for fz, fw, fh in furos] + [0])
            for a, b in (((a, min(b, -hw)), (max(a, hw), b)) if hw else ((a, b),)):
                if b - a < .22: continue
                g, d = .055, R + .05 + .13 * rnd() * (rnd() < .35); i = len(vs); c = (T1, T2, T3, T1)[int(rnd() * 4)]
                vs += [L(k, *p) for p in ((a, R - .4, za), (b, R - .4, za), (b, R - .4, zb), (a, R - .4, zb), (a + g, d, za + g), (b - g, d, za + g), (b - g, d, zb - g), (a + g, d, zb - g))]
                fs += [(i + 4, i + 5, i + 6, i + 7)] + [(i + q, i + (q + 1) % 4, i + 4 + (q + 1) % 4, i + 4 + q) for q in range(4)]; cs += [c] + [tuple(v * .55 for v in c)] * 4
    i = len(vs); vs += [L(k, *p) for p in ((-W, R - .42, z0), (W, R - .42, z0), (W, R - .42, z1), (-W, R - .42, z1))]; fs.append((i, i + 1, i + 2, i + 3)); cs.append((.05, .05, .06))
    abre(vs, fs, PED, lambda i: cs[i], var=.32, esc=.9)
def cinta(R, z, h, sai, cor=CLA, m=PED):  # friso em volta dos oito lados
    vs = []; 
    for r, zz in ((R - .1, z), (R + sai * .55, z + h * .12), (R + sai, z + h * .45), (R + sai, z + h * .8), (R - .1, z + h)): vs += [(cos(-pi / 2 + pi / 8 + k * pi / 4) * r / cos(pi / 8), seno(-pi / 2 + pi / 8 + k * pi / 4) * r / cos(pi / 8), zz) for k in range(8)]
    abre(vs, [(j * 8 + k, j * 8 + (k + 1) % 8, (j + 1) * 8 + (k + 1) % 8, (j + 1) * 8 + k) for j in range(4) for k in range(8)], m, lambda i: cor if (i + i // 8) % 3 else tuple(v * .88 for v in cor), var=.34, esc=1.2)
def poligono(k, pts, d, m, cor, var=.2): abre([L(k, u, d, z) for u, z in pts], [tuple(range(len(pts)))], m, lambda i: cor, var=var)
def moldado(k, pts, d, r, m, cor, l=6): corda([L(k, u, d, z) for u, z in pts], r, m, cor, l)
def janela(k, R, z, w, h):
    o = ogiva(w, h); p = [(u, z + v) for u, v in o]; poligono(k, p, R - .35, LUZ, (.55, .78, 1))
    moldado(k, p, R + .06, .2, PED, CLA); moldado(k, [(u * .84, z + (v - 0) * .965) for u, v in o], R - .12, .1, PED, CLA2, 5)
    moldado(k, [(0, z), (0, z + h * .8)], R - .2, .09, PED, CLA2, 5)
    for s in (-1, 1): moldado(k, [(u * .46 + s * w * .235, z + h * .5 + v) for u, v in ogiva(w, h * .3, 3)], R - .2, .07, PED, CLA2, 4)
    corda([L(k, cos(t) * w * .17, R - .2, z + h * .82 + seno(t) * w * .17) for t in [q / 10 * TAU for q in range(11)]], .06, PED, CLA2, 4)
    for q in range(1, int(h / 1.6)): moldado(k, [(-w * .45, z + q * 1.5), (w * .45, z + q * 1.5)], R - .28, .03, FER, FE, 4)
    a = -pi / 2 + k * pi / 4; caixa((w + .9, .6, .32), L(k, 0, R + .1, z - .16), PED, CLA, rot=(0, 0, a + pi / 2), bev=.06, cortes=1, torto=.02)
def pinaculo(x, y, z, s=1, g=0):  # base quadrada, agulha com cogulhos e florão
    caixa((1.15 * s, 1.15 * s, 1.5 * s), (x, y, z + .75 * s), PED, T2, rot=(0, 0, g), bev=.05, cortes=1, torto=.03, var=.3); caixa((1.4 * s, 1.4 * s, .22 * s), (x, y, z + 1.55 * s), PED, CLA, rot=(0, 0, g), bev=.05)
    tubo((x, y, z + 1.6 * s), (x, y, z + 5.0 * s), .66 * s, PED, T1, r2=.07 * s, lados=4, var=.3); R(0, 0, g + pi / 4)
    for j in range(4):
        for q in range(4): a = g + pi / 4 + q * pi / 2; r = (.66 - .59 * (j + .6) / 4.4) * s; pedra(.13 * s, (x + cos(a) * r, y + seno(a) * r, z + (1.95 + j * .72) * s), (1, 1, .8), PED, CLA2, sub=1, torto=.1)
    pedra(.2 * s, (x, y, z + 5.05 * s), (1, 1, 1.2), OVE, OU, sub=1, torto=0)

# ---- corpo ----
for e in range(5):
    r, za, zb = R8[e], Z8[e], Z8[e + 1]
    for k in range(8):
        furos = [(0, 4.4, 7.4)] if e == 0 and k == 0 else [(3.2, 1.9, 8.2)] if e in (1, 2) else [(2.6, 1.7, 7.0)] if e == 3 else [(2.0, 1.6, 6.6)] if e == 4 else [(8.2, 1.3, 3.6)]
        face(k, r, za, zb, [(za + a, b, c) for a, b, c in furos])
        if not (e == 0 and k == 0): janela(k, r, za + furos[0][0], furos[0][1], furos[0][2])
        a = -pi / 2 + pi / 8 + k * pi / 4; rq = r / cos(pi / 8)   # contraforte na quina
        for q, (w, sai, h0, h1) in enumerate(((1.5, .95, za, za + (zb - za) * .55), (1.25, .6, za + (zb - za) * .55, zb - .6))):
            m = 5 if q == 0 else 4
            for j in range(m): H = (h1 - h0) / m; caixa((w + .05 * (j % 2), w, H - .03), (cos(a) * (rq + sai - w / 2), seno(a) * (rq + sai - w / 2), h0 + (j + .5) * H), PED, (T2, CLA2, T1)[(j + k) % 3] if q else (T2, T1, T3)[(j + k) % 3], rot=(0, 0, a), bev=.07, cortes=0, var=.3)
            caixa((w + .3, w + .25, .22), (cos(a) * (rq + sai - w / 2 - .05), seno(a) * (rq + sai - w / 2 - .05), h1 + .06), PED, CLA, rot=(0, .32, a), bev=.05)
        lote()
        if e < 4 and (e + k) % 2 == 0 or e in (1, 3): pinaculo(cos(a) * (rq + .45), seno(a) * (rq + .45), zb - .2, .72 if e < 3 else .62, a)
    cinta(r if e == 4 else r, zb - .7, 1.0, .75); 
    if e: cinta(r, za + .3, .5, .35, CLA2)
cinta(R8[0], 0, 1.5, .5, CLA2); caixa((5.4, 3.2, .3), (0, -11.6, .5), PED, CLA2, bev=.05, cortes=2, torto=.03); caixa((6.4, 4.4, .3), (0, -11.8, .3), PED, T2, bev=.05, cortes=2, torto=.03)
lote()
# ---- portal ----
w, h = 4.4, 7.4
for i in range(4): moldado(0, [(u * (1 - i * .115), .55 + v * (1 - i * .06)) for u, v in ogiva(w, h, 7)], R8[0] + .85 - i * .34, .24, PED, (CLA, T2, CLA2, T1)[i], 7)
for s in (-1, 1):
    x = s * 2.75; [caixa((.9, 1.5, 1.05), (x, -(R8[0] + .35), 1.0 + j * 1.05), PED, (T2, CLA2)[j % 2], bev=.07, var=.3) for j in range(6)]; pinaculo(x, -(R8[0] + .55), 6.6, .62, 0)
    def juiz(s=s):  # estátua encapuzada, vendada, com a balança na mão
        torno([(0, 0), (.62, 0), (.6, .3), (.44, 1.2), (.4, 1.9), (.5, 2.35), (.2, 2.55), (0, 2.55)], (0, 0, 0), PED, CLA2, lados=12, var=.4, esc=2.5); pedra(.3, (0, -.02, 2.8), (.9, 1, 1.25), PED, CLA2, sub=2, torto=.05); caixa((.52, .1, .13), (0, -.24, 2.84), PED, T3, bev=.02)
        for q in (-1, 1): corda([(q * .42, 0, 2.25), (q * .55, -.25, 1.75), (q * .2 + s * .15, -.55, 1.7)], .14, PED, CLA2, 7)
        corda([(-.5, -.62, 1.95), (0, -.62, 2.02), (.5, -.62, 1.95)], .035, OVE, OU, 5); tubo((0, -.6, 1.3), (0, -.62, 2.1), .035, OVE, OU, lados=5); [(tubo((q * .48, -.62, 1.95), (q * .48, -.62, 1.5), .012, OVE, OU, lados=3), torno([(0, 0), (.2, .08), (.2, .1), (0, .03)], (q * .48, -.62, 1.42), OVE, OU, lados=10)) for q in (-1, 1)]
    caixa((1.5, 1.3, 1.1), (s * 4.0, -(R8[0] + .55), .85), PED, T2, bev=.07, cortes=1, torto=.03); caixa((1.7, 1.5, .2), (s * 4.0, -(R8[0] + .55), 1.45), PED, CLA, bev=.05); grupo(juiz, (s * 4.0, -(R8[0] + .55), 1.55), (0, 0, 0), 1.0)
o = ogiva(w * .66, h * .8, 7); poligono(0, [(u, .55 + v) for u, v in o], R8[0] - .42, BRZ, (.36, .24, .13), .4)
moldado(0, [(0, .55), (0, .55 + h * .79)], R8[0] - .38, .06, BRZ, (.16, .11, .07), 5)
for s in (-1, 1):
    for q in range(4): z = 1.0 + q * 1.15; caixa((1.02 - .06 * q, .08, .92), (s * .72 * (1 - .03 * q), -(R8[0] - .34), z + .42), BRZ, (.45, .31, .17), bev=.05, var=.4); torno([(0, .05), (.17, .03), (.19, 0), (0, 0)], (s * .72, -(R8[0] - .28), z + .42), OVE, OU, lados=10); R(pi / 2)
    anel(.2, .035, (s * .3, -(R8[0] - .22), 2.6), OVE, OU, rot=(pi / 2, 0, 0), n=16, l=5)
lote()
# rosácea acesa em cima do portal
C = (0, -(R8[0] + .02), 11.2); poligono(0, [(cos(t) * 1.55, 11.2 + seno(t) * 1.55) for t in [q / 24 * TAU for q in range(24)]], R8[0] + .12, LUZ, (.55, .78, 1)); anel(1.62, .2, (0, -(R8[0] + .16), 11.2), PED, CLA, rot=(pi / 2, 0, 0), n=32, l=7)
for q in range(8): a = q / 8 * TAU; tubo((cos(a) * .3, -(R8[0] + .18), 11.2 + seno(a) * .3), (cos(a) * 1.55, -(R8[0] + .18), 11.2 + seno(a) * 1.55), .065, PED, CLA2, lados=5); corda([(cos(a + t) * 1.12, -(R8[0] + .18), 11.2 + seno(a + t) * 1.12 + 0) for t in (0, .2, .4, .6, .785)], .05, PED, CLA2, 4)
anel(.32, .08, (0, -(R8[0] + .18), 11.2), OVE, OU, rot=(pi / 2, 0, 0), n=18, l=5)
# ---- contratos pendurados: tiras de papel de até 24 m com linhas escritas e selo de lacre ----
for k, u, z, c, w in ((1, -1.9, 41, 21, 1.5), (7, 1.9, 53, 24, 1.6), (2, 1.9, 53, 17, 1.4), (6, -1.8, 41, 19, 1.5), (3, 0, 28.6, 11, 1.4), (5, 1.8, 53, 22, 1.5), (0, -1.75, 53, 18, 1.3), (0, 1.75, 41, 12, 1.3)):
    d0 = {41: R8[2], 53: R8[3], 28.6: R8[1]}[z] + .95; z1 = z - c
    def fora(zz): return max(d0, sum(next(R8[e] for e in range(5) if zz - .5 - q * .5 < Z8[e + 1]) for q in range(5)) / 5 + .98) + .05 * seno(zz * .55 + k)   # a tira passa por cima dos frisos
    n = 26; vs, fs = [], []
    for j in range(n + 1): t = j / n; zz = z - c * t; dd = fora(zz) + .12 * seno(t * 9 + k); vs += [L(k, u - w / 2, dd, zz), L(k, u - w / 4, dd + .05, zz), L(k, u + w / 4, dd - .04, zz), L(k, u + w / 2, dd + .03, zz)]
    fs = [(j * 4 + q, j * 4 + q + 1, j * 4 + q + 5, j * 4 + q + 4) for j in range(n) for q in range(3)]; abre(vs, fs, PAP, lambda i: (.80, .74, .60), var=.3, esc=.7)
    for q in range(int(c / .55)):
        zz = z - .9 - q * .55
        if zz < z1 + 1.6: break
        t = (z - zz) / c; dd = fora(zz) + .12 * seno(t * 9 + k) + .09; ww = w * (.38 if q % 5 else .24); abre([L(k, u - w * .38, dd, zz), L(k, u - w * .38 + ww * 2 * (.8 + .2 * rnd()), dd, zz), L(k, u - w * .38 + ww * 2 * (.8 + .2 * rnd()), dd, zz + .16), L(k, u - w * .38, dd, zz + .16)], [(0, 1, 2, 3)], PAP, lambda i: (.20, .15, .13))
    a = -pi / 2 + k * pi / 4; torno([(0, .1), (.3, .09), (.42, .04), (.45, 0), (0, 0)], L(k, u, fora(z1 + .8) + .22, z1 + .8), COU, (.50, .06, .05), lados=14); R(pi / 2, 0, a + pi / 2)
    lote(); tubo(L(k, u - w * .62, d0, z), L(k, u + w * .62, d0, z), .11, MAD, M3, lados=7)
# ---- a balança: travessa de ouro de 27 m no alto, pratos de 5 m em correntes ----
zb = 60.5
for s in (-1, 1):
    lote()
    pts = [(s * R8[4] * .9, 0, zb + .3), (s * 9.2, 0, zb + 1.5), (s * 11.6, 0, zb + 1.5), (s * 13.6, 0, zb + .2)]; corda(pts, .55, OVE, OU, 9); [pedra(.62, p, (1, 1, 1), OVE, OU, sub=2, torto=.03) for p in pts[1:]]
    for q in range(6): a = q * .9; pedra(.28, (s * (7.4 + q * 1.0), 0, zb + 1.7 + .25 * seno(q)), (.8, .8, 1.6), OVE, (.62, .43, .16), sub=1, torto=0)
    zp = zb - (15.5 if s < 0 else 11.5); torno([(0, -1.0), (.9, -.92), (1.9, -.55), (2.6, 0), (2.75, .08), (2.6, .12), (1.8, -.38), (0, -.75)], (s * 13.6, 0, zp), OVE, OU, lados=28, var=.4); anel(2.68, .13, (s * 13.6, 0, zp + .08), OVE, (.62, .43, .16), n=30, l=6)
    for q in range(3):
        a = q / 3 * TAU + .4; A, B = Vector((s * 13.6, 0, zb)), Vector((s * 13.6 + cos(a) * 2.6, seno(a) * 2.6, zp + .1)); n = 15
        for j in range(n): p, r = A.lerp(B, j / n), A.lerp(B, (j + .92) / n); tubo(p, r, .09, OVE, (.62, .43, .16) if j % 2 else OU, lados=4)
    if s < 0: [papel((s * 13.6 + cos(j * 2.4) * .3 * math.sqrt(j), seno(j * 2.4) * .3 * math.sqrt(j), zp - .2 + .5 * (1 - math.sqrt(j) / 7)), ((rnd() - .5) * .8, (rnd() - .5) * .8, rnd() * 6), 5) for j in range(44)]   # contratos
    else: pedra(1.5, (s * 13.6, 0, zp - .55), (1.25, 1.25, .62), OVE, (.62, .43, .16), sub=2, torto=.1); [torno([(0, 0), (.3, 0), (.32, .05), (.3, .1), (0, .1)], (s * 13.6 + cos(j * 2.4) * .3 * math.sqrt(j), seno(j * 2.4) * .3 * math.sqrt(j), zp + .42 - .05 * j / 2), OVE, OU, lados=9) and R((rnd() - .5) * .9, (rnd() - .5) * .9, 0) for j in range(34)]   # moedas da sentença vendida
# ---- coroa: parapeito, oito agulhas e o anel aceso embaixo do ciclone ----
for k in range(8):
    lote()
    for u in (-1.7, 0, 1.7): a = -pi / 2 + k * pi / 4; caixa((1.0, .6, 1.5), L(k, u, R8[4] + .35, 66.0), PED, (T2, CLA2)[(k + int(u)) % 2], rot=(0, 0, a + pi / 2), bev=.06, var=.3); caixa((1.2, .8, .2), L(k, u, R8[4] + .35, 66.85), PED, CLA, rot=(0, 0, a + pi / 2), bev=.05)
    a = -pi / 2 + pi / 8 + k * pi / 4; rq = R8[4] / cos(pi / 8) + .3; pinaculo(cos(a) * rq, seno(a) * rq, 65.2, 1.55 if k % 2 else 1.95, a)
    corda([(cos(a) * (rq - .4), seno(a) * (rq - .4), 67), (cos(a) * (rq * .8), seno(a) * (rq * .8), 71), (cos(a) * (rq * .5), seno(a) * (rq * .5), 73.6)], .28, PED, CLA2, 6)
anel(3.6, .34, (0, 0, 73.7), OVE, OU, n=32, l=7); anel(3.1, .16, (0, 0, 73.7), LUZ, (.55, .78, 1), n=32, l=5); torno([(0, 65.1), (6.4, 65.1)], (0, 0, 0), PED, T3, lados=8)
fecha('Torre')

# ============ Memorial: nove montes de pedra com vela, a laje com nomes riscados, flores e desenhos ============
random.seed(5381)
for i in range(9):
    a = i / 9 * TAU; rr = 1.6 + (i % 2) * .4; x, y = cos(a) * rr, -seno(a) * rr; hy = 0
    for k in range(3 + i % 3): sc = .36 - k * .062; pedra(sc, (x + (rnd() - .5) * .08, y + (rnd() - .5) * .08, hy + sc * .5), (1.2, 1, .62), PED, (C1, C2, C3)[(i + k) % 3], sub=2, torto=.28, var=.36, topo=MUSGO if k == 0 else None); hy += sc * 1.02
    xv, yv = cos(a) * (rr - .55), -seno(a) * (rr - .55); torno([(0, 0), (.1, 0), (.11, .02), (.055, .03), (.052, .2 + .06 * (i % 3)), (.03, .215 + .06 * (i % 3)), (0, .2 + .06 * (i % 3))], (xv, yv, 0), PAC, (.92, .86, .72), lados=10); corda([(xv + .05, yv, .18), (xv + .062, yv, .1), (xv + .07, yv, .02)], .012, PAC, (.92, .86, .72), 4)
caixa((1.3, .75, .2), (0, 0, .02), PED, C3, bev=.05, cortes=2, torto=.04, topo=MUSGO); caixa((.92, .26, 1.5), (0, 0, .84), PED, C2, rot=(0, .03, 0), bev=.05, cortes=3, torto=.03, var=.36); torno([(0, -.13), (.44, -.13), (.46, -.1), (.46, .1), (.44, .13), (0, .13)], (.02, 0, 1.58), PED, C2, lados=20, var=.34, topo=MUSGO); R(pi / 2)
for j in range(8): x = -.32 + .1 * (j % 2); caixa((.3 + .26 * rnd(), .012, .028), (x + .15, -.134, 1.45 - j * .14), PED, (.22, .21, .23), rot=(0, .06 * (rnd() - .5), 0), bev=0)
for j in range(16): a = 1.2 + j * .3; x, y = cos(a) * .55, -.5 + seno(a) * .22; corda([(x, y, .02), (x + .03, y, .16), (x + .02, y - .03, .26)], .007, FOL, (.22, .34, .14), 3); pedra(.045, (x + .02, y - .03, .28), (1, 1, .6), TIN, ((.85, .80, .70), (.62, .22, .26), (.80, .62, .25))[j % 3], sub=1, torto=.2)
for x, y, g in ((-.75, -.35, .3), (.8, -.3, -.5), (.35, -.95, .1)): papel((x, y, .06), (0, 0, g), 1.3)
grupo(lambda: (caixa((.05, .05, .5), (0, 0, .25), MAD, M2, bev=.008), caixa((.2, .03, .2), (0, 0, .42), TIN, (.62, .22, .26), bev=.01), pedra(.06, (0, 0, .56), (1, 1, 1), TIN, (.86, .72, .56), sub=2, torto=0)), (-.45, -.62, .02), (-.35, 0, .3))
fecha('Memorial')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL')
# TorreVulto.glb: a mesma silhueta em poucas faces, para a marcha da tela de carregar (ali tudo é preto).
if FOTO:
    antigos = list(bpy.context.collection.objects)
    for o in antigos: bpy.context.collection.objects.unlink(o)
    for e in range(5): r = R8[e] / cos(pi / 8); tubo((0, 0, Z8[e]), (0, 0, Z8[e + 1]), r + .5, PED, T1, lados=8); R(0, 0, pi / 8); tubo((0, 0, Z8[e + 1] - .7), (0, 0, Z8[e + 1] + .3), r + 1.2, PED, T1, lados=8); R(0, 0, pi / 8)
    for k in range(8):
        a = -pi / 2 + pi / 8 + k * pi / 4
        for e in range(5): r = R8[e] / cos(pi / 8) + .5; s = (.72, .72, .72, .62, 1.75)[e]; tubo((cos(a) * r, seno(a) * r, Z8[e + 1]), (cos(a) * r, seno(a) * r, Z8[e + 1] + 1.6 * s), .75 * s, PED, T1, lados=4); tubo((cos(a) * r, seno(a) * r, Z8[e + 1] + 1.6 * s), (cos(a) * r, seno(a) * r, Z8[e + 1] + 5 * s), .72 * s, PED, T1, r2=.05, lados=4)
    anel(3.6, .34, (0, 0, 73.7), PED, T1, n=16, l=4)
    for s in (-1, 1):
        corda([(s * 6, 0, zb + .3), (s * 9.2, 0, zb + 1.5), (s * 11.6, 0, zb + 1.5), (s * 13.6, 0, zb + .2)], .6, PED, T1, 6); zp = zb - (15.5 if s < 0 else 11.5); torno([(0, -1), (1.9, -.55), (2.7, .1), (0, .1)], (s * 13.6, 0, zp), PED, T1, lados=14)
        for q in range(3): a = q / 3 * TAU + .4; tubo((s * 13.6, 0, zb), (s * 13.6 + cos(a) * 2.6, seno(a) * 2.6, zp), .1, PED, T1, lados=4)
    vulto = junta('TorreVulto'); vulto.data.materials.clear(); vulto.data.color_attributes.remove(vulto.data.color_attributes[0]); print('TRI vulto', sum(len(p.vertices) - 2 for p in vulto.data.polygons))
    bpy.ops.object.select_all(action='DESELECT'); vulto.select_set(True); bpy.ops.export_scene.gltf(filepath=OUT.replace('TorreFora', 'TorreVulto'), export_format='GLB', export_yup=True, use_selection=True, export_normals=False, export_texcoords=False); bpy.data.objects.remove(vulto)
    for o in antigos: bpy.context.collection.objects.link(o)
if FOTO:
    O = bpy.data.objects; O['Memorial'].location = (22, -30, 0); s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = 40; o = O.new('c', c); o.location = (18, -92, 20); o.rotation_euler = (1.72, 0, .17); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
    s.render.resolution_x, s.render.resolution_y = 1100, 1500; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
