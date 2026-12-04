import numpy as np,json,struct,sys
SRC,DST=sys.argv[1],sys.argv[2]
SPEC=json.load(open('spec.json')); final=json.load(open('out/weights.json'))
b=open(SRC,'rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); binlen=struct.unpack('<I',b[20+L:24+L])[0]; BIN=bytearray(b[28+L:28+L+binlen])
nodes=j['nodes']; skin=j['skins'][0]; byname={n['name']:i for i,n in enumerate(nodes)}
def acc(i):
  a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; dt={5126:np.float32,5121:np.uint8,5123:np.uint16,5125:np.uint32}[a['componentType']]
  o=bv.get('byteOffset',0)+a.get('byteOffset',0); return o,np.frombuffer(bytes(BIN[o:o+a['count']*n*np.dtype(dt).itemsize]),dt).reshape(a['count'],n).copy()
# matrizes de mundo em repouso (glTF: coluna-maior)
def local(n):
  if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
  t=n.get('translation',[0,0,0]); r=n.get('rotation',[0,0,0,1]); s=n.get('scale',[1,1,1]); x,y,z,w=r
  R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
  M=np.eye(4); M[:3,:3]=R*np.array(s); M[:3,3]=t; return M
parent={}
for i,n in enumerate(nodes):
  for c in n.get('children',[]): parent[c]=i
def world(i):
  M=local(nodes[i]); p=parent.get(i)
  return world(p)@M if p is not None else M
ibo,IBM=acc(skin['inverseBindMatrices']); IBM=IBM.reshape(-1,4,4).transpose(0,2,1)
uc=byname['UpperChest']; k=skin['joints'].index(uc); Wuc=world(uc); Bm=Wuc@IBM[k]   # espaço de ligação da malha
print('bind space ~ I?', np.round(Bm,4).tolist())
def quat_from(Mr):
  m=Mr; tr=m[0,0]+m[1,1]+m[2,2]
  if tr>0: s=np.sqrt(tr+1)*2; return [(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,.25*s]
  i=np.argmax([m[0,0],m[1,1],m[2,2]])
  if i==0: s=np.sqrt(1+m[0,0]-m[1,1]-m[2,2])*2; return [.25*s,(m[0,1]+m[1,0])/s,(m[0,2]+m[2,0])/s,(m[2,1]-m[1,2])/s]
  if i==1: s=np.sqrt(1+m[1,1]-m[0,0]-m[2,2])*2; return [(m[0,1]+m[1,0])/s,.25*s,(m[1,2]+m[2,1])/s,(m[0,2]-m[2,0])/s]
  s=np.sqrt(1+m[2,2]-m[0,0]-m[1,1])*2; return [(m[0,2]+m[2,0])/s,(m[1,2]+m[2,1])/s,.25*s,(m[1,0]-m[0,1])/s]
def frame(h,t):  # +Y ao longo do osso, +Z ~ frente (+Z do modelo)
  y=(t-h)/np.linalg.norm(t-h); z=np.array([0,0,1.])-y*y[2]; z/=np.linalg.norm(z); x=np.cross(y,z); M=np.eye(4); M[:3,0]=x; M[:3,1]=y; M[:3,2]=z; M[:3,3]=h; return M
newW={}; added=[]
for side,sx in (('R',1),('L',-1)):
  for name,par,h,t in SPEC['bones']:
    nm='Wing%s_%s'%(side,name); h=np.array([h[0]*sx,h[1],h[2]]); t=np.array([t[0]*sx,t[1],t[2]])
    Wm=Bm@frame(h,t); pi=uc if par=='UpperChest' else byname['Wing%s_%s'%(side,par)]
    Lm=np.linalg.inv(world(pi) if pi==uc else newW[pi])@Wm
    q=quat_from(Lm[:3,:3]); node={'name':nm,'translation':[float(x) for x in Lm[:3,3]],'rotation':[float(x) for x in q]}
    nodes.append(node); idx=len(nodes)-1; byname[nm]=idx; newW[idx]=Wm; parent[idx]=pi
    nodes[pi].setdefault('children',[]).append(idx); skin['joints'].append(idx); added.append((idx,Wm))
# verificação: mundo recomputado da hierarquia == Wm
for idx,Wm in added: assert np.allclose(world(idx),Wm,atol=1e-5), nodes[idx]['name']
# IBMs novos
ib=[IBM[i] for i in range(len(IBM))]+[np.linalg.inv(Wm)@Bm for _,Wm in added]
ibb=np.array(ib).transpose(0,2,1).astype(np.float32).tobytes()
while len(BIN)%4: BIN.append(0)
off=len(BIN); BIN+=ibb
ia=skin['inverseBindMatrices']; old_bv=j['accessors'][ia]['bufferView']; j['bufferViews'][old_bv]={'buffer':0,'byteOffset':off,'byteLength':len(ibb)}; j['accessors'][ia]={'bufferView':old_bv,'componentType':5126,'count':len(ib),'type':'MAT4'}  # reaproveita o accessor/bufferView (sem objeto órfão)
# JOINTS/WEIGHTS no lugar (mesmo tamanho)
jn=[nodes[n]['name'] for n in skin['joints']]; ji={n:i for i,n in enumerate(jn)}
assert len(jn)<256
pa=j['meshes'][0]['primitives'][0]['attributes']; jo,J=acc(pa['JOINTS_0']); wo,W=acc(pa['WEIGHTS_0'])
J2=np.zeros_like(J); W2=np.zeros_like(W)
for i,it in enumerate(final):
  it=[(n,w) for n,w in it if w>=1e-4]; s_=sum(w for _,w in it)
  for k_,(n,w) in enumerate(it): J2[i,k_]=ji[n]; W2[i,k_]=w/s_
W2=W2/W2.sum(1,keepdims=True)
BIN[jo:jo+J2.nbytes]=J2.astype(np.uint8).tobytes(); BIN[wo:wo+W2.nbytes]=W2.astype(np.float32).tobytes()
j['buffers'][0]['byteLength']=len(BIN)
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
while len(BIN)%4: BIN.append(0)
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(BIN))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(BIN),0x004E4942)+bytes(BIN)
open(DST,'wb').write(out); print('ok',len(out),'joints',len(jn))
