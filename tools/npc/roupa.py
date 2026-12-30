import bpy,bmesh,math,os,sys
import numpy as np
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
OUT=os.getcwd()
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='Npc-Homem-Lavrador.glb')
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
# ---------- túnica ----------
def tunica(nome,barra,folga,manga,gola=1.4):
    o=copia(base,nome); liso(o,lambda c:folga+.016*min(1,max(0,braco(c)))+(.012 if c.z<1.12 else 0),10)
    corta(o,lambda c:c.z>.9 and braco(c)<manga and not((c.x/.112)**2+((c.z-1.475)/(.115 if c.y<.02 else .075))**2<1 or c.z>1.45 or (c.y<0 and c.z>1.27 and abs(c.x)<.05*(c.z-1.27)/.1)))
    alisa_borda(o,10); saia(o,(.905,barra),.011,int((.905-barra)/.022))
    cint=1.0
    cai(o,lambda c:1 if c.z>1.33 and abs(c.x)<.2 else .85*max(0,1-abs(c.z-cint)/.03),encolhe=-.02); mod(o,'SMOOTH',factor=.35,iterations=2); poupa(o,3600); return o
P['Tunica']=tunica('Tunica',.62,.016,1.86)
P['TunicaCurta']=tunica('TunicaCurta',.76,.014,1.12)
P['Robe']=tunica('Robe',.24,.02,1.92)
# ---------- calça ----------
o=copia(base,'Calca'); liso(o,lambda c:.004+.024*max(0,min(1,(.62-c.z)/.2)),12); corta(o,lambda c:.2<c.z<1.03 and braco(c)==0 and abs(c.x)<.3); 
for v in o.data.vertices:
    k=max(0,1-abs(v.co.z-.27)/.1); n=noise.noise(Vector((v.co.x*18,v.co.y*18,v.co.z*46))); v.co+=v.normal*(.007*n*(.35+k)+.014*k)
mod(o,'SMOOTH',factor=.4,iterations=2); poupa(o,2200); P['Calca']=o
# ---------- bota ----------
o=copia(base,'Bota'); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.4],context='VERTS'); 
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
for s in (-1,1):
    pe=[v for v in bm.verts if v.co.z<.1 and v.co.x*s>0]; b2=bmesh.new()
    for v in pe:
        q=v.co.copy(); q.z=max(q.z,.0); b2.verts.new(q); 
        if q.z<.05: r=q.copy(); r.z=0; b2.verts.new(r)
    h=bmesh.ops.convex_hull(b2,input=b2.verts); bmesh.ops.delete(b2,geom=[g for g in h['geom_interior'] if isinstance(g,bmesh.types.BMVert)],context='VERTS'); me=bpy.data.meshes.new('t'); b2.to_mesh(me); bm.from_mesh(me)
bm.to_mesh(o.data); bm.free(); mod(o,'REMESH',mode='VOXEL',voxel_size=.0085); liso(o,lambda c:.009+.006*(c.z>.24),5)
for v in o.data.vertices:
    v.co.z=max(v.co.z,-.012); k=max(0,1-abs(v.co.z-.15)/.09); v.co+=v.normal*.004*k*noise.noise(Vector((v.co.x*12,v.co.y*12,v.co.z*60)))
corta(o,lambda c:c.z<.315); alisa_borda(o)
bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
if sum(f.normal.z for f in bm.faces if f.calc_center_median().z<.0)>0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
bm.to_mesh(o.data); bm.free()
bm=bmesh.new(); bm.from_mesh(o.data)
for d,z in((.008,0),(.004,-.05),(-.012,0)):
    e=[x for x in bm.edges if x.is_boundary]; r=bmesh.ops.extrude_edge_only(bm,edges=e); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]
    for s in(-1,1):
        q=[v for v in vs if v.co.x*s>0]; c=sum((v.co for v in q),Vector())/len(q)
        for v in q: n=Vector((v.co.x-c.x,v.co.y-c.y,0)).normalized(); v.co+=n*d; v.co.z+=z
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
if sum(f.normal.z for f in bm.faces if f.calc_center_median().z<.0)>0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
bm.to_mesh(o.data); bm.free(); poupa(o,2000); P['Bota']=o
# ---------- por cima da túnica ----------
def sobre(nome,ref,inf,fica,n,barra=None):
    o=copia(ref,nome); 
    for v in o.data.vertices: pass
    ns=[v.normal.copy() for v in o.data.vertices]
    for v,k in zip(o.data.vertices,ns): v.co+=k*inf
    corta(o,fica); alisa_borda(o,3 if nome=='Avental' else 8); mod(o,'SOLIDIFY',thickness=.006,offset=1); poupa(o,n); return o
T=P['Tunica']; ray=BVHTree.FromObject(T,bpy.context.evaluated_depsgraph_get())
P['Colete']=sobre('Colete',T,.008,lambda c:c.z>.8 and abs(c.x)<.2-.0*c.z and braco(c)==0 and not(c.y<0 and abs(c.x)<.012+.2*max(0,c.z-1.2)) and not (c.z>1.36 and abs(c.x)<.075),1500)
P['Avental']=sobre('Avental',T,.01,lambda c:c.y<.0 and c.z<1.3 and abs(c.x)<(.1 if c.z>1.06 else .15) and braco(c)==0,900)
# cinto: anel que segue a cintura
def anel(z,h,inf,nome,N=56):
    bm=bmesh.new(); L=[]
    for zz in(z-h/2,z+h/2):
        A=[]
        for i in range(N):
            a=i/N*math.tau; d=Vector((math.cos(a),math.sin(a),0)); hit=ray.ray_cast(Vector((0,0,zz))+d*.27,-d); r=(hit[0]-Vector((0,0,zz))).length if hit[0] else .17; r=min(r,.24); A.append(r+inf)
        A=[sum(A[(i+k)%N] for k in range(-3,4))/7 for i in range(N)]; L.append([bm.verts.new((math.cos(i/N*math.tau)*A[i],math.sin(i/N*math.tau)*A[i],zz)) for i in range(N)])
    for i in range(N): bm.faces.new((L[0][i],L[0][(i+1)%N],L[1][(i+1)%N],L[1][i]))
    me=bpy.data.meshes.new(nome); bm.to_mesh(me); o=bpy.data.objects.new(nome,me); S.collection.objects.link(o); return o
o=anel(1.0,.045,.008,'Cinto'); mod(o,'SOLIDIFY',thickness=.008,offset=1); mod(o,'BEVEL',width=.0025,segments=1); 
hit=ray.ray_cast(Vector((0,-.6,1.0)),Vector((0,1,0)))[0]; bpy.ops.mesh.primitive_torus_add(major_radius=.027,minor_radius=.0045,major_segments=20,minor_segments=6,location=(0,hit.y-.02,1.0),rotation=(math.pi/2,0,0)); fv=bpy.context.object; fv.scale=(1,1,1); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); fv.name='Fivela'
poupa(o,700); P['Cinto']=o; P['Fivela']=fv
# ---------- chapéus ----------
def torno(nome,perf,N,torce):
    bm=bmesh.new(); R=[]
    for r,z in perf: R.append([bm.verts.new((math.cos(i/N*math.tau)*r*.94+0.004,math.sin(i/N*math.tau)*r*1.12+.003,z)) for i in range(N)])
    for a,b in zip(R,R[1:]):
        for i in range(N): bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001)
    for v in bm.verts: v.co=torce(v.co)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(nome,me); S.collection.objects.link(o); mod(o,'SOLIDIFY',thickness=.004,offset=1); return o
def tp(c):
    r=math.hypot(c.x,c.y); a=math.atan2(c.y,c.x); q=c.copy()
    if r>.12: q.z+=-.018*((r-.12)/.12)**1.2+.014*max(0,-math.sin(a))*(r-.12)/.12+.016*math.sin(a*2+.6)*(r-.12)/.12+.006*math.sin(a*7)*(r-.12)/.12
    return q
P['ChapeuPalha']=torno('ChapeuPalha',[(0.255,1.642),(0.220,1.645),(0.180,1.648),(0.140,1.652),(0.113,1.657),(0.108,1.680),(0.103,1.720),(0.092,1.752),(0.060,1.768),(0.000,1.765)],40,tp)
def tb(c):
    q=c.copy(); k=max(0,(c.z-1.655)/.06); q.x+=.028*k; q.y-=.02*k; q.z+=.006*noise.noise(c*26); return q
P['Boina']=torno('Boina',[(.103,1.632),(.105,1.65),(.122,1.665),(.135,1.685),(.125,1.707),(.085,1.722),(.0,1.727)],32,tb)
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
        if n!='Bota':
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
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'work','roupa.blend'))
for o in P.values(): o.hide_render=False; o.select_set(True)
arm.select_set(True); arm.animation_data_clear()
bpy.ops.export_scene.gltf(filepath='RoupaHomem.glb',export_format='GLB',use_selection=True,export_animations=False,export_skins=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_rest_position_armature=True,export_materials='EXPORT')
