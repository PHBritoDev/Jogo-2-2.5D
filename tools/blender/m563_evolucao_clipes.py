"""Mod 563 (H2/H3) - animacoes proprias da forma final, no esqueleto do heroi.
Cada pose diz onde estao quadril, tronco, cabeca, maos e pes; as juntas saem por dobra de dois ossos (joelho e cotovelo nunca quebram).
O quadril comeca o movimento, o tronco vem depois, cabeca e maos por ultimo: e' isso que tira a cara de boneco.
Uso: blender -b --factory-startup -P tools/blender/m563_evolucao_clipes.py -- rig.blend saida.glb"""
import bpy, sys, math, os
from mathutils import Matrix, Vector, Quaternion, Euler, noise
A = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.open_mainfile(filepath=os.path.abspath(A[0])); FPS = 30
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; B = arm.data.bones; S = bpy.context.scene; S.render.fps = FPS
R = {b.name: b.matrix_local.copy() for b in B}; H = {b.name: b.head_local.copy() for b in B}; rad = math.radians
FR, LADO, CIMA = Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1))
def giro(p=0, y=0, r=0):
    """p > 0 inclina para a frente, y > 0 vira para a esquerda dele, r > 0 tomba para a esquerda dele."""
    return Matrix.Rotation(rad(y), 3, 'Z') @ Matrix.Rotation(rad(p), 3, 'X') @ Matrix.Rotation(rad(r), 3, 'Y')
def quadro(d, n):
    d = d.normalized(); n = (n - d * n.dot(d)).normalized(); return Matrix((d, n, d.cross(n))).transposed()
DED = {}
for q in ('Left', 'Right'):
    k = [f for f in B.keys() if f.startswith(q) and any(x in f for x in ('Index', 'Middle', 'Ring', 'Little', 'Thumb')) and not f.endswith('End')]; DED[q] = k
def eixoDedo(q):
    a = [n for n in DED[q] if 'IndexProximal' in n]; b = [n for n in DED[q] if 'LittleProximal' in n]
    return (H[b[0]] - H[a[0]]).normalized() if a and b else LADO
PADRAO = dict(h=(0, 0, 0), hr=(0, 0, 0), t=(0, 0, 0), c=(0, 0, 0), ml=(.42, -.06, .93), mr=(-.42, -.06, .93), el=(.5, .8, 0), er=(-.5, .8, 0), pl=(.10, .03, 0), pr=(-.10, .03, 0), fl=(0, 8, 0), fr=(0, -8, 0), jl=(.08, -1, 0), jr=(-.08, -1, 0), dl=.35, dr=.35, wl=(0, 0), wr=(0, 0), ol=0, or_=0)
ATRASO = dict(h=0, hr=0, t=.05, c=.11, ml=.07, mr=.07, el=.05, er=.05, wl=.13, wr=.13, dl=.1, dr=.1, ol=.04, or_=.04)
def curva(K, t):
    """Curva que passa pelas poses sem passar do ponto (tangente limitada) e segura onde a pose se repete."""
    if t <= K[0][0]: return K[0][1]
    if t >= K[-1][0]: return K[-1][1]
    i = next(i for i in range(len(K) - 1) if K[i + 1][0] > t); (t0, a), (t1, b) = K[i], K[i + 1]; h = t1 - t0; u = (t - t0) / h
    def tan(j, k):
        if j <= 0 or j >= len(K) - 1: return 0
        l, r = (K[j][1][k] - K[j - 1][1][k]) / (K[j][0] - K[j - 1][0]), (K[j + 1][1][k] - K[j][1][k]) / (K[j + 1][0] - K[j][0]); return 0 if l * r <= 0 else 2 * l * r / (l + r)
    o = []
    for k in range(len(a)):
        m0, m1 = tan(i, k) * h, tan(i + 1, k) * h; u2, u3 = u * u, u * u * u; o.append((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1)
    return tuple(o)
def dobra(a, alvo, l1, l2, polo):
    d = alvo - a; L = max(abs(l1 - l2) + .002, min(d.length, (l1 + l2) * .9985)); u = d.normalized(); p = (polo - u * polo.dot(u)).normalized(); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); return a + u * x + p * math.sqrt(max(0, l1 * l1 - x * x)), a + u * L
def posa(P, treme, t):
    W = {}  # nome -> matriz no espaco do esqueleto
    D = {}; n = lambda k, f: noise.noise(Vector((t * f, k * 7.3, 1.7)))
    dh = Vector(P['h']); hr = giro(*P['hr']); D['Hips'] = hr; hp = H['Hips'] + Vector((dh.x, dh.y, dh.z)) + Vector((n(1, 9), n(2, 9), n(3, 9))) * .006 * treme
    tp = [P['t'][i] + (n(4 + i, 8) * 3.2 * treme) for i in range(3)]; W['Hips'] = Matrix.Translation(hp) @ (hr @ R['Hips'].to_3x3()).to_4x4(); pos = {'Hips': hp}
    ant, da = 'Hips', hr
    for b, f in (('Spine', .28), ('Chest', .36), ('UpperChest', .36)):
        d = da @ giro(tp[0] * f, tp[1] * f, tp[2] * f); pos[b] = pos[ant] + da @ (H[b] - H[ant]); D[b] = d; ant, da = b, d
    cp = [P['c'][i] + n(8 + i, 7) * 4 * treme for i in range(3)]
    for b, f in (('Neck', .4), ('Head', .6)):
        d = da @ giro(cp[0] * f, cp[1] * f, cp[2] * f); pos[b] = pos[ant] + da @ (H[b] - H[ant]); D[b] = d; ant, da = b, d
    U = D['UpperChest']
    for q, s, m, e, w, o, dd in (('Left', 1, 'ml', 'el', 'wl', 'ol', 'dl'), ('Right', -1, 'mr', 'er', 'wr', 'or_', 'dr')):
        sh, ua, la, ha = q + 'Shoulder', q + 'UpperArm', q + 'LowerArm', q + 'Hand'; pos[sh] = pos['UpperChest'] + U @ (H[sh] - H['UpperChest'])
        alvo = Vector(P[m]) + Vector((n(20 + s, 10), n(23 + s, 10), n(26 + s, 10))) * .02 * treme; v = (alvo - pos[sh]); sobe = max(-6, min(26, math.degrees(math.asin(max(-1, min(1, v.normalized().z)))) * .42 + 8 + P[o])); D[sh] = U @ Matrix.Rotation(-rad(sobe) * s, 3, 'Y'); pos[ua] = pos[sh] + D[sh] @ (H[ua] - H[sh])
        l1, l2 = (H[la] - H[ua]).length, (H[ha] - H[la]).length; c, f = dobra(pos[ua], alvo, l1, l2, Vector(P[e])); pos[la], pos[ha] = c, f
        nr = (H[la] - H[ua]).cross(H[ha] - H[la]); nw = (c - pos[ua]).cross(f - c)
        D[ua] = quadro(c - pos[ua], nw) @ quadro(H[la] - H[ua], nr).transposed(); D[la] = quadro(f - c, nw) @ quadro(H[ha] - H[la], nr).transposed(); ax = eixoDedo(q)
        fd = (H[ha] - H[la]).normalized(); D[ha] = D[la] @ Matrix.Rotation(rad(P[w][0]) * s, 3, ax) @ Matrix.Rotation(rad(P[w][1]) * s, 3, fd)
        for k in DED[q]:
            pai = B[k].parent.name; a = D[pai] if pai in D else D[ha]; pp = pos.get(pai, pos[ha]); pos[k] = pp + a @ (H[k] - H[pai]); g = P[dd]; D[k] = a @ (Matrix.Rotation(rad(72 * g) * SINAL[q], 3, ax) if 'Thumb' not in k else Matrix.Rotation(rad(24 * g) * SINAL[q], 3, ax))
    for q, s, pf, fo, j in (('Left', 1, 'pl', 'fl', 'jl'), ('Right', -1, 'pr', 'fr', 'jr')):
        ul, ll, ft, tt = q + 'UpperLeg', q + 'LowerLeg', q + 'Foot', q + 'Toes'; pos[ul] = pos['Hips'] + hr @ (H[ul] - H['Hips']); F = giro(P[fo][0], P[fo][1], P[fo][2]); base = Vector(P[pf]); torn = base + Vector((0, 0, H[ft].z))
        if P[fo][0] > 0:  # calcanhar sobe: gira na ponta do pe
            pt = F.copy(); bola = H[tt] - H[ft]; torn = base + Vector((0, 0, H[ft].z)) + giro(0, P[fo][1], 0) @ bola - F @ bola
        l1, l2 = (H[ll] - H[ul]).length, (H[ft] - H[ll]).length; c, f = dobra(pos[ul], torn, l1, l2, Vector(P[j])); pos[ll], pos[ft] = c, f; nr = (H[ll] - H[ul]).cross(H[ft] - H[ll]); nw = (c - pos[ul]).cross(f - c)
        D[ul] = quadro(c - pos[ul], nw) @ quadro(H[ll] - H[ul], nr).transposed(); D[ll] = quadro(f - c, nw) @ quadro(H[ft] - H[ll], nr).transposed(); D[ft] = F; pos[tt] = f + F @ (H[tt] - H[ft]); D[tt] = F @ giro(-max(0, P[fo][0]) * .9)
    return {k: Matrix.Translation(pos[k]) @ (D[k] @ R[k].to_3x3()).to_4x4() for k in D}
SINAL = {'Left': 1, 'Right': 1}
def grava(nome, K, dur, treme=lambda t: 0, ciclo=False):
    poses = []; base = dict(PADRAO)
    for t, p in K: base = {**base, **p}; poses.append((t, dict(base)))
    act = bpy.data.actions.new(nome); arm.animation_data_create(); arm.animation_data.action = act
    pb = arm.pose.bones
    for b in pb: b.rotation_mode = 'QUATERNION'; b.matrix_basis = Matrix()
    ordem = [b.name for b in B]; ant = {}
    for fr in range(int(round(dur * FPS)) + 1):
        t = fr / FPS; P = {}
        for k in PADRAO:
            tt = t - ATRASO.get(k, 0); esc = not isinstance(PADRAO[k], tuple); KK = [(a, (p[k],) if esc else p[k]) for a, p in poses]
            if ciclo: tt %= dur
            v = curva(KK, tt); P[k] = v[0] if esc else v
        W = posa(P, treme(t), t); M = {}
        for n in ordem:
            b = B[n]; pai = b.parent; loc = (R[pai.name].inverted() @ R[n]) if pai else R[n]
            if n in W:
                pm = M[pai.name] if pai else Matrix(); bas = (pm @ loc).inverted() @ W[n]; q = bas.to_quaternion()
                if n in ant and ant[n].dot(q) < 0: q.negate()
                ant[n] = q; x = pb[n]; x.rotation_quaternion = q; x.keyframe_insert('rotation_quaternion', frame=fr)
                if n == 'Hips': x.location = bas.to_translation(); x.keyframe_insert('location', frame=fr)
                M[n] = pm @ loc @ (Matrix.Translation(bas.to_translation()) if n == 'Hips' else Matrix()) @ q.to_matrix().to_4x4()
            else: M[n] = (M[pai.name] if pai else Matrix()) @ loc
    act.use_fake_user = True; tr = arm.animation_data.nla_tracks.new(); tr.name = nome; st = tr.strips.new(nome, 0, act); arm.animation_data.action = None; tr.mute = True; return act

# ================= A EVOLUCAO (13,4 s): quatro correntes seguram o heroi; ele arrebenta uma por vez e o corpo novo sai de cada uma
E = [
 (0, dict(ml=(.36, -.08, .90), mr=(-.36, -.08, .90), pl=(.11, -.04, 0), pr=(-.12, .10, 0), fr=(0, -24, 0), dl=.35, dr=.35)),
 (.35, dict(h=(0, -.02, -.02), t=(4, 0, 0), c=(18, 0, 0))),
 (.62, dict(h=(0, .05, -.05), hr=(-6, 0, 0), t=(-16, 0, 0), c=(-14, 0, 0), ml=(.62, .10, 1.06), mr=(-.62, .10, 1.06), dl=.05, dr=.05, el=(.2, .6, -.6), er=(-.2, .6, -.6))),
 (1.05, dict(h=(0, -.02, -.30), hr=(16, 0, 0), t=(26, 0, 0), c=(26, 0, 0), ml=(.60, .02, .66), mr=(-.60, .02, .66), pl=(.13, -.24, 0), pr=(-.12, .30, .02), fr=(38, -10, 0), dl=.9, dr=.9)),
 (1.35, dict(h=(0, .02, -.475), hr=(20, 0, 0), t=(34, 0, 0), c=(34, 0, 0), ml=(.58, .02, .46), mr=(-.58, .02, .46), pr=(-.12, .36, .02), fr=(62, -8, 0), jr=(-.05, -1, -.5))),
 (2.05, dict(h=(0, .02, -.465), t=(28, 6, 3), c=(22, -6, 0), ml=(.55, -.02, .52), mr=(-.57, .04, .47))),
 (2.55, dict(h=(0, .03, -.48), hr=(22, 0, 0), t=(36, -8, -4), c=(36, 4, 0), ml=(.59, .06, .47), mr=(-.54, -.02, .53))),
 # 1: o braco esquerdo arrebenta
 (2.95, dict(h=(.01, 0, -.46), t=(30, -20, 0), c=(20, 14, 0), ml=(.54, .20, .55), el=(.3, 1, .3))),
 (3.15, dict(h=(0, -.02, -.43), hr=(12, 0, 0), t=(4, 24, 4), c=(-8, 4, 0), ml=(.30, -.48, 1.12), el=(1, .1, -.5), mr=(-.58, .08, .52))),
 (3.55, dict(h=(0, .0, -.45), hr=(16, 0, 0), t=(16, 12, 2), c=(12, -8, 0), ml=(.36, -.36, .86), wl=(10, 0))),
 # 2: o direito
 (3.90, dict(h=(-.01, .01, -.455), t=(24, 26, 0), c=(16, -22, 0), mr=(-.54, .22, .56), er=(-.3, 1, .3), ml=(.40, -.28, .78))),
 (4.10, dict(h=(0, -.03, -.41), hr=(10, 0, 0), t=(0, -26, -4), c=(-10, -2, 0), mr=(-.28, -.50, 1.14), er=(-1, .1, -.5), ml=(.46, -.10, .74))),
 (4.55, dict(h=(0, -.03, -.44), hr=(18, 0, 0), t=(26, -4, 0), c=(26, 0, 0), mr=(-.30, -.34, .70), ml=(.30, -.34, .72), dl=.95, dr=.95, el=(1, .3, 0), er=(-1, .3, 0))),
 # 3: levanta de uma vez, arrebentando a da perna
 (4.95, dict(h=(0, -.10, -.36), hr=(30, 0, 0), t=(30, 0, 0), c=(10, 0, 0), ml=(.38, .16, .74), mr=(-.38, .16, .74))),
 (5.30, dict(h=(0, -.10, -.10), hr=(8, 0, 0), t=(-4, 0, 0), c=(-14, 0, 0), pr=(-.17, .04, 0), fr=(6, -18, 0), pl=(.15, -.20, 0), ml=(.60, .06, .92), mr=(-.60, .06, .92), jr=(-.1, -1, 0))),
 (5.65, dict(h=(0, -.03, -.035), hr=(-8, 0, 0), t=(-24, 0, 0), c=(-32, 0, 0), pr=(-.17, .07, 0), fr=(0, -20, 0), ml=(.68, .02, 1.12), mr=(-.68, .02, 1.12), dl=.12, dr=.12, wl=(-14, 0), wr=(-14, 0), el=(.1, .7, -.7), er=(-.1, .7, -.7))),
 (6.30, dict(h=(0, -.02, -.03), hr=(-7, 0, 0), t=(-21, 3, 0), c=(-30, 0, 0), ml=(.66, -.02, 1.20), mr=(-.66, -.02, 1.20))),
 (7.10, dict(h=(0, -.03, -.03), hr=(-6, 0, 0), t=(-18, -2, 0), c=(-27, 0, 0), ml=(.64, -.04, 1.13), mr=(-.64, -.04, 1.13))),
 # a cabeca desce devagar e os olhos abrem
 (8.00, dict(h=(0, -.04, -.04), hr=(0, 0, 0), t=(0, 0, 0), c=(16, 0, 0), ml=(.46, -.10, .92), mr=(-.46, -.10, .92), dl=.4, dr=.4, wl=(0, 0), wr=(0, 0), el=(.6, .7, 0), er=(-.6, .7, 0))),
 (8.80, dict(c=(20, 0, 0), t=(3, 0, 0))),
 (9.25, dict(c=(-2, 0, 0), t=(1, 0, 0), h=(0, -.04, -.035))),
 (9.90, dict(c=(-3, 0, 0))),
 # 4: enrola a ultima corrente na mao, gira o corpo e arranca
 (10.35, dict(h=(-.03, -.02, -.12), hr=(8, -16, 0), t=(16, -22, -4), c=(6, 26, 0), mr=(-.34, -.38, .72), er=(-1, .2, 0), dr=.2, ml=(.34, .10, .98), dl=.8, pl=(.19, -.22, 0), pr=(-.19, .20, 0), fr=(0, -34, 0), fl=(0, 14, 0))),
 (10.62, dict(h=(-.04, -.05, -.17), hr=(12, -20, 0), t=(22, -28, -5), c=(4, 34, 0), mr=(-.26, -.46, .62), dr=1)),
 (10.90, dict(h=(.02, .02, -.08), hr=(-2, 14, 0), t=(-12, 30, 4), c=(-6, -30, 0), mr=(-.62, .14, 1.52), er=(-.6, .3, -.7), ml=(.44, .16, .80), wr=(0, 0))),
 (11.05, dict(h=(.02, .03, -.05), hr=(-4, 18, 0), t=(-17, 32, 4), c=(-4, -36, 0), mr=(-.54, .22, 1.62))),
 (11.42, dict(h=(.02, .02, -.06), t=(-15, 30, 4), mr=(-.54, .20, 1.61))),
 # corta para baixo e fica de pe, dono da propria forca
 (11.66, dict(h=(.0, -.09, -.20), hr=(12, -10, 0), t=(20, -28, 0), c=(-6, 24, 0), mr=(-.22, -.50, .86), er=(-1, .1, 0), ml=(.50, .20, .94))),
 (11.90, dict(h=(.0, -.08, -.19), hr=(10, -16, 0), t=(17, -30, 0), c=(-8, 36, 0), mr=(-.56, -.02, .62), er=(-.6, .8, 0), ml=(.52, .14, .90))),
 (12.60, dict(h=(.0, -.04, -.075), hr=(3, -10, 0), t=(3, -10, 0), c=(-3, 18, 0), mr=(-.47, -.04, .82), ml=(.44, -.02, .88), dl=.55)),
 (13.40, dict(h=(.0, -.04, -.07), hr=(2, -9, 0), t=(1, -9, 0), c=(-3, 17, 0), mr=(-.46, -.05, .83), ml=(.43, -.03, .89))),
]
def tr(t):
    f = lambda a, b, k: k * max(0, min(1, (t - a) / .2)) * max(0, min(1, (b - t) / .2)); return max(f(1.2, 3.0, 1), f(3.4, 4.05, 1.1), f(4.4, 5.1, 1.2), f(5.6, 7.3, .55), f(10.4, 10.8, 1.1))
grava('FF_Evolucao', E, 13.4, tr)
# ================= parado: largo, pesado, respirando pelo peito; o peso troca de perna no meio
P0 = dict(h=(0, -.04, -.07), hr=(2, -9, 0), t=(1, -9, 0), c=(-3, 17, 0), mr=(-.46, -.05, .83), ml=(.43, -.03, .89), er=(-.6, .8, 0), el=(.6, .7, 0), dl=.55, dr=1, pl=(.19, -.22, 0), pr=(-.19, .20, 0), fr=(0, -34, 0), fl=(0, 14, 0))
grava('FF_Parado', [(0, P0), (1.1, dict(h=(.004, -.042, -.080), t=(-2.5, -9.5, 0), c=(-2, 16, 0), mr=(-.475, -.045, .845), ml=(.445, -.03, .905))), (2.3, dict(h=(.012, -.036, -.074), hr=(2.5, -8, 1), t=(2.4, -8.5, -1), c=(-3.5, 14, 0), mr=(-.455, -.052, .826), ml=(.428, -.035, .884))), (3.4, dict(h=(.006, -.040, -.081), t=(-2, -9.5, 0), c=(-2, 18, 0), mr=(-.472, -.046, .843), ml=(.442, -.03, .903))), (4.6, P0)], 4.6, lambda t: 0)
print('CLIPES', [a.name for a in bpy.data.actions])
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(A[1]).replace('.glb', '.blend'))
for o in list(bpy.data.objects):
    if o.type == 'MESH': bpy.data.objects.remove(o)
for t in arm.animation_data.nla_tracks: t.mute = False
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.export_scene.gltf(filepath=os.path.abspath(A[1]), export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_optimize_animation_size=True, export_yup=True)
print('PRONTO', os.path.getsize(os.path.abspath(A[1])))
