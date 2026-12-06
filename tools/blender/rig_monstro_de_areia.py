import bpy, bmesh, math, sys, heapq
from mathutils import Vector, kdtree
OUT = sys.argv[-1]
JS = float(sys.argv[-2])  # sinal do fechamento da mandíbula
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=r"C:/Users/Paulo henrique/Downloads/MonstroDeAreia.glb")
ob = [o for o in bpy.data.objects if o.type == 'MESH'][0]
bpy.context.view_layer.objects.active = ob
for o in bpy.data.objects: o.select_set(o == ob)
ob.parent = None
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects):
    if o != ob: bpy.data.objects.remove(o)
me = ob.data
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
V = [v.co.copy() for v in bm.verts]; n = len(V)
adj = [[] for _ in range(n)]
for e in bm.edges:
    a, b = e.verts[0].index, e.verts[1].index; l = (V[a] - V[b]).length; adj[a].append((b, l)); adj[b].append((a, l))
kd = kdtree.KDTree(n)
for i, c in enumerate(V): kd.insert(c, i)
kd.balance()
for i, c in enumerate(V):
    for (co, j, d) in kd.find_range(c, 0.012):
        if j != i: adj[i].append((j, d + 1e-4))
start = max(range(n), key=lambda i: V[i].z)
dist = [math.inf] * n; dist[start] = 0; pq = [(0, start)]
while pq:
    d, i = heapq.heappop(pq)
    if d > dist[i]: continue
    for j, l in adj[i]:
        nd = d + l
        if nd < dist[j]: dist[j] = nd; heapq.heappush(pq, (nd, j))
reached = [i for i in range(n) if dist[i] < math.inf]
kr = kdtree.KDTree(len(reached))
for k, i in enumerate(reached): kr.insert(V[i], k)
kr.balance()
for i in range(n):
    if dist[i] == math.inf: co, k, _ = kr.find(V[i]); dist[i] = dist[reached[k]]
D = max(dist); N = 16
T = [(D - d) / D * N for d in dist]
cent = [Vector() for _ in range(N + 1)]; cnt = [0] * (N + 1)
for i in range(n):
    b = min(N, int(round(T[i]))); cent[b] += V[i]; cnt[b] += 1
cent = [c / max(1, k) for c, k in zip(cent, cnt)]
# boca: frente da cabeça (menor y)
HEAD = [i for i in range(n) if T[i] >= 11.0]
yb = max(V[i].y for i in HEAD); yf = min(V[i].y for i in HEAD)
FR = [i for i in HEAD if V[i].y < yf + 0.07]
zc = sum(V[i].z for i in FR) / len(FR); xc = sum(V[i].x for i in FR) / len(FR)
print('MOUTH', round(xc, 3), round(yf, 3), round(yb, 3), round(zc, 3), round(min(V[i].z for i in FR), 3), round(max(V[i].z for i in FR), 3), len(FR))
arm = bpy.data.armatures.new('VermeRig'); ao = bpy.data.objects.new('VermeRig', arm); bpy.context.scene.collection.objects.link(ao)
bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
bones = []
for k in range(N):
    b = arm.edit_bones.new('b%02d' % k); b.head = cent[k]; b.tail = cent[k + 1]
    if (b.tail - b.head).length < 1e-3: b.tail = b.head + Vector((0, 0, .02))
    b.align_roll(Vector((1, 0, 0)))
    if bones: b.parent = bones[-1]; b.use_connect = True
    bones.append(b)
hy = yb - 0.04
for nm, dz in (('jawU', .02), ('jawL', -.02)):
    j = arm.edit_bones.new(nm); j.head = Vector((xc, hy, zc + dz)); j.tail = Vector((xc, yf, zc + dz)); j.align_roll(Vector((1, 0, 0))); j.parent = bones[-1]
mb = arm.edit_bones.new('boca'); mb.head = Vector((xc, yf + 0.05, zc)); mb.tail = Vector((xc, yf - 0.01, zc)); mb.parent = bones[-1]
bpy.ops.object.mode_set(mode='OBJECT')
def sm(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
W = {}
for i in range(n):
    t = min(N - 1e-4, max(0, T[i])) - .5
    k0 = max(0, min(N - 1, math.floor(t))); k1 = min(N - 1, k0 + 1); f = max(0, min(1, t - k0))
    w = {('b%02d' % k0): 1.0} if k0 == k1 else {('b%02d' % k0): 1 - f, ('b%02d' % k1): f}
    W[i] = w
for i in HEAD:
    fh = sm(11.0, 12.6, T[i]) * sm(yb - 0.02, yb - 0.12, V[i].y)
    if fh <= 0: continue
    wu = sm(-1, 1, (V[i].z - zc) / 0.035)
    w = {k: v * (1 - fh) for k, v in W[i].items()}; w['jawU'] = fh * wu; w['jawL'] = fh * (1 - wu); W[i] = w
for k in range(N): ob.vertex_groups.new(name='b%02d' % k)
ob.vertex_groups.new(name='jawU'); ob.vertex_groups.new(name='jawL')
for i, w in W.items():
    for g, v in w.items():
        if v > 1e-4: ob.vertex_groups[g].add([i], v, 'REPLACE')
ob.parent = ao; m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = ao
ob.name = 'VermeDeAreia'
pb = ao.pose.bones
chain = [pb['b%02d' % k] for k in range(N)]
def make(name, frames, fn):
    act = bpy.data.actions.new(name); act.use_fake_user = True
    ao.animation_data_create(); ao.animation_data.action = act
    for f in range(frames + 1):
        for k, b in enumerate(chain):
            rx, rz = fn(f / frames, k / (N - 1), k)
            b.rotation_mode = 'XYZ'; b.rotation_euler = (rx, 0, rz); b.keyframe_insert('rotation_euler', frame=f)
tau = 2 * math.pi
make('nadar', 40, lambda p, u, k: (0.02 * math.sin(tau * p - k * .5), 0.16 * math.sin(tau * p - k * .75) * (.4 + .6 * u)))
make('parado', 60, lambda p, u, k: (0.035 * math.sin(tau * p - k * .4) * u, 0.05 * math.sin(tau * p - k * .5) * u))
def atk(p, u, k):
    h = max(0, (u - .45) / .55)
    if p < .35: a = -.16 * math.sin(p / .35 * math.pi / 2)
    elif p < .5: a = -.16 + .38 * ((p - .35) / .15)
    elif p < .7: a = .22 + .03 * math.sin((p - .5) * 80)
    else: a = .22 * (1 - (p - .7) / .3)
    return (a * h, .03 * math.sin(p * tau * 3) * h)
make('ataque', 36, atk)
make('rugido', 48, lambda p, u, k: (-.12 * math.sin(min(1, p * 2.5) * math.pi / 2) * (1 - max(0, p - .75) * 4) * max(0, u - .5) * 2, .05 * math.sin(p * tau * 9) * u))
def jaw(name, frames, fn):
    act = bpy.data.actions.new(name); act.use_fake_user = True; ao.animation_data.action = act
    for f in range(frames + 1):
        a = fn(f / frames)
        for nm, sg in (('jawU', 1), ('jawL', -1)):
            b = pb[nm]; b.rotation_mode = 'XYZ'; b.rotation_euler = (0, 0, sg * a * JS); b.keyframe_insert('rotation_euler', frame=f)
# morder: escancara e fecha de uma vez; depois mastiga
jaw('morder', 30, lambda p: (-.22 * math.sin(p / .3 * math.pi / 2) if p < .3 else (-.22 + .78 * min(1, (p - .3) / .08) if p < .5 else .56 + .05 * math.sin((p - .5) * 60))))
jaw('mastigar', 24, lambda p: .45 + .11 * math.sin(p * tau * 2))
ao.animation_data.action = None
for b in pb: b.rotation_euler = (0, 0, 0)
for img in bpy.data.images:
    if img.size[0] > 1024: img.scale(1024, 1024)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/VermeDeAreia.blend')
bpy.ops.export_scene.gltf(filepath=OUT + '/MonstroDeAreia.glb', export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_image_format='JPEG', export_jpeg_quality=86, export_apply=False)
print('OK', len(me.vertices))
