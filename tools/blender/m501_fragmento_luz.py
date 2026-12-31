# Mod 501 — Fragmento da Luz: uma joia de oito faces, em forma de chama, quebrada em três lascas (F1, F2, F3) que se encaixam.
# As três têm a mesma origem: juntas na posição zero, formam a joia inteira. Aro = o engaste de ouro partido que cada lasca leva.
# Uso: blender -b --python m501_fragmento_luz.py -- <saída.glb> [foto.png]
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, noise
args = sys.argv[sys.argv.index('--') + 1:]; OUT = args[0]; FOTO = args[1] if len(args) > 1 else None
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n, cor, rough, metal, emit=None, forca=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = forca
    return m
LUZ = mat('Luz', (1, .86, .55), .08, .0, (1, .72, .30), .55); MIOLO = mat('Miolo', (1, .97, .88), .3, 0, (1, .93, .74), 3.2); OURO = mat('Ouro', (.86, .58, .22), .26, 1)
# joia: anéis lapidados, girados meio passo para as facetas alternarem
def joia(k=1.0):
    bm = bmesh.new(); N = 8; A = [(-1.0, .0), (-.62, .26), (-.18, .47), (.12, .50), (.42, .36), (.86, .15), (1.32, .0)]; R = []
    for j, (z, r) in enumerate(A):
        if r == 0: R.append([bm.verts.new((.05 * k if z > 0 else 0, 0, z * k))]); continue
        R.append([bm.verts.new((math.cos((i + .5 * (j % 2)) / N * math.tau) * r * k * 1.06, math.sin((i + .5 * (j % 2)) / N * math.tau) * r * k * .72, z * k)) for i in range(N)])
    for j in range(len(R) - 1):
        a, b = R[j], R[j + 1]
        for i in range(N):
            i2 = (i + 1) % N
            if len(a) == 1: bm.faces.new((a[0], b[i2], b[i]))
            elif len(b) == 1: bm.faces.new((a[i], a[i2], b[0]))
            elif j % 2 == 0: bm.faces.new((a[i], a[i2], b[i])); bm.faces.new((a[i2], b[i2], b[i]))
            else: bm.faces.new((a[i], b[i2], b[i])); bm.faces.new((a[i], a[i2], b[i2]))
    bm.normal_update(); return bm
def corta(bm, planos, miolo=None):
    for co, no in planos:
        g = bm.verts[:] + bm.edges[:] + bm.faces[:]; r = bmesh.ops.bisect_plane(bm, geom=g, plane_co=co, plane_no=no, clear_outer=True)
        e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        if e:
            f = bmesh.ops.holes_fill(bm, edges=e)['faces']
            for q in f: q.material_index = 1
            # a quebra não é lisa: pontos no meio, empurrados
            s = bmesh.ops.triangulate(bm, faces=f)['faces']; q = bmesh.ops.subdivide_edges(bm, edges=list({x for t in s for x in t.edges if all(l in s for l in x.link_faces)}), cuts=2, use_grid_fill=True)
            for v in {v for x in q['geom_inner'] if isinstance(x, bmesh.types.BMVert) for v in (x,)}: v.co += Vector(no) * (.035 * noise.noise(v.co * 7) - .012)
    return bm
C = Vector((.02, 0, .08)); d = lambda a, t=0: Vector((math.cos(a), t, math.sin(a))).normalized()
# três cortes que saem do meio, a 120 graus: cada lasca fica entre dois deles
L = [math.radians(x) for x in (100, 215, 335)]; objs = []
for n in range(3):
    a, b = L[n], L[(n + 1) % 3]; na = Vector((math.sin(a), .10, -math.cos(a))); nb = Vector((-math.sin(b), .08, math.cos(b)))
    bm = corta(joia(), [(C, na), (C, nb)]); me = bpy.data.meshes.new('F%d' % (n + 1)); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('F%d' % (n + 1), me); bpy.context.collection.objects.link(o)
    me.materials.append(LUZ); me.materials.append(MIOLO); bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = .012; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = .35; bpy.ops.object.modifier_apply(modifier='b')
    # engaste de ouro: trecho do aro fino nas pontas
    vs, fs = [], []; P = 40; q0, q1 = a + .10, (b if b > a else b + math.tau) - .10
    for i in range(P + 1):
        t = q0 + (q1 - q0) * i / P; fim = math.sin(i / P * math.pi) ** .7; r = .006 + .044 * fim
        c = Vector((math.cos(t) * .70, 0, math.sin(t) * 1.20 + .14)); u = Vector((math.cos(t), 0, math.sin(t))).normalized(); w = Vector((0, 1, 0))
        for k in range(12): vs.append(c + (u * math.cos(k / 12 * math.tau) * r * 1.7 + w * math.sin(k / 12 * math.tau) * r))
    for i in range(P):
        for k in range(12): fs.append((i * 12 + k, i * 12 + (k + 1) % 12, (i + 1) * 12 + (k + 1) % 12, (i + 1) * 12 + k))
    fs += [tuple(reversed(range(12))), tuple(range(P * 12, P * 12 + 12))]
    g = bpy.data.meshes.new('aro'); g.from_pydata(vs, [], fs); g.materials.append(OURO); G = bpy.data.objects.new('aro', g); bpy.context.collection.objects.link(G); gs = [G]
    for q in g.polygons: q.use_smooth = True
    bpy.ops.object.select_all(action='DESELECT')
    for x in gs + [o]: x.select_set(True)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); objs.append(o)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True)
print('TRI', sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons))
if FOTO:
    for i, o in enumerate(objs):
        c = o.copy(); c.data = o.data; bpy.context.collection.objects.link(c); c.location = (2.6, 0, 0); c.location += Vector((math.cos((L[i] + 1)) * .5, 0, math.sin(L[i] + 1) * .5))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .06, .11, 1)
    for p, e, col in (((-3, -4, 4), 500, (1, .9, .75)), ((5, -3, 1), 260, (.6, .7, 1)), ((1, 4, 3), 500, (1, .7, .4))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = 2; l.color = col; x = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(x); x.location = p; x.rotation_euler = (Vector((1.2, 0, 0)) - x.location).to_track_quat('-Z', 'Y').to_euler()
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); cam.location = (1.3, -8.2, .9); cam.rotation_euler = (Vector((1.3, 0, .15)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); s = bpy.context.scene; s.camera = cam
    s.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'; s.render.resolution_x, s.render.resolution_y = 700, 392; s.render.filepath = FOTO; bpy.ops.render.render(write_still=True)
