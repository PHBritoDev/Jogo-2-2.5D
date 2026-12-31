import {combatMove,WEAPON_STYLES} from './combat-choreography3d.js';
import {makeEnergy,energyStep,energyTouches,energyFalloff,PROTA_DASH} from './prota-combat3d.js';
/** Mod 231. Deterministic sword combat, independent of Three, DOM and wall time. */
/* Mod 467: cada espada da loja tem o seu rito. `beats` = instantes de dano em área: k = multiplicador do dano da espada,
 * r = raio (m), at = em volta do herói ou do alvo marcado; `tempo` = [instante do rito, instante do clipe] (gesto com paradas);
 * `corta` = trechos em que a lâmina risca o ar; `vira` = ajuste de frente do clipe; `segue` = m/s em direção ao alvo. */
export const SWORD_RITES=Object.freeze({
 prota:{name:'Passagem do Julgamento',label:'PASSAGEM',mana:28,cooldown:12,duration:1.95,clip:'Rite_Judgment'},
 aurora:{name:'Quatro Dívidas',label:'DÍVIDAS',mana:38,cooldown:16,duration:2.30,clip:'Rite_Eclipse'},
 vigilia:{name:'Noite de Caça',label:'CAÇADA',mana:30,cooldown:13,duration:1.95,clip:'Esp467_vigilia_rito_0',giros:2,segue:3.4,tempo:[[0,0],[1.95,2.46]],corta:[[.08,1.42]],
  beats:[{t:.24,k:.32,r:4.8,at:'hero'},{t:.44,k:.32,r:4.8,at:'hero'},{t:.64,k:.32,r:4.8,at:'hero'},{t:.84,k:.32,r:4.8,at:'hero'},{t:1.04,k:.32,r:4.8,at:'hero'},{t:1.32,k:1.4,r:7,at:'hero'}]},
 quantum:{name:'Dragões Gêmeos',label:'DRAGÕES',mana:36,cooldown:16,duration:2.10,clip:'Esp467_quantum_rito_0',range:11,vira:1.11,tempo:[[0,0],[.5,.40],[.64,.66],[.95,1.10],[2.1,1.62]],corta:[[.46,.68]],
  beats:[{t:.62,k:.5,r:2.4,at:'alvo'},{t:.95,k:.3,r:3,at:'alvo'},{t:1.13,k:.3,r:3,at:'alvo'},{t:1.31,k:.3,r:3,at:'alvo'},{t:1.49,k:.3,r:3,at:'alvo'},{t:1.80,k:1.6,r:6.5,at:'alvo'}]},
 celeste:{name:'Coroa do Meio-Dia',label:'MEIO-DIA',mana:42,cooldown:18,duration:1.95,clip:'Esp467_celeste_rito_0',vira:1.3,tempo:[[0,0],[.42,.40],[1.08,.52],[1.26,.84],[1.95,.95]],corta:[[.12,.40],[1.08,1.30]],
  beats:[{t:.42,k:.3,r:2.6,at:'hero'},{t:.76,k:.3,r:3.6,at:'hero'},{t:1.22,k:1.9,r:8.5,at:'hero'},{t:1.46,k:.4,r:8.5,at:'hero'},{t:1.70,k:.4,r:8.5,at:'hero'}]},
 sakura:{name:'Mil Pétalas',label:'PÉTALAS',mana:38,cooldown:17,duration:2.15,clip:'Esp467_sakura_rito_0',range:11,tempo:[[0,0],[.42,.36],[.62,.62],[1.32,1.12],[1.58,2.05],[1.74,2.38],[2.15,2.70]],corta:[[.40,1.20],[1.56,1.84]],
  beats:[{t:.50,k:.34,r:3,at:'alvo'},{t:.70,k:.34,r:3,at:'alvo'},{t:.90,k:.34,r:3,at:'alvo'},{t:1.10,k:.34,r:3,at:'alvo'},{t:1.30,k:.34,r:3,at:'alvo'},{t:1.72,k:1.75,r:7,at:'alvo'}]}
});
export const SWORD_COMBO=Object.freeze([
 {clip:'Rite_Crescent',duration:.72,open:.235,close:.41,buffer:.28,multiplier:1},
 {clip:'Rite_Reverse',duration:.70,open:.205,close:.41,buffer:.27,multiplier:1.12},
 {clip:'Rite_Ascendant',duration:.86,open:.255,close:.46,buffer:.34,multiplier:1.32}
]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const copy=p=>({x:p.x,y:p.y,z:p.z});
const BLADE_SWEEP_RAILS=Object.freeze([0,.25,.5,.75,1]);
// Conservative frame envelope for 20/30 FPS crossings; the hard cap is the longest squad dash.
// Current actors reach 14 m/s (Véraxion); Demon1's leap dash covers 11 m/s × .30 s = 3.3 m.
const TARGET_SWEEP_MAX_SPEED=PROTA_DASH.distance/PROTA_DASH.travel;
const TARGET_SWEEP_MAX_DISTANCE=3.3;
const TARGET_SWEEP_MARGIN=.25;
const distance3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function snapshotSquadActors(snapshots,others,focus,epoch){
 const remember=(actor,id=actor?.id)=>{
  if(!actor?.alive||id==null||!Number.isFinite(actor.x)||!Number.isFinite(actor.y)||!Number.isFinite(actor.z))return;
  let position=snapshots.get(id);
  if(!position){position={x:actor.x,y:actor.y,z:actor.z,epoch};snapshots.set(id,position);}
  else{position.x=actor.x;position.y=actor.y;position.z=actor.z;position.epoch=epoch;}
 };
 for(const other of others||[])remember(other);
 // The world target keeps siegeEpoch as its public id; snapshot the real squad actor id for focus handoffs.
 remember(focus,focus?.squadActorId??focus?.id);
 for(const [id,position] of snapshots)if(position.epoch!==epoch)snapshots.delete(id);
 return snapshots;
}
const ENERGY_OCCLUSION_STEP=.008;
const PASSAGE_COLLISION_STEP=ENERGY_OCCLUSION_STEP;
/** Resolve the source and damage class for a secondary squad contact.
 * Waves push along their travel direction; sectors push radially from their origin.
 * Physical blade contacts keep the hero as their source.
 */
export function swordSideHitContext(meta,target,fallback){
 const energy=meta?.wave||meta?.energy;
 if(!energy)return{x:fallback.x,z:fallback.z,kind:meta?.kind==='spell'||meta?.by==='judgment'?'spell':'melee'};
 const direction=energy.direction;
 if(direction&&Number.isFinite(direction.x)&&Number.isFinite(direction.z)){
  const len=Math.hypot(direction.x,direction.z);
  if(len>1e-5)return{x:target.x-direction.x/len,z:target.z-direction.z/len,kind:'spell'};
 }
 // Degenerate/missing wave vectors still have a deterministic travel heading.
 if((meta?.wave||energy.kind==='wave')&&Number.isFinite(energy.yaw)){
  return{x:target.x-Math.sin(energy.yaw),z:target.z-Math.cos(energy.yaw),kind:'spell'};
 }
 if(Number.isFinite(energy.x)&&Number.isFinite(energy.z)){
  const dx=target.x-energy.x,dz=target.z-energy.z;
  if(Math.hypot(dx,dz)>1e-5)return{x:energy.x,z:energy.z,kind:'spell'};
  // A target exactly at a radial sector's origin has no radial normal; use its authored yaw.
  if(Number.isFinite(energy.yaw))return{x:target.x-Math.sin(energy.yaw),z:target.z-Math.cos(energy.yaw),kind:'spell'};
 }
 return{x:fallback.x,z:fallback.z,kind:'spell'};
}
export function segmentDistance(p,a,b){const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=x*x+y*y+z*z,t=l?clamp(((p.x-a.x)*x+(p.y-a.y)*y+(p.z-a.z)*z)/l,0,1):0;return Math.hypot(p.x-a.x-x*t,p.y-a.y-y*t,p.z-a.z-z*t);}
/** Includes the spawn segment: a blade reaching past a thin wall cannot emit behind it. */
export function segmentBlocked(a,b,blocked,maxStep=.06){if(blocked(a))return true;const step=Number.isFinite(maxStep)&&maxStep>0?maxStep:.06,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/step));for(let i=1;i<=n;i++){const u=i/n;if(blocked({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u}))return true;}return false;}
/** Sweep the true blade, interpolating both endpoints, against a vertical capsule. */
export function bladeContact(a,b,c,d,target,radius=.48){
 const travel=Math.max(Math.hypot(c.x-a.x,c.y-a.y,c.z-a.z),Math.hypot(d.x-b.x,d.y-b.y,d.z-b.z)),n=Math.max(1,Math.ceil(travel/.06));
 for(let i=0;i<=n;i++){const u=i/n,base={x:a.x+(c.x-a.x)*u,y:a.y+(c.y-a.y)*u,z:a.z+(c.z-a.z)*u},tip={x:b.x+(d.x-b.x)*u,y:b.y+(d.y-b.y)*u,z:b.z+(d.z-b.z)*u};
  for(let j=0;j<=4;j++){const p={x:target.x,y:target.y+(j/4-.5)*(target.height||1.7),z:target.z};if(segmentDistance(p,base,tip)<=radius)return true;}
 }return false;
}
function closestOnSegment(p,a,b){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=x*x+y*y+z*z,t=l?clamp(((p.x-a.x)*x+(p.y-a.y)*y+(p.z-a.z)*z)/l,0,1):0;
 return{x:a.x+x*t,y:a.y+y*t,z:a.z+z*t};
}
/** Conservative broadphase: the interpolated blade quad must overlap the target capsule AABB. */
function bladeSweepMayTouch(bounds,target,hitRadius=.6){
 if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.y)||!Number.isFinite(target.z))return false;
 const r=Number.isFinite(hitRadius)&&hitRadius>0?hitRadius:.6,half=(target.height||1.7)*.5;
 return target.x+r>=bounds.minX&&target.x-r<=bounds.maxX&&
  target.y+half+r>=bounds.minY&&target.y-half-r<=bounds.maxY&&
  target.z+r>=bounds.minZ&&target.z-r<=bounds.maxZ;
}
const BLADE_COLLISION_CACHE_TTL=1/60-.001;
/** Cache only occluded LOS rays for less than one 60Hz frame; never cache a clear collision result. */
function bladeOcclusionCached(a,target,from,now){
 const cache=a?.bladeOcclusion,entry=cache?.get(target?.id);
 if(!entry)return false;
 const same=from&&entry.from.x===from.x&&entry.from.y===from.y&&entry.from.z===from.z&&
  entry.target.x===target.x&&entry.target.y===target.y&&entry.target.z===target.z;
 if(same&&now-entry.time<BLADE_COLLISION_CACHE_TTL)return true;
 cache.delete(target.id);return false;
}
function rememberBladeOcclusion(a,target,from,now){
 if(!a||!target||target.id==null||!from)return;
 const cache=a.bladeOcclusion||(a.bladeOcclusion=new Map());
 cache.set(target.id,{from:copy(from),target:copy(target),time:now});
}
/** Returns the capsule-surface point facing the swept blade, not an occluded point inside the actor. */
/** Builds the unoccluded part of the swept blade and remembers the first wall crossed. */
function bladeSweepFrames(a,b,c,d,blocked=()=>false){
 const travel=Math.max(Math.hypot(c.x-a.x,c.y-a.y,c.z-a.z),Math.hypot(d.x-b.x,d.y-b.y,d.z-b.z)),n=Math.max(1,Math.ceil(travel/.06)),frames=[];
 let previous=null;
 for(let i=0;i<=n;i++){
  const u=i/n,base={x:a.x+(c.x-a.x)*u,y:a.y+(c.y-a.y)*u,z:a.z+(c.z-a.z)*u},tip={x:b.x+(d.x-b.x)*u,y:b.y+(d.y-b.y)*u,z:b.z+(d.z-b.z)*u};
  // Trace five rails through the moving blade between poses; coarse 6cm pose samples
  // alone can tunnel through a 1cm wall even when each endpoint pose is clear.
  if(previous&&base.x===previous.base.x&&base.y===previous.base.y&&base.z===previous.base.z&&
   tip.x===previous.tip.x&&tip.y===previous.tip.y&&tip.z===previous.tip.z)continue;
  if(previous)for(const rail of BLADE_SWEEP_RAILS){
   const from={x:previous.base.x+(previous.tip.x-previous.base.x)*rail,y:previous.base.y+(previous.tip.y-previous.base.y)*rail,z:previous.base.z+(previous.tip.z-previous.base.z)*rail};
   const to={x:base.x+(tip.x-base.x)*rail,y:base.y+(tip.y-base.y)*rail,z:base.z+(tip.z-base.z)*rail};
   if(from.x===to.x&&from.y===to.y&&from.z===to.z)continue;
   if(segmentBlocked(from,to,blocked,.008))return{frames,blocked:true};
  }
  // A thin wall may contain the hilt at the first pose while later samples are already outside it.
  if(segmentBlocked(base,tip,blocked,.008))return{frames,blocked:true};
  previous={base,tip};frames.push(previous);
 }
 return{frames,blocked:false};
}
/** Returns the capsule-surface point at first contact, only before the first wall crossed. */
function bladeContactPoint(frames,target,hitRadius=.48,origin=null){
 if(!frames?.length)return null;
 let bestAxisPoint=null,bestBladePoint=null,bestFrame=null,bestDistance=Infinity;
 for(const frame of frames){
  let frameAxis=null,frameBlade=null,frameDistance=Infinity;
  for(let j=0;j<=4;j++){
   const p={x:target.x,y:target.y+(j/4-.5)*(target.height||1.7),z:target.z},q=closestOnSegment(p,frame.base,frame.tip),distance=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
   if(distance<frameDistance){frameDistance=distance;frameAxis=p;frameBlade=q;}
  }
  if(frameAxis&&frameDistance<=hitRadius){bestAxisPoint=frameAxis;bestBladePoint=frameBlade;bestFrame=frame;bestDistance=frameDistance;break;}
 }
 if(!bestAxisPoint)return null;
 // Point from the capsule axis toward the blade: place the slash on the visible contact surface.
 let nx=bestBladePoint.x-bestAxisPoint.x,ny=bestBladePoint.y-bestAxisPoint.y,nz=bestBladePoint.z-bestAxisPoint.z,len=bestDistance;
 if(len<1e-5&&origin&&Number.isFinite(origin.x)&&Number.isFinite(origin.z)){nx=origin.x-bestAxisPoint.x;ny=0;nz=origin.z-bestAxisPoint.z;len=Math.hypot(nx,nz);}
 if(!Number.isFinite(len)||len<1e-5){
  const dx=bestFrame.tip.x-bestFrame.base.x,dz=bestFrame.tip.z-bestFrame.base.z;nx=-dz;nz=dx;ny=0;len=Math.hypot(nx,nz);
  if(len<1e-5){nx=0;ny=0;nz=1;len=1;}
  if(origin&&Number.isFinite(origin.x)&&Number.isFinite(origin.z)&&
    nx*(origin.x-bestAxisPoint.x)+nz*(origin.z-bestAxisPoint.z)<0){nx=-nx;nz=-nz;}
 }
 const surfaceRadius=target.radius||.48;
 return{x:bestAxisPoint.x+nx/len*surfaceRadius,y:bestAxisPoint.y+ny/len*surfaceRadius,z:bestAxisPoint.z+nz/len*surfaceRadius};
}
/** On a stationary pose, resolve contact + damage LOS before the expensive blade rails.
 * A cached blocked LOS is conservative; a clear LOS always performs the full blade/wall sweep.
 */
function stationaryBladeVisibility(a,base,tip,candidates,origin,blocked,now){
 const frames=[{base,tip}],occluded=new Set(),visible=new Set();
 if(!origin||!Number.isFinite(origin.x)||!Number.isFinite(origin.y)||!Number.isFinite(origin.z))
  return{frames,occluded,visible,needsSweep:true};
 for(const item of candidates){
  const target=item.target;
  if(!bladeContactPoint(frames,target,item.hitRadius,origin))continue;
  if(bladeOcclusionCached(a,target,origin,now)){occluded.add(target);continue;}
  if(segmentBlocked(origin,target,blocked,ENERGY_OCCLUSION_STEP)){
   rememberBladeOcclusion(a,target,origin,now);occluded.add(target);
  }else visible.add(target);
 }
 return{frames,occluded,visible,needsSweep:visible.size>0};
}
/** Horizontal aim only. Assist is bounded by range, cone, floor and line of sight. */
export function swordAim(from,yaw,target,blocked=()=>false,{assist=true,range=18,cone=.55}={}){
 if(!assist||!target?.alive)return yaw;
 const dx=target.x-from.x,dz=target.z-from.z,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz);
 const delta=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw));
 if(d<.01||d>range||Math.abs(delta)>cone||Math.abs(target.y-(target.height||1.75)*.52-from.y)>1.4||segmentBlocked(from,target,blocked))return yaw;
 return want;
}
export const JUDGMENT_TIMES=Object.freeze([.65,.71,.77,.83,.89,.95,1.01,1.07,1.13,1.19,1.25,1.31,1.37,1.43,1.49,1.60]);
/** Sixteen visible cuts share the original total damage budget (76 at base 25). */
export function judgmentDamage(base,n){const total=Math.round(base*3.04),finish=Math.round(total*.4),small=total-finish;return n===15?finish:Math.floor(small*(n+1)/15)-Math.floor(small*n/15);}
/** Fast corridor past one flank: straight approach, straight crossing, short exit.
 * Every segment is sampled and checked against both scenery and the target capsule. */
export function passagePath(from,target,blocked){
 const distance=dist(from,target),r=Math.max(1.15,(target.radius||.5)+.65);if(distance>7||distance<r-.2||segmentBlocked(from,target,blocked,PASSAGE_COLLISION_STEP))return null;
 const dx=(target.x-from.x)/distance,dz=(target.z-from.z)/distance;
 for(const side of [1,-1]){
  const points=[copy(from)];let ok=true;
  const append=p=>{
   const a=points[points.length-1];
   // Keep the authored 6 cm movement waypoints, but validate the complete segment at 8 mm.
   // A thin wall between waypoints must reject the route before the cinematic dash begins.
   if(segmentBlocked(a,p,blocked,PASSAGE_COLLISION_STEP)){ok=false;return;}
   const steps=Math.max(1,Math.ceil(dist(a,p)/.06));
   for(let i=1;i<=steps;i++){const t=i/steps,q={x:a.x+(p.x-a.x)*t,y:from.y,z:a.z+(p.z-a.z)*t};if(dist(q,target)<r-.08){ok=false;return;}points.push(q);}
  };
  const at=(ahead,lateral)=>({x:target.x+dx*ahead+dz*lateral*side,y:from.y,z:target.z+dz*ahead-dx*lateral*side});
  append(at(-r,r));if(ok)append(at(r,r));if(ok)append(at(r,0));if(ok)return points;
 }return null;
}
function auroraWaveTouches(w,o){
 const dx=o.x-w.p.x,dz=o.z-w.p.z,along=dx*Math.sin(w.yaw)+dz*Math.cos(w.yaw),side=dx*Math.cos(w.yaw)-dz*Math.sin(w.yaw),dy=o.y-w.p.y;
 const cross=side*Math.cos(w.roll)+dy*Math.sin(w.roll),thick=-side*Math.sin(w.roll)+dy*Math.cos(w.roll);
 return Math.abs(along)<.55+(o.radius||.5)&&Math.abs(cross)<w.radius+(o.radius||.5)&&Math.abs(thick)<.55+(o.height||1.7)*.4;
}
function auroraWaveImpactPoint(w,o){
 const fx=Math.sin(w.yaw),fz=Math.cos(w.yaw),r=o.radius||.5;
 return{x:o.x-fx*r,y:o.y,z:o.z-fz*r};
}
/** Instante do clipe para o instante do rito (gesto com paradas e disparos). */
export function tempoDoRito(def,t){const k=def?.tempo;if(!k)return t;for(let i=1;i<k.length;i++)if(t<=k[i][0])return k[i-1][1]+(k[i][1]-k[i-1][1])*(t-k[i-1][0])/(k[i][0]-k[i-1][0]);return k[k.length-1][1];}
export class SwordRites {
 constructor(api={}){this.api={event(){},pose(){},hit(){},move(){},blocked:()=>false,...api};this.cooldowns=Object.fromEntries(Object.keys(SWORD_RITES).map(k=>[k,0]));this.ecos=[];this.active=null;this.waves=[];this.time=0;this.next=0;this.lastEnd=-100;this.serial=0;this.prevBlade=null;this.previousOthers=new Map();this.previousOthersEpoch=0;this.queued=false;this.energies=[];}
 get canCancel(){return !this.active||(this.active.kind==='basic'&&(this.active.t<this.active.def.open*.65||this.active.t>this.active.def.close+.04));}
 get busy(){return !!this.active;}
 get locksMovement(){return !!this.active&&this.active.kind!=='basic';}
 get invulnerable(){return this.active?.kind==='prota'&&this.active.t>=.3&&this.active.t<.49;}
 get holdTarget(){return this.active?.kind==='prota'&&this.active.t>=.46&&this.active.t<.65?this.active.targetId:null;}
 status(sword,mana){const s=SWORD_RITES[sword];if(!s)return{ok:false,reason:'Esta espada não possui rito exclusivo.'};if(this.locksMovement)return{ok:false,reason:'Conclua o movimento atual.'};if(this.cooldowns[sword]>0)return{ok:false,reason:`${s.name}: ${Math.ceil(this.cooldowns[sword])} s.`};if(mana<s.mana)return{ok:false,reason:`Mana insuficiente (${s.mana}).`};return{ok:true};}
 attack(sword,{damage=25,yaw=0,target=null,mode='ground'}={}){
  if(!SWORD_RITES[sword]&&!(this.api.choreography&&WEAPON_STYLES[sword]))return false;
  if(this.busy){if(this.active.kind==='basic'&&this.active.t>=this.active.def.buffer)this.queued=true;return false;}
  // Mod 302: o protagonista pode trazer o próprio repertório (api.moveset); sem ele, nada muda para as outras espadas.
  const chain=this.lastDef?.chain||.32,stepFor=this.time-this.lastEnd<chain?this.next:0,own=this.api.moveset?.(sword,mode,stepFor),step=own?stepFor%(own.count||5):stepFor,profile=own||(this.api.choreography?combatMove(sword,mode,step):null),def=profile?{...profile,clip:profile.id}:SWORD_COMBO[step];this.active={kind:'basic',sword,step,def,mode:profile?mode:'ground',phase:'windup',clip:def.clip,duration:def.duration,t:0,damage,yaw,targetId:target?.id,hit:false,serial:++this.serial};this.prevBlade=null;this.queued=false;this.api.event('start',this.active);return true;
 }
 cast(sword,{mana,owned=true,damage=25,yaw=0,from,target}={}){
  const ready=this.status(sword,mana);if(!ready.ok)return ready;if(!owned)return{ok:false,reason:'Adquira esta espada na loja.'};
  let path=null;if(sword==='prota'){
   if(!target?.alive||Math.abs(target.y-(target.height||1.75)*.52-from.y)>1.4)return{ok:false,reason:'Aproxime-se de um alvo no mesmo piso.'};
   path=passagePath(from,target,this.api.blocked);if(!path)return{ok:false,reason:'Sem passagem segura atrás do alvo.'};
  }
  /* Mod 497: a habilidade interrompe o golpe comum, como a magia já fazia; se ela for recusada, o golpe segue */if(this.active)this.cancel('rito');
  const def=SWORD_RITES[sword];this.cooldowns[sword]=def.cooldown;this.active={rito:def,kind:sword,sword,clip:def.clip,duration:def.duration,t:0,damage,yaw,targetId:target?.id,markedTarget:target?.alive?copy(target):null,origin:copy(from),path,pathIndex:0,lastMovePoint:path?copy(path[0]):null,events:0,serial:++this.serial};if(def.beats)this.active.mira=this.active.markedTarget&&dist(from,target)<=(def.range||9)?copy(target):{x:from.x+Math.sin(yaw)*4,y:from.y+1,z:from.z+Math.cos(yaw)*4};
  this.prevBlade=null;this.queued=false;this.api.event('start',this.active);return{ok:true,cost:def.mana};
 }
 cancel(reason='cancel'){
  if(this.active||this.waves.length||this.energies.length)this.api.event('cancel',{reason});this.active=null;this.waves.length=0;if(reason!=='weapon')this.ecos.length=0;this.prevBlade=null;this.queued=false;this.next=0;this.lastEnd=-100;
  for(const e of this.energies)e.done=true;this.energies.length=0;
 }
 /** Mod 467 (espada do dragão): o corte fica no ar e se abre pouco depois, no mesmo corpo. */
 marcaEco(a,id,p){const e=a.def.eco;if(!e||id==null)return;this.ecos.push({id,at:this.time+e.at,damage:Math.max(1,Math.round(a.damage*a.def.multiplier*e.k)),sword:a.sword,final:!!a.def.finisher,p:copy(p)});if(this.ecos.length>24)this.ecos.shift();}
 soltaEcos(ctx){
  for(let i=this.ecos.length-1;i>=0;i--){const e=this.ecos[i];if(this.time<e.at)continue;this.ecos.splice(i,1);
   const t=ctx.target,main=t?.alive&&(t.squadActorId??t.id)===e.id,o=main?t:ctx.others?.find(x=>x.alive&&x.id===e.id);if(!o)continue;
   const applied=this.api.hit(e.damage,main?t.id:o.id,main?'eco':'energy-side',{target:o,wave:{kind:'eco',x:ctx.from.x,z:ctx.from.z},by:'eco'});
   this.api.event('eco',{target:o,sword:e.sword,final:e.final,p:{x:o.x,y:o.y,z:o.z},applied:applied!==false&&applied!==0});}
 }
 /** Ritos por batidas: dano em área com linha de visão; cada batida atinge cada corpo uma vez. */
 batidas(a,dt,ctx){
  const R=a.rito,t=ctx.target,vivo=t?.alive&&t.id===a.targetId&&dist(ctx.from,t)<=(R.range||9)+3;
  if(vivo)a.mira=copy(t);
  if(R.segue&&vivo&&a.t<R.beats[R.beats.length-1].t){const dx=t.x-ctx.from.x,dz=t.z-ctx.from.z,d=Math.hypot(dx,dz);if(d>(t.radius||.5)+1.3)this.api.advance?.(dx/d*R.segue*dt,dz/d*R.segue*dt);}
  while(a.events<R.beats.length&&a.t>=R.beats[a.events].t){const n=a.events++,b=R.beats[n],final=b.k===Math.max(...R.beats.map(x=>x.k)),c=b.at==='alvo'?a.mira:{x:ctx.from.x,y:ctx.from.y+1,z:ctx.from.z};
   this.api.event('beat',{sword:a.sword,n,final,p:copy(c),r:b.r,at:b.at});
   const sees=o=>!segmentBlocked(ctx.from,o,this.api.blocked,ENERGY_OCCLUSION_STEP),em=o=>o?.alive&&Math.hypot(o.x-c.x,o.z-c.z)<=b.r+(o.radius||.5)&&Math.abs(o.y-c.y)<3.2&&sees(o),main=t?.squadActorId??t?.id,meta={kind:'sector',x:c.x,z:c.z,yaw:a.yaw};
   if(em(t)){const ok=this.api.hit(Math.round(a.damage*b.k),t.id,'rito',{target:t,wave:meta,by:'rito'});if(ok!==false&&ok!==0)this.api.event('impact',{target:t,sword:a.sword,final,by:'rito',p:{x:t.x,y:t.y,z:t.z},yaw:a.yaw});}
   for(const o of ctx.others||[])if(o.id!==main&&em(o)){const ok=this.api.hit(Math.round(a.damage*b.k*.8),o.id,'energy-side',{target:o,wave:meta,by:'rito'});if(ok!==false&&ok!==0)this.api.event('impact',{target:o,sword:a.sword,final:false,by:'rito',secondary:true,p:{x:o.x,y:o.y,z:o.z},yaw:a.yaw,hitstop:0,shake:0});}
  }
 }
 /** Mod 488: a espada gigante que fecha a Passagem do Julgamento também fere quem está perto do alvo (60 % do golpe final). */
 quedaDaEspada(a,ctx){const t=ctx.target,id=t?.squadActorId??t?.id;if(!t?.alive)return;for(const o of ctx.others||[])if(o?.alive&&o.id!=null&&o.id!==id&&Math.hypot(o.x-t.x,o.z-t.z)<=5+(o.radius||.5)&&Math.abs(o.y-t.y)<3.2&&!segmentBlocked(t,o,this.api.blocked,ENERGY_OCCLUSION_STEP))this.api.hit(Math.round(judgmentDamage(a.damage,15)*.6),o.id,'energy-side',{target:o,wave:{kind:'sector',x:t.x,z:t.z,yaw:a.yaw},by:'rito'});}
 /** Solta a energia de um golpe a partir da lâmina real (altura do meio da lâmina, centrada no corpo para o setor). */
 release(a,blade,ctx){
  a.energyOut=true;const from=ctx.from||{x:0,y:0,z:0},spec=a.def.energy,mid=blade?{x:(blade.base.x+blade.tip.x)/2,y:(blade.base.y+blade.tip.y)/2,z:(blade.base.z+blade.tip.z)/2}:{x:from.x,y:from.y+1.05,z:from.z};
  const ground=ctx.ground??from.y,y=Math.max(ground+.35,Math.min(ground+1.9,mid.y));
  const ay=a.aimYaw??a.yaw,origin=spec.kind==='wave'?{x:from.x+Math.sin(ay)*.6,y,z:from.z+Math.cos(ay)*.6}:{x:from.x,y,z:from.z};
  if(spec.kind==='wave'&&segmentBlocked({x:from.x,y,z:from.z},origin,this.api.blocked,ENERGY_OCCLUSION_STEP)){this.api.event('obstructed',{p:origin,sword:a.sword});return;}
  const e=makeEnergy(spec,{x:origin.x,y:origin.y,z:origin.z},a.aimYaw??a.yaw,0);e.owner=a;e.sword=a.sword;e.serial=++this.serial;this.energies.push(e);this.api.event('energy',e);
 }
 update(dt,ctx={}){
  if(ctx.paused){snapshotSquadActors(this.previousOthers,ctx.others,ctx.target,++this.previousOthersEpoch);return;}
  if(!Number.isFinite(dt)||dt<=0)return;
  if(ctx.valid===false){this.cancel('context');this.previousOthers.clear();return;}
  // Secondary bodies are swept between world frames at the same 120 Hz cadence as the blade.
  // The bound covers the protagonist's measured dash speed; larger jumps are treated as teleports.
  const simDt=Math.min(dt,.25),others=Array.isArray(ctx.others)?ctx.others:[];
  const trackPhysicalOthers=this.active?.kind==='basic'&&this.active.def?.hit!=='energy';
  let frames=[],stepCtx=ctx;
  if(trackPhysicalOthers){
   const maxTravel=Math.min(TARGET_SWEEP_MAX_DISTANCE,simDt*TARGET_SWEEP_MAX_SPEED+TARGET_SWEEP_MARGIN);
   const physicalOthers=others.map(other=>{
    if(!other?.alive||other.id==null||!Number.isFinite(other.x)||!Number.isFinite(other.y)||!Number.isFinite(other.z))return other;
    const to=copy(other),previous=this.previousOthers.get(other.id);
    const from=previous&&distance3(previous,to)<=maxTravel?previous:to;
    const sample={...other};frames.push({id:other.id,from,to,sample});return sample;
   });
   stepCtx={...ctx,physicalOthers};
  }else snapshotSquadActors(this.previousOthers,others,ctx.target,++this.previousOthersEpoch);
  let left=simDt,elapsed=0;
  while(left>1e-8){
   const h=Math.min(left,1/120);left-=h;elapsed+=h;
   if(frames.length){
    const u=Math.min(1,elapsed/simDt);
    for(const frame of frames){
     frame.sample.x=frame.from.x+(frame.to.x-frame.from.x)*u;
     frame.sample.y=frame.from.y+(frame.to.y-frame.from.y)*u;
     frame.sample.z=frame.from.z+(frame.to.z-frame.from.z)*u;
    }
   }
   this.tick(h,stepCtx);
  }
  if(trackPhysicalOthers)snapshotSquadActors(this.previousOthers,others,ctx.target,++this.previousOthersEpoch);
 }
 tick(dt,ctx){
  this.time+=dt;for(const id in this.cooldowns)this.cooldowns[id]=Math.max(0,this.cooldowns[id]-dt);
  const a=this.active,target=ctx.target,physicalOthers=ctx.physicalOthers||ctx.others;
  if(a){
   if(ctx.sword!==undefined&&ctx.sword!==a.sword){this.cancel('weapon');return;}
   if(a.kind==='prota'&&(!target?.alive||target.id!==a.targetId||dist(ctx.from,target)>9)){this.cancel('target');return;}
   const sdt=a.kind==='basic'&&a.def?.speed>0?dt*a.def.speed:dt;/* combate de referência: golpes do protagonista mais rápidos (o clipe, as janelas e o warp seguem o mesmo relógio) */
   a.t=Math.min(a.duration,a.t+sdt);
   if(a.kind==='basic'){a.phase=a.t<a.def.open?'windup':a.t<=a.def.close?'active':'recovery';if(a.mode==='plunge'&&!ctx.grounded){a.fallTime=(a.fallTime||0)+dt;a.t=Math.min(a.t,a.def.open-.015);a.phase='windup';if(a.fallTime>4){this.cancel('fall-timeout');return;}}
    if(a.def.drive)this.api.drive?.(a,sdt,target);
    else if(this.api.choreography&&a.mode==='ground'&&a.def.advance&&a.t<a.def.close&&a.t>a.def.open*.5&&!ctx.moving){const speed=a.def.advance/(a.def.close-a.def.open*.5);this.api.advance?.(Math.sin(a.yaw)*speed*dt,Math.cos(a.yaw)*speed*dt);}
   }
   /* Mod 467: golpe de vários cortes — em cada instante medido a mesma lâmina pode acertar de novo */
   if(a.kind==='basic'&&a.def.rehit)while(a.t>=a.def.rehit[a.rehits||0]){a.rehits=(a.rehits||0)+1;if(!a.clashed){a.hit=false;a.bladeSideHits=new Set();}}
   if(a.kind==='basic'&&a.t>=a.def.open&&!a.released){a.released=true;this.api.event('active',a);}
   if(a.kind==='basic'&&!a.def.drive&&Number.isFinite(ctx.yaw)&&(!this.api.choreography||a.t<a.def.open*.65)&&a.mode!=='dash')a.yaw=ctx.yaw;
   if(a.kind==='prota'&&a.t>=.30&&a.t<=.47){
    const until=Math.min(a.path.length-1,Math.floor(clamp((a.t-.30)/.16,0,1)*(a.path.length-1)));
    while(a.pathIndex<until){
     const p=a.path[++a.pathIndex],previous=a.lastMovePoint||a.path[a.pathIndex-1]||ctx.from;
     // Revalidate every segment immediately before moving: a wall can appear after path planning.
     if(segmentBlocked(previous,p,this.api.blocked,PASSAGE_COLLISION_STEP)||dist(p,target)<(target.radius||.5)+.45){this.cancel('obstacle');return;}
     this.api.move(p,a);a.lastMovePoint=copy(p);
    }
   }
   // Pose callback returns actual base/tip transformed from the authored rig.
   const blade=this.api.pose(a,dt);
   const live=a.kind==='basic'?a.t>=a.def.open&&a.t<=a.def.close:a.kind==='prota'?a.t>=.3&&a.t<.48:a.rito?.corta?a.rito.corta.some(([x,y])=>a.t>=x&&a.t<=y):[.4,.82,1.24,1.70].some(t=>a.t>=t-.08&&a.t<=t+.09);
   if(blade){if(live)this.api.event('blade',{a,blade});
    if(a.kind==='basic'&&a.def.energy&&!a.energyOut&&a.t>=a.def.energy.at)this.release(a,blade,ctx);
    if(a.def?.drive&&live&&target?.alive){let m=Infinity;for(let j=0;j<=4;j++)m=Math.min(m,segmentDistance({x:target.x,y:target.y+(j/4-.5)*(target.height||1.7),z:target.z},blade.base,blade.tip));a.closest=Math.min(a.closest??Infinity,m-(target.radius||.48)-.2);}
    // Moving blades and stationary contacts with clear LOS still use the full wall-clipped sweep.
    // A stationary contact already hidden by an occluded LOS cannot damage, so its five rails are unnecessary.
    if(a.kind==='basic'&&a.def.hit!=='energy'&&live)a.bladeSideHits=a.bladeSideHits||new Set();
    const primaryActorId=target?.squadActorId??target?.id;
    const needsPrimarySweep=!a.hit&&target?.alive&&(target.id===a.targetId||a.def.drive);
    const needsSideSweep=!!physicalOthers?.some(other=>other?.alive&&other.id!=null&&other.id!==primaryActorId&&!a.bladeSideHits?.has(other.id)&&!a.sideHits?.has(other.id));
    let physicalSweep=null,primarySweepCandidate=false,sideSweepCandidates=[],stationaryOcclusion=null;
    if(a.kind==='basic'&&a.def.hit!=='energy'&&live&&(needsPrimarySweep||needsSideSweep)){
     const prev=this.prevBlade||blade;
     const extend=b=>{const d=a.def.trail||0,l=Math.hypot(b.tip.x-b.base.x,b.tip.y-b.base.y,b.tip.z-b.base.z)||1,k=1+d/l;return{x:b.base.x+(b.tip.x-b.base.x)*k,y:b.base.y+(b.tip.y-b.base.y)*k,z:b.base.z+(b.tip.z-b.base.z)*k};};
     const prevTip=extend(prev),currentTip=extend(blade);
     const bounds={
      minX:Math.min(prev.base.x,prevTip.x,blade.base.x,currentTip.x),maxX:Math.max(prev.base.x,prevTip.x,blade.base.x,currentTip.x),
      minY:Math.min(prev.base.y,prevTip.y,blade.base.y,currentTip.y),maxY:Math.max(prev.base.y,prevTip.y,blade.base.y,currentTip.y),
      minZ:Math.min(prev.base.z,prevTip.z,blade.base.z,currentTip.z),maxZ:Math.max(prev.base.z,prevTip.z,blade.base.z,currentTip.z)
     };
     if(needsPrimarySweep)primarySweepCandidate=bladeSweepMayTouch(bounds,target,(target.radius||.48)+(a.def.drive?.2:.12));
     if(needsSideSweep)for(const other of physicalOthers||[]){
      if(!other?.alive||other.id==null||other.id===primaryActorId||a.bladeSideHits.has(other.id)||a.sideHits?.has(other.id))continue;
      if(bladeSweepMayTouch(bounds,other,(other.radius||.48)+.12))sideSweepCandidates.push(other);
     }
     // Do not sample walls at 8 mm along five blade rails when every living actor is far away.
     if(primarySweepCandidate||sideSweepCandidates.length){
      if(a.bladeBlocked)physicalSweep={frames:[],blocked:true};
      else{
       const stationary=prev.base.x===blade.base.x&&prev.base.y===blade.base.y&&prev.base.z===blade.base.z&&
        prevTip.x===currentTip.x&&prevTip.y===currentTip.y&&prevTip.z===currentTip.z;
       if(stationary){
        const contacts=[];
        if(primarySweepCandidate)contacts.push({target,hitRadius:(target.radius||.48)+(a.def.drive?.2:.12)});
        for(const other of sideSweepCandidates)contacts.push({target:other,hitRadius:(other.radius||.48)+.12});
        stationaryOcclusion=stationaryBladeVisibility(a,blade.base,currentTip,contacts,ctx.from,this.api.blocked,this.time);
        if(stationaryOcclusion.needsSweep){
         physicalSweep=bladeSweepFrames(prev.base,prevTip,blade.base,currentTip,this.api.blocked);
         if(physicalSweep.blocked)a.bladeBlocked=true;
        }else physicalSweep=stationaryOcclusion;
       }else{
        physicalSweep=bladeSweepFrames(prev.base,prevTip,blade.base,currentTip,this.api.blocked);
        if(physicalSweep.blocked)a.bladeBlocked=true;
       }
      }
     }
    }
    if(a.kind==='basic'&&a.def.hit!=='energy'&&live&&primarySweepCandidate){
     const contact=bladeContactPoint(physicalSweep?.frames,target,(target.radius||.48)+(a.def.drive?.2:.12),ctx.from);
     const precheckedOccluded=stationaryOcclusion?.occluded.has(target)===true;
     const precheckedVisible=stationaryOcclusion?.visible.has(target)===true;
     if(contact&&!precheckedOccluded&&(precheckedVisible||!bladeOcclusionCached(a,target,ctx.from,this.time))){
      if(!precheckedVisible&&segmentBlocked(ctx.from,target,this.api.blocked,.008))rememberBladeOcclusion(a,target,ctx.from,this.time);
      else{
       a.bladeOcclusion?.delete(target.id);a.hit=true;a.hitBy='blade';
       // In squad mode the primary callback receives siegeEpoch; reserve the real actor ID so a focus handoff cannot hit it again as a secondary.
       if(primaryActorId!=null)a.bladeSideHits.add(primaryActorId);
       const applied=this.api.hit(Math.round(a.damage*a.def.multiplier),target.id,'basic',{target,by:'blade'});
       if(applied!==false&&applied!==0)this.api.event('impact',{target,sword:a.sword,final:a.def.drive?!!a.def.finisher:a.step===(this.api.choreography?4:2),pattern:a.def.pattern,mode:a.mode,by:'blade',p:contact,yaw:a.yaw,hitstop:a.def.hitstop,shake:a.def.shake});
       if(applied!==false&&applied!==0)this.marcaEco(a,primaryActorId??target.id,contact);
      }
     }
    }
    // Each physical swing may also connect with nearby bodies crossed by the same sweep.
    // A per-swing set prevents repeated damage from 120 Hz substeps.
    if(a.kind==='basic'&&a.def.hit!=='energy'&&live&&sideSweepCandidates.length){
     for(const other of sideSweepCandidates){
      if(!other?.alive||other.id==null||other.id===primaryActorId||a.bladeSideHits.has(other.id)||a.sideHits?.has(other.id))continue;
      const contact=bladeContactPoint(physicalSweep?.frames,other,(other.radius||.48)+.12,ctx.from);
      if(!contact)continue;
      const precheckedOccluded=stationaryOcclusion?.occluded.has(other)===true;
      const precheckedVisible=stationaryOcclusion?.visible.has(other)===true;
      if(precheckedOccluded||(!precheckedVisible&&bladeOcclusionCached(a,other,ctx.from,this.time)))continue;
      if(!precheckedVisible&&segmentBlocked(ctx.from,other,this.api.blocked,.008)){rememberBladeOcclusion(a,other,ctx.from,this.time);continue;}
      a.bladeOcclusion?.delete(other.id);
      a.bladeSideHits.add(other.id);
      // The world bridge routes secondary actors through its side-hit handler (primary 'basic' only accepts siegeEpoch).
      const applied=this.api.hit(Math.round(a.damage*a.def.multiplier),other.id,'energy-side',{target:other,by:'blade'});
      if(applied!==false&&applied!==0)this.api.event('impact',{target:other,sword:a.sword,final:false,pattern:a.def.pattern,mode:a.mode,by:'blade',secondary:true,p:contact,yaw:a.yaw,hitstop:0,shake:0});
      if(applied!==false&&applied!==0)this.marcaEco(a,other.id,contact);
     }
    }this.prevBlade={base:copy(blade.base),tip:copy(blade.tip)};
   }
   if(a.kind==='prota'){
    const moments=JUDGMENT_TIMES;while(a.events<moments.length&&a.t>=moments[a.events]){
     const n=a.events++;if(n===15)this.quedaDaEspada(a,ctx);if(target?.alive&&target.id===a.targetId&&dist(ctx.from,target)<4.5&&!segmentBlocked(ctx.from,target,this.api.blocked)){const applied=this.api.hit(judgmentDamage(a.damage,n),target.id,'judgment',{target,kind:'spell',by:'judgment'});if(applied!==false&&applied!==0)this.api.event('judgment',{target,from:copy(ctx.from),origin:copy(a.origin||ctx.from),n,sword:a.sword,final:n===15});}
    }
   }else if(a.kind==='aurora'){
    const moments=[.40,.82,1.24,1.70];while(a.events<moments.length&&a.t>=moments[a.events]){
     const n=a.events++,p=blade?copy(blade.tip):copy(ctx.from);if(!blade)p.y+=1.10;
     // Keep the release height within the blade's real segment; never derive velocity from its rising tip.
     if(blade){const desired=ctx.from.y+1.1,dy=blade.tip.y-blade.base.y,u=Math.abs(dy)>.001?clamp((desired-blade.base.y)/dy,0,1):.65;
      p.x=blade.base.x+(blade.tip.x-blade.base.x)*u;p.y=blade.base.y+dy*u;p.z=blade.base.z+(blade.tip.z-blade.base.z)*u;}

     /* Mod 467: a espada da caveira é mais comprida que a antiga; sem este limite a terceira onda nascia tão à direita que passava ao lado de quem estava bem na frente */
     {const rx=Math.cos(a.yaw),rz=-Math.sin(a.yaw),lado=(p.x-ctx.from.x)*rx+(p.z-ctx.from.z)*rz,sobra=lado-clamp(lado,-.95,.95);p.x-=rx*sobra;p.z-=rz*sobra;}
     if(segmentBlocked(ctx.from,p,this.api.blocked)){this.api.event('obstructed',{p,sword:a.sword});continue;}
     const lift=target?.alive&&target.y-p.y>1.6?clamp((target.y-p.y)/Math.max(1.5,Math.hypot(target.x-p.x,target.z-p.z)),0,1.4):0; // Mod 444 (B7): alvo voando → a onda sobe em rampa até o corpo
     const w={p,origin:copy(p),direction:{x:Math.sin(a.yaw),y:lift,z:Math.cos(a.yaw)},previous:copy(p),yaw:a.yaw,roll:[.12,-.78,1.24,.75][n],maxRadius:n===3?2.1:1.55,radius:(n===3?2.1:1.55)*.28,travel:0,speed:10+n*.7,range:18,damage:Math.round(a.damage*(n===3?1.5:.8)),hits:new Set(),n,age:0,serial:++this.serial};this.waves.push(w);this.api.event('wave',w);
    }
   }
   if(a.rito?.beats)this.batidas(a,dt,ctx);
   // Mod 302: com golpe enfileirado, o follow-through vira o startup do próximo (cancelAt), sem esperar a recuperação inteira.
   if(a.t>=a.duration||(a.kind==='basic'&&this.queued&&a.def.cancelAt&&a.t>=a.def.cancelAt)){this.lastDef=a.kind==='basic'?a.def:null;this.lastEnd=this.time;this.next=a.kind==='basic'?(a.step+1)%(a.def.count||(this.api.choreography?5:3)):0;const queued=this.queued;this.active=null;this.prevBlade=null;this.queued=false;this.api.event('finish',a);if(queued&&a.kind==='basic')this.attack(a.sword,{damage:a.damage,yaw:a.yaw,target,mode:ctx.grounded===false?(this.api.airMode?.()||'air'):'ground'});}
  }
  this.soltaEcos(ctx);
  // Mod 302: volumes de energia (setor que se expande / onda que viaja). O dano sai quando a FRENTE visível toca o corpo;
  // compartilha o "acertou" do golpe (híbrido nunca dá dano dobrado) e respeita parede/linha de visão.
  for(let i=this.energies.length-1;i>=0;i--){const e=this.energies[i],owner=e.owner;
   if(e.kind==='wave'){const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),end=Math.min(e.range,e.travel+e.speed*dt),span=Math.max(0,end-e.travel),steps=Math.max(1,Math.ceil(span/ENERGY_OCCLUSION_STEP));for(let j=1;j<=steps&&!e.done;j++){const d=e.travel+span*j/steps;for(const k of [-1,0,1]){const off=k*e.radius*.7*Math.cos(e.roll);if(this.api.blocked({x:e.x+fx*d+fz*off,y:e.y,z:e.z+fz*d-fx*off})){e.done=true;e.blockedAt=d;break;}}}}
   // A energia pode expirar AO ALCANÇAR a distância final neste quadro; esse último contato ainda é válido.
   // Capturar o estado após a checagem de parede, antes de energyStep marcar o fim do alcance.
   const unblockedThisFrame=!e.done,primaryActorId=target?.squadActorId??target?.id;
   const touched=unblockedThisFrame&&energyStep(e,dt,target,{blocked:(a,b)=>segmentBlocked(a,b,this.api.blocked,ENERGY_OCCLUSION_STEP)});
   // Inimigos secundários também devem ser atingidos no último quadro, sem atravessar paredes.
   if(unblockedThisFrame&&ctx.others&&ctx.others.length){e.hits=e.hits||new Set();for(const o of ctx.others){if(!o.alive||o.id===primaryActorId||e.hits.has(o.id)||owner.sideHits?.has(o.id)||owner.bladeSideHits?.has(o.id))continue;if(energyTouches(e,o,(a,b)=>segmentBlocked(a,b,this.api.blocked,ENERGY_OCCLUSION_STEP))){e.hits.add(o.id);(owner.sideHits=owner.sideHits||new Set()).add(o.id);const d=Math.hypot(o.x-ctx.from.x,o.z-ctx.from.z),applied=this.api.hit(Math.round(owner.damage*owner.def.multiplier*energyFalloff(e,d)*.8),o.id,'energy-side',{target:o,energy:e});
    // Secondary energy contacts need the same visible impact cue as the primary hit.
    // Keep hitstop/shake disabled for a crowd to avoid stacking camera impulses.
    if(applied!==false&&applied!==0){
     const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),radius=o.radius||.5;
     const dx=o.x-e.x,dz=o.z-e.z,radial=Math.hypot(dx,dz)||1;
     const contact=e.kind==='sector'?{x:o.x-dx/radial*radius,y:o.y,z:o.z-dz/radial*radius}:{x:o.x-fx*radius,y:o.y,z:o.z-fz*radius};
     this.api.event('impact',{target:o,sword:owner.sword,final:false,pattern:owner.def.pattern,mode:owner.mode,by:'energy',secondary:true,energy:e,p:contact,hitstop:0,shake:0});
    }}}}
   if(touched&&!owner.hit&&target?.alive&&(target.id===owner.targetId||owner.def.drive)){
    owner.hit=true;owner.hitBy='energy';
    // A squad proxy uses siegeEpoch as id; remember the real actor so a later focus handoff cannot re-hit it as secondary.
    if(primaryActorId!=null)(owner.sideHits=owner.sideHits||new Set()).add(primaryActorId);
    const applied=this.api.hit(Math.round(owner.damage*owner.def.multiplier*energyFalloff(e,Math.hypot(target.x-ctx.from.x,target.z-ctx.from.z))),target.id,'basic',{target,energy:e,by:'energy'});
    if(applied!==false&&applied!==0){
     const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),d=Math.hypot(target.x-e.x,target.z-e.z)||1,r=target.radius||.5;
     this.api.event('impact',{target,sword:owner.sword,final:!!owner.def.finisher,pattern:owner.def.pattern,mode:owner.mode,by:'energy',energy:e,p:e.kind==='sector'?{x:target.x-(target.x-e.x)/d*r,y:target.y,z:target.z-(target.z-e.z)/d*r}:{x:target.x-fx*r,y:target.y,z:target.z-fz*r},hitstop:owner.def.hitstop,shake:owner.def.shake});
    }
   }
   if(e.done){this.api.event('energyEnd',e);this.energies.splice(i,1);}
  }
  for(let i=this.waves.length-1;i>=0;i--){const w=this.waves[i],primaryActorId=target?.squadActorId??target?.id;w.age+=dt;const distance=Math.min(w.speed*dt,w.range-w.travel),steps=Math.max(1,Math.ceil(distance/ENERGY_OCCLUSION_STEP));let gone=false;Object.assign(w.previous,w.p);
   for(let j=0;j<steps;j++){
    const delta=distance/steps;w.p.x+=w.direction.x*delta;w.p.z+=w.direction.z*delta;w.p.y+=(w.direction.y||0)*delta;w.travel+=delta;w.radius=w.maxRadius*(.28+.72*Math.min(1,w.travel/2.2));
    // Sweep the width as well as the centre, so a wave cannot hit through a wall.
    for(let k=-2;k<=2;k++){const off=k*.5*w.radius*Math.cos(w.roll);if(this.api.blocked({x:w.p.x+Math.cos(w.yaw)*off,y:w.p.y,z:w.p.z-Math.sin(w.yaw)*off})){gone=true;break;}}
    if(gone)break;
    if(target?.alive&&primaryActorId!=null&&!w.hits.has(primaryActorId)&&auroraWaveTouches(w,target)&&!segmentBlocked(w.origin,target,this.api.blocked,ENERGY_OCCLUSION_STEP)){
     w.hits.add(primaryActorId);const applied=this.api.hit(w.damage,target.id,'eclipse',{target,wave:w,by:'energy'});
     if(applied!==false&&applied!==0)this.api.event('impact',{target,sword:'aurora',final:w.n===3,by:'energy',energy:w,p:auroraWaveImpactPoint(w,target)});
    }
    // A onda do Eclipse também percorre ctx.others: cada alvo lateral recebe dano e
    // impacto próprio uma vez por onda, sem acumular hitstop/shake da multidão.
    if(ctx.others?.length)for(const o of ctx.others){
     if(!o?.alive||o.id==null||o.id===primaryActorId||w.hits.has(o.id)||!auroraWaveTouches(w,o)||segmentBlocked(w.origin,o,this.api.blocked,ENERGY_OCCLUSION_STEP))continue;
     w.hits.add(o.id);const applied=this.api.hit(Math.round(w.damage*.8),o.id,'energy-side',{target:o,wave:w});
     if(applied!==false&&applied!==0)this.api.event('impact',{target:o,sword:'aurora',final:false,by:'energy',secondary:true,energy:w,p:auroraWaveImpactPoint(w,o),hitstop:0,shake:0});
    }
   }
   if(gone||w.travel>=w.range){this.api.event('waveEnd',w);this.waves.splice(i,1);}
  }
 }
}
