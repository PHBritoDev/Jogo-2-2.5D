# Arreios do cavalo do heroi: chapas tiradas da propria superficie do Cavalo.glb (encaixe exato, mesmos ossos e pesos)
import bpy,bmesh,sys,math
from mathutils import Vector,noise
a=sys.argv[sys.argv.index('--')+1:];src,out,foto=a[:3]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];cav=[o for o in bpy.data.objects if o.type=='MESH'][0]
arm.animation_data_clear();arm.data.pose_position='REST'
co=[v.co.copy() for v in cav.data.vertices];mn=Vector([min(c[i] for c in co) for i in range(3)]);mx=Vector([max(c[i] for c in co) for i in range(3)])
sp=mx-mn;print('LOCAL',mn,mx)
ax=[0,1,2];comp=max(ax,key=lambda i:sp[i]);lat=min(ax,key=lambda i:sp[i]);alt=3-comp-lat
# focinho: lado onde os pontos altos ficam mais longe do meio
altos=[c for c in co if (c[alt]-mn[alt])/sp[alt]>.85];s=1 if sum(c[comp] for c in altos)/len(altos)<(mn[comp]+mx[comp])/2 else -1
hs=sum(1 for c in co if (c[alt]-mn[alt])/sp[alt]<.1);print('eixos',comp,lat,alt,'sentido',s,'casco',hs)
L=sp[comp];cx=(mn[lat]+mx[lat])/2
def P(c): # u focinho->cauda, h chao->orelha, x lado; tudo em comprimento do cavalo / altura
    u=(c[comp]-mn[comp])/L if s==1 else (mx[comp]-c[comp])/L
    return u,(c[alt]-mn[alt])/sp[alt],(c[lat]-cx)/L
R=sp[alt]/L
def caixa(u,h,cu,ch,a,b,r,ang=0):
    x,y=u-cu,(h-ch)*R;c,q=math.cos(ang),math.sin(ang);x,y=x*c+y*q,-x*q+y*c
    dx,dy=abs(x)-a+r,abs(y)-b+r;return -(math.hypot(max(dx,0),max(dy,0))+min(max(dx,dy),0)-r)
def sm(x,a,b): t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def mat(n,c,m,r,e=None):
    k=bpy.data.materials.new(n);k.use_nodes=True;b=k.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r
    if e: b.inputs['Emission Color'].default_value=(*e,1);b.inputs['Emission Strength'].default_value=2
    return k
M={'aco':mat('Aco',(.075,.078,.095),.8,.38),'ouro':mat('Ouro',(.62,.40,.14),.85,.34),'pano':mat('Pano',(.10,.014,.022),0,.92),'couro':mat('Couro',(.085,.042,.02),0,.6),'gema':mat('Gema',(.9,.55,.2),0,.2,(1,.45,.1))}
import mathutils
from mathutils.bvhtree import BVHTree
feitas=[];BVH=BVHTree.FromPolygons(co,[tuple(p.vertices) for p in cav.data.polygons])
def W(u,h,x):
    v=Vector((0,0,0));v[comp]=mn[comp]+u*L if s==1 else mx[comp]-u*L;v[alt]=mn[alt]+h*sp[alt];v[lat]=cx+x*L;return v
def raio(o,dr):  # de fora para dentro: a primeira pele
    dr=dr.normalized();h=BVH.ray_cast(o+dr*L*.6,-dr,L*.6);return h[0] if h[0] else None
def dirv(du,dh,dx):
    v=Vector((0,0,0));v[comp]=du*s;v[alt]=dh;v[lat]=dx;return v
lerp=lambda a,b,t:a+(b-a)*t
# cada peca: (i,j) em 0..1 -> origem e direcao do raio. i atravessa o corpo de um lado ao outro, j anda no comprimento
def r_peitoral(i,j):
    k=2*i-1;ang=k*1.72;q=abs(k)
    baixo=.475-.035*(1-min(1,q/.22))+.035*sm(q,.72,1);cima=.632+.02*sm(q,.3,.9)-.05*sm(q,.86,1)
    return W(.355,lerp(cima,baixo,j),0),dirv(-math.cos(ang),0,math.sin(ang))
def r_dorso(u0,u1,am,canto,eixo=.60):
    def f(i,j):
        k=2*i-1;q=abs(k);u=lerp(u0,u1,j);cj=min(j,1-j)*(u1-u0);am_=am-canto*(1-sm(cj,0,.035));ang=k*am_
        return W(u,eixo,0),dirv(0,math.cos(ang),math.sin(ang))
    return f
def r_correia(i,j): ang=1.7+i*(2*math.pi-3.4);return W(lerp(.468,.486,j),.60,0),dirv(0,math.cos(ang),math.sin(ang))
def r_testeira(i,j):
    k=2*i-1;t=lerp(.20,.86,j);u=lerp(.128,.028,t);h=lerp(.90,.735,t);ang=k*(1.02-.18*sm(j,.5,1)-.35*(1-sm(j,0,.18))-.45*sm(j,.86,1)-.22*math.exp(-((j-.24)/.12)**2))
    fx=Vector((-.10,-.165*R,0));fx.normalize();n=(fx.y,-fx.x) # para cima e para a frente
    if n[1]<0:n=(-n[0],-n[1])
    return W(u,h,0),dirv(n[0]*math.cos(ang),n[1]*math.cos(ang),math.sin(ang))
PECAS=[('Peitoral',r_peitoral,64,24,.0095,'aco',(2,2)),('Manta',r_dorso(.452,.632,2.02,.16),60,24,.0060,'pano',(1,1)),('Correia',r_correia,26,2,.0045,'couro',(0,0)),('Garupa',r_dorso(.622,.838,1.72,.22),56,40,.0085,'aco',(1,2)),('Testeira',r_testeira,18,30,.0065,'aco',(1,1))]
def pesos(ob):
    for g in cav.vertex_groups: ob.vertex_groups.new(name=g.name)
    kd=mathutils.kdtree.KDTree(len(co))
    for i,v in enumerate(co): kd.insert(v,i)
    kd.balance()
    for v in ob.data.vertices:
        ac={}
        for c,i,d in kd.find_n(v.co,8):
            w=1/(d+L*.004)
            for g in cav.data.vertices[i].groups: ac[g.group]=ac.get(g.group,0)+w*g.weight
        t=sorted(ac.items(),key=lambda x:-x[1])[:4];z=sum(x[1] for x in t)
        for g,w in t: ob.vertex_groups[g].add([v.index],w/z,'REPLACE')
    ob.parent=cav.parent;ob.matrix_world=cav.matrix_world.copy();k=ob.modifiers.new('Armature','ARMATURE');k.object=arm
for nome,fn,NI,NJ,off,tipo,(bi,bj) in PECAS:
    G=[[None]*(NJ+1) for _ in range(NI+1)]
    for i in range(NI+1):
        for j in range(NJ+1):
            # linhas da borda mais juntas, para o friso
            o,dr=fn(i/NI,j/NJ);G[i][j]=raio(o,dr) or (G[i][j-1] if j else None) or (G[i-1][j] if i else o).copy()
    def viz(i,j): return [G[a][b] for a,b in ((i-1,j),(i+1,j),(i,j-1),(i,j+1)) if 0<=a<=NI and 0<=b<=NJ]
    for it in range(12):
        H=[[None]*(NJ+1) for _ in range(NI+1)]
        for i in range(NI+1):
            for j in range(NJ+1):
                bI=i in(0,NI);bJ=j in(0,NJ)
                if bI and bJ: H[i][j]=G[i][j];continue
                if bI: m=(G[i][j-1]+G[i][j+1])/2
                elif bJ: m=(G[i-1][j]+G[i+1][j])/2
                else: l=viz(i,j);m=(l[0]+l[1]+l[2]+l[3])/4
                H[i][j]=G[i][j].lerp(m,.5)
        G=H
    nor=[[None]*(NJ+1) for _ in range(NI+1)];cen=fn(.5,.5)
    for i in range(NI+1):
        for j in range(NJ+1):
            n=(G[min(NI,i+1)][j]-G[max(0,i-1)][j]).cross(G[i][min(NJ,j+1)]-G[i][max(0,j-1)]);n.normalize();o,dr=fn(i/NI,j/NJ)
            nor[i][j]=n if n.dot(dr)>0 else -n
    bm=bmesh.new();V=[[None]*(NJ+1) for _ in range(NI+1)]
    for i in range(NI+1):
        for j in range(NJ+1):
            k=abs(2*i/NI-1);t=j/NJ;friso=1 if i<=bi or i>=NI-bi or j<=bj or j>=NJ-bj else 0;o=off;be=i in(0,NI) or j in(0,NJ)
            if tipo=='aco':
                if friso: o+=.0034-(.0018 if be else 0)
                elif nome=='Peitoral': o+=.0095*max(0,1-k/.085)+.0035*(((t*3)%1))
                elif nome=='Garupa': o+=.0062*(((1-t)*5)%1)+.0045*max(0,1-k/.06)
                elif nome=='Testeira': o+=.0062*max(0,1-k/.22)
            elif tipo=='pano': o+=(.0016 if friso else .0012*math.sin(t*19+k*3)*sm(k,.45,1))
            V[i][j]=bm.verts.new(G[i][j]+nor[i][j]*o*L)
    for i in range(NI):
        for j in range(NJ):
            f=bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]));f.smooth=True
            f.material_index=1 if i<bi or i>=NI-bi or j<bj or j>=NJ-bj else 0
    # a borda dobra para dentro, encostando no pelo
    anel=[(i,0) for i in range(NI+1)]+[(NI,j) for j in range(1,NJ+1)]+[(i,NJ) for i in range(NI-1,-1,-1)]+[(0,j) for j in range(NJ-1,0,-1)]
    P2=[bm.verts.new(G[i][j]-nor[i][j]*.003*L) for i,j in anel]
    for q in range(len(anel)):
        w=(q+1)%len(anel);A=V[anel[q][0]][anel[q][1]];B=V[anel[w][0]][anel[w][1]];f=bm.faces.new((A,B,P2[w],P2[q]));f.material_index=1;f.smooth=True
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    ft=bm.faces[:][0];i0=V[NI//2][NJ//2];bm.normal_update()
    if i0.normal.dot(nor[NI//2][NJ//2])<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    # quina viva entre o friso e a chapa
    for e in bm.edges:
        if len(e.link_faces)==2 and e.link_faces[0].material_index!=e.link_faces[1].material_index: e.smooth=False
    me=bpy.data.meshes.new(nome);me.materials.append(M[tipo]);me.materials.append(M['ouro' if tipo!='couro' else 'couro']);bm.to_mesh(me);bm.free()
    ob=bpy.data.objects.new(nome,me);bpy.context.collection.objects.link(ob);pesos(ob);feitas.append(ob);print('FINAL',nome,len(me.polygons)*2)
# chamas: fitas que nascem da crina, da cauda e dos cascos (uv.x atravessa, uv.y sobe com o fogo)
M['fogo']=mat('Fogo',(1,.3,.05),0,1,(1,.25,.03))
def fita(nome,folhas):
    bm=bmesh.new();uv=bm.loops.layers.uv.new('UVMap')
    for F in folhas:
        ni=len(F)-1;nj=len(F[0])-1;V=[[bm.verts.new(p) for p in l] for l in F]
        for i in range(ni):
            for j in range(nj):
                f=bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
                for lo,(a,b) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): lo[uv].uv=(a/ni,b/nj)
    me=bpy.data.meshes.new(nome);me.materials.append(M['fogo']);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(nome,me);bpy.context.collection.objects.link(ob);return ob
def base_unica(ob,ref): # a fita inteira segue o osso do pe dela
    pesos(ob)
    for v,q in zip(ob.data.vertices,ref):
        for g in ob.vertex_groups: g.remove([v.index])
        ac={}
        for c,i,d in KD.find_n(q,6):
            for g in cav.data.vertices[i].groups: ac[g.group]=ac.get(g.group,0)+g.weight/(d+L*.004)
        t=sorted(ac.items(),key=lambda x:-x[1])[:4];z=sum(x[1] for x in t)
        for g,w in t: ob.vertex_groups[g].add([v.index],w/z,'REPLACE')
KD=mathutils.kdtree.KDTree(len(co))
for i,v in enumerate(co): KD.insert(v,i)
KD.balance()
N=30;crista=[]
for i in range(N+1):
    t=i/N;u=lerp(.105,.425,t);o=W(u,.55,0);h=raio(o,dirv(0,1,0));crista.append(h)
for _ in range(6): crista=[crista[0]]+[(crista[i-1]+crista[i]*2+crista[i+1])/4 for i in range(1,N)]+[crista[-1]]
folhas=[];ref=[]
for lado_ in (-.55,-.18,.18,.55):
    F=[]
    for i,p in enumerate(crista):
        t=i/N;alt_=L*(.085+.075*math.sin(math.pi*min(1,t*1.25+.12)))*(1-.55*sm(t,.7,1));l=[]
        for j in range(6):
            k=j/5;q=p+dirv(.62*k*k+.10*k,1-.25*k,lado_*k*(1-.35*k))*alt_*k+dirv(0,0,lado_)*L*.012-dirv(0,1,0)*L*.012;l.append(q);ref.append(p)
        F.append(l)
    folhas.append(F)
crina=fita('Crina',folhas);base_unica(crina,ref)
rab=[c for c in co if P(c)[0]>.905 and P(c)[1]<.74];hs=sorted(P(c)[1] for c in rab);h0,h1=hs[int(len(hs)*.98)],hs[int(len(hs)*.03)];print('CAUDA',len(rab),h0,h1)
eixo=[]
for i in range(15):
    h=lerp(h0,h1,i/14);viz_=[c for c in rab if abs(P(c)[1]-h)<.03] or [eixo[-1]];eixo.append(sum(viz_,Vector((0,0,0)))/len(viz_))
for _ in range(3): eixo=[eixo[0]]+[(eixo[i-1]+eixo[i]*2+eixo[i+1])/4 for i in range(1,14)]+[eixo[-1]]
fim=eixo[-1]-eixo[-4]
for i in range(1,6): eixo.append(eixo[14]+fim/3*i*.9)
folhas=[];ref=[]
for g in range(4):
    a_=math.pi*g/4;F=[]
    for i in range(9):
        x=i/8*2-1;l=[]
        for j,p in enumerate(eixo):
            k=j/(len(eixo)-1);larg=L*(.018+.062*math.sin(math.pi*min(1,k*.8+.08)))
            l.append(p+dirv(math.cos(a_)*x,.12*(1-abs(x)),math.sin(a_)*x)*larg);ref.append(eixo[min(j,14)])
        F.append(l)
    folhas.append(F)
cauda=fita('Cauda',folhas);base_unica(cauda,ref)
folhas=[];ref=[]
for q in range(4):
    pe=[c for c in co if P(c)[1]<.05 and (P(c)[2]>0)==(q%2==0) and (P(c)[0]<.6)==(q<2)];c0=sum(pe,Vector((0,0,0)))/len(pe);c0[alt]=mn[alt];rr=max((Vector((c[lat]-c0[lat],c[comp]-c0[comp]))).length for c in pe)*.86
    for camada in (0,1):
        F=[]
        for i in range(13):
            a_=i/12*2*math.pi;l=[]
            for j in range(5):
                k=j/4;p=c0+dirv(math.cos(a_)*(1+.25*k+.12*camada)+.5*k*k,0,math.sin(a_)*(1+.2*k+.12*camada))*rr;p=p+dirv(0,1,0)*L*(.105-.03*camada)*k;l.append(p);ref.append(c0+dirv(0,1,0)*L*.02)
            F.append(l)
        folhas.append(F)
casc=fita('Cascos',folhas);base_unica(casc,ref)
feitas+=[crina,cauda,casc];print('FOGO',[len(o.data.vertices) for o in (crina,cauda,casc)])
cav.hide_render=False
# fotos
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE';w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.6,.7,1)
raizes=[o for o in bpy.data.objects if o.parent is None];f=1
import mathutils
bpy.context.view_layer.update();T=[cav.matrix_world@c for c in co[::7]];a_=Vector([min(t[i] for t in T) for i in range(3)]);b_=Vector([max(t[i] for t in T) for i in range(3)]);f=2/max(b_-a_)
E0=bpy.data.objects.new('E',None);sc.collection.objects.link(E0)
for o in raizes: o.parent=E0
E0.scale=(f,f,f);bpy.context.view_layer.update();c=(a_+b_)/2*f
l=bpy.data.lights.new('s','SUN');l.energy=3.5;lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo);lo.rotation_euler=(.8,.3,.5)
cam=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cam);sc.collection.objects.link(k);sc.camera=k;cam.type='ORTHO';cam.ortho_scale=2.2;sc.render.resolution_x=sc.render.resolution_y=800
for n,d in (('1lado',(1,-.1,.1)),('2tres',(.8,-1,.35)),('3frente',(.12,-1,.12)),('4tras',(.8,.9,.6)),('5sofogo',(1,0,0))):
    d=Vector(d).normalized();k.location=c+d*6;k.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=foto+n+'.png';bpy.ops.render.render(write_still=True)
# exporta so as pecas com o esqueleto, no tamanho original
for o in raizes: o.parent=None
bpy.ops.object.select_all(action='DESELECT')
for o in feitas+[arm]: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_animations=False,export_texcoords=True,export_yup=True)
