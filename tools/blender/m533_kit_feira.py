# Mod 533 — a feira do Portão Oeste (FeiraKit.glb), Ato V: Barraca (madeira, toldo de pano solto em simulação, prateleira, caixotes, barril)
#   e a mercadoria de cada mercador: swords, shields, armor, potions, bows, relics.
# Medidas da barraca antiga: balcão a 0,8 m à frente, 1,08 m de altura; fundo a 1,25 m atrás. Frente para -Y (vira +Z no jogo).
# Uso: blender -b --python m533_kit_feira.py -- <saída.glb> [foto.png]
import os
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm500_kit_cerco.py'), encoding='utf-8').read().replace('b.segments = 2', 'b.segments = 1').replace('n=28, l=8', 'n=20, l=5').replace('lados=10', 'lados=7')  # seis barracas juntas: chanfro simples
exec(compile(base[:base.index('M1, M2, M3')], 'm500-ferramentas', 'exec'))
random.seed(533); seno, cos, TAU, pi = math.sin, math.cos, math.tau, math.pi
M1, M2, M3 = (.40, .27, .16), (.50, .35, .21), (.27, .17, .10)
ACO, FE, OU, COR, COR2 = (.62, .64, .68), (.20, .19, .20), (.78, .55, .20), (.33, .19, .10), (.20, .11, .06)
CLR = (.86, .80, .68)
AC = mat('Aco', .4, .45); OUR = mat('Ouro', .38, .5); FER = mat('FerroFosco', .55, .4); COU = mat('Couro', .62); PAN = mat('Pano', .95); PAC = mat('PanoClaro', .95)
VID = mat('Vidro', .12, 0, (.05, .32, .18), .35); FOL = mat('Folha', .9); CRI = mat('Cristal', .12, 0, (.38, .16, .62), .5); FOG = mat('Chama', .5, 0, (1, .55, .15), 2.4)
def R(rx=0, ry=0, rz=0): pecas[-1].rotation_euler = (rx, ry, rz); return pecas[-1]
def corda(pts, r, m, cor, l=6):
    for a, b in zip(pts, pts[1:]): tubo(a, b, r, m, cor, lados=l)
def tabua(s, loc, i, rot=(0, 0, 0)): caixa(s, loc, MAD, (M1, M2, M3, M2)[i % 4], rot=rot, bev=.012, cortes=1, torto=.012, var=.45, esc=1.4, veio=(1, 1, 1) if s[0] > s[2] else (3, 3, .5))
def grupo(f, loc, rot=(0, 0, 0), esc=1):  # monta na origem e põe no lugar
    global pecas
    antes = pecas; pecas = []; f(); eu = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(eu)
    for o in pecas: o.parent = eu
    eu.location = loc; eu.rotation_euler = rot; eu.scale = (esc,) * 3; bpy.context.view_layer.update()
    for o in pecas: w = o.matrix_world.copy(); o.parent = None; o.matrix_world = w
    bpy.data.objects.remove(eu); pecas = antes + pecas

# ============ Barraca ============
for x in (-2.1, 2.1):
    caixa((.15, .15, 2.74), (x, -1.42, 1.37), MAD, M3, bev=.02, cortes=2, torto=.015, var=.4, veio=(3, 3, .5)); caixa((.15, .15, 3.2), (x, 1.2, 1.6), MAD, M3, bev=.02, cortes=2, torto=.015, var=.4, veio=(3, 3, .5))
    caixa((.1, 2.9, .12), (x, -.11, 2.86), MAD, M1, rot=(.17, 0, 0), bev=.015, var=.4)
    s = -1 if x > 0 else 1
    caixa((.75, .08, .09), (x + s * .28, -1.42, 2.4), MAD, M1, rot=(0, -s * .8, 0), bev=.012, var=.4)  # mão francesa
    caixa((.08, .75, .09), (x, 1.2 - .3, 2.72), MAD, M1, rot=(.85, 0, 0), bev=.012, var=.4)
    caixa((.34, .34, .12), (x, -1.42, .06), PED, (.45, .41, .36), bev=.04, cortes=2, torto=.03); caixa((.34, .34, .12), (x, 1.2, .06), PED, (.45, .41, .36), bev=.04, cortes=2, torto=.03)
    for z in (2.52, 2.58, 2.64): anel(.115, .018, (x, -1.42, z), PAC, (.6, .5, .34), n=10, l=5)  # amarração
caixa((4.7, .13, .13), (0, -1.44, 2.68), MAD, M1, bev=.02, cortes=2, torto=.015, var=.4); caixa((4.7, .13, .13), (0, 1.2, 3.12), MAD, M1, bev=.02, cortes=2, torto=.015, var=.4)
for i in range(4): tabua((4.42, .31, .06), (0, -.36 - i * .315, 1.05), i, (0, .003 * (i % 2 * 2 - 1), 0))      # tampo
for i in range(17): tabua((.245, .05, .92), (-2.02 + i * .2525, -1.27, .52), i * 3 + i // 4, (0, 0, .02 * (i % 3 - 1)))  # frente
for z in (.18, .86): caixa((4.2, .05, .1), (0, -1.315, z), MAD, M3, bev=.012, var=.4)
for x in (-2.0, -.67, .67, 2.0):
    for z in (.18, .86): pedra(.022, (x, -1.345, z), (1, .6, 1), FER, FE, sub=1, torto=0)
for x in (-2.05, 2.05): caixa((.07, 1.0, .9), (x, -.8, .5), MAD, M3, bev=.015, var=.4)
for i in range(7): tabua((4.1, .045, .29), (0, 1.13, .55 + i * .3), i + 1, (.03, 0, .004 * (i % 2 * 2 - 1)))    # fundo
for z in (1.38, 2.0):
    caixa((3.9, .3, .045), (0, .98, z), MAD, M2, bev=.01, cortes=1, torto=.01, var=.4, veio=(1, 4, 4))
    for x in (-1.6, 0, 1.6): tubo((x, 1.1, z - .24), (x, .88, z - .02), .02, FER, FE, lados=6)
# caixotes ripados e barril
def caixote():
    caixa((.6, .6, .56), (0, 0, .3), MAD, M3, bev=.01)
    for s in (-1, 1):
        for k in range(4):
            tabua((.68, .04, .13), (0, s * .32, .09 + k * .15), k); tabua((.04, .6, .13), (s * .32, 0, .09 + k * .15), k + 1)
        for q in (-1, 1): caixa((.09, .09, .64), (s * .3, q * .3, .32), MAD, M1, bev=.012, var=.4)
    for k in range(4): tabua((.15, .64, .035), (-.24 + k * .16, 0, .6), k)
grupo(caixote, (-2.75, .35, 0), (0, 0, .25)); grupo(caixote, (-2.72, .3, .62), (0, 0, -.3), .72)
torno([(0, .02), (.27, .02), (.33, .25), (.35, .45), (.33, .65), (.27, .88), (.24, .88), (.24, .84), (0, .84)], (2.7, .5, 0), MAD, M1, lados=16, var=.5, veio=(5, 5, .4))
for z, r in ((.14, .305), (.32, .347), (.6, .345), (.78, .305)): torno([(r - .02, z - .025), (r + .012, z - .025), (r + .012, z + .025), (r - .02, z + .025)], (2.7, .5, 0), FER, FE, lados=16)
def saco(x, y, z, r):
    torno([(0, 0), (r * .8, .01), (r, r * .4), (r * .92, r), (r * .5, r * 1.45), (r * .22, r * 1.6), (r * .3, r * 1.8), (r * .42, r * 1.95)], (x, y, z), PAC, (.62, .52, .36), lados=14, var=.35); anel(r * .24, .014, (x, y, z + r * 1.6), COU, COR2, n=12, l=5)
saco(2.75, -.25, 0, .27); saco(2.35, 1.6, 0, .24); saco(3.05, .0, 0, .2)
# placa pendurada da casa
caixa((1.5, .04, .42), (0, -1.33, .52), PAN, (.9, .9, .9), bev=.004); caixa((1.6, .05, .05), (0, -1.335, .74), MAD, M3, bev=.01); caixa((1.6, .05, .05), (0, -1.335, .3), MAD, M3, bev=.01)
# toldo: pano preso por ilhoses e solto na simulação
NX, NY = 48, 32; vs = []; fs = []
for j in range(NY + 1):
    t = j / NY; q = t * 3.42
    for i in range(NX + 1):
        x = -2.42 + 4.84 * i / NX
        if q <= 3.12: y = 1.42 - q * .955; z = 3.23 - .168 * q
        else: y = 1.42 - 3.12 * .955 - .03 * (q - 3.12); z = 3.23 - .168 * 3.12 - (q - 3.12)  # aba da frente
        if q > 3.2: z -= .09 * abs(seno((x + 2.42) / 4.84 * pi * 8)) * min(1, (q - 3.2) / .2)
        vs.append((x, y, z + .02 * noise.noise(Vector((x * 1.4, q * 1.4, 3)))))
for j in range(NY):
    for i in range(NX): a = j * (NX + 1) + i; fs.append((a, a + 1, a + NX + 2, a + NX + 1))
me = bpy.data.meshes.new('toldo'); me.from_pydata(vs, [], fs); to = bpy.data.objects.new('toldo', me); bpy.context.collection.objects.link(to)
g = to.vertex_groups.new(name='pin')
for j in range(NY + 1):
    for i in range(NX + 1):
        if i % 8 == 0 and (j <= 1 or abs(j / NY * 3.42 - 3.12) < .06) or (i in (0, NX) and j % 6 == 0 and j / NY * 3.42 < 3.1): g.add([j * (NX + 1) + i], 1, 'REPLACE')
cl = to.modifiers.new('c', 'CLOTH'); cl.settings.quality = 8; cl.settings.mass = .35; cl.settings.tension_stiffness = 25; cl.settings.compression_stiffness = 18; cl.settings.bending_stiffness = 1.6; cl.settings.vertex_group_mass = 'pin'; cl.settings.shrink_min = -.035
cl.collision_settings.use_self_collision = False; bpy.context.scene.frame_end = 60
for f in range(1, 56): bpy.context.scene.frame_set(f)
ev = to.evaluated_get(bpy.context.evaluated_depsgraph_get()); nm = bpy.data.meshes.new_from_object(ev); to.modifiers.clear(); to.data = nm
bpy.ops.object.select_all(action='DESELECT'); to.select_set(True); bpy.context.view_layer.objects.active = to; bpy.ops.object.shade_smooth()
print('TOLDO z', min(v.co.z for v in nm.vertices), max(v.co.z for v in nm.vertices))
tinta(to, PAN, (.95, .95, .95), var=.16, esc=1.2); nm.materials.append(PAC); col = nm.color_attributes['Col']
for p in nm.polygons:
    i = p.index % NX
    if (i // 4) % 2:
        p.material_index = 1
        for li in p.loop_indices: c = col.data[li].color; col.data[li].color = (c[0] * .92, c[1] * .86, c[2] * .74, 1)
pecas.append(to); junta('Barraca')

# ============ mercadorias ============
def lamina(L, w, e, curva=0, m=AC, cor=ACO):
    n = 9; vs = []; fs = []
    for k in range(n + 1):
        t = k / n; ww = w * (1 - .25 * t) * (1 if t < .86 else max(.03, (1 - t) / .14)); ox = curva * t * t; z = t * L
        vs += [(ox - ww, 0, z), (ox, -e, z), (ox + ww, 0, z), (ox, e, z)]
    for k in range(n):
        for i in range(4): a = k * 4 + i; b = k * 4 + (i + 1) % 4; fs.append((a, b, b + 4, a + 4))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; return fim(o, m, cor, var=.18)
def espada(L=.95, w=.034, curva=0, guarda=.13, cabo=COR, metal=(OUR, OU)):
    lamina(L, w, .008, curva); gm, gc = metal
    for s in (-1, 1): tubo((0, 0, 0), (s * guarda, 0, .035 if curva == 0 else -.03 * s), .017, gm, gc, r2=.012, lados=8); pedra(.02, (s * guarda, 0, .035 if curva == 0 else -.03 * s), (1, 1, 1), gm, gc, sub=1, torto=0)
    pedra(.03, (0, 0, .01), (1.2, .8, 1), gm, gc, sub=2, torto=0); tubo((0, 0, 0), (0, 0, -.2), .016, COU, cabo, r2=.013, lados=8)
    for k in range(6): anel(.016, .0045, (0, 0, -.03 - k * .028), COU, COR2, rot=(.35, 0, 0), n=8, l=4)
    pedra(.028, (0, 0, -.225), (1, .8, 1), gm, gc, sub=2, torto=0)
# --- armeiro ---
for z in (1.3, 2.42): caixa((3.6, .09, .07), (0, .8, z), MAD, M3, bev=.012, var=.4)
specs = [(1.0, .036, 0, .14, COR, (OUR, OU)), (.92, .04, 0, .12, COR2, (AC, FE)), (.95, .034, .16, .09, (.42, .08, .07), (OUR, OU)), (1.05, .046, 0, .18, COR, (AC, ACO)), (.85, .032, .2, .08, COR2, (OUR, OU)), (1.0, .036, 0, .13, (.12, .2, .32), (AC, FE)), (.7, .03, 0, .1, COR, (OUR, OU))]
for i, a in enumerate(specs): grupo(lambda: espada(*a), (-1.55 + i * .52, .73, 2.36), (0, pi + .05 * (i % 3 - 1), 0))
caixa((2.0, .62, .012), (-.55, -.85, 1.086), PAN, (.85, .85, .85), bev=.003, cortes=6, torto=.012)
for i, a in enumerate((specs[0], specs[2], specs[3])): grupo(lambda: espada(*a), (-1.05 + i * .06, -.68 - i * .19, 1.112), (pi / 2, pi / 2, .06 - i * .05))
def bainha(): caixa((.09, .035, .86), (0, 0, -.1), COU, COR, bev=.014); caixa((.1, .045, .07), (0, 0, .3), OUR, OU, bev=.01); caixa((.09, .043, .09), (0, 0, -.5), OUR, OU, bev=.012)
grupo(bainha, (1.05, -.62, 1.115), (pi / 2, pi / 2 - .3, 0)); grupo(bainha, (1.1, -.95, 1.115), (pi / 2, pi / 2 + .1, 0))
def adaga(): espada(.3, .02, 0, .06, COR2, (AC, FE))
for i in range(3): grupo(adaga, (1.65 + i * .13, -.62, 1.1), (pi / 2, 0, .1 * i))
torno([(0, -.05), (.05, -.05), (.24, -.045), (.24, .045), (.05, .05), (0, .05)], (0, 0, 0), PED, (.5, .47, .42), lados=18); R(0, pi / 2); pecas[-1].location = (-2.75, -.95, .62)  # pedra de amolar
for s in (-1, 1): caixa((.07, .09, .7), (-2.75 + s * .13, -.95, .33), MAD, M3, bev=.01, rot=(0, -s * .1, 0)); caixa((.09, .5, .06), (-2.75 + s * .15, -.95, .04), MAD, M1, bev=.01)
tubo((-2.98, -.95, .62), (-2.5, -.95, .62), .02, FER, FE); tubo((-2.98, -.95, .62), (-2.98, -.95, .45), .015, FER, FE)
junta('swords')
# --- escudeiro ---
def redondo(c1, c2, r=.42):
    def f():
        for i in range(7):
            x = (i - 3) * r * .285; h = math.sqrt(max(.01, (r * .97) ** 2 - x * x)); caixa((r * .28, .03, h * 2), (x, 0, 0), PAN if c1 is None and i % 2 else MAD, (.9, .9, .9) if c1 is None and i % 2 else (c2 if i % 2 else M2), bev=.005, cortes=1, torto=.004, var=.35)
        anel(r, .026, (0, 0, 0), FER, FE, rot=(pi / 2, 0, 0), n=32)
        torno([(0, .12), (.05, .115), (.09, .08), (.105, .03), (.15, .02), (.15, 0)], (0, 0, 0), AC, ACO, lados=20); R(pi / 2)
        for k in range(8): a = k / 8 * TAU; pedra(.016, (cos(a) * r * .93, -.024, seno(a) * r * .93), (1, 1, 1), AC, ACO, sub=1, torto=0); 
        for k in range(4): a = k / 4 * TAU + pi / 4; tubo((cos(a) * .14, -.02, seno(a) * .14), (cos(a) * r * .9, -.02, seno(a) * r * .9), .012, FER, FE, lados=5)
    return f
def gota(m1, c1, c2):
    def f():
        n = 14; vs = []; fs = []; cont = []
        for k in range(n + 1):
            t = k / n; w = .36 * math.sqrt(max(0, 1 - ((.28 - t) / .28) ** 2)) if t < .28 else .36 * (1 - ((t - .28) / .72) ** 1.7); cont.append((w, .5 - t * 1.15))
        for w, z in cont:
            for s in range(-4, 5): x = w * s / 4; vs.append((x, -.11 * (1 - (x / .38) ** 2) , z))
        for k in range(n):
            for s in range(8): a = k * 9 + s; fs.append((a, a + 9, a + 10, a + 1))
        me = bpy.data.meshes.new('g'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('g', me); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .025; bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.shade_smooth(); fim(o, m1, c1, var=.25)
        for s in (-1, 1): corda([(s * w, -.11 * (1 - (w / .38) ** 2) - .005, z) for w, z in cont], .016, AC, ACO, 6)
        caixa((.09, .02, .92), (0, -.125, .0), m1 if m1 is not PAN else PAC, c2, bev=.006); caixa((.5, .02, .09), (0, -.1, .2), m1 if m1 is not PAN else PAC, c2, bev=.006, cortes=0); pedra(.06, (0, -.13, .2), (1, .6, 1), OUR, OU, sub=2, torto=0)
    return f
for i, f in enumerate((redondo(None, 0), gota(PAN, (.92, .92, .92), CLR), redondo((1), (.45, .12, .09)), gota(AC, ACO, (.4, .42, .46)))): grupo(f, (-1.5 + i * 1.0, .72, 1.95), (.08, .04 * (i % 2 * 2 - 1), 0))
grupo(redondo(1, (.5, .38, .14), .3), (-1.3, -.85, 1.1), (-pi / 2, 0, .3)); grupo(redondo(None, 0, .26), (-.62, -.7, 1.13), (-pi / 2 + .12, 0, 0)); grupo(gota(PAN, (.9, .9, .9), CLR), (-1.55, -1.52, .56), (.14, 0, 0)); grupo(redondo(1, (.12, .2, .36), .4), (1.45, -1.53, .44), (.16, 0, 0))
def elmo(m=AC, c=ACO, crista=None):
    def f():
        torno([(0, .3), (.06, .29), (.11, .24), (.135, .15), (.14, .05), (.15, 0), (.13, 0), (.12, .05), (.115, .15), (.09, .22), (0, .27)], (0, 0, 0), m, c, lados=24); anel(.145, .012, (0, 0, .02), OUR, OU, n=24, l=6)
        caixa((.035, .02, .17), (0, -.15, -.01), m, c, bev=.006)
        for s in (-1, 1): caixa((.02, .09, .15), (s * .135, -.04, -.06), m, c, bev=.008)
        if crista:
            for k in range(9): a = -.5 + k * .3; tubo((0, -cos(a) * .0 - seno(a - .7) * .13, .2 + cos(a - .7) * .09), (0, -seno(a - .7) * .24, .2 + cos(a - .7) * .2), .02, PAN, (.9, .9, .9), r2=.008, lados=6)
    return f
grupo(elmo(), (.35, -.85, 1.16)); grupo(elmo(FER, FE, 1), (.95, -.8, 1.16), (0, 0, .3)); grupo(elmo(OUR, (.55, .38, .16)), (1.55, -.88, 1.16), (0, 0, -.25))
junta('shields')
# --- couraças ---
def peitoral(m, c, borda):
    def f():
        torno([(.15, -.30), (.17, -.28), (.15, -.18), (.155, -.05), (.185, .08), (.19, .18), (.16, .26), (.10, .30), (.085, .29), (.085, .27)], (0, 0, 0), m, c, lados=18, var=.25)
        o = pecas[-1]; o.scale = (1.22, .82, 1); bpy.context.view_layer.update()
        for v in o.data.vertices: v.co.y -= .03 * math.exp(-(v.co.x / .05) ** 2) * (1 if v.co.y < 0 else 0)
        for z, r in ((-.3, .165), (-.17, .158)): anel(r, .011, (0, 0, z), borda, OU if borda is OUR else COR2, n=26, l=6); pecas[-1].scale = (1.22, .84, 1)
        for s in (-1, 1):
            torno([(0, .09), (.05, .085), (.09, .05), (.11, 0), (.1, -.03), (.09, -.03), (.09, 0), (0, .06)], (s * .25, 0, .2), m, c, lados=16); R(0, s * .5); torno([(.09, .02), (.125, -.03), (.12, -.07), (.105, -.07)], (s * .275, 0, .16), m, c, lados=16); R(0, s * .6)
            caixa((.05, .3, .02), (s * .12, 0, .28), COU, COR, bev=.005); 
        for i in range(7): a = -.9 + i * .3; caixa((.075, .02, .2), (seno(a) * .2, -cos(a) * .14, -.4), COU, COR if i % 2 else COR2, rot=(.12, 0, a), bev=.006); pedra(.012, (seno(a) * .21, -cos(a) * .155, -.46), (1, 1, 1), borda, OU, sub=1, torto=0)
        for i in range(3): pedra(.014, (0, -.185, -.1 + i * .1), (1, .5, 1), borda, OU, sub=1, torto=0)
        tubo((0, 0, -.9), (0, 0, .4), .03, MAD, M3); torno([(0, .56), (.05, .55), (.07, .48), (.05, .4), (0, .38)], (0, 0, 0), MAD, M2, lados=12)
    return f
for x, a in ((-1.55, (AC, ACO, OUR)), (-.5, (COU, COR, OUR)), (.55, (AC, (.36, .33, .34), COU)), (1.55, (COU, (.42, .16, .1), OUR))): grupo(peitoral(*a), (x, .62, 1.93), (0, 0, .12 * x))
for x, y, k in ((-1.7, -.8, 0), (-1.2, -.9, 1)): grupo(elmo(AC if k else FER, ACO if k else FE, k), (x, y, 1.16), (0, 0, .3 - k * .5))
def bracal(): torno([(.045, -.14), (.05, -.13), (.062, .1), (.07, .14), (.06, .14), (.05, .1), (.04, -.13)], (0, 0, 0), COU, COR, lados=14); [caixa((.13, .012, .016), (0, -.06, z), OUR, OU, bev=.003) for z in (-.08, 0, .08)]
for i in range(4): grupo(bracal, (-.45 + (i % 2) * .2, -.65 - (i // 2) * .4, 1.14), (pi / 2, 0, .2 * i))
def rolo(c): return lambda: (torno([(0, -.3), (.035, -.3), (.035, -.29), (.085, -.29), (.09, .29), (.03, .29), (0, .28)], (0, 0, 0), COU, c, lados=14), [anel(.091, .008, (0, 0, z), COU, COR2, n=14, l=5) for z in (-.15, .15)])
for i, c in enumerate((COR, (.42, .16, .1), COR2)): grupo(rolo(c), (.55 + i * .2 - (i == 2) * .3, -.85, 1.17 + (i == 2) * .15), (pi / 2, 0, .06))
def bota():
    torno([(0, 0), (.06, 0), (.062, .12), (.07, .3), (.085, .4), (.075, .4), (.06, .3)], (0, .04, 0), COU, COR, lados=12); pedra(.075, (0, -.05, .04), (.8, 1.6, .7), COU, COR, sub=2, torto=0); caixa((.13, .28, .025), (0, -.03, .0), COU, COR2, bev=.008); anel(.066, .009, (0, .04, .16), COU, COR2, n=12, l=5)
for i in range(4): grupo(bota, (1.3 + i * .17 + (i // 2) * .12, -.85, 1.1), (0, 0, .1 * (i % 2)))
junta('armor')
# --- curandeira ---
def frasco(h, r, c, rolha=True, gordo=0):
    def f():
        torno([(0, 0), (r * .85, 0), (r, h * .06), (r * (1 + gordo), h * .28), (r * .95, h * .5), (r * .42, h * .68), (r * .36, h * .9), (r * .48, h * .93), (r * .48, h * .97), (r * .3, h * .97)], (0, 0, 0), VID, c, lados=16, var=.3)
        if rolha: tubo((0, 0, h * .94), (0, 0, h * 1.08), r * .3, MAD, (.62, .46, .3), lados=8)
        anel(r * .4, r * .06, (0, 0, h * .72), COU, (.55, .43, .26), n=10, l=4)
    return f
VC = [(.12, .5, .3), (.55, .16, .14), (.16, .34, .55), (.55, .42, .12), (.3, .5, .16), (.45, .2, .48)]
for i in range(16): random.seed(i * 7); grupo(frasco(.17 + random.random() * .15, .045 + random.random() * .025, VC[(i * 5) % 6], True, random.random() * .35), (-1.8 + i * .235, .97 + .05 * (i % 2), 1.405 if i % 2 else 2.025), (0, 0, i))
for i in range(9): random.seed(i * 11); grupo(frasco(.2 + random.random() * .14, .055 + random.random() * .03, VC[i % 6], True, .3), (-1.85 + (i % 5) * .21, -.62 - (i // 5) * .24, 1.085), (0, 0, i))
torno([(0, .03), (.09, .02), (.1, 0), (.12, .0), (.13, .05), (.17, .16), (.18, .2), (.15, .2), (.13, .1), (.0, .06)], (.05, -.8, 1.085), PED, (.62, .58, .52), lados=16); tubo((.05, -.8, 1.2), (.2, -.72, 1.42), .02, PED, (.7, .66, .6), r2=.032)
def ervas(c, fl):
    def f():
        for k in range(16): a = k * 2.4; r = .05 + .008 * (k % 5); tubo((cos(a) * .012, seno(a) * .012, 0), (cos(a) * r, seno(a) * r, -.3 - .02 * (k % 4)), .008, FOL, c, r2=.016, lados=4)
        for k in range(14): a = k * 2.1; pedra(.022, (cos(a) * .065, seno(a) * .065, -.24 - .012 * (k % 7)), (1, 1, 1.5), FOL, fl if k % 2 else c, sub=1)
        anel(.018, .008, (0, 0, -.04), COU, (.6, .48, .3), n=8, l=4); tubo((0, 0, 0), (0, 0, .16), .005, COU, (.6, .48, .3), lados=4)
    return f
for i in range(9): grupo(ervas([(.2, .36, .14), (.34, .4, .2), (.42, .34, .16)][i % 3], [(.5, .3, .55), (.75, .6, .2), (.7, .3, .28)][(i // 2) % 3]), (-1.9 + i * .47, -1.2, 2.5 - .03 * (i % 2)))
def cesto(c):
    def f():
        for k in range(7): z = k * .03; anel(.14 + k * .011, .02, (0, 0, .02 + z), MAD, (.6, .45, .26) if k % 2 else (.5, .36, .2), n=20, l=5)
        for k in range(22): a = k * 2.4; r = .035 * math.sqrt(k); pedra(.045, (cos(a) * r, seno(a) * r, .2 + .03 * cos(k)), (1, 1, .8), FOL, c, sub=1)
    return f
for x, c in ((.65, (.55, .14, .1)), (1.15, (.22, .42, .16)), (1.65, (.66, .5, .16))): grupo(cesto(c), (x, -.8, 1.085))
junta('potions')
# --- flecheiro ---
def arco(h, c, recurvo):
    def f():
        pts = []
        for k in range(17): t = k / 16 * 2 - 1; pts.append((-.26 * (1 - t * t) + (.09 * max(0, abs(t) - .72) / .28 if recurvo else 0) * -1, 0, t * h / 2))
        for k in range(16): r = .021 * (1 - .55 * abs((k + .5) / 8 - 1)); tubo(pts[k], pts[k + 1], r, MAD, c, lados=7, var=.4)
        caixa((.045, .045, .16), (-.265, 0, 0), COU, COR2, bev=.012); tubo(pts[0], pts[-1], .004, PAC, CLR, lados=4)
        for s in (0, -1): pedra(.016, pts[s], (1, 1, 1.3), OUR, OU, sub=1, torto=0)
    return f
for i, a in enumerate(((1.35, M2, 1), (1.45, M3, 0), (1.3, (.46, .2, .12), 1), (1.4, M1, 0), (1.35, (.2, .16, .15), 1))): grupo(arco(*a), (-1.45 + i * .72, .74, 1.95), (0, .05 * (i % 2), 0))
def flecha(c):
    def f():
        tubo((0, 0, 0), (0, 0, .74), .006, MAD, (.68, .54, .36), lados=5); tubo((0, 0, .73), (0, 0, .8), .014, AC, ACO, r2=.001, lados=4)
        for k in range(3): caixa((.03, .003, .11), (cos(k * TAU / 3) * .017, seno(k * TAU / 3) * .017, .09), PAC, c, rot=(0, 0, k * TAU / 3), bev=0)
    return f
def aljava(c, pena):
    def f():
        torno([(0, 0), (.055, 0), (.065, .05), (.085, .52), (.09, .55), (.08, .55), (.06, .1)], (0, 0, 0), COU, c, lados=16, var=.3)
        for z, r in ((.06, .07), (.3, .08), (.52, .09)): anel(r, .008, (0, 0, z), OUR, OU, n=16, l=5)
        for k in range(7): a = k * 2.4; grupo(flecha(pena if k % 2 else CLR), (cos(a) * .04, seno(a) * .04, .84 + .02 * (k % 3)), (pi + .04 * cos(a), .04 * seno(a), 0))
    return f
for x, c, p in ((-1.75, COR, (.5, .12, .1)), (-1.45, COR2, (.2, .3, .16)), (-1.1, (.42, .16, .1), (.16, .24, .42))): grupo(aljava(c, p), (x, -.72, 1.085), (0, .05, 0))
grupo(aljava(COR, (.5, .12, .1)), (1.75, -1.5, .02), (.12, 0, 0))
for i in range(12): grupo(flecha([(.5, .12, .1), (.2, .3, .16), CLR][i // 4]), (-.6 + i * .06 + (i // 4) * .12, -.5, 1.1 + .012 * (i % 2)), (pi / 2, 0, .02 * (i % 3 - 1)))
for i in range(5): torno([(0, -.012), (.03, -.012), (.03, .012), (0, .012)], (.95 + i * .1, -1.1, 1.1), PAC, CLR, lados=12)  # rolos de corda
def alvo():
    for k, (r, c) in enumerate(((.36, (.7, .58, .34)), (.28, (.5, .12, .1)), (.2, (.8, .72, .55)), (.1, (.5, .12, .1)))): torno([(0, -.05 - k * .006), (r, -.05 - k * .006), (r, .05), (0, .05)], (0, 0, 0), PAC, c, lados=18); R(-pi / 2)
for_alvo = grupo(alvo, (-2.72, -.62, .5), (-.18, 0, .3))
grupo(flecha((.5, .12, .1)), (-2.52, -1.3, .75), (-pi / 2 - .1, 0, .25))
grupo(arco(1.2, M3, 1), (1.3, -.8, 1.11), (0, pi / 2, pi / 2))
junta('bows')
# --- relíquias ---
tubo((-1.9, -1.2, 2.42), (1.9, -1.2, 2.42), .02, OUR, OU)
def amuleto(k):
    def f():
        n = 7; pts = [(-.05 + .05 * t / n, 0, -.3 * t / n) for t in range(n + 1)] ; corda(pts, .005, OUR, OU, 4); corda([(-x, y, z) for x, y, z in pts], .005, OUR, OU, 4)
        if k % 3 == 0: anel(.055, .012, (0, 0, -.36), OUR, OU, rot=(pi / 2, 0, 0), n=18, l=6); pedra(.03, (0, 0, -.36), (1, .6, 1.2), CRI, (.45, .26, .7), sub=1, torto=0)
        elif k % 3 == 1: cristal(.14, .028, (0, 0, -.29), (pi, 0, 0), CRI, (.4, .3, .75), bev=.003); torno([(.0, .02), (.03, .015), (.035, -.02), (0, -.02)], (0, 0, -.3), OUR, OU, lados=10)
        else: torno([(0, -.01), (.06, -.008), (.065, 0), (.06, .008), (0, .01)], (0, 0, -.36), OUR, OU, lados=18); R(pi / 2); pedra(.018, (0, -.012, -.36), (1, .6, 1), FER, (.5, .1, .1), sub=1, torto=0)
    return f
for i in range(11): grupo(amuleto(i), (-1.75 + i * .35, -1.2, 2.41 - .03 * (i % 2)))
def idolo():
    torno([(0, 0), (.09, 0), (.09, .03), (.07, .04), (.05, .06), (.075, .12), (.07, .2), (.035, .24), (.03, .26), (.05, .3), (.045, .36), (.02, .4), (0, .41)], (0, 0, 0), OUR, OU, lados=18)
    for s in (-1, 1): corda([(s * .06, 0, .2), (s * .12, -.03, .16), (s * .06, -.07, .13)], .016, OUR, OU, 6)
    anel(.09, .007, (0, .02, .34), OUR, OU, rot=(pi / 2, 0, 0), n=20, l=5)
grupo(idolo, (-1.6, -.8, 1.085), (0, 0, 0), 1.15); grupo(idolo, (1.0, .96, 2.025), (0, 0, 0), .8); grupo(idolo, (-1.2, .96, 1.405), (0, 0, .3), .8)
def vela(h):
    def f(): torno([(0, 0), (.06, 0), (.065, .015), (.03, .02), (.03, .02 + h), (.022, .01 + h), (0, .01 + h)], (0, 0, 0), PAC, (.9, .84, .68), lados=12); pedra(.013, (0, 0, h + .05), (1, 1, 2.4), FOG, (1, .8, .4), sub=1, torto=0)
    return f
for x, y, z, h in ((-1.95, -.6, 1.085, .16), (-1.9, -.95, 1.085, .1), (-1.25, -.55, 1.085, .13), (1.95, -.6, 1.085, .15), (.1, .97, 1.405, .12), (-1.7, .97, 2.025, .14), (1.7, .97, 1.405, .1)): grupo(vela(h), (x, y, z))
def bau():
    caixa((.5, .32, .2), (0, 0, .1), MAD, M3, bev=.012, var=.4); caixa((.44, .26, .02), (0, 0, .2), OUR, OU)
    for s in (-1, 0, 1): caixa((.04, .34, .22), (s * .22, 0, .1), OUR, OU, bev=.006)
    n = 7
    for k in range(n): a = pi * (k + .5) / n; caixa((.5, .08, .02), (0, .2 + seno(a) * .1, .28 - cos(a) * .16), MAD, M3 if k % 2 else M1, rot=(a - pi / 2 + pi / 2, 0, 0), bev=.004)
    for k in range(34): a = k * 2.4; r = .035 * math.sqrt(k); torno([(0, -.004), (.026, -.004), (.026, .004), (0, .004)], (cos(a) * r, seno(a) * r * .6, .23 + .03 * (1 - r * 4)), OUR, OU, lados=10); R(.5 * cos(k), .5 * seno(k * 1.7))
grupo(bau, (-.6, -.82, 1.085), (0, 0, .12))
for i, (h, x) in enumerate(((.3, .15), (.22, .3), (.36, .5), (.2, .66))): cristal(h, .055, (x, -.75 - .06 * (i % 2), 1.11), (.1 * (i % 2), .1 * (i - 1.5), 0), CRI, (.42, .24, .68), bev=.004)
caixa((.8, .34, .04), (.4, -.78, 1.1), MAD, M3, bev=.012)
torno([(0, .05), (.05, .02), (.06, 0), (.08, 0), (.06, .04), (.1, .1), (.12, .14), (.1, .14), (.08, .1), (0, .08)], (1.1, -.8, 1.085), OUR, (.6, .4, .16), lados=18)
def livro(c): return lambda: (caixa((.2, .28, .05), (0, 0, .03), PAC, (.82, .74, .56), bev=.003), caixa((.215, .3, .012), (0, 0, .0), COU, c, bev=.004), caixa((.215, .3, .012), (0, 0, .06), COU, c, bev=.004), caixa((.012, .3, .07), (-.105, 0, .03), COU, c, bev=.004), caixa((.06, .06, .004), (0, 0, .068), OUR, OU))
for i, c in enumerate(((.38, .1, .1), (.12, .2, .32), (.22, .12, .3))): grupo(livro(c), (1.55, -.85, 1.095 + i * .072), (0, 0, .2 - .25 * i))
for i in range(6): grupo(livro([(.38, .1, .1), (.12, .2, .32), (.3, .22, .1)][i % 3]), (.55 + i * .085, .98, 1.55), (0, pi / 2, 0))
def caveira(): pedra(.09, (0, 0, .1), (1, 1.15, 1), PAC, (.82, .74, .58), sub=2, torto=.05); caixa((.1, .09, .06), (0, -.055, .03), PAC, (.78, .7, .54), bev=.012); [pedra(.024, (s * .036, -.092, .09), (1, .6, 1.1), FER, (.05, .04, .04), sub=1, torto=0) for s in (-1, 1)]
grupo(caveira, (-.55, .95, 2.025), (0, 0, .2)); grupo(caveira, (1.6, .95, 2.025), (0, 0, -.3))
for i, h in enumerate((.26, .34, .2)): cristal(h, .06, (-.15 + i * .13, .97, 2.03), (0, .12 * (i - 1), 0), CRI, (.42, .24, .68), bev=.004)
junta('relics')

print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='MATERIAL', export_draco_mesh_compression_enable=False)
if FOTO:
    O = bpy.data.objects; b = O['Barraca']
    for i, n in enumerate(('swords', 'shields', 'armor', 'potions', 'bows', 'relics')):
        c = b.copy(); bpy.context.collection.objects.link(c); p = ((i % 3 - 1) * 7, 0, -(i // 3) * 4.6); c.location = p; O[n].location = p
    b.hide_render = True; s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 21; o = O.new('c', c); o.location = (0, -14, 1.0); o.rotation_euler = (1.5, 0, 0); s.collection.objects.link(o); s.camera = o
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'VERTEX'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = False
    s.render.resolution_x, s.render.resolution_y = 1900, 860; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
