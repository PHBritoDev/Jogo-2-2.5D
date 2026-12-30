import bpy,bmesh,math,os,sys
import numpy as np
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
OUT=os.getcwd()
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='CriancaNpc-otimizado.glb')
corpo=[o for o in bpy.data.objects if o.name.startswith('output')][0]; arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for o in list(bpy.data.objects):
    if o not in (corpo,arm): bpy.data.objects.remove(o)
arm.data.pose_position='REST'; S=bpy.context.scene; S.gravity=(0,0,-9.81)
def ativa(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o
def copia(o,n):
    c=o.copy(); c.data=o.data.copy(); c.name=n; c.modifiers.clear(); c.parent=None; S.collection.objects.link(c); return c
def mod(o,t,**k):
    m=o.modifiers.new('m',t)
    for a,b in k.items(): setattr(m,a,b)
    ativa(o); bpy.ops.object.modifier_apply(modifier=m.name)
# corpo em grade regular, sem músculo marcado
base=copia(corpo,'base'); base.vertex_groups.clear(); base.data.materials.clear()
mod(base,'WELD',merge_threshold=.0006); mod(base,'REMESH',mode='VOXEL',voxel_size=.0125)
def liso(o,inf,it):
    mod(o,'SMOOTH',factor=.5,iterations=it); 
    me=o.data; ns=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,ns): v.co+=n*(inf(v.co) if callable(inf) else inf)
    mod(o,'SMOOTH',factor=.5,iterations=4)
def corta(o,fica):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not fica(v.co)],context='VERTS')
    # só a maior ilha
    vis=set(); melhor=[]
    for v in bm.verts:
        if v in vis: continue
        p=[v]; vis.add(v); ilha=[]
        while p:
            q=p.pop(); ilha.append(q)
            for e in q.link_edges:
                w=e.other_vert(q)
                if w not in vis: vis.add(w); p.append(w)
        melhor.append(ilha)
    melhor.sort(key=len,reverse=True); bm.to_mesh(o.data); r=[len(i) for i in melhor]; bm.free(); return r
def alisa_borda(o,n=6):
    bm=bmesh.new(); bm.from_mesh(o.data); B=[v for v in bm.verts if v.is_boundary]
    for _ in range(n):
        novo={v:sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary),Vector())/max(1,sum(e.is_boundary for e in v.link_edges)) for v in B}
        for v,c in novo.items(): v.co=v.co.lerp(c,.5)
    bm.to_mesh(o.data); bm.free()
UA=Vector((.194,.043,1.357)); CO=Vector((.36,.045,1.187)); PU=Vector((.531,-.004,1.03))
def braco(c):
    """0 no ombro, 1 no cotovelo, 2 no punho; 0 fora do braço"""
    if c.z<.93 and abs(c.x)<.42: return 0
    p=Vector((abs(c.x),c.y,c.z)); d=PU-CO; t=(p-CO).dot(d)/d.length_squared
    if t>0 and p.x>.3: return 1+t
    d=CO-UA; t=(p-UA).dot(d)/d.length_squared; return max(0,min(1,t)) if p.x>.2 else 0
def saia(o,z1,abre,aneis,frente=None):
    """puxa a barra para baixo em anéis cada vez mais abertos"""
    bm=bmesh.new(); bm.from_mesh(o.data); bd=[e for e in bm.edges if e.is_boundary and all(v.co.z<z1[0]+.03 and abs(v.co.x)<.24 for v in e.verts)]
    z0=z1[0]
    for v in {v for e in bd for v in e.verts}: v.co.z=z0
    dz=(z1[1]-z0)/aneis
    for k in range(aneis):
        r=bmesh.ops.extrude_edge_only(bm,edges=bd); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; bd=[g for g in r['geom'] if isinstance(g,bmesh.types.BMEdge) and all(v in set(vs) for v in g.verts)]
        cen=sum((v.co for v in vs),Vector())/len(vs)
        for v in vs:
            d=Vector((v.co.x-cen.x,v.co.y-cen.y,0)); a=math.atan2(d.y,d.x); L=max(d.length,1e-4); alvo=abre*(1+.0*math.sin(a*9)); v.co+=d/L*alvo; v.co.z+=dz
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
colisor=copia(corpo,'colisor'); colisor.vertex_groups.clear(); mod(colisor,'WELD',merge_threshold=.0006); mod(colisor,'REMESH',mode='VOXEL',voxel_size=.015)
colisor.modifiers.new('c','COLLISION'); colisor.collision.thickness_outer=.006; colisor.collision.cloth_friction=8
def cai(o,pino,quadros=36,massa=.25,encolhe=0,flex=.6):
    g=o.vertex_groups.new(name='pino')
    for v in o.data.vertices: g.add([v.index],pino(v.co),'REPLACE')
    m=o.modifiers.new('pano','CLOTH'); s=m.settings; s.quality=7; s.mass=massa; s.tension_stiffness=14; s.compression_stiffness=9; s.shear_stiffness=5; s.bending_stiffness=flex; s.vertex_group_mass='pino'; s.shrink_min=encolhe; s.air_damping=2
    m.collision_settings.collision_quality=4; m.collision_settings.distance_min=.006; m.collision_settings.use_self_collision=False
    S.frame_start=1; S.frame_end=quadros; m.point_cache.frame_start=1; m.point_cache.frame_end=quadros
    for f in range(1,quadros+1): S.frame_set(f)
    dep=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dep)); o.modifiers.clear(); o.data=me; o.vertex_groups.clear(); S.frame_set(1)
def poupa(o,n):
    t=sum(len(p.vertices)-2 for p in o.data.polygons); mod(o,'TRIANGULATE') 
    if t>n: mod(o,'DECIMATE',ratio=n/t)
P={}
o=copia(base,'BotaMenino'); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.24],context='VERTS'); 
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
for s in (-1,1):
    pe=[v for v in bm.verts if v.co.z<.1 and v.co.x*s>0]; b2=bmesh.new()
    for v in pe:
        q=v.co.copy(); q.z=max(q.z,.0); b2.verts.new(q); 
        if q.z<.05: r=q.copy(); r.z=0; b2.verts.new(r)
    h=bmesh.ops.convex_hull(b2,input=b2.verts); bmesh.ops.delete(b2,geom=[g for g in h['geom_interior'] if isinstance(g,bmesh.types.BMVert)],context='VERTS'); me=bpy.data.meshes.new('t'); b2.to_mesh(me); bm.from_mesh(me)
bm.to_mesh(o.data); bm.free(); mod(o,'REMESH',mode='VOXEL',voxel_size=.0085); liso(o,lambda c:.008,5)
for v in o.data.vertices:
    v.co.z=max(v.co.z,-.012); k=max(0,1-abs(v.co.z-.15)/.09); v.co+=v.normal*.004*k*noise.noise(Vector((v.co.x*12,v.co.y*12,v.co.z*60)))
corta(o,lambda c:c.z<.15); alisa_borda(o)
bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
if sum(f.normal.z for f in bm.faces if f.calc_center_median().z<.0)>0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
bm.to_mesh(o.data); bm.free()
bm=bmesh.new(); bm.from_mesh(o.data)
for d,z in((.008,0),(.003,-.022),(-.012,0)):
    e=[x for x in bm.edges if x.is_boundary]; r=bmesh.ops.extrude_edge_only(bm,edges=e); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]
    for s in(-1,1):
        q=[v for v in vs if v.co.x*s>0]; c=sum((v.co for v in q),Vector())/len(q)
        for v in q: n=Vector((v.co.x-c.x,v.co.y-c.y,0)).normalized(); v.co+=n*d; v.co.z+=z
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
if sum(f.normal.z for f in bm.faces if f.calc_center_median().z<.0)>0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
bm.to_mesh(o.data); bm.free(); poupa(o,1100); P['BotaMenino']=o
# pesos: copia do corpo pela superfície mais próxima, e alisa
for n,o in P.items():
    for p in o.data.polygons: p.use_smooth=True
    if n in('ChapeuPalha','Boina'):
        o.vertex_groups.new(name='Head').add(list(range(len(o.data.vertices))),1,'REPLACE')
    elif n in('Cinto','Fivela'):
        g=o.vertex_groups.new(name='Hips'); h=o.vertex_groups.new(name='Spine'); I=list(range(len(o.data.vertices))); g.add(I,.62,'REPLACE'); h.add(I,.38,'REPLACE')
    else:
        for g in corpo.vertex_groups: o.vertex_groups.new(name=g.name)
        ativa(o); m=o.modifiers.new('w','DATA_TRANSFER'); m.object=corpo; m.use_vert_data=True; m.data_types_verts={'VGROUP_WEIGHTS'}; m.vert_mapping='POLYINTERP_NEAREST'; m.layers_vgroup_select_src='ALL'; m.layers_vgroup_select_dst='NAME'; bpy.ops.object.modifier_apply(modifier='w')
        if 0:
            bpy.ops.object.mode_set(mode='WEIGHT_PAINT'); bpy.ops.object.vertex_group_smooth(group_select_mode='ALL',factor=.5,repeat={'Tunica':14,'Robe':20,'TunicaCurta':8}.get(n,5)); bpy.ops.object.mode_set(mode='OBJECT')
        # barra solta acompanha o quadril: menos perna, mais quadril no meio
        gi={g.name:g for g in o.vertex_groups}
        for v in o.data.vertices:
            if n in('Tunica','Robe','TunicaCurta','Avental') and v.co.z<.95:
                lado=min(1,abs(v.co.x)/.16); keep=.25+.6*lado
                for g in list(v.groups):
                    nm=o.vertex_groups[g.group].name
                    if 'Leg' in nm or 'Foot' in nm or 'Toes' in nm: w=g.weight; gi[nm].add([v.index],w*keep,'REPLACE'); gi['Hips'].add([v.index],w*(1-keep),'ADD')
        ativa(o); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    # uv em metros, para o tecido ter o mesmo tamanho em toda peça
    me=o.data
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    u=me.uv_layers.new(name='UV')
    for p in me.polygons:
        cs=[me.vertices[me.loops[l].vertex_index].co for l in p.loop_indices]; b=sum(braco(c) for c in cs)/len(cs)
        for l,c in zip(p.loop_indices,cs):
            if b>.05: d=(PU-UA).normalized(); q=Vector((abs(c.x),c.y,c.z))-UA; t=q.dot(d); w=q-d*t; a=math.atan2(w.y,w.dot(Vector((d.z,0,-d.x)))); u.data[l].uv=(a*.07,t)
            else: u.data[l].uv=(math.atan2(c.y,c.x)*.17,c.z)
        us=[u.data[l].uv.x for l in p.loop_indices]; per=math.tau*(.07 if b>.05 else .17)
        for l in p.loop_indices:
            if max(us)-u.data[l].uv.x>per/2: u.data[l].uv.x+=per
# sombra do pano sobre ele mesmo, guardada na cor do vértice
S.render.engine='CYCLES'; S.cycles.samples=48; S.cycles.device='CPU'; S.world=bpy.data.worlds.new('w'); S.world.light_settings.distance=.12
for o in (base,colisor): o.hide_render=True
for n,o in P.items():
    for q in P.values(): q.hide_render=q is not o
    c=o.data.color_attributes.new('Cor','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=c; o.data.materials.clear(); o.data.materials.append(bpy.data.materials.new('pano_'+n)); ativa(o); S.render.bake.target='VERTEX_COLORS'
    bpy.ops.object.bake(type='AO')
    t=[1]*0; print('##',n,len(o.data.polygons),'ao',round(sum(d.color[0] for d in c.data)/len(c.data),2))
    ativa(o); m=o.modifiers.new('Armature','ARMATURE'); m.object=arm; o.parent=arm
for o in (base,colisor): bpy.data.objects.remove(o)
corpo.name='corpo-prova'
for x in bpy.context.selected_objects: x.select_set(False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'work','roupa2.blend'))
for o in P.values(): o.hide_render=False; o.select_set(True)
arm.select_set(True); arm.animation_data_clear()
bpy.ops.export_scene.gltf(filepath='SapatoMenino.glb',export_format='GLB',use_selection=True,export_animations=False,export_skins=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_rest_position_armature=True,export_materials='EXPORT')
