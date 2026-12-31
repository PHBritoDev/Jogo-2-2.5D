import {combatPose,combatMove} from './combat-choreography3d.js';
import {bladeContact,segmentBlocked} from './sword-rites3d.js';
/** Only the two mini-bosses opt into these native clips. Times are seconds, damage per contact. */
export const BOSS_MOVES={
 warden:[
  {id:'Predator_Rake',label:'Garras cruzadas',patterns:['diagonal','reverse'],hits:[.40,.72],duration:1.18,advance:.35},
  {id:'Predator_Rush',label:'Bote rasante',patterns:['thrust'],hits:[.60],duration:1.16,advance:1.5},
  {id:'Predator_Leap',label:'Salto da presa',patterns:['overhead'],hits:[.86],duration:1.52,advance:1.25,jump:.65},
  {id:'Predator_Turn',label:'Giro de garras',patterns:['spin'],hits:[.55],duration:1.19,advance:.15},
  {id:'Predator_Retreat',label:'Rasgo e recuo',patterns:['reverse'],hits:[.38],duration:1.16,advance:.22,retreat:.85}
 ],
 e2boss:[
  {id:'Executor_Sweep',label:'Ceifa ampla',patterns:['reverse'],hits:[.78],duration:1.70,advance:.3},
  {id:'Executor_Spin',label:'Moinho pesado',patterns:['spin','reverse'],hits:[.85,1.38],duration:2.32,advance:.2},
  {id:'Executor_Advance',label:'Marcha da foice',patterns:['thrust','diagonal'],hits:[.78,1.40],duration:2.30,advance:1.35},
  {id:'Executor_Slam',label:'Queda do executor',patterns:['overhead'],hits:[1.12],duration:2.25,advance:.8,jump:.72},
  {id:'Executor_Chain',label:'Sentença tripla',patterns:['diagonal','reverse','overhead'],hits:[.72,1.30,1.93],duration:2.9,advance:.38}
 ]
};
for(const [kind,moves]of Object.entries(BOSS_MOVES))for(const m of moves){m.kind=kind;m.open=m.hits[0]-.11;m.close=m.hits.at(-1)+.11;m.recovery=m.duration-m.close;m.damageScale=kind==='warden'?.85:1.12;}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function bossTravel(m,t){const go=m.glide?smooth((t-(m.open-.18))/(m.close-m.open+.36))*m.advance:smooth((t-(m.open-.22))/.34)*m.advance; /* Mod 320: combos nativos avançam ao longo de TODOS os golpes (glide) */return go-(m.retreat||0)*smooth((t-m.close)/(m.duration-m.close));}
export function bossLift(m,t){if(!m.jump)return 0;const u=(t-.15)/(m.hits[0]-.15);return u>0&&u<1?Math.sin(Math.PI*u)*m.jump:0;}
export function bossPose(m,t){
 let i=m.hits.findIndex(h=>t<h+.18);if(i<0)i=m.hits.length-1;
 const start=i?m.hits[i-1]+.12:0,end=i===m.hits.length-1?m.duration:m.hits[i]+.18,hit=m.hits[i];
 const template=combatMove(m.kind==='warden'?'vigilia':'celeste');
 const def={...template,pattern:m.patterns[i],duration:end-start,open:hit-start-.07,close:hit-start+.10,guard:m.kind==='warden'?[-.43,1.15,.42]:[-.32,1.27,.30],spread:m.kind==='warden'?1.25:1.05,lean:m.kind==='warden'?.22:.08};
 const a=combatPose(def,Math.max(0,t-start));
 if(m.kind==='warden'){
  a.off=[.43,1.12,.42];a.offBlade=[.2,-.1,1];
  if(i%2){a.off=[-a.hand[0],a.hand[1],a.hand[2]];a.offBlade=[-a.blade[0],a.blade[1],a.blade[2]];a.hand=[-.43,1.15,.42];a.blade=[-.2,-.1,1];}
  a.dip+=.13;a.lean+=.10;
 }else{const length=Math.hypot(...a.blade)||1;a.off=a.hand.map((v,i)=>v-a.blade[i]/length*.4);a.offBlade=a.blade;}
 a.air=bossLift(m,t)>.02;
 return a;
}
/** Sample the very same baked hand/weapon segments that AnimationMixer renders. */
export function sampleTrace(trace,t,actor){
 if(!trace?.frames.length)return [];
 const f=Math.max(0,Math.min(trace.frames.length-1,t/trace.duration*(trace.frames.length-1))),i=Math.floor(f),j=Math.min(i+1,trace.frames.length-1),u=f-i,c=Math.cos(actor.yaw),s=Math.sin(actor.yaw);
 const point=(a,b)=>{const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u;return{x:actor.x+x*c+z*s,y:actor.y+y,z:actor.z+z*c-x*s};};
 return trace.frames[i].map((v,k)=>({base:point(v[0],trace.frames[j][k][0]),tip:point(v[1],trace.frames[j][k][1])}));
}
/**
 * Mod 432 (B3): janela de dano de cada golpe tirada do PRÓPRIO traço da lâmina. A janela fixa de ±0,1 s em volta do
 * tempo nominal do golpe pegava só o fim do arco em vários clipes (a lâmina já tinha passado pelo herói): o golpe
 * "encostava" e não dava dano. Aqui a janela cobre o trecho em que a ponta da arma se move rápido (≥ 40 % do pico),
 * perto do golpe, sem invadir o golpe vizinho (meio do caminho entre os dois) e nunca menor que a janela antiga.
 */
export function traceWindows(trace,hits){
 const F=trace?.frames;if(!F||F.length<3||!hits?.length)return null;
 const N=F.length-1,dt=trace.duration/N,sp=new Float32Array(N+1);
 for(let i=1;i<=N;i++){let m=0;for(let k=0;k<F[i].length;k++){const p=F[i][k][1],q=F[i-1][k][1];m=Math.max(m,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/dt);}sp[i]=m;}
 sp[0]=sp[1];
 return hits.map((h,n)=>{
  const lo=Math.max(0,n?(hits[n-1]+h)/2:h-.35),hi=Math.min(trace.duration,n<hits.length-1?(h+hits[n+1])/2:h+.25);
  const i0=Math.max(0,Math.round(lo/dt)),i1=Math.min(N,Math.round(hi/dt));let pk=i0;for(let i=i0;i<=i1;i++)if(sp[i]>sp[pk])pk=i;
  const thr=sp[pk]*.4;let x=pk,y=pk;while(x>i0&&sp[x-1]>=thr)x--;while(y<i1&&sp[y+1]>=thr)y++;
  return [Math.max(lo,Math.min(x*dt,h-.10)),Math.min(hi,Math.max(y*dt,h+.11))];
 });
}
/* Mod 436: o chefe encostado numa borda/parede fica com o próprio corpo dentro da célula bloqueada; o teste de parede
   começava NO chefe e todo golpe dele "batia na parede" (Ganância colada no herói: 18 erros em 45 s). A parede só conta
   fora do corpo do chefe (raio .6 m em volta do centro). */
function blockedPast(actor,a,b,blocked,skip=.6){const own=p=>Math.hypot(p.x-actor.x,p.z-actor.z)<=skip;return segmentBlocked(a,b,p=>!own(p)&&blocked(p));}
/** Mod 548: o corte de energia dos chefes passa da ponta da arma (m); o dano acompanha. */
export const CORTE_CHEFE=1.1;
function pontaDoCorte(v){const x=v.tip.x-v.base.x,y=v.tip.y-v.base.y,z=v.tip.z-v.base.z,k=CORTE_CHEFE/(Math.hypot(x,y,z)||1);return{x:v.tip.x+x*k,y:v.tip.y+y*k,z:v.tip.z+z*k};}
export function bossTraceContact(trace,t0,t1,actor,target,blocked=()=>false,fromPose=actor){
 const prev=sampleTrace(trace,t0,fromPose),next=sampleTrace(trace,t1,actor),capsule={...target,y:(target.y||0)+(target.height||1.7)*.5},r=(target.radius||.35)+.08;
 if(!next.length||blockedPast(actor,actor,capsule,blocked))return false;
 if(next.some((v,i)=>bladeContact(prev[i].base,pontaDoCorte(prev[i]),v.base,pontaDoCorte(v),capsule,r)&&!blockedPast(actor,v.base,v.tip,blocked)))return true;
 /* Mod 432 (B3): colado no herói a lâmina passa POR TRÁS dele (o arco é medido para 1,5–2 m) e o golpe "atravessava"
    sem dano. O braço que leva a arma (peito → mão) também acerta: no corpo a corpo de perto é ele que encosta. */
 const chest=(p,v)=>({x:p.x,y:p.y+Math.min(1.6,Math.max(.9,v.base.y-p.y)),z:p.z});
 return next.some((v,i)=>bladeContact(chest(fromPose,prev[i]),prev[i].base,chest(actor,v),v.base,capsule,r));
}
