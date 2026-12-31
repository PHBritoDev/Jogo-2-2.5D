"""Mod 563 - a forma final do heroi: o modelo do Tripo (Smart Mesh) entra no MESMO esqueleto do Prota_otimizado_2K.
Todos os golpes do heroi servem sem adaptar nada. A malha e' pesada na pose dela e depois levada para a pose de repouso do heroi pelo
inverso da deformacao, osso a osso. A capa, a saia e a corrente ganham ossos proprios (Capa_*, Saia_*), que o jogo move com fisica.
Uso: blender -b --factory-startup -P tools/blender/m563_forma_final.py -- modelo.glb saida.glb"""
import bpy, bmesh, sys, math, os, json
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT = os.path.abspath(A[0]), os.path.abspath(A[1]); HERO = os.path.abspath('Prota_otimizado_2K.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=HERO, bone_heuristic='BLENDER')
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
for o in list(bpy.data.objects):
    if o is not arm: bpy.data.objects.remove(o)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
if arm.animation_data: arm.animation_data_clear()
for b in arm.pose.bones: b.matrix_basis = Matrix()
bpy.ops.import_scene.gltf(filepath=SRC); o = [x for x in bpy.data.objects if x.type == 'MESH'][0]
o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); o.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z'))
zs = [v.co.z for v in o.data.vertices]; s = 1.72 / (max(zs) - min(zs)); o.data.transform(Matrix.Translation((0, 0, -min(zs) * s)) @ Matrix.Scale(s, 4))
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.verts.ensure_lookup_table()
ilha = [-1] * len(bm.verts); I = []
for v in bm.verts:
    if ilha[v.index] >= 0: continue
    st = [v]; ilha[v.index] = len(I); L = []
    while st:
        a = st.pop(); L.append(a.index)
        for e in a.link_edges:
            b = e.other_vert(a)
            if ilha[b.index] < 0: ilha[b.index] = len(I); st.append(b)
    I.append(L)
ordem = sorted(range(len(I)), key=lambda k: -len(I[k])); CORPO, CAPA, SAIA, PERNA = ordem[:4]
viz = [[e.other_vert(v).index for e in v.link_edges] for v in bm.verts]; co = [v.co.copy() for v in bm.verts]
bm.to_mesh(o.data); bm.free(); N = len(co)

# ---- juntas medidas no modelo (frente = -Y, metros)
J = {'Hips': ((0, -.185, .985), (0, -.185, 1.07)), 'Spine': ((0, -.185, 1.07), (0, -.185, 1.19)), 'Chest': ((0, -.185, 1.19), (0, -.18, 1.31)), 'UpperChest': ((0, -.18, 1.31), (0, -.175, 1.395)),
     'Neck': ((0, -.175, 1.41), (0, -.185, 1.475)), 'Head': ((0, -.185, 1.475), (0, -.19, 1.60))}
for lado, q in (('Left', 1), ('Right', -1)):
    J[lado + 'Shoulder'] = ((q * .025, -.175, 1.375), (q * .165, -.17, 1.355)); J[lado + 'UpperArm'] = ((q * .165, -.17, 1.355), (q * .285, -.165, 1.145))
    J[lado + 'LowerArm'] = ((q * .285, -.165, 1.145), (q * .355, -.235, .985)); J[lado + 'Hand'] = ((q * .355, -.235, .985), (q * .368, -.262, .955))
    J[lado + 'UpperLeg'] = ((q * .085, -.185, .90), (q * .15, -.19, .50)); J[lado + 'LowerLeg'] = ((q * .15, -.19, .50), (q * .165, -.13, .125)); J[lado + 'Foot'] = ((q * .165, -.13, .125), (q * .205, -.28, .03))
J = {k: (Vector(a), Vector(b)) for k, (a, b) in J.items()}
R = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in arm.data.bones}
R['LeftLowerArm'] = (R['LeftLowerArm'][0], R['LeftHand'][0]); R['RightLowerArm'] = (R['RightLowerArm'][0], R['RightHand'][0])
def leva(k):
    """Matriz que leva o repouso do heroi para o corpo do modelo, neste osso."""
    (h, t), (H, T) = R[k], J[k]; d, D = t - h, T - H; q = d.rotation_difference(D).to_matrix().to_4x4(); u = d.normalized(); f = D.length / max(1e-6, d.length)
    if k in ('Hips', 'Spine', 'Chest', 'UpperChest', 'Neck', 'Head'): q = Matrix(); f = f if k != 'Head' else 1  # o tronco so' anda e estica: nao gira
    if k.endswith('Hand') or k.endswith('Foot') or k.endswith('Shoulder'): f = 1
    if k.endswith('Foot'): q = Matrix.Rotation(math.atan2(D.x, -D.y) - math.atan2(d.x, -d.y), 4, 'Z')
    eixo = Vector((0, 0, 1)) if k in ('Hips', 'Spine', 'Chest', 'UpperChest', 'Neck', 'Head') else u; S = Matrix.Scale(f, 4, eixo)
    return Matrix.Translation(H) @ q @ S @ Matrix.Translation(-h)
P = {k: leva(k) for k in J}

# ---- pesos
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
def cadeia(L, t):
    """L = [(osso, onde comeca)], t cresce ao longo; a dobra ocupa `m` para cada lado."""
    W = {}
    for i, (k, ini, m) in enumerate(L):
        a = 1 if i == 0 else suave(ini - m, ini + m, t); b = 1 if i == len(L) - 1 else 1 - suave(L[i + 1][1] - L[i + 1][2], L[i + 1][1] + L[i + 1][2], t); w = min(a, b)
        if w > 0: W[k] = W.get(k, 0) + w
    s = sum(W.values()) or 1; return {k: w / s for k, w in W.items()}
def tronco(p): return cadeia([('Hips', 0, 1), ('Spine', 1.07, .05), ('Chest', 1.19, .05), ('UpperChest', 1.31, .05), ('Neck', 1.425, .025), ('Head', 1.49, .025)], p.z)
def noTrecho(p, a, b): d = b - a; return (p - a).dot(d) / d.length_squared
def braco(p, q):
    S = 'Left' if q > 0 else 'Right'; e, c, m = J[S + 'UpperArm'][0], J[S + 'LowerArm'][0], J[S + 'Hand'][0]
    if p.z > c.z - .0: t = noTrecho(p, e, c) * .24
    else: t = .24 + max(0, noTrecho(p, c, m)) * .19
    t = min(noTrecho(p, e, c), 1) * .24 if noTrecho(p, e, c) < 1 else .24 + max(0, noTrecho(p, c, m)) * .19
    return cadeia([(S + 'UpperArm', 0, 1), (S + 'LowerArm', .24, .03), (S + 'Hand', .43, .018)], t)
def mistura(a, b, k): W = {x: w * (1 - k) for x, w in a.items()}; [W.__setitem__(x, W.get(x, 0) + w * k) for x, w in b.items()]; return W
PESO = [None] * N
for i in I[CORPO]:
    p = co[i]; q = 1 if p.x > 0 else -1; S = 'Left' if q > 0 else 'Right'; x = abs(p.x); T = tronco(p)
    # a divisa do braco: na axila ela e' estreita, no ombro e' larga
    lim = .165 if p.z > 1.30 else .165 + (1.30 - p.z) * .10; k = suave(lim - (.045 if p.z > 1.27 else .012), lim + (.045 if p.z > 1.27 else .012), x)
    W = mistura(T, braco(p, q), k)
    PESO[i] = W
# ombreira de espinhos: peca dura. Anda com o ombro e um terco do braco, por igual, senao os espinhos entortam
img = [n.image for n in o.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and 'Color' in n.image.name]
for i in I[CORPO]:
    p = co[i]; q = 1 if p.x > 0 else -1; S = 'Left' if q > 0 else 'Right'; x = abs(p.x)
    if x > .105 and p.z > 1.325 and (x > .17 or p.z > 1.37) and p.z - 1.325 > (.2 - x) * .55:
        PESO[i] = mistura(PESO[i], {S + 'Shoulder': .62, S + 'UpperArm': .38}, suave(.105, .15, x))
    elif x > .15 and p.z > 1.235:  # o pano rasgado embaixo dela acompanha metade
        PESO[i] = mistura(PESO[i], {S + 'Shoulder': .3, S + 'UpperArm': .7}, suave(1.235, 1.33, p.z) * suave(.15, .2, x))
for i in I[PERNA]:
    p = co[i]; q = 1 if p.x > 0 else -1; S = 'Left' if q > 0 else 'Right'; a, b, c = J[S + 'UpperLeg'][0], J[S + 'LowerLeg'][0], J[S + 'Foot'][0]
    L = cadeia([(S + 'UpperLeg', 0, 1), (S + 'LowerLeg', b.z * -1, .075), (S + 'Foot', -.125, .03)], -p.z); O = ('Right' if q > 0 else 'Left') + 'UpperLeg'
    k = suave(.79, .985, p.z); meio = .5 * (1 - suave(0, .07, abs(p.x))) * suave(.60, .80, p.z); L = mistura(L, {O: 1}, meio)
    PESO[i] = mistura(L, tronco(p) if p.z > 1 else {'Hips': 1}, k)

# ---- capa: 5 colunas de 5 ossos; saia: 8 colunas de 3
CAPAS = [-.32, -.16, 0, .16, .32]; NIV = [1.36, 1.10, .84, .60, .38, .17]
ptsCapa = [co[i] for i in I[CAPA] if co[i].z < 1.30 and co[i].y > -.12]
def noPano(u, z):  # u de -1 a 1 na largura da capa nessa altura
    B = [p for p in ptsCapa if abs(p.z - z) < .06] or ptsCapa; lx = max(abs(p.x) for p in B) * .86; x = u * lx; q = sorted(B, key=lambda p: (p.x - x) ** 2 + (p.z - z) ** 2)[:14]; return Vector((x, sum(p.y for p in q) / len(q), z))
C5 = [[noPano(c / .32 * .94, z) if j else Vector((c * .42, -.085, 1.36)) for j, z in enumerate(NIV)] for c in CAPAS]
SN = [1.0, .77, .53, .26]; ptsS = [co[i] for i in I[SAIA]]
import bisect
ANG = [math.radians(a) for a in (28, 62, 95, 135, 225, 265, 298, 332)]  # 0 = frente, cresce para a esquerda dele
def ang(p): return math.atan2(p.x, -(p.y + .2)) % (2 * math.pi)
dif = lambda a, b: abs((a - b + math.pi) % (2 * math.pi) - math.pi)
def naSaia(a, z):
    q = sorted(ptsS, key=lambda p: (dif(ang(p), a) * .25) ** 2 + (p.z - z) ** 2)[:10]; m = sum((p.copy() for p in q), Vector()) / len(q); return Vector((m.x, m.y, z))
S8 = [[naSaia(a, z) for z in SN] for a in ANG]
def pesaCadeias(p, colunas, prefixo, raiz, niveis, dist):
    """Mistura as duas colunas mais perto e os dois ossos mais perto na altura."""
    W = {}; D = sorted((dist(p, c), k) for k, c in enumerate(colunas))[:2]; a, b = D[0][0], D[1][0]; ka = b / max(1e-6, a + b); ka = suave(0, 1, ka); n = len(niveis) - 1
    for k, w in ((D[0][1], ka), (D[1][1], 1 - ka)):
        for x, y in cadeia([(raiz, 0, 1)] + [(prefixo + '%d_%d' % (k, j), -niveis[j], (niveis[j] - niveis[j + 1]) * .5) for j in range(n)], -p.z).items(): W[x] = W.get(x, 0) + y * w
    return W
def dCapa(p, c):
    j = min(range(len(c)), key=lambda j: abs(c[j].z - p.z)); return abs(p.x - c[j].x)
def dSaia(p, c): return dif(ang(p), ang(c[min(range(1, len(c)), key=lambda j: abs(c[j].z - p.z))]))
for i in I[CAPA]:
    p = co[i]
    cab = {'Head': 1}; peito = {'UpperChest': 1}
    if p.z > 1.30 and not (p.y > -.1 and p.z < 1.38): # capuz: a cabeca leva, a barra assenta no peito
        PESO[i] = mistura(peito, cab, suave(1.36, 1.52, p.z)); continue
    PESO[i] = pesaCadeias(p, C5, 'Capa_', 'UpperChest', NIV, dCapa)
for i in I[SAIA]:
    p = co[i]; PESO[i] = pesaCadeias(p, S8, 'Saia_', 'Hips', SN, dSaia)
for k in ordem[4:]:  # elos da corrente: cada um duro, com o osso da saia mais perto
    c = sum((co[i] for i in I[k]), Vector()) / len(I[k])
    for i in I[k]: PESO[i] = pesaCadeias(co[i] if len(I[k]) > 100 else c, S8, 'Saia_', 'Hips', SN, dSaia)
# alisa a passagem dentro de cada peca de pele (nao na ombreira nem na corrente)
liso = set(I[CORPO]) | set(I[PERNA])
for _ in range(3):
    novo = {}
    for i in liso:
        if abs(co[i].x) > .15 and co[i].z > 1.34 or co[i].z < .1: continue
        W = dict((k, w * .5) for k, w in PESO[i].items()); V = viz[i]
        for j in V:
            for k, w in PESO[j].items(): W[k] = W.get(k, 0) + w * .5 / len(V)
        novo[i] = W
    for i, W in novo.items(): PESO[i] = W
for i in range(N):
    L = sorted(PESO[i].items(), key=lambda q: -q[1])[:4]; s = sum(w for _, w in L); PESO[i] = {k: w / s for k, w in L if w / s > .004}

# ---- volta para o repouso do heroi. Capa e saia seguem o osso de onde nascem
PAI = {'Capa_': 'UpperChest', 'Saia_': 'Hips'}
# o pano so' anda junto com o ponto onde nasce (nao herda o esticado do tronco)
def soAnda(k, p): p = Vector(p); return Matrix.Translation(p - (P[k].inverted() @ p))
PANO = {'Capa_': soAnda('UpperChest', (0, -.085, 1.36)), 'Saia_': soAnda('Hips', (0, -.185, 1.0))}
def mat(k): return PANO[k[:5]] if k[:5] in PANO else P[k]
inv = []
for i, v in enumerate(o.data.vertices):
    M = Matrix([[0] * 4] * 4)
    for k, w in PESO[i].items(): M += mat(k) * (w / sum(PESO[i].values()))
    v.co = M.inverted() @ co[i]
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT'); E = arm.data.edit_bones
for pref, cols, pai in (('Capa_', C5, 'UpperChest'), ('Saia_', S8, 'Hips')):
    Mi = PANO[pref].inverted()
    for k, c in enumerate(cols):
        ant = E[pai]
        for j in range(len(c) - 1):
            b = E.new(pref + '%d_%d' % (k, j)); b.head = Mi @ c[j]; b.tail = Mi @ c[j + 1]; b.parent = ant; b.use_connect = False; ant = b
        if True:  # ponta: so' para o jogo saber o comprimento do ultimo osso
            b = E.new(pref + '%d_fim' % k); b.head = Mi @ c[-1]; b.tail = b.head + Vector((0, 0, -.03)); b.parent = ant
bpy.ops.object.mode_set(mode='OBJECT')
for b in arm.data.bones: o.vertex_groups.new(name=b.name)
G = {g.name: g for g in o.vertex_groups}
for i in range(N):
    for k, w in PESO[i].items(): G[k].add([i], w, 'REPLACE')
o.parent = arm; m = o.modifiers.new('Armature', 'ARMATURE'); m.object = arm
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth_by_angle(angle=math.radians(48))
o.name = o.data.name = 'FormaFinal'; o.data.materials[0].name = 'FormaFinal'
for im in bpy.data.images: print('IMG', im.name, im.size[:])
arm.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.splitext(OUT)[0] + '.blend')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_animations=False, export_skins=True, export_image_format='AUTO', export_all_influences=False, export_rest_position_armature=True)
print('PRONTO', N, 'pontos,', len(arm.data.bones), 'ossos')
