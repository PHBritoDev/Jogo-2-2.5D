/** Mod 349 — integrador independente da ultimate do Codex sobre a fase III do Claude.
 * Não substitui a IA, animações, armas, VFX nem a state machine da Ganância.
 * Aceita coordenadas mundiais do jogo, converte para o disco local da ultimate,
 * e preserva a zona 80/20. */
import {measureRefuge,createGreedUltimate,createGreedAtomicEncounter} from './greed-ultimate-atomic3d.js';
import {createCorona} from './greed-ultimate-corona3d.js';

import {createUsuraShots} from './greed-ultimate-shots3d.js';

export function createGreedCampaignUltimate(T,scene,{arenaCenterWorld:center,radius,walkable=(x,z)=>Math.hypot(x,z)<=radius,quality='medium',camera,beat,damage,ground=null}){
 const arena=measureRefuge(radius,walkable);
 const corona=createCorona(T,scene,arena,quality,center,ground);
 const ALTURA=4,estrela=new T.Vector3(),frente=new T.Quaternion(),peso=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};let base=0,ritoT=0,ronda=0,abre=0,tocou=false;
 const anchor=new T.Vector3(),launch=new T.Vector3(),high=new T.Vector3(),handPos=new T.Vector3(),handQuat=new T.Quaternion(),spinQ=new T.Quaternion(),spinAxis=new T.Vector3(0,1,0);
 const aim=createUsuraShots(T,center,radius), head=new T.Vector3(),groundOrigin=new T.Vector3(),grip=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));
const orbitPosition=new T.Vector3(),orbitRotation=new T.Quaternion();
 let leased=false,faceBearing=0;
 const face=new T.Vector3();
 function giveBack(){
  if(leased && body?.gk){
   blade.position.copy(orbitPosition);blade.quaternion.copy(orbitRotation);delete body.gk.ritualBlade;
  }
  leased=false;
 }
 let actor=null,body=null,blade=null,detached=false,elapsed=0,forceQueued=false;
 function pointAtHand(){
   if(!blade||!body?.hand)return;
   body.holder.updateWorldMatrix(true,true);body.hand.getWorldPosition(handPos);body.hand.getWorldQuaternion(handQuat);
   blade.position.copy(handPos);blade.quaternion.copy(handQuat).multiply(grip);blade.visible=true;
 }
 const ultimate=createGreedUltimate({arena,speed:2.8,
   camera:{focus(){orbitPosition.copy(blade.position);orbitRotation.copy(blade.quaternion);
    body.gk.ritualBlade='D';leased=true;elapsed=0;base=actor.y-(actor.airY||0);tocou=false;ronda=0;abre=0;actor.act=null;actor.gk.rito={ergue:0,saudacao:0};},release(){}},
   weapon:{release(){if(!blade)return;launch.copy(blade.position);high.set(actor.x,base+ALTURA+5.4,actor.z);
       groundOrigin.set(actor.x,base,actor.z);
       Object.assign(arena,measureRefuge(radius,walkable,192,{x:actor.x-center.x,z:actor.z-center.z}));
       detached=true;},
     restore(){detached=false;giveBack();}},
   damage:({token,blocked})=>damage({token,blocked,actor}),
   beat:phase=>{
     if(phase==='announce' && body.gk.bones.headfront){
       body.gk.bones.Head.getWorldPosition(head);body.gk.bones.headfront.getWorldPosition(face);
       faceBearing=Math.atan2(face.x-head.x,face.z-head.z);
     }
     if(phase==='announce'&&actor)anima('gk_jump',true,1.15);
     if(phase==='bladeCombo'&&actor)anima('gk_fly',false,1);
     if(phase==='collapse' && actor && body?.acts?.gk_rslash){ /* o único golpe da cena: a espada desce e a estrela vai junto */
       actor.act=null;
       actor.anim={role:'gk_rslash',once:true,speed:1.7,rev:(actor.anim?.rev||0)+1};
     }
     if(phase==='aftermath'&&actor)anima('gk_fly',false,1);
     if((phase==='recover'||phase==='idle') && actor && actor.alive){
       if(phase==='idle'){pousa();actor.anim={role:'idle',once:false,speed:1,rev:(actor.anim?.rev||0)+1};}
     }
     beat(phase,actor);
   }});
 const driver=createGreedAtomicEncounter(ultimate);
 function anima(role,once,speed){if(body?.acts&&!body.acts[role])return;actor.act=null;actor.anim={role,once,speed,rev:(actor.anim?.rev||0)+1};}
 function pousa(){if(!actor)return;actor.airY=0;actor.airV=0;actor.y=base;if(actor.gk){actor.gk.rito=null;actor.gk.wing={mode:'fold',k:0};}}
 /** Voo do rito: decola, paira batendo as asas e desce pousando. As outras armas giram em volta da estrela em vez de ficarem presas no ar. */
 function voa(st,dt,hero){
  const a=actor,g=a.gk,p=st.progress,r=g.rito||(g.rito={ergue:0,saudacao:0}),desce=st.phase==='aftermath'?peso((p-.3)/.62):st.phase==='recover'?1:0;ritoT+=dt;
  const sobe=st.phase==='announce'?peso((p-.22)/.78):1,h=(ALTURA*sobe+(sobe>=1?.16*Math.sin(ritoT*2.1):0))*(1-desce);
  a.airY=Math.max(0,h);a.airV=0;a.y=base+a.airY;
  g.wing={mode:st.phase==='announce'?(p<.22?'brake':'flap'):desce>0?(desce>=1?'fold':'brake'):'hover',k:1};
  const quer=(alvo,v,vel)=>v+(alvo-v)*(1-Math.exp(-dt*vel));
  r.saudacao=quer(st.phase==='bladeCombo'||(st.phase==='announce'&&p>.55)?1:0,r.saudacao,7);
  r.ergue=quer(['throw','charge','escape'].includes(st.phase)?1:0,r.ergue,st.phase==='collapse'?26:6);
  if(st.phase==='aftermath'&&!tocou&&desce>.93){tocou=true;anima('gk_land',true,1.1);}
  if(st.phase==='escape'||st.phase==='charge'){const d=Math.atan2(hero.x-a.x,hero.z-a.z)-a.yaw;a.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*1.6));}
  /* leque atrás dele enquanto a câmera está de frente; depois rodam em volta */
  const gira=['charge','escape','collapse','detonate'].includes(st.phase);ronda+=gira?dt:0;abre=quer(gira?1:0,abre,2);const armas=(g.ents||[]).filter(e=>e.mode==='orbit'&&e.key!=='D');armas.forEach((e,i)=>{const w=a.yaw+Math.PI+(i-(armas.length-1)/2)*(.8+.5*abre)+ronda*1.9+Math.sin(ritoT*1.1+i)*.12,raio=2.4+.8*abre+.3*Math.sin(ritoT*.8+i),k=1-Math.exp(-dt*4),x=a.x+Math.sin(w)*raio,z=a.z+Math.cos(w)*raio,y=a.y+1.2+.7*Math.sin(ritoT*1.3+i*2);
   e.x+=(x-e.x)*k;e.y+=(y-e.y)*k;e.z+=(z-e.z)*k;e.ax=[Math.cos(w)*.35,.9,-Math.sin(w)*.35];e.nrm=[Math.sin(w),0,Math.cos(w)];});
 }
 function inactive(){return ultimate.getState().phase==='idle';}
 function clear(){if(actor){actor.bdYield=false;if(actor.gk?.rito){actor.gk.rito=null;actor.gk.wing={mode:'fold',k:0};if(actor.alive&&!actor.act)actor.anim={role:'idle',once:false,speed:1,rev:(actor.anim?.rev||0)+1};}}
   driver.end();detached=false;forceQueued=false;giveBack();
   blade=null;actor=null;body=null;camera(null);
   corona.update(ultimate.getState(),elapsed,anchor);
 }
 return {
   getState:()=>({...ultimate.getState(),origin:groundOrigin.toArray(),blade:blade?.position.toArray(),boss:actor?[actor.x,actor.y,actor.z]:null,area:arena.fraction,normal:arena.normal,edge:arena.edge,center:[center.x,center.y,center.z]}),get active(){return !inactive()},get arena(){return arena},
   force(){if(!actor?.alive||actor.gk?.phase!==3||!inactive())return false;driver.end();forceQueued=true;return true;},
   prepara:(renderer,cam)=>corona.prepara(renderer,cam),clear,dispose(){clear();ultimate.dispose();corona.dispose();},
   tick(dt,a,b,hero,{paused=false}={}){
     if(!a?.alive||a.kind!=='greedB'||a.gk?.phase!==3||!b?.gk||!hero){if(!inactive()||actor)clear();return ultimate.getState();}
     if(actor && actor.id!==a.id)clear();
     actor=a;body=b;
     const root=b.gk.roots.D; // a espada híbrida real D, e não uma mesh genérica
     if(root)blade=root;
     const local={x:hero.x-center.x,z:hero.z-center.z,evading:!!hero.evading,blocking:!!hero.blocking};
     const ac=a.act;const busy=!!paused||!!a.pendingDeath||!!(ac && (ac.type==='gkPhase'||ac.type==='gkFly'||ac.type==='gkThrow'||ac.type==='gkAtomic'||(ac.move && ac.phase!=='recovery')))||a.airY>.25;
     const was=ultimate.getState().phase;
     const encounter={id:a.id,phase:a.gk.phase,grounded:a.airY<=.25,busy,hpRatio:forceQueued?.4:a.hp/Math.max(1,a.maxHp),alive:a.alive};
     if(!paused)driver.tick(dt,encounter,local);
     a.bdYield=!!(driver.pending||forceQueued)&&ultimate.getState().phase==='idle'; // Mod 424: o diretor de batalha dá a vez para a ultimate começar
     if(forceQueued&&ultimate.getState().phase!=='idle')forceQueued=false;
     const st=ultimate.getState();
     if(st.phase!=='idle'){
       const passo=paused?0:dt;elapsed+=passo;voa(st,passo,hero);
       if(blade){
         /* a espada nunca sai da mão: lâmina para cima na saudação e no alto; no golpe ela volta a seguir o punho */
         pointAtHand();const r=actor.gk.rito,w=Math.max(r.saudacao,r.ergue);frente.setFromAxisAngle(spinAxis,a.yaw+Math.PI/2);blade.quaternion.slerp(frente,w);
         if(st.phase==='announce'&&st.progress<.4){const u=peso(st.progress/.4);blade.position.lerp(orbitPosition,1-u);blade.quaternion.slerp(orbitRotation,1-u);}
         if(st.phase==='recover'){const e=actor.gk.ents?.find(x=>x.key==='D'&&x.mode==='orbit');if(e){orbitPosition.set(e.x,e.y,e.z);const u=peso(st.progress);blade.position.lerp(orbitPosition,u);blade.quaternion.slerp(orbitRotation,u);}}
         blade.visible=true;
         spinQ.copy(blade.quaternion);handPos.set(0,1.5,0).applyQuaternion(spinQ).add(blade.position); /* ponta */
         if(!detached){groundOrigin.set(a.x,base,a.z);arena.origin.x=groundOrigin.x-center.x;arena.origin.z=groundOrigin.z-center.z;estrela.copy(handPos);}
         else if(st.phase==='throw'||st.phase==='charge'||st.phase==='escape'){const u=st.phase==='throw'?peso((st.progress*.95-.42)/.53):1;estrela.copy(handPos).lerp(high,u);}
         else if(st.phase==='collapse')estrela.set(a.x,high.y+(base+1-high.y)*st.progress**2,a.z);
         else estrela.set(a.x,base+1,a.z);
         anchor.copy(estrela).sub(groundOrigin);anchor.y+=groundOrigin.y-center.y;
       } else anchor.set(0,8,0);
       corona.update(st,elapsed,anchor);
       body.gk.bones.Head.getWorldPosition(head);
       const shot=aim(st.phase,st.progress,a,head,estrela,hero,arena.normal,faceBearing);
       camera(shot);
     } else{
       if(was!=='idle'){giveBack();camera(null);}
       corona.update(st,elapsed,anchor);
     }
     return st;
   }
 };
}
