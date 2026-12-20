/**
 * Mod 457 (G11) — o que se vê no Juízo da Usura. Saíram a coroa de cones, os aros, a esfera facetada, as linhas de 1 pixel, a
 * coluna azul que cobria a tela por quase 7 segundos e as pedras de 12 lados. Agora: fios de energia correm do chão até a
 * espada, viram uma estrela no alto (supernova3d.js), ela cai, some num ponto e estoura. A parede de fogo no chão é a frente
 * real do dano e para na corrente; tudo é recortado pela mesma linha do refúgio que o jogo usa para decidir quem apanha.
 */
import { createSupernova } from './supernova3d.js';
import { ribbons, hash } from './celestial-fxkit3d.js';

const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const RUIDO = `float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=n2(p)*a;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

export function createCorona(T,scene,arena,quality,origin={x:0,y:0,z:0},ground=null){
 const root=new T.Group();root.position.set(origin.x||0,origin.y||0,origin.z||0);scene.add(root);
 const low=quality==='low',R=arena.radius,oy=origin.y||0,alto=(x,z)=>{const y=ground?ground((origin.x||0)+x,(origin.z||0)+z)-oy:0;return Number.isFinite(y)&&Math.abs(y)<4?y:0;};
 const U={clock:{value:0},pressure:{value:0},queima:{value:0},front:{value:-100},edge:{value:arena.edge},radius:{value:R},fade:{value:1},normal:{value:new T.Vector2(0,1)},source:{value:new T.Vector2()},arenaCenter:{value:new T.Vector2(origin.x||0,origin.z||0)}};
 /* ---- chão: veios de energia puxados para o centro; do outro lado da corrente, luz calma ---- */
 const n=low?40:72,piso=new T.PlaneGeometry(R*2,R*2,n,n).rotateX(-Math.PI/2),pp=piso.attributes.position;for(let i=0;i<pp.count;i++)pp.setY(i,alto(pp.getX(i),pp.getZ(i))+.09);
 const floor=new T.Mesh(piso,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
  vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float clock,pressure,queima,front,edge,radius,fade;uniform vec2 normal,source;${RUIDO}
  void main(){float rp=length(p);if(rp>radius)discard;vec2 q=p-source;float d=length(q),lado=dot(p,normal)-edge,borda=1.-smoothstep(radius-2.,radius,rp);
   float w=fb(p*.35+vec2(clock*.06,-clock*.04));
   if(lado>=0.){float fio=exp(-lado*(1.1+w));gl_FragColor=vec4(vec3(.95,.74,.36)*(.5+.6*w)*fio+vec3(.16,.42,.36)*(.25+.5*w),fade*borda*(pressure*(.16*w+.75*fio)));return;}
   float a=atan(q.y,q.x),s=clock*.9;vec2 fl=vec2(cos(a),sin(a))*(d*.42+s)+vec2(w*1.6);
   float veio=1.-abs(2.*fb(fl*.9)-.95);veio=pow(clamp(veio,0.,1.),7.);float fino=pow(clamp(1.-abs(2.*fb(fl*2.3+4.)-.95),0.,1.),12.);
   float perto=exp(-d*.06),pulso=.6+.4*sin(d*.8+clock*5.);
   float frente=exp(-abs(d-front)*.9)*step(0.,front),brasa=queima*step(d,front)*(.25+.75*veio);
   vec3 c=mix(vec3(.30,.03,.62),vec3(.78,.34,1.),veio)+vec3(1.,.62,.28)*fino*.8+vec3(1.,.8,.6)*frente*1.6;c=mix(c,mix(vec3(.34,.05,.55),vec3(1.,.5,.2),veio),queima);
   float linha=exp(lado*1.6)*pressure;
   float al=pressure*(.12+.75*veio*pulso+.6*fino)*perto*(1.-queima)+frente*.8+brasa*.75+linha*.5;
   gl_FragColor=vec4(c+vec3(1.,.7,.3)*linha*.5,fade*borda*clamp(al,0.,.95));}`}));
 floor.renderOrder=3;floor.frustumCulled=false;root.add(floor);
 /* ---- frente do dano: parede de fogo rasgada, recortada no refúgio ---- */
 const curtain=new T.Mesh(new T.CylinderGeometry(1,1,1,low?72:128,1,true),new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 w;varying vec2 v;uniform float clock;void main(){v=uv;vec3 p=position;float a=atan(p.z,p.x);p.xz*=1.+.05*sin(a*7.+clock*2.)+.035*sin(a*17.-clock*3.)+.02*sin(a*41.+clock*5.)-.09*v.y*v.y;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w;varying vec2 v;uniform float edge,clock,radius,fade,front;uniform vec2 arenaCenter,normal,source;${RUIDO}
  void main(){vec2 wp=w.xz-arenaCenter;if(dot(wp,normal)>=edge||length(wp)>radius+.02)discard;
   vec2 q=normalize(wp-source);float a=atan(q.y,q.x)*max(3.,front*.55);vec2 s=vec2(a,v.y*3.2-clock*4.5);
   float f=fb(s)+.35*fb(s*2.7+vec2(0.,-clock*3.));float corpo=smoothstep(v.y*1.15-.12,v.y*1.15+.34,f*.95);
   float pe=smoothstep(0.,.16,v.y+.10*f),quente=pow(1.-v.y,3.)*smoothstep(.5,.95,f);
   vec3 c=mix(vec3(.24,.03,.55),vec3(.8,.28,.9),f)*corpo*.6+vec3(1.,.62,.5)*quente*.55;c*=pe*smoothstep(.22,.6,f);
   gl_FragColor=vec4(c*fade*(1.-v.y*.6),1.);}`}));
 curtain.frustumCulled=false;curtain.renderOrder=12;root.add(curtain);
 /* ---- corrente do refúgio: ouro de verdade, assentada no chão ---- */
 const NC=54,chain=new T.InstancedMesh(new T.TorusGeometry(.46,.085,low?6:8,low?14:20),new T.MeshStandardMaterial({color:0xc79a3e,metalness:.85,roughness:.32,emissive:0x8a5a14,emissiveIntensity:.9}),NC);chain.frustumCulled=false;root.add(chain);
 /* ---- pedras que se soltam do chão e depois são varridas ---- */
 const pedra=new T.IcosahedronGeometry(1,2),vp=pedra.attributes.position;for(let i=0;i<vp.count;i++){const x=vp.getX(i),y=vp.getY(i),z=vp.getZ(i),k=.72+.2*Math.sin(x*3.1+y*2.3)+.16*Math.sin(z*4.7-x*2.)+.1*Math.sin(y*7.+z*5.);vp.setXYZ(i,x*k*1.15,y*k*.8,z*k);}pedra.computeVertexNormals();
 const NP=low?26:quality==='medium'?44:60,rocks=new T.InstancedMesh(pedra,new T.MeshStandardMaterial({color:0x4b4650,roughness:.95,emissive:0x1a0a2c,emissiveIntensity:.5}),NP);rocks.frustumCulled=false;root.add(rocks);
 const fios=ribbons(T,low?380:960,{flow:20});scene.add(fios.mesh);
 const nova=createSupernova(T,scene,{vagas:1,leve:()=>low});
 const o=new T.Object3D(),S=new T.Vector3(),alvoCam=new T.PerspectiveCamera();let cam=alvoCam,antes=0,fase='idle',estourou=false;
 floor.onBeforeRender=(_r,_s,c)=>{cam=c;};
 const VIO=[.52,.22,1,1],CLA=[.86,.66,1,1],OUR=[1,.74,.36,1],cor=(c,a)=>[c[0],c[1],c[2],a];
 function fio(i,k,t,forte){const N=low?22:30,a0=i*2.39996,r0=(2.5+hash(i)*7)*(.75+.25*Math.sin(t*.5+i)),gira=1.1+hash(i+9)*1.2,c=i%5===0?OUR:i%3?VIO:CLA,larg=(.018+.034*hash(i+3))*(.6+.8*forte),bx=U.source.value.x+(origin.x||0),bz=U.source.value.y+(origin.z||0);
  const cresce=suave(k*1.5-hash(i+20)*.5);if(cresce<.02)return;let x0,y0,z0;
  for(let j=0;j<=N;j++){const u=j/N*cresce,s=u*u*(3-2*u),a=a0+t*.35+s*gira*2.2,r=r0*(1-s)**1.15,gx=Math.cos(a)*r,gz=Math.sin(a)*r;
   const x=bx+gx+(S.x-bx)*s+Math.sin(t*1.7+i+u*7)*.16*(1-s),z=bz+gz+(S.z-bz)*s+Math.cos(t*1.3+i+u*6)*.16*(1-s),y0g=oy+.15,y=y0g+(S.y-y0g)*u**1.7+Math.sin(u*Math.PI)*(.4+hash(i+5));
   if(j){const al=Math.sin(Math.min(1,u*5)*Math.PI/2)*(.35+.65*u)*forte*suave((Math.hypot(x-cam.position.x,y-cam.position.y,z-cam.position.z)-2.2)/4);fios.seg(x0,y0,z0,x,y,z,larg*(1.2-u*.7),larg*(1.2-u*.7),cor(c,al),cor(c,al),i*.7+(j-1)/N*.5,i*.7+j/N*.5);}x0=x;y0=y;z0=z;}}
 function update(s,t,anchor){
  const dt=Math.max(0,Math.min(.1,t-antes)),source=arena.origin,normal=arena.normal,p=s.progress;antes=t;
  const some=()=>{root.visible=fios.mesh.visible=false;nova.clear();estourou=false;};
  if(s.phase==='idle'){if(fase!=='idle')some();fase='idle';root.visible=false;fios.mesh.visible=false;return;}
  root.visible=fios.mesh.visible=true;fase=s.phase;
  U.source.value.set(source.x,source.z);U.normal.value.set(normal.x,normal.z);U.edge.value=arena.edge;U.clock.value=t;
  S.set((origin.x||0)+source.x+anchor.x,oy+anchor.y,(origin.z||0)+source.z+anchor.z);
  const blast=s.phase==='detonate',after=s.phase==='aftermath'||s.phase==='recover',escape=s.phase==='escape',cai=s.phase==='collapse';
  const k=s.phase==='announce'?.12*p:s.phase==='bladeCombo'?.12+.3*p:s.phase==='throw'?.42+.13*p:s.phase==='charge'?.55+.45*p:1;
  U.pressure.value=blast?1-p:after?0:k;U.queima.value=blast?suave(p*3):after?1:0;U.front.value=blast?s.front:after?arena.reach:-100;U.fade.value=after?(s.phase==='recover'?0:(1-p)**1.4):1;
  curtain.visible=blast?p<.98:!after&&s.phase!=='announce'; /* antes do estouro fica do tamanho de um grão: o efeito já chega pronto, sem tranco */const crest=2.2+3.6*Math.sin(Math.PI*Math.min(1,p*1.15+.08));curtain.position.set(source.x,crest*.5-.3,source.z);curtain.scale.set(Math.max(.01,s.front||0),Math.max(.1,crest),Math.max(.01,s.front||0));
  /* estrela: acende na ponta, cresce, cai e some num ponto; aí estoura */
  const raio=s.phase==='throw'?.15+.5*suave((p-.35)/.65):s.phase==='charge'?.65+1.35*suave(p):escape?2+.9*suave(p)+.06*Math.sin(t*9):cai?2.9*(1-p*p)+.2:0,estrela=raio>0&&!(s.phase==='throw'&&p<.35);
  if(estrela){nova.casulo.poe(S.x,S.y,S.z,oy,raio,'usura');nova.casulo.nivel(s.phase==='throw'?.3:s.phase==='charge'?.35+.45*p:escape?.8+.14*p:1,t);}else nova.casulo.solta();
  if(blast&&!estourou){estourou=true;const ate=arena.edge+Math.hypot(source.x,source.z);nova.explode({x:S.x,y:oy+1.8,z:S.z,gy:oy,raio:arena.raioVisual||Math.max(9,Math.min(24,ate-.6)),paleta:'usura',dura:3.3,pronta:true});}if(!blast&&!after)estourou=false;
  nova.update(dt,cam,typeof innerHeight==='number'?innerHeight:720);
  fios.begin(cam,t);if(!blast&&!after){const q=low?12:30,f=cai?1-p:Math.min(1,k*1.3);for(let i=0;i<q;i++)fio(i,cai?1:k*1.6,t,f*(i<q*(.3+.7*k)?1:0));}fios.end();
  /* corrente e pedras */
  chain.visible=s.phase==='charge'||escape||cai||blast||s.phase==='aftermath';
  if(chain.visible){const w=Math.sqrt(Math.max(1,R*R-arena.edge*arena.edge)),tx=normal.z,tz=-normal.x,sobe=s.phase==='charge'?suave(p*1.4):s.phase==='aftermath'?1-suave(p*1.6):1,gi=Math.atan2(normal.x,normal.z);
   for(let i=0;i<NC;i++){const u=(i+.5)/NC*2*w-w,x=normal.x*arena.edge+tx*u,z=normal.z*arena.edge+tz*u;o.position.set(x,alto(x,z)-.5+.78*sobe+.04*Math.sin(t*3+i*.6),z);o.rotation.set(i%2?-.35:-1.35,gi,0,'YXZ');o.scale.set(w/NC*2.9,.85,.85);o.updateMatrix();chain.setMatrixAt(i,o.matrix);}chain.instanceMatrix.needsUpdate=true;}
  const solta=s.phase==='charge'?p*.5:escape?.5+.5*p:cai||blast||after?1:0;rocks.visible=solta>0&&s.phase!=='recover';
  if(rocks.visible){for(let i=0;i<NP;i++){const a=i*2.39996,r0=2.5+hash(i)*13,nasce=suave((solta*1.5-hash(i+30)*.6)*1.6);let r=r0,h=nasce*(.5+hash(i+11)*3.2)+Math.sin(t*1.3+i)*.14*nasce,tam=(.1+.3*hash(i+4)**2)*Math.min(1,nasce*3);
    if(cai){r=r0*(1-.3*p*p);}else if(blast){const v=Math.max(0,s.front-r0)/arena.reach;r=r0*.7+v*22*(.5+hash(i+6));h=h*(1-v)+Math.sin(Math.min(1,v*1.4)*Math.PI)*(2+hash(i)*7);}else if(after){r=r0*.7+22*(.5+hash(i+6))*(1+p*.3);h=Math.max(.05,1.2-p*6);tam*=1-suave(p*1.5);}
    const x=source.x+Math.cos(a)*r,z=source.z+Math.sin(a)*r;if(!arena.walkable(x,z)||arena.safe(x,z))tam=0;
    o.position.set(x,alto(x,z)+h,z);o.rotation.set(a+t*(.3+hash(i)*.5)+(blast?p*9:0),a*2+t*.4,i);o.scale.setScalar(Math.max(1e-4,tam));o.updateMatrix();rocks.setMatrixAt(i,o.matrix);}rocks.instanceMatrix.needsUpdate=true;}
 }
 root.visible=false;fios.mesh.visible=false;
 /** Prepara os efeitos em segundo plano assim que a fase 3 começa: nenhum deles estreia no meio da cena. */
 function prepara(renderer,camera){if(!renderer?.compileAsync)return;nova.casulo.poe(0,-999,0,-1000,.01,'usura');nova.casulo.solta();for(const g of [root,fios.mesh,nova.root])try{renderer.compileAsync(g,camera,scene).catch(()=>{});}catch(e){}}
 return {update,prepara,audit:()=>({nova:nova.stats(),visivel:root.visible,frente:curtain.scale.x,fios:fios.used}),
  dispose(){nova.dispose();fios.mesh.removeFromParent();fios.dispose();root.removeFromParent();chain.dispose();rocks.dispose();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}};
}
