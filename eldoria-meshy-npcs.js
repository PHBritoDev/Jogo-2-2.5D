/** Eldória — NPCs Meshy recentes, sem Npc.glb, NpcEspecial ou personagens procedurais. */
import {vesteHomem,armarioDe,conjuntoDe,corteDe,COR_DO_ROSTO,CONJUNTOS} from './roupa-aldeao3d.js';
import {vesteCabelo} from './cabelo-aldeao3d.js';
import {endireita} from './postura-aldeao3d.js';
export const ELDORIA_NPC_MODELS=Object.freeze({
 man:'NPC_Masculino_Animado_Otimizado_1K.glb',
 woman:'MulherNpc-otimizado.glb',
 boy:'CriancaNpc-otimizado.glb',
 girl:'MeninaNpc-otimizado.glb',
 hair:'Cabelos.glb',
 clothes:'RoupaHomem.glb',
 boyShoes:'SapatoMenino.glb'
});
/** Mod 440 — variações repintadas no Meshy: a MESMA malha e o mesmo esqueleto da base, com roupa, rosto e cabelo pintados
 *  próprios (tools/npc/montar-npcs.mjs). Os pacotes NpcClipes-* trazem os clipes da biblioteca do Meshy redirecionados para cada
 *  base (parado, conversar, escutar, olhar em volta, colher, pegar do chão, concordar, sentar, cochilar, acenar). */
export const ELDORIA_NPC_VARIANTS=Object.freeze({
 'Homem-Ferreiro':{sex:'man',file:'Npc-Homem-Ferreiro.glb',barba:true},'Homem-Lavrador':{sex:'man',file:'Npc-Homem-Lavrador.glb',barba:true},
 'Homem-Mercador':{sex:'man',file:'Npc-Homem-Mercador.glb',barba:true},'Homem-Idoso':{sex:'man',age:'elder',file:'Npc-Homem-Idoso.glb',barba:true},
 'Mulher-Padeira':{sex:'woman',file:'Npc-Mulher-Padeira.glb'},'Mulher-Pescadora':{sex:'woman',file:'Npc-Mulher-Pescadora.glb'},
 'Mulher-Camponesa':{sex:'woman',file:'Npc-Mulher-Camponesa.glb'},'Mulher-Idosa':{sex:'woman',age:'elder',file:'Npc-Mulher-Idosa.glb'},
 'Menino-Aprendiz':{sex:'boy',file:'Npc-Menino-Aprendiz.glb'},'Menina-Florzinha':{sex:'girl',file:'Npc-Menina-Florzinha.glb'}
});
export const ELDORIA_NPC_CLIP_PACKS=Object.freeze({man:'NpcClipes-Homem.glb',woman:'NpcClipes-Mulher.glb',boy:'NpcClipes-Menino.glb',girl:'NpcClipes-Menina.glb'});
/** Rodízio: quem não pede variação recebe a próxima da fila do seu tipo (null = a base original, com cabelo e roupa por código).
 *  Pedidos seguidos (a mesma rua, a mesma praça) nunca saem iguais. look.variant fixa uma (ou null para a base). */
export const ELDORIA_NPC_ROTATION=Object.freeze({man:['Homem-Lavrador','Homem-Mercador','Homem-Ferreiro',null],elder_man:['Homem-Idoso'],
 woman:['Mulher-Padeira','Mulher-Camponesa','Mulher-Pescadora',null],elder_woman:['Mulher-Idosa'],boy:['Menino-Aprendiz',null],girl:['Menina-Florzinha',null]});
export function pickNpcVariant(counter,sex,age,look={}){
 if(look&&look.variant!==undefined)return look.variant;
 const key=(age==='elder'?'elder_':'')+sex,list=ELDORIA_NPC_ROTATION[key]||ELDORIA_NPC_ROTATION[sex]||[null],i=counter[key]||0;counter[key]=i+1;return list[i%list.length];
}
/** Clipes por papel: parado varia por pessoa (nunca o quadro congelado da caminhada); sentado anima de verdade. */
export const NPC_IDLE_CLIPS=Object.freeze({man:['Idle_3','Idle_9'],woman:['Idle_7','Idle_3','Idle_9'],boy:['Idle_9','Idle_3'],girl:['Idle_7','Idle_9']});
export function npcRoleClipName(role,sex,age,seed,{seat=false}={}){
 if(role==='idle'){const L=NPC_IDLE_CLIPS[sex]||NPC_IDLE_CLIPS.man;return L[Math.abs(seed|0)%L.length];}
 if(role==='sit')return seat?(age==='elder'?'Dozing_Elderly':sex==='woman'||sex==='girl'?'Chair_Sit_Idle_F':'Chair_Sit_Idle_M'):'Sit_Cross_Legged_on_Floor';
 return null;
}
export const ELDORIA_NPC_ROLES=Object.freeze([
 {role:'vendedor-idoso',sex:'man',job:'organiza provisoes com dificuldade'},
 {role:'vendedor-meia-idade',sex:'man',job:'vigia alimentos e conversa'},
 {role:'vendedora-meia-idade',sex:'woman',job:'separa os frutos ainda aproveitaveis'},
 {role:'morador-desmaiado',sex:'man',job:'sem forcas junto a uma casa'},
 {role:'moradora-desmaiada',sex:'woman',job:'desmaiada longe da passagem'},
 {role:'morador-sentado',sex:'man',job:'descansa sem forcas perto da praca'},
 {role:'moradora-caminhando',sex:'woman',job:'caminha lentamente em busca de ajuda'}
]);
/** Caixa REAL da malha deformada pelo esqueleto. Box3.setFromObject sozinho
 * subestima ou superestima GLBs Meshy com rig importado. */
export function measureMeshyNpcBounds(THREE,root){
 root.updateMatrixWorld(true);
 const box=new THREE.Box3();box.makeEmpty();
 const vertex=new THREE.Vector3();
 root.traverse(obj=>{
  if(!obj.isMesh||!obj.visible||!obj.geometry)return;
  const pos=obj.geometry.attributes&&obj.geometry.attributes.position;
  const boneFn=obj.applyBoneTransform||obj.boneTransform;
  if(obj.isSkinnedMesh&&obj.skeleton&&pos&&typeof boneFn==='function'){
   obj.skeleton.update();
   for(let i=0;i<pos.count;i++){
    vertex.fromBufferAttribute(pos,i);
    boneFn.call(obj,i,vertex);
    vertex.applyMatrix4(obj.matrixWorld);
    if(Number.isFinite(vertex.x)&&Number.isFinite(vertex.y)&&Number.isFinite(vertex.z))box.expandByPoint(vertex);
   }
  }else{
   if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();
   if(obj.geometry.boundingBox)box.union(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld));
  }
 });
 return box;
}
/** Localiza a cabeça pela geometria deformada (não pelos ossos com pivôs deslocados). */
function crownOfMeshy(THREE,root,bounds){
 const top=bounds.max.y,h=bounds.getSize(new THREE.Vector3()).y,mid=bounds.getCenter(new THREE.Vector3());
 const from=top-Math.min(.25,h*.22);
 const p=new THREE.Vector3();let sumX=0,sumZ=0,n=0;
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||!o.visible||!o.geometry?.attributes?.position)return;
  const arr=o.geometry.attributes.position,skin=o.applyBoneTransform||o.boneTransform;
  if(o.isSkinnedMesh&&o.skeleton)o.skeleton.update();
  const skip=Math.max(1,Math.floor(arr.count/8000));
  for(let i=0;i<arr.count;i+=skip){
   p.fromBufferAttribute(arr,i);
   if(o.isSkinnedMesh&&typeof skin==='function')skin.call(o,i,p);
   p.applyMatrix4(o.matrixWorld);
   if(p.y<from||p.y>top+.02||Math.abs(p.x-mid.x)>.45||Math.abs(p.z-mid.z)>.45)continue;
   sumX+=p.x;sumZ+=p.z;n++;
  }
 });
 return n>=3?{x:sumX/n,z:sumZ/n}:{x:mid.x,z:mid.z};
}
/* ===================== NPCs vivos (Mod 318+): cabelo encaixado no crânio, cores, barba e olhar ===================== */
/** Cores de cabelo plausíveis: [tom escuro, tom claro] para o mapa de gradiente sobre a luminância da textura original. */
export const ELDORIA_HAIR_COLORS=Object.freeze({
 preto:[0x0b0a09,0x2b2622],castanho:[0x1d120b,0x5a3b24],castanhoClaro:[0x2f1e12,0x8a643f],ruivo:[0x3a1408,0xa4502a],
 loiro:[0x5a4426,0xd8bf86],grisalho:[0x4a4744,0xc9c6c0],branco:[0x7b7874,0xe9e6e1]
});
const HEAD_BONE=/^(head|headend|headfront)$/i;
/** Vértices da malha ancorados à cabeça (peso ≥ .5 nos ossos da cabeça), já deformados pela pose, em mundo. */
export function meshyHeadVertices(THREE,model){
 const out=[],v=new THREE.Vector3();model.updateMatrixWorld(true);
 model.traverse(o=>{if(!o.isSkinnedMesh||!o.geometry?.attributes?.skinIndex)return;o.skeleton.update();
  const ids=new Set();o.skeleton.bones.forEach((b,i)=>{if(HEAD_BONE.test(b.name))ids.add(i);});
  const P=o.geometry.attributes.position,SI=o.geometry.attributes.skinIndex,SW=o.geometry.attributes.skinWeight;
  for(let i=0;i<P.count;i++){const w=(ids.has(SI.getX(i))?SW.getX(i):0)+(ids.has(SI.getY(i))?SW.getY(i):0)+(ids.has(SI.getZ(i))?SW.getZ(i):0)+(ids.has(SI.getW(i))?SW.getW(i):0);
   if(w<.5)continue;v.fromBufferAttribute(P,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);out.push(v.x,v.y,v.z);}});
 return out;
}
/** Referencial da cabeça: centro, eixo frontal (Head → headfront, no plano), raios, coroa, nariz e queixo. */
export function meshyHeadFrame(THREE,model,headPts){
 let head=null,front=null;model.traverse(o=>{if(!o.isBone)return;if(!head&&/^head$/i.test(o.name))head=o;if(!front&&/^headfront$/i.test(o.name))front=o;});
 const n=headPts.length/3;if(n<30)return null;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const x=headPts[i*3],y=headPts[i*3+1],z=headPts[i*3+2];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z);}
 const c=new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),f=new THREE.Vector3(0,0,1);
 if(head&&front){const a=head.getWorldPosition(new THREE.Vector3()),b=front.getWorldPosition(new THREE.Vector3());f.set(b.x-a.x,0,b.z-a.z);}
 if(f.lengthSq()<1e-8){const q=new THREE.Quaternion();model.getWorldQuaternion(q);f.set(0,0,1).applyQuaternion(q).setY(0);}
 f.normalize();const r=new THREE.Vector3(f.z,0,-f.x);
 // coordenadas (u lateral, v vertical, w frontal) relativas ao centro
 const U=new Float32Array(n),V=new Float32Array(n),W=new Float32Array(n);let ru=0,rw=0,wMax=-1e9,noseV=0;
 for(let i=0;i<n;i++){const dx=headPts[i*3]-c.x,dy=headPts[i*3+1]-c.y,dz=headPts[i*3+2]-c.z;U[i]=dx*r.x+dz*r.z;V[i]=dy;W[i]=dx*f.x+dz*f.z;ru=Math.max(ru,Math.abs(U[i]));rw=Math.max(rw,Math.abs(W[i]));if(W[i]>wMax){wMax=W[i];noseV=V[i];}}
 let chinV=1e9;for(let i=0;i<n;i++)if(W[i]>wMax*.35&&Math.abs(U[i])<.03)chinV=Math.min(chinV,V[i]);
 return {c,f,r,U,V,W,n,ru,rv:(y1-y0)/2,rw,crownV:y1-c.y,noseV,chinV:chinV<1e8?chinV:-(y1-y0)/2,wMax,head,front};
}
const smoothstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
/** Compartilha downloads entre instâncias. Nenhuma malha substituta por código se o GLB falhar. */
export function createMeshyNpcFactory({THREE,GLTFLoader,cloneSkinned,groundHeightAt}){
 const loader=new GLTFLoader(),cache=new Map(),rotation={};
 const load=file=>{
  if(!cache.has(file))cache.set(file,new Promise((resolve,reject)=>loader.load('./'+file,resolve,undefined,reject)));
  return cache.get(file);
 };
 const clipFor=(clips,role)=> {
  const tests=role==='walk'?[/walk/i,/idle|breath/i]:role==='down'?[/side.?lying|falling.?down|knock.?down|lie|sleep|dead|down/i,/idle|breath/i]:role==='sit'?[/sit|sitting|rest/i,/arise/i,/idle|breath/i]:[/idle|breath|stand/i];
  for(const re of tests){const found=clips.find(c=>re.test(c.name)&&!/(attack|combat|sword)/i.test(c.name));if(found)return found;}
  return null;
 };
 /** Quem tem nome (o chamador pediu um visual) é sempre igual em qualquer lugar; quem é só morador varia com o ponto. */
 const sementeDe=(look,pos)=>{if(look.variant===undefined&&!look.hair)return pos;const s=[look.variant,look.hair,look.hairColor,look.beard,look.outfit].join();let h=7;for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return Math.abs(h);};
 const corpoDe=src=>{let c=null;src.traverse(o=>{if(!c&&o.isSkinnedMesh)c=o;});return c;};
 /** Mod 532: roupa de pano por cima; o corpo coberto sai do desenho. Devolve true quando a pessoa está de chapéu (sem cabelo por baixo). */
 function poeRoupa(src,roupas,{sex,age,variant,look,semente,role='idle'}){
  const conj=sex==='boy'?'menino':look.conjunto||conjuntoDe(variant,age==='elder',semente,role),chapeu=!!CONJUNTOS[conj].chapeu&&(look.chapeu??semente%5<2)&&role!=='down'&&role!=='sit';
  src.updateMatrixWorld(true);const corpo=corpoDe(src);if(corpo)vesteHomem(THREE,corpo,armarioDe(roupas),{conjunto:conj,paleta:look.outfit??semente,chapeu});return chapeu;
 }
 /** Mod 553: corte e barba já vêm modelados na cabeça deste corpo e seguem os ossos dele (cabelo-aldeao3d.js). */
 async function poeCabelo(src,{sex,age,V,look,seed,hair=true}){
  const style=look.hair||(sex==='woman'||sex==='girl'?'long':'short'),barba=sex==='man'&&{short:'BarbaCurta',full:'BarbaCheia'}[look.beard],pelos=[];
  if(hair)pelos.push([style==='balding'&&sex==='man'?'Calvo':style==='buzz'?'Curto':look.corte||corteDe(sex,age,seed),look.hairColor]);if(barba&&!V?.barba)pelos.push([barba,look.beardColor||look.hairColor]);
  if(pelos.length)try{const cena=(await load(ELDORIA_NPC_MODELS.hair)).scene,corpo=corpoDe(src);
   for(const [corte,cor] of pelos)if(!vesteCabelo(THREE,corpo,cena,{sexo:sex,corte,cores:ELDORIA_HAIR_COLORS[cor]||ELDORIA_HAIR_COLORS.castanho}))console.warn('Corte de cabelo sem modelo:',sex,corte);
  }catch(e){console.warn('Cabelo não foi aplicado:',e);}
 }
 /** Mod 558: veste e penteia um corpo já clonado fora daqui (a Mestra e o campeão lutam com o corpo de um morador). */
 async function veste(src,{sex,age='adult',look={},x=0,z=0}){
  const V=ELDORIA_NPC_VARIANTS[look.variant]||null,seed=Math.abs(Math.round(x*7.3+z*3.1)),semente=sementeDe(look,seed);if(V?.age)age=V.age;look={hairColor:COR_DO_ROSTO[look.variant],...look};
  const roupas=sex==='man'?await load(ELDORIA_NPC_MODELS.clothes).catch(()=>null):null,chapeu=roupas&&poeRoupa(src,roupas,{sex,age,variant:look.variant,look,semente});
  await poeCabelo(src,{sex,age,V,look,seed,hair:!chapeu});
 }
 async function create({sex,age='adult',role='idle',x,z,yaw=0,hair=true,hairToHead=true,look={}}){
  const semente=sementeDe(look,Math.abs(Math.round(x*7.3+z*3.1))),variant=pickNpcVariant(rotation,sex,age,look),V=variant?ELDORIA_NPC_VARIANTS[variant]:null;
  if(V){if(V.age&&age==='adult')age=V.age;look={hairColor:COR_DO_ROSTO[variant],...look};if(V.age==='elder'&&sex==='man'&&semente%2)hair=false;}
  const file=V?V.file:ELDORIA_NPC_MODELS[sex];if(!file)throw Error('NPC Meshy desconhecido: '+sex);
  const [gltf,roupas,pack]=await Promise.all([load(file),sex==='man'||sex==='boy'?load(sex==='boy'?ELDORIA_NPC_MODELS.boyShoes:ELDORIA_NPC_MODELS.clothes).catch(e=>{console.warn('Roupa não carregou',e);return null;}):null,ELDORIA_NPC_CLIP_PACKS[sex]?load(ELDORIA_NPC_CLIP_PACKS[sex]).catch(()=>null):null]);
  const src=cloneSkinned(gltf.scene),box=measureMeshyNpcBounds(THREE,src);
  const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  if(size.y<.01||!Number.isFinite(size.y))throw Error('Altura NPC invalida: '+file);
  const target=sex==='boy'||sex==='girl'?1.18:age==='elder'?1.57:1.72;
  const k=target/size.y,holder=new THREE.Group(),body=new THREE.Group();
  // Normaliza dimensoes mantendo rig e clips no mesmo espaço local.
  src.scale.setScalar(k);src.position.set(-center.x*k,-box.min.y*k,-center.z*k);
  body.add(src);holder.add(body);holder.name='NPC-Meshy-'+sex+'-'+role;
  holder.position.set(x,groundHeightAt(x,z),z);holder.rotation.y=yaw;
  const nativeDown=role==='down'&&(gltf.animations||[]).some(c=>/side.?lying|falling.?down|knock.?down|sleep|lying/i.test(c.name));
  if(role==='down'&&!nativeDown){
   body.rotation.z=(sex==='woman'||sex==='girl'?-1:1)*Math.PI/2;
   body.rotation.x=.12;
   holder.updateMatrixWorld(true);
   const lying=measureMeshyNpcBounds(THREE,holder);
   body.position.y+=groundHeightAt(x,z)-lying.min.y+.035;
  }
  const seed=Math.abs(Math.round(x*7.3+z*3.1)),allClips=(gltf.animations||[]).concat(pack?pack.animations.filter(c=>!(gltf.animations||[]).some(n=>n.name===c.name)):[]);
  {let c=null;src.traverse(o=>{if(!c&&o.isSkinnedMesh)c=o;});for(const a of allClips)endireita(THREE,a,c);} // costas retas, ombro baixo, braço solto
  const roleName=npcRoleClipName(role,sex,age,seed,{seat:!!look.seat}),roleClip=roleName&&allClips.find(c=>c.name===roleName);
  if(role==='sit'&&!roleClip){
   body.rotation.x=-.14;
   holder.updateMatrixWorld(true);
   const sitting=measureMeshyNpcBounds(THREE,holder);
   body.position.y+=groundHeightAt(x,z)-sitting.min.y+.025;
  }
  src.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;const m=o.material;if(m?.map&&m.emissive&&!m.emissiveMap){m.emissiveMap=m.map;m.emissive.setRGB(.2,.165,.14);m.needsUpdate=true;}}}); // luz quente própria: na sombra da barraca a pele não fica cinza
  if(roupas&&poeRoupa(src,roupas,{sex,age,variant,look,semente,role}))hair=false;
  const nativeClips=allClips;
  // Em alguns GLBs só há Walking/Running: evitar a pose rígida em T.
  const clip=roleClip||clipFor(nativeClips,role)||nativeClips.find(c=>/walking/i.test(c.name))||null;
  const mixer=clip?new THREE.AnimationMixer(src):null;
  const action=mixer?mixer.clipAction(clip):null;
  if(action){
   action.play();
   if(roleClip){action.time=(seed*.137%1)*clip.duration;mixer.update(0);} // anima de verdade, cada um numa fase
   if(roleClip&&role==='sit'){let hb=null;src.traverse(o=>{if(!hb&&o.isBone&&/^hips$/i.test(o.name))hb=o;});if(hb){holder.updateMatrixWorld(true);const l=holder.worldToLocal(hb.getWorldPosition(new THREE.Vector3()));body.position.x-=l.x;body.position.z-=l.z;}} // o quadril fica sobre o assento (x,z)
   if(!roleClip&&(role==='idle'||role==='sit'||role==='down')){
    // Captura uma pose natural do clipe, mas não anima caminhada parado.
    const fraction=role==='down'&&nativeDown?.90:role==='sit'?.32:.28;
    mixer.update(Math.min(Math.max(clip.duration*fraction,.08),Math.max(.55,clip.duration*.95)));
    action.paused=true;
   }
  }
  const style=look.hair||(sex==='woman'||sex==='girl'?'long':'short');
  await poeCabelo(src,{sex,age,V,look,seed,hair});
  // O corpo já foi normalizado antes do cabelo. Nunca redimensionar o CORPO
  // para compensar a altura de um acessório: foi a causa da regressão anterior.
  holder.updateMatrixWorld(true);
  let finalBox=measureMeshyNpcBounds(THREE,holder);
  if(finalBox.isEmpty())throw Error('NPC sem geometria visível: '+file);
  const dimensions=finalBox.getSize(new THREE.Vector3());
  if(Math.max(dimensions.x,dimensions.y,dimensions.z)>3.0)
   throw Error('Dimensões anormais do NPC '+file+' ('+dimensions.toArray()+')');
  const base=groundHeightAt(x,z);
  holder.position.y+=base-finalBox.min.y+.015;
  // Centralização horizontal após a pose real, importante para quem está deitado.
  const pivot=finalBox.getCenter(new THREE.Vector3());
  holder.position.x+=x-pivot.x;holder.position.z+=z-pivot.z;
  holder.updateMatrixWorld(true);
  finalBox=measureMeshyNpcBounds(THREE,holder);
  return {holder,mixer,action,role,file,animations:nativeClips,model:src,actualHeight:finalBox.getSize(new THREE.Vector3()).y,hair:hair&&(style==='short'||style==='long')?ELDORIA_NPC_MODELS.hair:null,look,variant,idleName:NPC_IDLE_CLIPS[sex]?NPC_IDLE_CLIPS[sex][seed%NPC_IDLE_CLIPS[sex].length]:null,clips:nativeClips.map(c=>c.name)};
 }
 return {create,veste};
}
