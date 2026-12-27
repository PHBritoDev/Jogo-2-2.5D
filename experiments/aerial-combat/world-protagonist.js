import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {CLIP_CUTS,inPlace,measure} from './rig.js';
import {COMBAT_MOVES} from '../../combat-choreography3d.js';
import {shadowPool} from './shadows.js';
export {moveWithCollision as moveWorldHero} from './controller.js';

export const newHero=new URLSearchParams(location.search).get('prota')!=='antigo';
export const heroURL=newHero?'./Prota_otimizado_2K.glb':'./Protagonista.glb?mod172-grounding';
const fallback=new URL(location.href);fallback.searchParams.set('prota','antigo');
export const heroFallbackURL=fallback.href;
let sourceClips=null,reference=null,heroRaw=null;
export function prepareWorldHero(gltf){
 if(!newHero)return gltf;
 sourceClips=new Map(gltf.animations.map(c=>[c.name,c]));reference=gltf.scene.getObjectByName('Hips').position.toArray();
 const normalized=(c,vertical=false)=>inPlace(c,{vertical,reference});
 const cut=(name,source,start,end)=>{const c=T.AnimationUtils.subclip(sourceClips.get(source),name,start*30,end*30,30);c.duration=end-start;return normalized(c,true);};
 const aliases=[['Idle','Combat_Stance'],['Walk','Walking'],['Run','Running'],['Death','Dead']].map(([name,source])=>{const c=normalized(sourceClips.get(source),name==='Death');c.name=name;return c;});
 aliases.push(cut('Jump','Jump_Over_Obstacle_2',0,.4),cut('Dash','Quick_Step_and_Spin_Dodge',0,.2),cut('HitReaction','_01a1b3e6_e46e_7367_9007_2e104dc2e6b7',.12,.55));
 const guard=aliases[0].clone();guard.name='Block';aliases.push(guard);
 for(const m of CLIP_CUTS)aliases.push(cut(m.id,m.clip,m.start,m.end));
 const raw=gltf.scene,bounds=measure(raw),scale=1.9/(bounds.max.y-bounds.min.y);raw.scale.multiplyScalar(scale);raw.position.y-=bounds.min.y*scale;
 const wrapper=new T.Group();wrapper.name='ProtaNovoWorld';wrapper.add(raw);heroRaw=raw;wrapper.userData.newHero=true;
 gltf.scene=wrapper;gltf.animations=aliases;
 window.WorldProtagonistReport={file:'Prota_otimizado_2K.glb',clips:[...sourceClips.keys()],height:1.9,scale,hand:!!raw.getObjectByName('RightHand'),fallback:'?prota=antigo'};
 return gltf;
}
/** Cópia do clipe em que o trecho [start,end] corre do fim para o começo (o resto do clipe não interessa). */
const aoContrario=new Map();
export function clipAoContrario(src,start,end){
 const key=src.name+start+'_'+end;if(aoContrario.has(key))return aoContrario.get(key);
 const n=Math.max(2,Math.round((end-start)*30)+1),tracks=src.tracks.map(t=>{
  const size=t.getValueSize(),it=t.createInterpolant(),times=new Float32Array(n),vals=new Float32Array(n*size);
  for(let i=0;i<n;i++){times[i]=start+i/30;vals.set(it.evaluate(Math.max(start,end-i/30)),i*size);}
  return new t.constructor(t.name,times,vals);
 });
 const c=new T.AnimationClip(src.name,src.duration,tracks);aoContrario.set(key,c);return c;
}
/**
 * Mod 302: recorta os trechos do repertório do protagonista (prota-combat3d.js) e devolve, para cada um, o
 * deslocamento real do quadril no chão (root motion em metros, no espaço do modelo, a 30 Hz). O clipe fica no lugar
 * e o jogo aplica esse avanço na cápsula COM colisão — o golpe anda o que a animação anda, sem patinar nem atravessar.
 */
export function protaClips(segments){
 if(!newHero||!sourceClips||!heroRaw)return{clips:{},roots:{}};
 const hips=heroRaw.getObjectByName('Hips');heroRaw.updateMatrixWorld(true);const m3=new T.Matrix3().setFromMatrix4(hips.parent.matrixWorld),v=new T.Vector3();
 const clips={},roots={};
 for(const s of segments){const src0=sourceClips.get(s.clip);if(!src0)continue;const src=s.rev?clipAoContrario(src0,s.start,s.end):src0;/* Mod 467: golpe tocado ao contrário */
  const c=T.AnimationUtils.subclip(src,s.id,Math.round(s.start*30),Math.round(s.end*30),30);c.duration=s.end-s.start;
  const track=src.tracks.find(t=>/Hips\.position$/i.test(t.name)),root=[];
  if(track){const at=time=>{const vals=track.values,ts=track.times;let i=0;while(i<ts.length-2&&ts[i+1]<time)i++;const u=Math.max(0,Math.min(1,(time-ts[i])/((ts[i+1]-ts[i])||1)));return[0,1,2].map(k=>vals[i*3+k]+(vals[i*3+3+k]-vals[i*3+k])*u);};
   const p0=at(s.start);for(let f=0;f<=Math.ceil((s.end-s.start)*30);f++){const p=at(Math.min(s.end,s.start+f/30));v.set(p[0]-p0[0],p[1]-p0[1],p[2]-p0[2]).applyMatrix3(m3);root.push(+v.x.toFixed(4),+v.z.toFixed(4));}}
  clips[s.id]=inPlace(c,{vertical:!!s.vertical,reference});roots[s.id]=root;
 }
 return{clips,roots};
}
export function nativeWorldCombos(){
 if(!newHero||!sourceClips)return{};const result={};
 for(const mode of ['ground','run','dash','air','plunge'])for(let i=0;i<(mode==='ground'?5:1);i++){
  const m=CLIP_CUTS[mode==='plunge'?4:mode==='ground'?i:0],id=`Combat_prota_${mode}_${i}`;
  const c=T.AnimationUtils.subclip(sourceClips.get(m.clip),id,m.start*30,m.end*30,30);c.duration=m.duration;
  result[id]=inPlace(c,{vertical:true,reference});
  Object.assign(COMBAT_MOVES[id],{duration:m.duration,open:m.open,close:m.close,buffer:m.buffer,pattern:m.launcher?'rise':m.finisher?'finish':COMBAT_MOVES[id].pattern});
 }
 return result;
}
// Preserve each existing special's choreography with rest-relative world rotations.
// Position/scale tracks from the old skeleton must never enter the new skeleton.
export function retargetWorldRites(asset,root){
 const target=clone(root),source=asset.scene,sourceBones=new Map(),targetBones=[];
 source.updateMatrixWorld(true);source.traverse(o=>{if(o.name.startsWith('mixamorig'))sourceBones.set(o.name,{node:o,rest:o.getWorldQuaternion(new T.Quaternion()).invert()});});
 target.updateMatrixWorld(true);
 const normalize=n=>n.replace(/^mixamorig:?/,'').replace('UpperArm','Arm').replace('LowerArm','ForeArm').replace('UpperLeg','UpLeg').replace('LowerLeg','Leg').replace('Toes','ToeBase').replace(/^UpperChest$/,'Spine2').replace(/^Chest$/,'Spine1');
 target.traverse(o=>{if(o.isBone){const donor=sourceBones.get('mixamorig'+normalize(o.name));if(donor)targetBones.push({node:o,donor,rest:o.getWorldQuaternion(new T.Quaternion()),local:o.quaternion.clone()});}});
 const mixer=new T.AnimationMixer(source),q=new T.Quaternion(),parent=new T.Quaternion(),clips={};
 for(const clip of asset.animations.filter(c=>/^Rite_/.test(c.name))){
  mixer.stopAllAction();mixer.clipAction(clip).reset().play();const count=Math.ceil(clip.duration*30),times=[],values=targetBones.map(()=>[]);
  for(let frame=0;frame<=count;frame++){
   const time=frame/count*clip.duration;times.push(time);mixer.setTime(time);source.updateMatrixWorld(true);
   targetBones.forEach((b,i)=>{b.donor.node.getWorldQuaternion(q).multiply(b.donor.rest).multiply(b.rest);b.node.parent.getWorldQuaternion(parent).invert();b.node.quaternion.copy(parent.multiply(q)).normalize();b.node.updateWorldMatrix(false,true);const a=values[i],r=b.node.quaternion;if(a.length&&r.x*a.at(-4)+r.y*a.at(-3)+r.z*a.at(-2)+r.w*a.at(-1)<0)a.push(-r.x,-r.y,-r.z,-r.w);else a.push(r.x,r.y,r.z,r.w);});
  }
  clips[clip.name]=new T.AnimationClip(clip.name,clip.duration,targetBones.map((b,i)=>new T.QuaternionKeyframeTrack(b.node.name+'.quaternion',times,values[i])));
 }
 mixer.stopAllAction();mixer.uncacheRoot(source);target.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});
 if(Object.keys(clips).length!==5)throw Error('Retarget de ritos incompleto');return clips;
}
export function worldSwordLayers(clips,locomotion){
 const lower=t=>/^(Hips|LeftUpperLeg|RightUpperLeg|LeftLowerLeg|RightLowerLeg|LeftFoot|RightFoot|LeftToes|RightToes)\./.test(t.name);
 const split=(c,low)=>new T.AnimationClip(c.name+(low?'_Lower':'_Upper'),c.duration,c.tracks.filter(t=>!t.name.endsWith('.scale')&&lower(t)===low));
 return{upper:Object.fromEntries(Object.entries(clips).map(([k,c])=>[k,split(c,false)])),lower:Object.fromEntries(Object.entries(locomotion).filter(([,c])=>c).map(([k,c])=>[k,split(c,true)]))};
}
export function worldHeroShadows(scene,root){return shadowPool(scene,root,3);}
export function installHeroSelector(){
 const panel=document.getElementById('graphics-panel-3d');if(!panel||!new URLSearchParams(location.search).has('debug3d'))return; /* Mod 479: comparação é ferramenta de quem faz o jogo, não ajuste do jogador */
 const label=document.createElement('label');label.textContent='Protagonista · comparação';const select=document.createElement('select');select.setAttribute('aria-label','Modelo do protagonista');
 for(const[value,text]of [['novo','Novo'],['antigo','Antigo']])select.add(new Option(text,value));select.value=newHero?'novo':'antigo';select.onchange=()=>{const u=new URL(location.href);u.searchParams.set('prota',select.value);location.assign(u.href);};label.append(select);panel.append(label);
}
/* Mod 395 — retarget por DIREÇÃO de osso para clipes Mixamo de cinemática (ex.: o Ajoelhar do prólogo). O clipe mirava
   ossos "mixamorig*" que o herói atual não tem (só sobravam os braços abertos), e as poses de repouso dos dois esqueletos
   não coincidem. Aqui cada osso do herói gira para apontar o filho na MESMA direção de mundo do osso de origem (o quadril
   usa uma base completa: para cima + direita), a frente da origem é alinhada à do herói e a descida do quadril é
   reescalada pela altura do quadril. Não depende de pose de bind nem do quadro atual do idle. */
const RT_CHAIN=[['Spine','Chest','Spine','Spine1'],['Chest','UpperChest','Spine1','Spine2'],['UpperChest','Neck','Spine2','Neck'],['Neck','Head','Neck','Head'],
 ...['Left','Right'].flatMap(s=>[[s+'Shoulder',s+'UpperArm',s+'Shoulder',s+'Arm'],[s+'UpperArm',s+'LowerArm',s+'Arm',s+'ForeArm'],[s+'LowerArm',s+'Hand',s+'ForeArm',s+'Hand'],
  [s+'UpperLeg',s+'LowerLeg',s+'UpLeg',s+'Leg'],[s+'LowerLeg',s+'Foot',s+'Leg',s+'Foot'],[s+'Foot',s+'Toes',s+'Foot',s+'ToeBase']])];
/** Mod 396: esqueleto do Meshy (Hips→Spine02→Spine01→Spine→neck, braços/pernas com nomes Mixamo sem prefixo). */
export const MESHY_RIG_NAMES=n=>({Spine:'Spine02',Spine1:'Spine01',Spine2:'Spine',Neck:'neck'}[n]||n);
export function retargetWorldClips(asset,root,test,{hips=true,fps=30,srcName=null,absY=false}={}){
 const target=clone(root),source=asset.scene,S=n=>source.getObjectByName(srcName?srcName(n):'mixamorig'+n),Tg=n=>{let b=null;target.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o;});return b;};
 target.updateMatrixWorld(true);source.updateMatrixWorld(true);
 const tH=Tg('Hips'),sH=S('Hips');if(!tH||!sH)return{};
 const chain=RT_CHAIN.map(([a,b,c,d])=>({t:Tg(a),tc:Tg(b),s:S(c),sc:S(d)})).filter(x=>x.t&&x.tc&&x.s&&x.sc);
 const tL=Tg('LeftUpperLeg'),tR=Tg('RightUpperLeg'),tSp=Tg('Spine'),sL=S('LeftUpLeg'),sR=S('RightUpLeg'),sSp=S('Spine');
 const W=o=>o.getWorldPosition(new T.Vector3()),basis=(h,l,r,sp)=>{const x=W(r).sub(W(l)).normalize(),y=W(sp).sub(W(h)).normalize(),z=new T.Vector3().crossVectors(x,y).normalize();y.crossVectors(z,x).normalize();return new T.Matrix4().makeBasis(x,y,z);};
 const mixer=new T.AnimationMixer(source),clips={},q=new T.Quaternion(),pq=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3();
 // Mod 396: cada clipe parte da MESMA pose do alvo (antes o 2º clipe começava onde o 1º terminou e o quadril ia se deslocando)
 // absY: altura do quadril medida contra a pose de REPOUSO da origem (clipes que começam deitados, ex.: levantar do chão)
 const sRestY=W(sH).y-Math.min(W(S('LeftFoot')).y,W(S('RightFoot')).y),sRestH=W(sH).y;
 const rest=[];target.traverse(o=>{if(o.isBone)rest.push([o,o.position.clone(),o.quaternion.clone()]);});
 for(const clip of asset.animations.filter(c=>test.test(c.name))){
  for(const [o,p,r] of rest){o.position.copy(p);o.quaternion.copy(r);}target.updateMatrixWorld(true);
  mixer.stopAllAction();const act=mixer.clipAction(clip);act.setLoop(T.LoopOnce,1);act.clampWhenFinished=true;act.reset().play();mixer.setTime(0);source.updateMatrixWorld(true);
  // alinhamento de frente (só em torno do eixo vertical) e escala do quadril, medidos no 1º quadro
  const sx=W(sR).sub(W(sL)),tx=W(tR).sub(W(tL));const yaw=Math.atan2(tx.x,tx.z)-Math.atan2(sx.x,sx.z),align=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  const sGround=Math.min(W(S('LeftFoot')).y,W(S('RightFoot')).y),tGround=Math.min(W(Tg('LeftFoot')).y,W(Tg('RightFoot')).y);
  const s0=W(sH),t0=W(tH),ratio=(t0.y-tGround)/Math.max(1e-4,absY?sRestY:s0.y-sGround);if(absY)s0.y=sRestH;
  const tBasis0=basis(tH,tL,tR,tSp),tH0=tH.getWorldQuaternion(new T.Quaternion()),off=new T.Quaternion().setFromRotationMatrix(tBasis0).invert().multiply(tH0);
  const count=Math.max(1,Math.ceil(clip.duration*fps)),times=[],bones=[tH,...chain.map(c=>c.t)],vals=bones.map(()=>[]),pos=[];
  for(let f=0;f<=count;f++){
   const time=f/count*clip.duration;times.push(time);mixer.setTime(Math.min(time,clip.duration-1e-3));source.updateMatrixWorld(true); // o último quadro não pode dar a volta para o 1º
   // quadril: base da origem (girada pela frente) × deslocamento fixo do herói
   const sb=basis(sH,sL,sR,sSp),wq=align.clone().multiply(new T.Quaternion().setFromRotationMatrix(sb)).multiply(off);
   tH.parent.getWorldQuaternion(pq).invert();tH.quaternion.copy(pq.multiply(wq)).normalize();
   if(hips){const d=W(sH).sub(s0).multiplyScalar(ratio).applyQuaternion(align);const p=t0.clone().add(new T.Vector3(d.x*.3,d.y,d.z*.3));tH.parent.updateWorldMatrix(true,false);tH.parent.worldToLocal(p);tH.position.copy(p);pos.push(p.x,p.y,p.z);}
   tH.updateWorldMatrix(false,true);
   for(const c of chain){
    v1.copy(W(c.sc)).sub(W(c.s)).applyQuaternion(align).normalize();v2.copy(W(c.tc)).sub(W(c.t)).normalize();
    const cur=c.t.getWorldQuaternion(new T.Quaternion()),want=new T.Quaternion().setFromUnitVectors(v2,v1).multiply(cur);
    c.t.parent.getWorldQuaternion(pq).invert();c.t.quaternion.copy(pq.multiply(want)).normalize();c.t.updateWorldMatrix(false,true);
   }
   bones.forEach((b,i)=>{const a=vals[i],r=b.quaternion;if(a.length&&r.x*a.at(-4)+r.y*a.at(-3)+r.z*a.at(-2)+r.w*a.at(-1)<0)a.push(-r.x,-r.y,-r.z,-r.w);else a.push(r.x,r.y,r.z,r.w);});
  }
  const tracks=bones.map((b,i)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,vals[i]));if(pos.length)tracks.push(new T.VectorKeyframeTrack(tH.name+'.position',times,pos));
  clips[clip.name]=new T.AnimationClip(clip.name,clip.duration,tracks);
 }
 mixer.stopAllAction();mixer.uncacheRoot(source);target.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});
 return clips;
}
