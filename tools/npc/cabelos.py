import bpy,bmesh,math,os
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def pega(f):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f+'.glb'); N=set(bpy.data.objects)-a; o=[x for x in N if x.type=='MESH' and len(x.data.vertices)>500][0]
    mw=o.matrix_world.copy(); o.parent=None; o.data.transform(mw); o.matrix_world.identity()
    for x in N:
        if x is not o: bpy.data.objects.remove(x)
    return o
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
F=pega('CabeloMulher-otimizado'); M=pega('Cabelo-otimizado'); feitos=[]
def faz(orig,nome,fn,tris):
    o=orig.copy(); o.data=orig.data.copy(); o.name=nome; o.data.name=nome; S.collection.objects.link(o)
    n=len(o.data.vertices); p=np.empty(n*3); o.data.vertices.foreach_get('co',p); p=p.reshape(-1,3); q=fn(p.copy()); o.data.vertices.foreach_set('co',q.reshape(-1))
    if nome in('Trancas','Rabo','Coque'):
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if max(e.calc_length() for e in f.edges)>(.22 if nome=='Trancas' else .3)],context='FACES'); bm.to_mesh(o.data); bm.free()

    if o.data.has_custom_normals:
        bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.mesh.customdata_custom_splitnormals_clear(); o.select_set(False)
    for f in o.data.polygons: f.use_smooth=True
    m=o.modifiers.new('w','WELD'); m.merge_threshold=.0005; t=len(o.data.polygons)
    if t>tris: d=o.modifiers.new('d','DECIMATE'); d.ratio=tris/t
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    for x in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=x.name)
    o.select_set(False); o.data.update(); feitos.append(o); print('##',nome,len(o.data.polygons))
def chanel(p):
    z=p[:,2]; k=ss(.45,-.3,z); p[:,2]=np.where(z<.3,.3+(z-.3)*.34,z); e=1-.16*ss(.1,-.12,p[:,2]); p[:,0]*=e; p[:,1]*=e; return p
def ombro(p):
    z=p[:,2]; p[:,2]=np.where(z<.3,.3+(z-.3)*.58,z); return p
def junta(p,z0,z1,cx,cy,cz):
    """penteia para trás: cada fio dá a volta na cabeça até o elástico; devolve posição e quanto já passou dele"""
    x,y,z=p.T; g=ss(z0,z1,z); a=np.arctan2(x,y)  # 0 = atrás
    r=np.hypot(x,y); alvo=math.atan2(cx,cy) if cx==0 else np.arctan2(np.sign(x)*cx,cy); d=(a-alvo+np.pi)%(2*np.pi)-np.pi; a2=alvo+d*(1-g)
    rc=math.hypot(cx,cy); lim=ss(z0+.22,z0,z); R=(r*(1-lim)+np.minimum(r,.46)*lim)*(1-.24*ss(z0+.2,z0-.12,z))*(1-g)+rc*g; zz=np.where(z<z0,z0+(z-z0)*.55,z); zz=zz*(1-g)+cz*g; s=np.clip((z1-z)/(z1+.95),0,1)
    esp=.13*(p/np.maximum(np.linalg.norm(p,axis=1),1e-4)[:,None]); q=np.stack([np.sin(a2)*R,np.cos(a2)*R,zz],1); return q,g,s,esp,r
def rabo(p):
    q,g,s,e,r=junta(p,.42,-.02,0,.36,.25); dep=(s>0); w=(np.sin(np.clip(s*6,0,1)*1.57)*(1-.72*s**1.6))[:,None]; tail=np.stack([.03*np.sin(s*5),.37+.13*np.sin(np.clip(s*1.6,0,1)*3.1)-.04*s,.27-s*1.0],1); u=p[:,0]/.45; v=(r-.3)/.25
    off=np.stack([u*.15,np.clip(v,-1,1)*.13,0*u],1)*(.3+w); m=ss(0,.04,s)[:,None]; return (q+e*.25*g[:,None])*(1-m)+(tail+off)*m
def coque(p):
    q,g,s,e,r=junta(p,.46,.02,0,.35,.32); t=s*2*np.pi*1.7; R=.1; u=p[:,0]/.45; v=np.clip((r-.3)/.25,-1,1); c=np.stack([np.cos(t)*R*(1-.35*s),.4+.05*s+0*t,.37+np.sin(t)*R*(1-.35*s)],1); n=np.stack([np.cos(t),0*t,np.sin(t)],1); off=n*(u*.1)[:,None]+np.array([0,1,0])*(v*.1)[:,None]; m=ss(0,.05,s)[:,None]; return (q+e*.2*g[:,None])*(1-m)+(c+off)*m
def trancas(p):
    q,g,s,e,r=junta(p,.4,0,.37,.1,.16); l=np.sign(p[:,0]); u=(np.abs(p[:,0])-.3)/.2; v=np.clip((r-.36)/.15,-1,1); no=.62+.38*np.abs(np.sin(s*np.pi*7)); ponta=1-.55*ss(.75,1,s); W=.085*no*ponta
    tail=np.stack([l*(.36+.07*np.sin(s*2.4)),.06-.24*np.sin(np.clip(s*2,0,1)*1.57)+.015*np.sin(s*np.pi*7),.16-s*.85],1); off=np.stack([np.clip(u,-1,1)*W,v*W,0*u],1); m=ss(0,.05,s)[:,None]; return (q+e*.15*g[:,None])*(1-m)+(tail+off)*m
def solto(p): return p
faz(F,'Longo',solto,7000); faz(F,'Ombro',ombro,6000); faz(F,'Chanel',chanel,6000); faz(F,'Rabo',rabo,7000); faz(F,'Coque',coque,7000); faz(F,'Trancas',trancas,7000)
def curto(p):
    c=np.array([0,0,.36]); d=p-c; R=np.array([.36,.4,.42]); k=np.linalg.norm(d/R,axis=1)[:,None]; q=c+d/np.maximum(k,1e-3)*np.minimum(k,1+ (k-1)*.32); return q
def topete(p):
    q=curto(p); z=q[:,2]; f=ss(.35,.8,z); q[:,1]+=.05*f; q[:,2]+=.07*f*ss(.2,-.3,q[:,1]); lat=1-.1*ss(.5,.2,z); q[:,0]*=lat; return q
faz(M,'Curto',curto,3200); faz(M,'Topete',topete,3200)
for o in (F,M): bpy.data.objects.remove(o)
for im in bpy.data.images:
    if max(im.size)>512: im.scale(512,512)
for o in feitos: o.select_set(True)
bpy.ops.export_scene.gltf(filepath='Cabelos.glb',export_format='GLB',use_selection=True,export_animations=False,export_image_format='WEBP',export_image_quality=80)
