import numpy as np,json,struct,sys,re
PROIB=re.compile(r'^(Head|Bone_04[2-5]|Left(Little|Ring|Middle|Thumb)\w*|LeftHand)$')
from scipy.spatial import cKDTree
SPEC=json.load(open('spec.json'))
b=open(sys.argv[1],'rb').read();  # GLB ORIGINAL (antes do patch)
L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L])
names=[j['nodes'][k]['name'] for k in j['skins'][0]['joints']]
P=np.load('P.npy').astype(np.float64);J=np.load('J.npy');W=np.load('W.npy').astype(np.float64);N=len(P)
HEADCH={'Bone_050','Bone_049','Bone_048','Bone_053','Bone_052','Bone_051'}
OLD={'Bone_059','Bone_092','Bone_091','Bone_090','Bone_058','Bone_057','Bone_080','Bone_079','Bone_082','Bone_081','Bone_085','Bone_084','Bone_083'}|HEADCH
isold=np.array([n in OLD for n in names]); wp=(W*isold[J]).sum(1)
tree=cKDTree(P); R=SPEC.get('smoothR',.035)
nb=tree.query_ball_point(P,R)
ws=np.array([wp[n].mean() for n in nb])
lo,hi=SPEC.get('thr',[.3,.6]); t=np.clip((ws-lo)/(hi-lo),0,1); wf=t*t*(3-2*t)
def seg(p,a,b_):
  ab=b_-a; tt=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-(a+np.outer(tt,ab)),axis=1)
bones=[]
for side,sx in (('R',1),('L',-1)):
  for n,par,h,tl in SPEC['bones']: bones.append(('Wing%s_%s'%(side,n),side,np.array([h[0]*sx,h[1],h[2]]),np.array([tl[0]*sx,tl[1],tl[2]]),SPEC.get('gain',{}).get(n,1.0)))
out=[]
ch=(np.array(SPEC['chest'][0]),np.array(SPEC['chest'][1]))
newW={}
for side in ('R','L'):
  m=(wf>0)&((P[:,0]>0) if side=='R' else (P[:,0]<=0)); idx=np.where(m)[0]; Q=P[idx]
  bs=[x for x in bones if x[1]==side]
  D=np.stack([seg(Q,x[2],x[3])/x[4] for x in bs]+[seg(Q,*ch)/SPEC['chestGain']],1)
  raw=1/(D**2+SPEC['eps'])**SPEC['pow']; nm=[x[0] for x in bs]+['UpperChest']
  top=np.argsort(-raw,1)[:,:3]
  for r,i in enumerate(idx):
    k=top[r]; w=raw[r,k]; w=w/w.sum(); newW[i]=[(nm[a],float(c)) for a,c in zip(k,w)]
final=[]
for i in range(N):
  d={}
  bodysum=0
  for k in range(4):
    if W[i,k]<=0: continue
    n=names[J[i,k]]
    if n in OLD: n='Head' if n in HEADCH else 'UpperChest'
    if wf[i]>.5 and PROIB.match(n): n='UpperChest'  # vértice de asa nunca preso a dedo/cabeça/chifre
    d[n]=d.get(n,0)+W[i,k]
  s=sum(d.values()) or 1
  d={k:v/s*(1-wf[i]) for k,v in d.items()}
  for n,w in newW.get(i,[]): d[n]=d.get(n,0)+w*wf[i]
  it=sorted(d.items(),key=lambda x:-x[1])[:4]; s=sum(w for _,w in it) or 1; final.append([(k,w/s) for k,w in it])
json.dump(final,open('out/weights.json','w')); np.save('out/wf.npy',wf)
print('wing frac>0',(wf>0).sum(),'full',(wf>=.999).sum(),'body untouched',sum(1 for i in range(N) if wp[i]==0 and wf[i]==0))
