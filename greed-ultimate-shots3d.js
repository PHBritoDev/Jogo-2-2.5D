// Mod 457: pontos em metros (lado, altura, frente) a partir do CHÃO de onde a Ganância decolou; ela paira a uns 4 m.
const RAILS={
 announce:[[1.4,1.2,4.8],[.7,1.7,5.2],[-.1,3.1,5.6]],
 bladeCombo:[[-.1,3.1,5.6],[-.5,4.2,5],[-.9,4.9,4.5]],
 throw:[[-.9,4.9,4.5],[-1.6,4.2,5.8],[-2.4,2.6,8]],
 charge:[[-2.4,2.6,8],[1,1.6,9.6],[5,1.8,10.5]]
};
export function createUsuraShots(T,center,radius){
 const paths=Object.fromEntries(Object.entries(RAILS).map(([name,points])=>[name,new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))]));
 const v=new T.Vector3(),at=new T.Vector3(),look=new T.Vector3();
 let bearing=0,base=0;const salvo=new T.Vector3();
 return function shot(phase,p,a,head,blade,hero,normal,faceBearing){
  if(phase==='announce'){bearing=faceBearing;base=a.y-(a.airY||0);}
  const fx=Math.sin(bearing),fz=Math.cos(bearing);
  if(phase==='escape'){
   // Use the player-to-refuge axis until the chase camera takes over.
   const k=Math.max(0,1-p*4);
   at.set(hero.x-normal.x*7,hero.y+4.5,hero.z-normal.z*7);
   look.set(hero.x+normal.x*4,hero.y+1.3,hero.z+normal.z*4);
   return {at,look,weight:.76*k,fov:57};
  }
  const fim=['collapse','detonate','aftermath','recover'].includes(phase);
  if(!paths[phase]&&!fim)return null;
  if(fim){
   /* visto de trás do herói, para dentro da arena: ele na frente, a explosão inteira no fundo, a corrente entre os dois */
   if(phase==='collapse'&&p<.2)salvo.set(hero.x-a.x,0,hero.z-a.z).normalize();
   const l=-salvo.z*2.2,m=salvo.x*2.2;const rec=Math.max(5.2,12.5-Math.hypot(hero.x-a.x,hero.z-a.z));at.set(hero.x+salvo.x*rec+l,hero.y+2.6+(phase==='detonate'?1.1*p:phase==='collapse'?0:1.1),hero.z+salvo.z*rec+m);
  }else{paths[phase].getPoint(p,v);at.set(a.x+fz*v.x+fx*v.z,base+v.y,a.z-fx*v.x+fz*v.z);}
  // Keep the rail inside the rock boundary even at the four extreme poses.
  const x=at.x-center.x,z=at.z-center.z,d=Math.hypot(x,z),limit=radius-1;
  if(d>limit){at.x=center.x+x*limit/d;at.z=center.z+z*limit/d;at.y+=Math.min(6,(d-limit)*.65);}
  if(fim){look.set(a.x+(hero.x-a.x)*.3,base+3.4,a.z+(hero.z-a.z)*.3);return {at,look,weight:phase==='recover'?0:phase==='aftermath'?Math.max(0,1-p*1.7):1,fov:62};}
  look.copy(head);
  if(phase==='bladeCombo')look.lerp(blade,.3*p);
  if(phase==='throw'||phase==='charge')look.lerp(blade,phase==='throw'?.3+.2*p:.5);
  return {at,look,weight:1,rap:phase==='charge'?3:6,fov:phase==='announce'?50-4*p:phase==='bladeCombo'?46-4*p:phase==='throw'?42+14*p:56+6*p};
 };
}
