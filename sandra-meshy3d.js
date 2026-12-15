// Mod 426 — Sandra/Mira com o modelo que o criador fez no Meshy (Sandra-meshy.glb, tools/glb/bake-sandra-meshy.mjs).
// Movimento secundário de cabelo, saia e mangas no vertex shader, depois do skinning: cada vértice traz _sway
// (R = quanto é solto, G = comprimento pendurado). O tecido fica para trás do movimento do quadril (mola amortecida por
// clone), ondula com um vento leve e nunca atravessa o chão local. Sem ossos extras e sem custo de CPU por vértice.
import {Vector3,Quaternion} from 'three';

export const SANDRA_MESHY_BUILD='sandra-meshy-426';
const LAG_MAX=.22;      // deslocamento máximo do atraso, em unidades locais do modelo (altura ~1,9)
const STIFF=26,DAMP=7.5; // mola do atraso (rápida o bastante para não "flutuar", lenta o bastante para o cabelo acompanhar)

const VERT_HEAD='attribute vec2 _sway;\nuniform vec3 uSwayLag;\nuniform float uSwayTime;\nuniform float uSwayAmp;\n';
const VERT_BODY=`
 {
  float sw=_sway.x*_sway.y;
  if(sw>0.001){
   float tip=sw*sw*(3.0-2.0*_sway.y)*1.25;                         // pontas balançam mais que a raiz
   vec3 lag=uSwayLag*tip;
   lag.y=max(lag.y,-0.35*length(lag.xz))+0.25*length(lag.xz)*tip;   // ao correr, o tecido sobe um pouco atrás
   float ph=uSwayTime*1.7+position.y*5.0+position.x*3.0;
   vec3 wind=vec3(sin(ph)*0.012+sin(ph*2.3+1.7)*0.006,0.0,cos(ph*0.8+0.6)*0.014)*sw*uSwayAmp;
   transformed+=lag+wind;
   transformed.y=max(transformed.y,0.006);
  }
 }`;

function patchMaterial(material){
 const m=material.clone();
 m.userData.sway={uSwayLag:{value:new Vector3()},uSwayTime:{value:0},uSwayAmp:{value:1}};
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,m.userData.sway);
  const hook='#include <skinning_vertex>';
  if(!shader.vertexShader.includes(hook))throw new Error('Sandra: skinning shader hook missing');
  shader.vertexShader=VERT_HEAD+shader.vertexShader.replace(hook,hook+VERT_BODY);
 };
 m.customProgramCacheKey=()=>SANDRA_MESHY_BUILD;
 return m;
}

/** Estado de mola por instância: segue o quadril em espaço de mundo e devolve o atraso em espaço local do modelo. */
function installSway(root){
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes._sway)meshes.push(o);});
 if(!meshes.length)return null;
 for(const mesh of meshes)mesh.material=patchMaterial(mesh.material);
 let hips=null;root.traverse(o=>{if(!hips&&o.isBone&&o.name==='Hips')hips=o;});
 const st={pos:new Vector3(),vel:new Vector3(),ready:false,last:0},wp=new Vector3(),q=new Quaternion(),off=new Vector3();
 const update=()=>{
  const now=performance.now()/1000,dt=Math.min(.05,st.ready?now-st.last:0);if(st.ready&&dt<=0)return;st.last=now;
  (hips||root).getWorldPosition(wp);
  if(!st.ready){st.pos.copy(wp);st.ready=true;}
  else{off.copy(wp).sub(st.pos);st.vel.addScaledVector(off,STIFF*dt).multiplyScalar(Math.exp(-DAMP*dt));st.pos.addScaledVector(st.vel,dt);}
  // atraso = onde a mola está menos onde o quadril está, levado para o espaço local da malha
  const mesh=meshes[0];mesh.matrixWorld.decompose(off,q,wp.clone());const s=new Vector3().setFromMatrixScale(mesh.matrixWorld).x||1;
  (hips||root).getWorldPosition(wp);off.copy(st.pos).sub(wp).applyQuaternion(q.invert()).divideScalar(s);
  if(off.length()>LAG_MAX)off.setLength(LAG_MAX);
  for(const m of meshes){const u=m.material.userData.sway;u.uSwayLag.value.copy(off);u.uSwayTime.value=now;}
 };
 for(const m of meshes)m.onBeforeRender=update;
 return{meshes,update};
}

/** Chamado no modelo carregado (molde invisível) e em cada clone que entra na cena. */
export function prepareSandraMeshy(model){
 model.userData.sandraMeshy=SANDRA_MESHY_BUILD;
 model.userData.onFoeClone=clone=>installSway(clone);
 installSway(model);
 return model;
}
