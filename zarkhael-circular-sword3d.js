/**
 * Mod 278 — ZAR'KHAEL: SENTENÇA OMNIDIRECIONAL.
 * Um relógio determinístico rege aura, carga lateral, giro, expansão radial
 * e três detonações. Geometrias instanciadas + shaders compactos, sem fumaça.
 */
import { createPoderAbissal, COMETA } from './poder-abissal3d.js';
export const ZARK_SWORD_BUILD='278-sentenca-omnidirecional-nucleo-triplos-impactos';
export const ZS=Object.freeze({aura:.78,charge:2.25,spin:.88,range:23,speed:15.5,width:.8,heroRadius:.43,burstGap:.22,bursts:1,afterBurst:.9, /* Mod 429: o criador achou exagerado (a onda estourava 3 vezes seguidas): uma detonação só */damage:22});
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export function createZarkhaelCircularSword(opts={}){
 const T={...ZS,...opts.T},st={phase:'idle',t:0,boss:{x:0,y:0,z:0},radius:0,spin:0,charge:0,impact:null,bursts:0,hits:0,aborted:false,done:false,release:false};
 const releaseAt=T.aura+T.charge+T.spin,spinAt=T.aura+T.charge;
 function explode(kind,r,events){
   st.phase='detonate';st.impact={kind,r,t:st.t};st.radius=r;
   events.push({type:'impact',kind,r,x:st.boss.x,z:st.boss.z});
 }
 const api={T,st,get done(){return st.done;},get holdBoss(){return st.phase!=='idle'&&!st.done;},
  start(boss){Object.assign(st,{phase:'aura',t:0,boss:{x:boss.x,y:boss.y,z:boss.z},radius:0,spin:0,charge:0,impact:null,bursts:0,hits:0,aborted:false,done:false,release:false});return api;},
  abort(){if(st.done||st.phase==='idle')return;st.phase='abort';st.aborted=true;st.impact={kind:'abort',r:st.radius,t:st.t};},
  /** hero={x,y,z,iframes}, context={ground}, dt em segundos. Não afeta animação nem empurra o herói. */
  step(dt,hero){
   const events=[];if(st.done||st.phase==='idle')return events;dt=Math.max(0,Math.min(.15,Number(dt)||0));const before=st.t;st.t+=dt;
   if(st.aborted){if(st.t-st.impact.t>=.28){st.done=true;st.phase='done';events.push({type:'end',aborted:true});}return events;}
   if(st.impact){
    const age=st.t-st.impact.t;
    while(st.bursts<T.bursts&&age>=st.bursts*T.burstGap){st.bursts++;events.push({type:'burst',n:st.bursts,r:st.impact.r,kind:st.impact.kind});}
    if(age>(T.bursts-1)*T.burstGap+T.afterBurst){st.phase='done';st.done=true;events.push({type:'end',aborted:false});}
    return events;
   }
   if(st.t<T.aura){st.phase='aura';return events;}
   if(before<T.aura)events.push({type:'charge'});
   if(st.t<spinAt){st.phase='charge';st.charge=ease((st.t-T.aura)/T.charge);return events;}
   st.charge=1;
   if(before<spinAt)events.push({type:'spin'});
   if(st.t<releaseAt){st.phase='spin';st.spin=ease((st.t-spinAt)/T.spin)*Math.PI*2;return events;}
   st.spin=Math.PI*2;
   if(!st.release){st.release=true;events.push({type:'release'});}
   st.phase='wave';
   const old=st.radius;st.radius=clamp((st.t-releaseAt)*T.speed,0,T.range);
   const d=Math.hypot((hero?.x??9999)-st.boss.x,(hero?.z??9999)-st.boss.z);
   const onFloor=!hero||!Number.isFinite(hero.y)||Math.abs(hero.y-st.boss.y)<=3.3;
   // Varredura contínua de raio, evita atravessar o jogador entre quadros.
   if(hero&&onFloor&&!hero.iframes&&d<=st.radius+T.width+T.heroRadius&&d>=Math.max(0,old-T.width-T.heroRadius)){
     st.hits=1;explode('hero',Math.min(T.range,Math.max(.35,d)),events);
     events.push({type:'hit',damage:opts.damage??T.damage});
   }else if(st.radius>=T.range){explode('range',T.range,events);}
   if(st.impact){st.bursts=1;events.push({type:'burst',n:1,r:st.impact.r,kind:st.impact.kind});}
   return events;
  }
 };
 return api;
}

// Silhueta vertical do selo: anéis entrelaçados, oito lanças e olho-núcleo.
function makeSigil(THREE){
 const group=new THREE.Group(),red=new THREE.MeshBasicMaterial({color:0xff153c,transparent:true,opacity:.92,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),
 dark=new THREE.MeshBasicMaterial({color:0x230014,transparent:true,opacity:.87,depthWrite:false,side:THREE.DoubleSide}),
 white=new THREE.MeshBasicMaterial({color:0xffc7e0,transparent:true,opacity:.93,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 for(const [r,w,mat] of [[1.65,.055,red],[1.88,.065,dark],[2.04,.045,red],[.93,.035,red],[.73,.04,dark]])group.add(new THREE.Mesh(new THREE.RingGeometry(r-w,r+w,80),mat));
 const spikeShape=new THREE.Shape();spikeShape.moveTo(-.17,1.81);spikeShape.lineTo(0,2.68);spikeShape.lineTo(.17,1.81);spikeShape.lineTo(0,1.97);spikeShape.closePath();
 const spikeGeo=new THREE.ShapeGeometry(spikeShape);
 for(let i=0;i<8;i++){const s=new THREE.Mesh(spikeGeo,i%2?red:dark);s.rotation.z=i*Math.PI/4;group.add(s);}
 const eye=new THREE.Mesh(new THREE.RingGeometry(.2,.32,4),white);eye.rotation.z=Math.PI/4;group.add(eye);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,t=new THREE.Mesh(new THREE.PlaneGeometry(.16,.045),red);t.position.set(Math.cos(a)*1.46,Math.sin(a)*1.46,0);t.rotation.z=a;group.add(t);}
 group.userData.materials=[red,dark,white];return group;
}
/**
 * Desenho da sentença (refeito na Mod 459: a onda era um anel com parede, a carga três recortes de papel e o fim, 32 cones).
 *  carga  — a lâmina de luz cresce da ponta da espada para o lado, com cometas e brasas correndo para ela;
 *  giro   — a lâmina varre a volta inteira e deixa um arco rasgado atrás;
 *  onda   — uma crista de luz rasgada em toda a volta, com eco violeta, labaredas no topo e o chão rachando por baixo;
 *  fim    — a crista se parte em labaredas, lascas e brasas no raio do choque.
 */
export function createZarkhaelCircularSwordVFX(THREE,scene){
 const root=new THREE.Group();root.name='ZarkhaelSentenca278';scene.add(root);
 const sigil=makeSigil(THREE);root.add(sigil);
 const luz=new THREE.Group();scene.add(luz);const N=18,pts=new Float32Array(N*3),QUARTO=Math.PI/2;
 const K=createPoderAbissal(THREE,luz,{feixes:4,cortes:9,segsCorte:30,trincas:3,claroes:6,pontos:640,lascas:30,chamas:520,faixas:6,segs:16,novas:0}),{al}=K;
 let weapon=null,energy=null,tip=null,seconds=0,conta=0,de=null,bateu=false,ligado=false;const sourceP=new THREE.Vector3();
 function setWeapon(w){weapon=w||null;energy=weapon&&weapon.userData.energy;tip=weapon&&weapon.userData.tip;}
 const vezes=(porSeg,low)=>{conta+=porSeg*K.passo*(low?.45:1);const n=Math.min(16,conta|0);conta-=n;return n;};
 /** Crista em toda a volta: quatro arcos que seguem o chão; a altura varia para não parecer um cilindro. */
 function crista(b,ground,r,alto,forca,rasgo,cor,sem){
  for(let q=0;q<4;q++)K.cortes.poe((w,o)=>{const a=(q+w)*QUARTO,h=alto*(.78+.14*Math.sin(a*5+seconds*3+sem*9)+.08*Math.sin(a*13-seconds*5)),c=Math.cos(a),n=Math.sin(a),x=b.x+c*r,z=b.z+n*r,y=ground(x,z)+.04,R=r+h*.42;
   o[0]=x;o[1]=y;o[2]=z;o[3]=b.x+c*R;o[4]=y+h;o[5]=b.z+n*R;},{forca,rasgo,cor,sem,anel:q});
 }
 function carga(b,yaw,k,giro,low){
  if(tip)tip.getWorldPosition(sourceP);else sourceP.set(b.x+Math.sin(yaw)*.6+Math.cos(yaw)*.8,b.y+1.8,b.z+Math.cos(yaw)*.6-Math.sin(yaw)*.8);
  const dx=Math.cos(yaw),dz=-Math.sin(yaw),L=.3+6.9*k,S=sourceP,px=S.x+dx*L,py=S.y-.05*L,pz=S.z+dz*L;
  K.feixe(S.x,S.y,S.z,px,py,pz,.3+.6*k,.12,{forca:.65*k,cor:'vazio',rasgo:.3,vel:1.6,duro:0,pb:.5,sem:.3});
  K.feixe(S.x,S.y,S.z,px,py,pz,.15+.28*k,.05,{forca:Math.min(1,k*1.4),vel:2.2,duro:.3,pb:.4});
  K.clarao(S.x,S.y,S.z,.5+1.1*k,.8*k,'carmim',.2);
  for(let c=vezes(64*k,low);c>0;c--){const g=al()*6.283,r=2.5+6*al(),u=al(),x=b.x+Math.cos(g)*r,z=b.z+Math.sin(g)*r;
   if(al()<.65)K.fagulhas.puxa(x,b.y+.1+2*al(),z,S.x+dx*L*u*.5,S.y,S.z+dz*L*u*.5,.6+.5*al(),.09+.06*al(),al()<.4?'vazio':'carmim');
   else K.chamas.solta(S.x+dx*L*u,S.y,S.z+dz*L*u,{vy:.6+al(),vida:.35+.3*al(),de:.14,ate:.5,cor:al()<.4?'vazio':'carmim',sobe:2,estica:1.6});}
  if(!giro)for(let f=0,n=low?3:5;f<n;f++){const q=f%2?1:-1,cab=(seconds*(.5+.3*k)+f/n)%1.35;
   for(let j=0;j<N;j++){const u=Math.max(0,Math.min(1,cab-j/(N-1)*.42)),e=u*u,g=f*2.4+q*(u*5.6+seconds*.6),r=(1.8+1.4*k)*Math.pow(1-u,.75)+.06;
    pts[j*3]=b.x+(S.x-b.x)*e+Math.cos(g)*r;pts[j*3+1]=b.y+.12+(S.y-b.y)*Math.pow(u,1.2);pts[j*3+2]=b.z+(S.z-b.z)*e+Math.sin(g)*r;}
   K.faixas.poe(pts,N,.09+.12*k,ease(k*4)*ease(cab*6)*(1-ease((cab-1.05)/.3)),f%3===1?'vazio':'carmim',f*.31,COMETA);}
  K.trinca(b.x,b.y,b.z,1.6+2.2*k,1.6+2.2*k,{forca:ease(k*3),calor:.4+.5*k,sem:.35,abre:.35+.65*k});
  return {y:S.y-b.y,r1:Math.hypot(px-b.x,pz-b.z),a1:Math.atan2(pz-b.z,px-b.x)};
 }
 function update(sword,ctx={},dt=0){
   seconds+=dt;const s=sword?.st;
   if(!s||s.phase==='idle'||s.done||!ctx.camera){if(ligado)clear();return;}
   if(de!==s){K.clear();de=s;bateu=false;}ligado=true;
   const b=ctx.boss||s.boss,low=!!ctx.low,ground=ctx.ground||(()=>b.y),yaw=b.yaw||0,O=s.boss;
   root.position.set(b.x,0,b.z);K.comeca(ctx.camera,dt,low);
   const f=Math.sin(yaw),z=Math.cos(yaw);
   sigil.visible=s.phase==='aura'||s.phase==='charge'||s.phase==='spin';
   const rise=s.phase==='aura'?ease(s.t/.6):s.phase==='charge'||s.phase==='spin'?1:0;
   sigil.position.set(-f*.8,b.y+2.35,-z*.8);sigil.quaternion.copy(ctx.camera.quaternion);
   sigil.rotation.z=Math.sin(seconds*.7)*.045;
   sigil.scale.setScalar((.5+.5*rise)*(1+.03*Math.sin(seconds*7)));
   sigil.userData.materials[0].opacity=.12+.8*rise;
   const T=sword.T,charge=s.phase==='aura'?ease(s.t/Math.max(.001,T.aura))*.18:s.phase==='charge'?.18+.82*s.charge:s.phase==='spin'?1:s.phase==='wave'?Math.max(.1,1-s.radius/T.range):s.phase==='detonate'?.4:0;
   if(energy)for(const [i,m] of energy.entries())m.opacity=Math.min(1,.12+(i===0?.6:.34)*charge*(.78+.22*Math.sin(seconds*17)));
   if(rise>0){const p=carga(b,yaw,charge,s.phase==='spin',low);
    if(s.phase==='spin'&&s.spin>.05){const abre=Math.min(2.1,s.spin);K.cortes.poe((w,o)=>{const g=(1-w)*abre,ar=p.a1+g,h=b.y+p.y-.35*w;o[0]=b.x+Math.cos(ar)*(.9+p.r1*.42*(1-w));o[1]=h;o[2]=b.z+Math.sin(ar)*(.9+p.r1*.42*(1-w));o[3]=b.x+Math.cos(ar)*p.r1;o[4]=h-.3;o[5]=b.z+Math.sin(ar)*p.r1;},{forca:.9,rasgo:.18,sem:.4});}}
   if(s.phase==='wave'){const r=Math.max(.3,s.radius),v=1-.45*s.radius/T.range,nasce=ease(s.radius/1.6),gy=ground(O.x,O.z);
    crista(O,ground,r,2*nasce*v,1,.04+.2*(1-v),'carmim',.1);if(!low&&r>1.6)crista(O,ground,r-1.1,2.5*nasce*v,.6,.2,'vazio',.6);
    for(let c=vezes(120+9*r,low);c>0;c--){const g=al()*6.283,x=O.x+Math.cos(g)*r,q=O.z+Math.sin(g)*r,y=ground(x,q);
     if(al()<.55)K.chamas.solta(x,y+.2+.7*al(),q,{vx:Math.cos(g)*6,vz:Math.sin(g)*6,vy:1.4+1.6*al(),vida:.35+.3*al(),de:.3,ate:1.1,cor:al()<.4?'vazio':'carmim',sobe:2.5,estica:1.6,chao:y});
     else K.fagulhas.cai(x,y+.4,q,Math.cos(g)*9,2+3*al(),Math.sin(g)*9,.6,.1);}
    const t=s.radius/T.speed,m=Math.min(9,r*1.05);K.trinca(O.x,gy,O.z,m,m,{forca:1-.55*ease(t/1.4),calor:Math.max(.15,1-t*.7),sem:.35,abre:.5+.5*nasce});if(t<.35)K.clarao(O.x,gy+1.2,O.z,2.6*(1-t),1-t/.35,'carmim',.4);}
   if(s.phase==='detonate'){const idade=s.t-s.impact.t,r=s.impact.r,k=clamp(idade/T.afterBurst);
    if(!bateu){bateu=true;const n=low?30:80;for(let i=0;i<n;i++){const g=(i+al())/n*6.283,x=O.x+Math.cos(g)*r,q=O.z+Math.sin(g)*r,y=ground(x,q),e=3+6*al();
      K.chamas.solta(x,y+.3,q,{vx:Math.cos(g)*e,vz:Math.sin(g)*e,vy:2+5*al(),vida:.5+.4*al(),de:.5,ate:1.7,cor:al()<.35?'vazio':'carmim',sobe:2.5,estica:1.7,chao:y});K.fagulhas.cai(x,y+.5,q,Math.cos(g)*e*1.6,3+6*al(),Math.sin(g)*e*1.6,.8,.12);}
     for(let i=0;i<(low?3:6);i++){const g=i/6*6.283+.4;K.quebra(O.x+Math.cos(g)*r,ground(O.x+Math.cos(g)*r,O.z+Math.sin(g)*r)+.1,O.z+Math.sin(g)*r,low?2:4,5,.22);}}
    if(k<.75){const q=k/.75;crista(O,ground,r+1.8*ease(q*1.6),2.2*(1-.4*q),1-q*.35,.1+.9*q,'carmim',.1);}
    const gy=ground(O.x,O.z),m=Math.min(9,r*1.05);K.trinca(O.x,gy,O.z,m,m,{forca:.45*(1-k),calor:.2*(1-k),sem:.35});}
   K.termina();
 }
 function clear(){ligado=false;de=null;bateu=false;sigil.visible=false;K.clear();if(energy)for(const m of energy)m.opacity=.18;}
 function dispose(){K.dispose();scene.remove(luz);scene.remove(root);const geometries=new Set(),materials=new Set();root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of [].concat(o.material))materials.add(m);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}
 clear();return{root,update,clear,dispose,setWeapon,get weaponReady(){return !!weapon;},get bladeTip(){if(!tip)return null;return tip.getWorldPosition(new THREE.Vector3());}};
}
/** Preserva a malha GLB original e aplica somente um brilho discreto, não troca o modelo por geometria genérica. */
export async function mountZarkhaelSword(THREE,GLTFLoader,bossModel,asset='./EspadaBispo3.glb'){
 const hand=bossModel.getObjectByName('mixamorigRightHand')||bossModel.getObjectByName('RightHand');
 if(!hand)throw new Error('Bispo 3 não tem osso da mão direita');
 const gltf=await new GLTFLoader().loadAsync(asset);
 const weapon=gltf.scene,bb=new THREE.Box3().setFromObject(weapon),size=bb.getSize(new THREE.Vector3());
 if(size.x>size.y&&size.x>size.z)weapon.rotation.z=Math.PI/2;
 else if(size.z>size.y)weapon.rotation.x=-Math.PI/2;
 const box=new THREE.Box3().setFromObject(weapon),length=box.max.y-box.min.y;
 if(!(length>.001))throw new Error('EspadaBispo3.glb sem lâmina mensurável');
 bossModel.updateWorldMatrix(true,true);const hs=hand.getWorldScale(new THREE.Vector3()),scale=Math.max(.0001,Math.abs(hs.y));
 const anchor=new THREE.Group();anchor.name='ZarkhaelEspadaOriginal278';anchor.scale.setScalar(1/scale);anchor.rotation.set(0,0,0);anchor.position.set(0,.045/scale,0);
 const factor=2.15/length;weapon.scale.setScalar(factor);
 weapon.position.set(-((box.min.x+box.max.x)*.5)*factor,-box.min.y*factor,-((box.min.z+box.max.z)*.5)*factor);
 weapon.traverse(o=>{if(o.isMesh){o.castShadow=true;const mats=[].concat(o.material);o.material=Array.isArray(o.material)?mats.map(m=>m.clone()):o.material.clone();for(const m of [].concat(o.material)){if(m.emissive){m.emissive.setHex(0x240439);m.emissiveIntensity=.22;}}}});
 anchor.add(weapon);
 const base= new THREE.Mesh(new THREE.CylinderGeometry(.035,.018,1.78,7,1),new THREE.MeshBasicMaterial({color:0x9a3aff,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false}));
 base.position.y=1.2;const rim=new THREE.Mesh(new THREE.CylinderGeometry(.072,.045,1.82,7,1),new THREE.MeshBasicMaterial({color:0xbfa3ff,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false}));
 rim.position.y=1.2;anchor.add(base,rim);
 const tip=new THREE.Object3D();tip.position.y=2.15;anchor.add(tip);
 anchor.userData={energy:[base.material,rim.material],tip};hand.add(anchor);
 return anchor;
}
