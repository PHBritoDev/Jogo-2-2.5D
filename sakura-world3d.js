import {createContacts} from './sakura-contacts3d.js';
import {ROUTE,DETOURS,TRAIL_SITES,CITY_ROAD,SHELTERS,DOJO,DOJO_BRIDGE,bridgeSection,CASTLE,SPRING_LAKE,ICE_LAKE,smooth,noise,sampleRoad,regionWeight,bloomAt,snowAt,landscape,routeGround,lakeDepth,ellipse,nearestPath} from './sakura-route3d.js';
import {batch,lantern,torii,dojoBuilding,castleBuilding,distantCastle,distantPagoda,spire,arch} from './sakura-masonry3d.js';
import {treeLibrary,seeded,distantGrove} from './sakura-grove3d.js';
import {surfaceFinish,hallDetails} from './sakura-interiors3d.js';
import {dressBasins} from './sakura-landscape3d.js';
import {skyVeil,underfoot} from './sakura-atmosphere3d.js';
import {lakes,weather} from './sakura-waters3d.js';
import {TOWN,townSolids} from './invernalia-town3d.js';
import {buildInvernalia,nordicHouse,chimneySmoke} from './invernalia-art3d.js';

const TILE=96, key=(i,j)=>i+128*j;
const springColors=[0x756060,0x8e8168,0xa99a86,0x957882],snowColors=[0xc8d3dc,0xafc2cd,0xe6e6e2,0x8497a6];
const near=(x,z,p,d)=>Math.hypot(x-p.x,z-p.z)<d;
export function createSakuraWorld(T,scene,{ground,low,exclude,cut}){
 /* MOD 417 — exclude(x,z): faixas de outros atos (Estrada das Cartas) onde a jornada não planta árvore nem pedra. */
 const keepOut=typeof exclude==='function'?exclude:()=>false,cutGround=typeof cut==='function'?cut:()=>false;
 const root=new T.Group();root.name='Ato III · Dojo da Lua e Invernália';root.visible=false;scene.add(root);
 const {lib,solid,wind}=treeLibrary(T), terrainMat=underfoot(T);
 const focus={value:new T.Vector2(1e5,1e5)},middleRadius=low?62:91,farGrove=distantGrove(T,focus,middleRadius);
 const dummy=new T.Object3D(),c=new T.Color(),tone=new T.Color(),shadow=new T.Color(0x667e88);
 const tileCache=new Map(),buildings=[],landmarks=[],landmarkSolids=[],clearings=[],groveSolids=new Map();
 const contacts=createContacts(),physicalFeatures=[];
 const solidFeatures=new Set([...DETOURS.map(d=>d.name),'Torii dos peregrinos','Bairro da muralha','Estátuas da memória','Guarita dos passos','Escada de peregrinação','Passarela da nascente','Falésia estratificada do dojo','Abóbada da gruta de vidro','Ponte de pedra da Vigia','Abóbadas e relicários da nave']);
 const summer=new T.Color(0xdebdcb),winter=new T.Color(0x829bb3),night=new T.Color(0x424c67),air=new T.Color();
 function feature(name,p,fn,reach=300,mat=solid){
  const m=batch(T);fn(m);const o=new T.Mesh(m.geometry(),mat);o.name=name;o.position.set(p.x,p.y??ground(p.x,p.z),p.z);
  root.add(o);landmarks.push({o,reach});
  if(solidFeatures.has(name))physicalFeatures.push({o,remove:null});
  return o;
 }
 function model(name,i,fn,reach=310,yaw){const p=ROUTE[i],o=feature(name,p,fn,reach);o.rotation.y=yaw??sampleRoad(p.x,p.z).tangent;return o;}
 function register(x,z,r){landmarkSolids.push({x,z,r});}
 function trailFeature(m,k){
  const timber=0x594244,stone=0x847b75;
  if(k===0 || k===4){
   // A fallen mother tree shelters the root garden; its lone winter sister is split by frost.
   const frost=k===4, reach=frost?2.7:5;
   m.rib([[-reach,.4,0],[-1,1.5,.5],[.6,2.8,0],[reach,3.6,-.8]],.47,timber);
   for(let j=0;j<7;j++){const a=j*2.4,x=(j-3)*.56;
    m.rib([[x,2.4+x*.42,0],[x+.64,3.3+x*.42,Math.cos(a)],[x+Math.sin(a)*1.8,3.9+x*.42,Math.cos(a)*2]],.13,frost?0xbac6c9:timber,6);}
   for(let j=0;j<5;j++)m.tube([-reach,.9,0],[-reach+Math.sin(j*2)*1.7,.05,Math.cos(j*2)*1.5],.27,.05,0x79715c,6);
  }else if(k===2){
   // A hollow stone basin and a split bamboo spout below the lantern.
   const n=16;
   for(let j=0;j<n;j++){const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
    const p=(t,r,h)=>[r*Math.cos(t),h,r*Math.sin(t)];
    m.quad(p(a,1.4,0),p(b,1.4,0),p(b,1.9,1),p(a,1.9,1),stone);
    m.quad(p(a,1.9,1),p(b,1.9,1),p(b,1.52,.94),p(a,1.52,.94),0xa09b8d);
    m.tri([0,.74,0],p(a,1.6,.74),p(b,1.6,.74),0x58898a);}
   m.tube([2.4,0,0],[2.4,1.9,0],.12,.11,0x747b57);
   m.tube([2.8,1.82,0],[.94,1.53,0],.14,.12,0xaaa177);lantern(m,-2.4,0,-1,true);
  }else if(k===1 || k===3){
   // Observation deck and swallow roost both open toward the valley.
   const boards=[0x79584c,0x69493e,0x735246,0x7f604f];
   for(let j=0;j<10;j++)m.box(0,.24,j*.44-2,5,.33,.41,boards[j%4]);
   for(const sign of [-1,1]){
    const x=sign*2.4;
    m.box(x*.72,-.02,0,.32,.32,4.75,timber);
    for(const z of [-2,2]){
     m.box(x,-.28,z,.42,.98,.43,stone);
     m.tube([x,.16,z],[x,1.6,z],.13,.12,timber);
     m.tube([x,1.58,z],[x,1.70,z],.18,.11,0x93745d,8);
    }
    m.rib([[x,1.5,-2],[x,1.5,2]],.11,timber);
   }
   if(k===1){
    // Two cut-stone trestles bear the chamfered seat. Their feet rest
    // directly on the planks; the lower rail remains behind the visitor.
    for(const x of [-.98,.98]){
     m.box(x,.45,1.7,.62,.09,.73,0x746e65);
     m.box(x,.59,1.7,.35,.23,.50,0x846f64);
     m.box(x,.72,1.7,.57,.08,.69,0xa4937c);
    }
    const rim=[[-1.5,-.30],[-1.40,-.40],[1.40,-.40],[1.5,-.30],[1.5,.30],[1.40,.40],[-1.40,.40],[-1.5,.30]];
    for(let i=0;i<rim.length;i++){
     const [x,z]=rim[i],[xx,zz]=rim[(i+1)%rim.length];
     const edge=[x,.925,1.7+z],next=[xx,.925,1.7+zz];
     const top=[x*.975,.965,1.7+z*.92],topNext=[xx*.975,.965,1.7+zz*.92];
     m.quad([x,.745,1.7+z],[xx,.745,1.7+zz],next,edge,i%2?0x786b66:0x8a7e71);
     m.quad(edge,next,topNext,top,0xb5a48a);
     m.tri([0,.965,1.7],top,topNext,i%3?0xa49887:0xa99b89);
    }
   }
   else for(let j=0;j<3;j++){m.tube([j-1,0,1],[j-1,3+j*.32,1],.13,.08,timber);m.box(j-1,2.9+j*.32,1,.76,.48,.72,0xa56b56);}
  }else{
   for(const side of [-1,1]){m.quad([side*2,0,-2],[0,3,-2],[0,3,2],[side*2,0,2],0x8a9b9c);
    m.tube([side*2,0,-2],[0,3,-2],.14,.12,timber);}
   m.box(0,.17,.35,2.4,.22,2.6,timber);lantern(m,2.7,0,-1,true,.72);
  }
 }
 function dojoSpan(m){
  const {start,end}=DOJO_BRIDGE, base=bridgeSection(start).height;
  const count=Math.ceil((end-start)/1.05), step=(end-start)/count;
  for(let i=0;i<count;i++){
   const z=(i+.5)*step,{height,width}=bridgeSection(start+z);
   m.box(0,height-base-.16,z,2*width,.32,step*.96,i%4?0x654a40:0x826052);
  }
  for(const side of [-1,1]){
   const rail=[],beam=[];
   for(let i=0;i<=count;i++){
    const z=i*step,{height,width}=bridgeSection(i===count?end:start+z);
    const x=side*width,y=height-base;
    if(i%4===0||i===count)m.tube([x,y-.5,z],[x,y+1.5,z],.16,.11,0x52413c);
    rail.push([x,y+1.37-.17*Math.sin(Math.PI*(i%4)/4)**2,z]);
    beam.push([x*.92,y-.37,z]);
   }
   m.rib(rail,.10,0xb49a77,5);m.rib(beam,.22,0x51433b,5);
  }
  // Mod 529: a ponte flutuava, sem nada que a segurasse. Agora tem encontro de pedra em cada beira, dois mastros por lado,
  // o cabo grosso que desce de um mastro ao outro com os pendurais, e escoras cravadas no paredão.
  const L=end-start,yAt=z=>bridgeSection(Math.max(start,Math.min(end,start+z))).height-base,wAt=z=>bridgeSection(Math.max(start,Math.min(end,start+z))).width;
  for(const [z0,d] of [[0,1],[L,-1]]){
   const y0=yAt(z0),zp=z0+d*4.2,xp=wAt(zp)+.55;
   for(let j=0;j<6;j++){const w=2*wAt(z0)+1.4+(j%2)*.7+j*.25,dep=5.2-j*.1;m.box(0,y0-1.05-j*1.5,z0-d*(1.1-(j%2)*.16),w,1.46,dep,j%2?0x6b625c:0x7d736a);}
   for(const s of [-1,1]){
    m.box(s*xp,yAt(zp)-1.1,zp,1.35,2.5,1.35,0x7d736a);m.tube([s*xp,yAt(zp),zp],[s*(xp-.12),yAt(zp)+6.1,zp],.34,.26,0x5a2f28);
    m.tube([s*(xp-.12),yAt(zp)+6.1,zp],[s*(xp-.12),yAt(zp)+6.6,zp],.4,.12,0xb08a4a,6);
    m.tube([s*(xp-.12),yAt(zp)+5.9,zp],[s*(xp+1.3),y0+.1,z0-d*5.5],.11,.11,0xb49a77,5);
    for(const [u,q] of [[9,8],[14.5,11]])m.tube([s*(wAt(z0)-.6),y0-q,z0+d*.6],[s*(wAt(z0+d*u)*.86),yAt(z0+d*u)-.35,z0+d*u],.25,.19,0x51433b,6);
   }
   m.tube([-xp-.5,yAt(zp)+5.5,zp],[xp+.5,yAt(zp)+5.5,zp],.2,.2,0x5a2f28,6);
  }
  for(const s of [-1,1]){const za=4.2,zb=L-4.2,cabo=[],n=16,altura=u=>{const z=za+(zb-za)*u;return yAt(z)+1.75+4.2*(2*u-1)**2;};
   for(let i=0;i<=n;i++){const u=i/n,z=za+(zb-za)*u,x=s*(wAt(z)+.32);cabo.push([x,altura(u),z]);if(i&&i<n)m.tube([x,altura(u),z],[s*wAt(z),yAt(z)-.2,z],.05,.05,0xb49a77,4);}
   m.rib(cabo,.17,0xb49a77,6);}
 }
 for(const [i,s] of [[5,1.24],[9,.94],[18,1],[21,.68]])model('Torii dos peregrinos',i,m=>{torii(m,s);lantern(m,-4.5*s,0,-1,true,s);lantern(m,4.5*s,0,-1,true,s);});
 for(const [k,d] of DETOURS.entries()){const o=feature(d.name,TRAIL_SITES[k],m=>{
   if(k===7||k===8){spire(m,0,0,0,3.4,18+k*.7);arch(m,6,0,0,2.7,6,'x',.5);return;}
   if(k===6){for(let j=0;j<15;j++){const a=j*2.4,r=1.5+(j%4)*.57;m.tube([Math.cos(a)*r,-.6,Math.sin(a)*r],[Math.cos(a)*(r+1.2),2+(j%5)*.7,Math.sin(a)*(r+1.2)],.6,.03,j%2?0x8ac9dd:0xa4d7de,6);}return;}
   trailFeature(m,k);
  });o.rotation.y=.4*k;clearings.push(o.position); }
 function building(name,p,farModel,richModel,wood){
  const haze={value:new T.Color(0xa5b8c9)},mix={value:0},mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
  mat.onBeforeCompile=shader=>{shader.uniforms.distanceTint=haze;shader.uniforms.tintWeight=mix;
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 distanceTint;uniform float tintWeight;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,distanceTint,tintWeight);');};
  mat.customProgramCacheKey=()=>wood?'pagode-longe':'castelo-longe';
  const m=batch(T);farModel(m);const far=new T.Mesh(m.geometry(),mat);far.position.set(p.x,p.y,p.z);root.add(far);
  buildings.push({name,p,far,rich:null,richModel,wood,haze,mix});
 }
 building('Dojo da Lua Suspensa',DOJO,distantPagoda,dojoBuilding,true);
 feature('Ponte suspensa',{x:DOJO.x,z:DOJO_BRIDGE.start,y:bridgeSection(DOJO_BRIDGE.start).height},dojoSpan,500);
 building('Cidadela e salão do trono',CASTLE,distantCastle,castleBuilding,false);
 // Exterior streets on either side of the central stair, at the same altitude as their pavement.
 // MOD 392: as caixas de gelo genéricas viraram casas nórdicas (mesmo gerador da vila de baixo).
 // Mod 462: eram dez casas soltas, algumas dentro das torres e dos contrafortes, de costas para a escada. Agora são
 // duas fileiras de três fora da muralha, com a porta para a escadaria, cada uma sobre um terraço que desce até a rocha.
 for(const s of [-1,1])for(let j=0;j<3;j++){const x=CASTLE.x+s*29.5,z=CASTLE.z-95+j*12.4,cs=[-4,0,4];
  const y=Math.max(...cs.flatMap(a=>cs.map(b=>landscape(x+a,z+b))))+.12;
  const o=feature('Bairro da muralha',{x,z,y},m=>{nordicHouse(m,null,{w:2.9,d:2.6,floors:1+(j+(s>0?1:0))%2,style:(j*3+(s>0?1:2))%4,seed:j+(s>0?7:2)});
   m.box(0,-3.6,.5,7.6,7.1,8.2,0x5a6b7d);m.box(0,-.02,.5,7.9,.16,8.5,0xc8d6df);},300);o.rotation.y=-s*Math.PI/2;}
 // MOD 392 — Invernália Baixa: vila nórdica no platô da estrada, abaixo da cidadela. Alvenaria e luzes quentes em duas
 // chamadas de desenho; fumaça das chaminés num Points; colisão por círculos (casas, barracas, poço, portões).
 const town=buildInvernalia(T,batch,(x,z)=>physical(x,z,sampleRoad(x,z)));
 for(const g of [town.solid,town.glow]){g.translate(-TOWN.x,-TOWN.y,-TOWN.z);g.computeBoundingSphere();}
 const townGlow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const townMesh=new T.Mesh(town.solid,solid),townLights=new T.Mesh(town.glow,townGlow);
 townMesh.name='Invernália Baixa';townLights.name='Invernália Baixa · janelas';
 for(const o of [townMesh,townLights]){o.position.set(TOWN.x,TOWN.y,TOWN.z);root.add(o);landmarks.push({o,reach:1150});}
 const smoke=chimneySmoke(T,town.chimneys,low);root.add(smoke.mesh);
 for(const c of townSolids())register(c.x,c.z,c.radius);
 model('Guarita dos passos',48,m=>{spire(m,8,0,0,2.8,22);arch(m,0,0,0,3.4,6,'x',.43);});
 const lookout=ROUTE[54],viewYaw=Math.atan2(CASTLE.x-lookout.x,CASTLE.z-lookout.z);
 for(const side of [-1,1]){
  const x=lookout.x+10*Math.sin(viewYaw)+side*11*Math.cos(viewYaw);
  const z=lookout.z+10*Math.cos(viewYaw)-side*11*Math.sin(viewYaw);
  const statue=feature('Estátuas da memória',{x,z},m=>{
   m.box(0,.55,0,3.2,1.1,3.2,0x8094a5);m.tube([0,1,0],[0,5.4,0],1.44,.65,0x667888,7);
   m.tube([0,5.3,0],[0,7.4,0],.78,.19,0xa9bbc6,8);m.tube([0,4.2,.4],[-.8*side,3.5,1.2],.32,.19,0x8798a5,6);
  });statue.rotation.y=viewYaw;
 }
 // A sequence of individual cut-stone treads on the ascent; no curb walls along the centre.
 for(const [start,end,step,span] of [[17,21,1.65,3.4],[56,57,2.6,5.2]]){
  for(let idx=start;idx<end;idx++){const a=ROUTE[idx],b=ROUTE[idx+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),cs=dz/len,sn=dx/len;
   const o=feature('Escada de peregrinação',{x:a.x,z:a.z,y:a.y},m=>{
    for(let dist=span+2,count=0;dist<len-span-2;dist+=step,count++){const u=dist/len,w=span*(.93+.11*Math.sin(count*7.35));
     const yy=ground(a.x+dx*u,a.z+dz*u)-a.y;
     m.box(0,yy-.055,dist,w*2,.27,step*.93,start>50?(count%4?0x7f92a6:0xb4c3d0):count%4?0x837c78:0x99918b);
     if(count%17===0&&dist>6&&len-dist>6)lantern(m,(count%2?1:-1)*(w+1.1),yy,dist,true,.88);}
   },430);o.rotation.y=Math.atan2(sn,cs);
  }
 }
 const lightHall=hallDetails(T,{root,feature,landmarks});
 const animateBasins=dressBasins(T,{feature,ground,lib,root,landmarks,register});
 const water=lakes(T,(x,z)=>landscape(x,z)),snow=weather(T,low),sky=skyVeil(T);root.add(water.group,snow.mesh,sky.mesh);
 const relative=(x,z)=>[x-CASTLE.x,z-CASTLE.z];
 function reserve(x,z){const [dx,dz]=relative(x,z);
  return Math.abs(dx)<81&&dz>=-110&&dz<92||near(x,z,TOWN,TOWN.flat+4)||Math.abs(dx)<25&&dz>=-190&&dz<-110||Math.abs(x-DOJO.x)<22&&z>=-1686&&z<DOJO.z+25||SHELTERS.some(s=>near(x,z,s,6))||clearings.some(s=>near(x,z,s,5))||landmarkSolids.some(s=>near(x,z,s,s.r+3));}
 // Keep a framed opening down the two approach valleys. Clear only crowns
 // tall enough to break the ray from a standing traveller to the landmark.
 const overlooks=[
  {eye:DETOURS[2].points[3],landmark:DOJO,rise:20},
  {eye:ROUTE[54],landmark:CASTLE,rise:63}
 ];
 function masksVista(x,y,z){
  return overlooks.some(({eye,landmark,rise})=>{
   const dx=landmark.x-eye.x,dz=landmark.z-eye.z,len2=dx*dx+dz*dz;
   const t=((x-eye.x)*dx+(z-eye.z)*dz)/len2;
   if(t<-.012||t>1)return false;
   const across=Math.abs((x-eye.x)*dz-(z-eye.z)*dx)/Math.sqrt(len2);
   return across<7+12*t && y+20>eye.y+1.7+(landmark.y+rise-eye.y-1.7)*t;
  });
 }
 function physical(x,z,p){if(p.i>=2.5&&(p.kind!=='town'||x>265))return landscape(x,z,p);
  const w=regionWeight(x,z,p);if(w>=.999)return landscape(x,z,p);
  return ground(x,z)-(routeGround(x,z,p)-landscape(x,z,p))*w;}
 // Mod 462: dentro da cidadela quem faz o piso é a construção. O relevo (malha de 4 m) subia até a galeria e virava
 // um barranco de neve no meio do salão, que ainda vazava pela parede de fora.
 const indoors=(x,z)=>Math.abs(x-CASTLE.x)<=32&&z>=CASTLE.z-40&&z<=CASTLE.z+72;
 const rockTone=new T.Color();
 function groundTile(ix,iz,steps){
  // MOD 392: alturas numa grade com uma volta extra para medir a inclinação real; encostas íngremes mostram rocha
  // (com menos neve e menos pétalas), as suaves ficam cobertas — como as montanhas nevadas de referência.
  const px=ix*TILE,pz=iz*TILE,h=[],colors=[],uv=[],mix=[],idx=[],nor=[],cheia=new Set(),n=steps+1,step=TILE/steps,E=steps+3;
  const HH=new Float32Array(E*E),RR=new Array(E*E);
  for(let j=0;j<E;j++)for(let i=0;i<E;i++){const x=px+(i-1)*step,z=pz+(j-1)*step,p=sampleRoad(x,z);RR[j*E+i]=p;HH[j*E+i]=!p?22:indoors(x,z)?CASTLE.y-.6:physical(x,z,p);}
  for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
   const k=(j+1)*E+i+1,x=px+i*step,z=pz+j*step,p=RR[k],y=HH[k];
   const viz=q=>RR[q]?HH[q]:y,ax=(viz(k+1)-viz(k-1))/(2*step),az=(viz(k+E)-viz(k-E))/(2*step),nl=Math.hypot(ax,1,az);nor.push(-ax/nl,1/nl,-az/nl);
   const gx=(HH[k+1]-HH[k-1])/(2*step),gz=(HH[k+E]-HH[k-E])/(2*step),rock=smooth(.58,1.1,Math.hypot(gx,gz))*(p?smooth(4,16,p.d):1);
   const ns=noise(x*.068,z*.068),cold=snowAt(p?.i??0),road=p?1-smooth(3,9,p.d):0;
   const n2=noise(x*.012,z*.012),kk=Math.min(3,Math.floor(ns*4)),far=p?smooth(50,125,p.d):1;
   c.set(springColors[kk]).lerp(tone.set(snowColors[kk]),cold).lerp(shadow,far*(.15+.27*ns));
   if(p){c.lerp(tone.set(0x61514e),(1-smooth(1,5,p.i))*.6);c.lerp(tone.set(cold>.55?0xb0becc:0xa99488),road*.7);}
   const flower=bloomAt(p?.i??0)*(1-rock);
   c.lerp(tone.set(0xd7b7c2),flower*(.50+.23*ns)).lerp(tone.set(0xe3dedc),cold*.31*(1-rock));
   // Rocha estratificada (faixas horizontais) com neve presa nas saliências das camadas frias.
   const strata=Math.sin(y*.42+ns*4);
   c.lerp(rockTone.set(cold>.5?0x5e6875:0x84726a).multiplyScalar((.82+.36*ns)*(.86+.14*strata)),rock*.88);
   if(cold>.5)c.lerp(tone.set(0xe4ebf2),rock*cold*smooth(.55,.95,strata)*.6);
   mix.push(flower*(.50+.5*ns),cold*(1-rock*.85),road);c.multiplyScalar(.91+.23*n2);h.push(x,y-.12,z);colors.push(c.r,c.g,c.b);uv.push(x*.15,z*.15);
   if(i&&j){const a=j*n+i-n-1,b=a+1,d=a+n,e=d+1;
    const cx=x-TILE/(2*steps),cz=z-TILE/(2*steps),q=sampleRoad(cx,cz);
    if(q&&regionWeight(cx,cz,q)>.004&&!cutGround(cx,cz)){idx.push(a,d,b,b,d,e);cheia.add((j-1)*steps+i-1);}}
  }
  // Mod 482: saia de 3 m na beira do bloco (o bloco fino e o grosso não casam a altura e o céu aparecia pela fresta)
  {const saia=(a,b)=>{const m=h.length/3;for(const v of [a,b]){h.push(h[v*3],h[v*3+1]-3,h[v*3+2]);nor.push(nor[v*3],nor[v*3+1],nor[v*3+2]);colors.push(colors[v*3],colors[v*3+1],colors[v*3+2]);uv.push(uv[v*2],uv[v*2+1]);mix.push(mix[v*3],mix[v*3+1],mix[v*3+2]);}idx.push(a,b,m,b,m+1,m,a,m,b,b,m,m+1);};
   const vazia=(i,j)=>i<0||j<0||i>=steps||j>=steps||!cheia.has(j*steps+i);
   for(const c of cheia){const i=c%steps,j=(c-i)/steps,v=j*n+i;if(vazia(i,j-1))saia(v,v+1);if(vazia(i,j+1))saia(v+n,v+n+1);if(vazia(i-1,j))saia(v,v+n);if(vazia(i+1,j))saia(v+1,v+n+1);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(h,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('groundMix',new T.Float32BufferAttribute(mix,3));g.setIndex(idx);g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));/* pelo relevo: igual dos dois lados da emenda (antes cada bloco tinha a sua luz e o chão ficava em quadrados) */g.computeBoundingSphere();
  return new T.Mesh(g,terrainMat);
 }
 const coarse=new Map();
 function farTerrain(ix,iz){const k=key(ix,iz);let o=coarse.get(k);if(o===undefined){
  const q=sampleRoad((ix+.5)*TILE,(iz+.5)*TILE);o=q&&q.d<235?groundTile(ix,iz,6):null;if(o)root.add(o);coarse.set(k,o);}
  return o;
 }
 function plantTile(ix,iz){
  const group=new T.Group(),clusters=new Map(),obstacles=[],seed=Math.imul(ix,991)^Math.imul(iz,733),r=seeded(seed),px=ix*TILE,pz=iz*TILE;
  const tiles=groundTile(ix,iz,low?16:24);group.add(tiles);const trace=batch(T),pebbles=batch(T);
  const paths=[ROUTE,...DETOURS.map(d=>d.points),CITY_ROAD];let drawn=false;const stones=batch(T);
  for(const path of paths)for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],dx=b.x-a.x,dz=b.z-a.z;
   if(Math.min(a.x,b.x)>px+TILE+4||Math.max(a.x,b.x)<px-4||Math.min(a.z,b.z)>pz+TILE+4||Math.max(a.z,b.z)<pz-4)continue;
   const len=Math.hypot(dx,dz),parts=Math.ceil(len/2.8),vx=dz/len,vz=-dx/len;
   for(let i=0;i<parts;i++){
    const u=(i+.5)/parts,x=a.x+dx*u,z=a.z+dz*u;if(x<px||z<pz||x>=px+TILE||z>=pz+TILE||reserve(x,z))continue;
    const q=sampleRoad(x,z);if(regionWeight(x,z,q)<.12||ellipse(x,z,ICE_LAKE)<1.04||ellipse(x,z,SPRING_LAKE)<1.02)continue;
    const cold=snowAt(q.i),w=q.kind==='trail'?1.45:2.35;
    for(const s of [-1,1]){const off=(.3+.42*Math.sin(i*17.7))*w+.4,xx=x+s*vx*off,zz=z+s*vz*off;
     const y=physical(xx,zz,sampleRoad(xx,zz))+.065,vr=.26+r()*.60,lr=.36+r()*.62,col=cold>.65?0x879baa:i%3?0x887978:0xa3968a;
     const points=[];for(let k=0;k<7;k++){const a=k*.8976,rad=.79+r()*.24;
      const ax=Math.cos(a)*vr*rad,az=Math.sin(a)*lr*rad;
      points.push([xx+vx*ax+dx/len*az,y,zz+vz*ax+dz/len*az]);}
     if(cold>.65){if(i%3===0){for(const p of points){p[0]=xx+(p[0]-xx)*.22;p[2]=zz+(p[2]-zz)*.46;}}else continue;}
     // Mod 482: a pedra era um recorte chapado, na horizontal até em ladeira ("coisas 2D parecidas com papel"). Agora tem beira
     // enterrada, lado e topo abaulado, e acompanha a inclinação do chão. Nenhum sorteio novo: tudo fica no mesmo lugar.
     const e=.6,gx=(physical(xx+e,zz,sampleRoad(xx+e,zz))-physical(xx-e,zz,sampleRoad(xx-e,zz)))/(2*e),gz=(physical(xx,zz+e,sampleRoad(xx,zz+e))-physical(xx,zz-e,sampleRoad(xx,zz-e)))/(2*e);
     const alto=.07+.1*Math.min(vr,lr),chao=(px,pz,up)=>y-.065+gx*(px-xx)+gz*(pz-zz)+up,fora=[],dentro=[];
     for(let k=0;k<7;k++){const p=points[k],t=.74+.07*(k%3),ix=xx+(p[0]-xx)*t,iz=zz+(p[2]-zz)*t;fora.push([p[0],chao(p[0],p[2],-.07),p[2]]);dentro.push([ix,chao(ix,iz,alto*(.86+.14*(k%2))),iz]);}
     for(let k=0;k<7;k++){const q=(k+1)%7,luz=.91+.09*(k%3)/2;pebbles.tri([xx,chao(xx,zz,alto*1.15),zz],dentro[k],dentro[q],col,luz);pebbles.tri(dentro[k],fora[k],fora[q],col,luz*.74);pebbles.tri(dentro[k],fora[q],dentro[q],col,luz*.74);}drawn=true;}

   }
  }
  for(let j=0;j<(low?60:80);j++){const x=px+r()*TILE,z=pz+r()*TILE,p=sampleRoad(x,z);
   if(!p||p.d<(p.i<26?6.8:p.i>32?6.1:5.2)||regionWeight(x,z,p)<.05||reserve(x,z)||keepOut(x,z)||ellipse(x,z,ICE_LAKE)<1.03||ellipse(x,z,SPRING_LAKE)<1.035||lakeDepth(x,z)>0)continue;
   const bloom=bloomAt(p.i),cold=snowAt(p.i);if(p.i>37&&p.i<56&&r()<.60||p.i<3&&r()<.7)continue;
   const type=bloom>r()&&p.i<33?Math.floor(r()*4):(cold<.42?7:4+Math.floor(r()*3));
   const size=(.60+r()*.70)*(p.i<5?.70:1)*(p.d<17?1.08:1),y=physical(x,z,p)-.12;
   if(masksVista(x,y,z))continue;
   if(!clusters.has(type))clusters.set(type,[]);clusters.get(type).push([x,y,z,size,r()*6.283]);
   obstacles.push({x,z,r:type<4?.54*size:.39*size});
   if(j%4===0){const h=.42+r()*.56;stones.tube([x+2,y-.18,z+1],[x+2.4,y+h,z+1],h*1.4,.22,h>.68?0x7b8490:0x8f8b8b,7);drawn=true;}
  }
  // Ground cover shares the pebble batch. Patches gather along damp banks and
  // under the outer canopy, leaving the walked centre and architectural floors clear.
  for(let j=0;j<(low?48:78);j++){const x=px+r()*TILE,z=pz+r()*TILE,q=sampleRoad(x,z);
   if(!q||q.d<3.5||q.d>58||!bloomAt(q.i)||reserve(x,z)||keepOut(x,z)||regionWeight(x,z,q)<.3)continue;
   const edge=ellipse(x,z,SPRING_LAKE);if(edge<1.003||snowAt(q.i)>.5)continue;
   const damp=edge<1.13,shade=noise(x*.065,z*.065);if(!damp&&shade<.39)continue;
   const base=physical(x,z,q)-.06;
   for(let k=0;k<(damp?9:5);k++){const a=r()*Math.PI*2,co=Math.cos(a),si=Math.sin(a);
    const h=(damp?.84:.32)*(.62+r()),w=.08+r()*.07;const xx=x+co*r()*.7,zz=z+si*r()*.7;
    const foot=[xx,base,zz],left=[xx-si*w+co*.14,base+h*.46,zz+co*w+si*.14],right=[xx+si*w+co*.14,base+h*.46,zz-co*w+si*.14];
    const tip=[xx+co*(damp?.38:.53),base+h,zz+si*(damp?.38:.53)];
    // Mod 482: folha dobrada na nervura (era um losango chapado, com cara de papel recortado)
    const nerv=[(left[0]+right[0])/2-co*w*.55,(left[1]+right[1])/2-w*.7,(left[2]+right[2])/2-si*w*.55],cor=damp?0x84957c:k%3?0x6e7866:0x8c9271;
    trace.tri(foot,left,nerv,cor,1);trace.tri(left,tip,nerv,cor,1.06);trace.tri(foot,nerv,right,cor,.76);trace.tri(nerv,tip,right,cor,.82);
   }drawn=true;
  }
  if(drawn){group.add(new T.Mesh(pebbles.geometry(),solid),new T.Mesh(trace.geometry(),solid));}
  const rocks=stones.geometry();let removeRocks;
  if(rocks.attributes.position.count){group.add(new T.Mesh(rocks,solid));removeRocks=contacts.add(rocks.attributes.position.array);}
  else rocks.dispose();
  const draws=[];if(clusters.size)group.add(farGrove(clusters));
  for(const [type,entries] of clusters){
   for(let lod=0;lod<2;lod++){const parts=lib[type][lod];for(const [geo,mat] of parts){
    const o=new T.InstancedMesh(geo,mat,entries.length);o.userData.shared=true;
    entries.forEach(([x,y,z,s,rot],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,rot,0);dummy.scale.setScalar(s);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);});
    o.computeBoundingSphere();group.add(o);draws.push({o,lod,entries,matrices:o.instanceMatrix.array.slice()});}}
  }
  root.add(group);return {group,draws,obstacles,removeRocks};
 }
 // MOD 392 — o maciço distante substitui os cones cinzas: a mesma função de relevo da trilha, estendida numa malha
 // grossa até muito além do vale (o chão detalhado cobre o perto; aqui ele fica uns metros abaixo, escondido). Cores
 // por inclinação e altitude: florestas escuras e rocha nas encostas, neve nas cristas e nos patamares — camadas de
 // silhuetas que a névoa vai clareando com a distância.
 {
  const S=low?64:48,x0=-2950,x1=2150,z0=-3150,z1=-60,nx=Math.ceil((x1-x0)/S),nz=Math.ceil((z1-z0)/S),W=nx+1;
  const pos=new Float32Array(W*(nz+1)*3),meta=[],col=[],idx=[],ok=new Uint8Array(W*(nz+1));
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*S,z=z0+j*S,q=nearestPath(x,z),k=j*W+i;
   let y=landscape(x,z,q);if(q.d<235)y-=8*(1-smooth(195,235,q.d));
   /* MOD 394 — a célula grossa (48–64 m) passava POR CIMA de ravinas estreitas (a ponte do dojo, a ravina da vigia):
      o maciço ficava 3–4 m acima do chão real e o herói que caía ali "andava dentro do chão". Perto dos caminhos a
      cota do vértice é o MÍNIMO do relevo no entorno da célula (o maciço nunca cobre o chão detalhado). */
   if(q.d<188)for(const ox of [-S*.5,0,S*.5])for(const oz of [-S*.5,0,S*.5]){if(!ox&&!oz)continue;const qq=nearestPath(x+ox,z+oz);
    if(qq.d<260)y=Math.min(y,landscape(x+ox,z+oz,qq)-8*(1-smooth(195,235,qq.d))-1.5);}
   const beira=z>=-420&&z<-368&&x<-300;if(beira)y=Math.min(y,ground(x,z)-3);/* Mod 529: a serra parava 50 m antes do vale do vulcão e sobrava uma chapa cinza no ar */
   pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;meta.push(q);ok[k]=beira||z<-420||(x>300&&z<-60)?1:0;}
  const Y=(i,j)=>pos[(Math.max(0,Math.min(nz,j))*W+Math.max(0,Math.min(nx,i)))*3+1];
  const forest=new T.Color(),cc=new T.Color();
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*W+i,q=meta[k],x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2];
   const slope=Math.hypot(Y(i+1,j)-Y(i-1,j),Y(i,j+1)-Y(i,j-1))/(2*S),rel=y-q.y,cold=Math.max(snowAt(q.i),smooth(150,250,rel));
   const ns=noise(x*.021,z*.021),rock=smooth(.3,.72,slope),high=smooth(85,140,rel)*cold,terra=1-cold;/* Mod 529: a serra da Primavera tem a mesma terra do vale; antes virava uma chapa cinza de neve logo atrás dele */
   const gully=smooth(0,14,(Y(i+1,j)+Y(i-1,j)+Y(i,j+1)+Y(i,j-1))*.25-y),streak=noise(x*.09,z*.013);
   forest.set(cold>.5?0x2f4436:0x3f5442).multiplyScalar(.75+.4*ns);
   cc.set(cold>.5?0xd3dde7:0x8b7d77).multiplyScalar(.84+.2*ns+.08*high).lerp(forest,(1-high)*smooth(.25,.6,ns)*(1-rock)*.85);
   const band=Math.sin(y*.085+streak*3);
   cc.lerp(rockTone.set(0x4b5461).multiplyScalar((.75+.45*streak)*(.86+.14*band)),rock*.92);
   if(cold>.5)cc.lerp(tone.set(0xdfe7ef),rock*smooth(.5,.95,band)*.5);
   cc.lerp(tone.set(0xeef3f8),high*(1-rock)*.8).lerp(tone.set(0x6f7f95),gully*.32).lerp(tone.set(0x4a3a37).multiplyScalar(.6+.42*ns+.1*band),terra*.92);col.push(cc.r,cc.g,cc.b);
   if(i&&j&&ok[k]&&ok[k-1]&&ok[k-W]&&ok[k-W-1]){const a=k-W-1,b=k-W,d=k-1,e=k;idx.push(a,d,b,b,d,e);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const massif=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));massif.name='Maciço distante';massif.frustumCulled=false;root.add(massif);
 }
 let cellX=Infinity,cellZ=Infinity,pending=[],seen=new Set(),active=false;
 function clearCell(k,cell){cell.removeRocks?.();root.remove(cell.group);cell.group.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();else if(!o.userData.shared)o.geometry.dispose();}});tileCache.delete(k);groveSolids.delete(k);}
 function vegetationLOD(cell){
  const near2=(low?24:39)**2,mid2=middleRadius**2,P=focus.value;
  for(const {o,lod,entries,matrices} of cell.draws){let n=0;
   for(let i=0;i<entries.length;i++){const e=entries[i],d=(e[0]-P.x)**2+(e[2]-P.y)**2;
    if((lod===0&&d<near2)||(lod===1&&d>=near2&&d<mid2)){
     for(let k=0;k<16;k++)o.instanceMatrix.array[n*16+k]=matrices[i*16+k];n++;}}
   o.count=n;o.visible=n>0;if(n)o.instanceMatrix.needsUpdate=true;
  }
 }
 function layout(ix,iz){
  cellX=ix;cellZ=iz;pending=[];seen=new Set();
  for(const o of coarse.values())if(o)o.visible=false;
  for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++){const a=ix+dx,b=iz+dz,k=key(a,b),far=farTerrain(a,b);
   const dist=Math.hypot(dx,dz);if(far)far.visible=dist<5.9;
   if(dist>(low?2.25:2.85)||!far)continue;seen.add(k);
   let part=tileCache.get(k);if(!part){pending.push({a,b,k,dist});continue;}part.group.visible=true;far.visible=false;
   vegetationLOD(part);
  }
  for(const [k,part] of tileCache){if(!seen.has(k)){part.group.visible=false;clearCell(k,part);}}
  for(const [k,o] of coarse)if(!seen.has(k)&&(!o||!o.visible)){
   if(o){root.remove(o);o.geometry.dispose();}coarse.delete(k);}
  pending.sort((a,b)=>a.dist-b.dist);
 }
 function update(dt,now,P,camera,fog,nightK,hidden){
  const p=hidden?null:sampleRoad(P.x,P.z),w=p?regionWeight(P.x,P.z,p):0;
  const wasActive=active;
  active=!!p&&!hidden&&(w>.002||p.i<3&&p.d<80&&P.z<-250||p.kind==='town'&&P.x>199&&p.d<35);
  root.visible=active;
  if(!active){
   if(wasActive){
    for(const feature of physicalFeatures){feature.remove?.();feature.remove=null;}
    for(const [k,cell] of tileCache)clearCell(k,cell);
    for(const o of coarse.values())if(o){root.remove(o);o.geometry.dispose();}
    coarse.clear();pending=[];seen.clear();cellX=cellZ=Infinity;
    for(const b of buildings)if(b.rich){b.removeContacts?.();b.removeContacts=null;root.remove(b.rich);b.rich.geometry.dispose();b.rich=null;}
   }return;
  }
  const ix=Math.floor(P.x/TILE),iz=Math.floor(P.z/TILE);
  if(Math.hypot(P.x-focus.value.x,P.z-focus.value.y)>10){focus.value.set(P.x,P.z);for(const cell of tileCache.values())vegetationLOD(cell);}
  if(ix!==cellX||iz!==cellZ)layout(ix,iz);
  const task=pending.shift();if(task){const part=plantTile(task.a,task.b);tileCache.set(task.k,part);groveSolids.set(task.k,part.obstacles);coarse.get(task.k).visible=false;
   vegetationLOD(part);}
  for(const l of landmarks)l.o.visible=l.reach===Infinity||Math.hypot(l.o.position.x-P.x,l.o.position.z-P.z)<l.reach;
  for(const feature of physicalFeatures){
   const {o}=feature;
   const dist=Math.hypot(o.position.x-P.x,o.position.z-P.z);
   // Stair flights can extend well beyond their origin.
   if(!feature.remove&&dist<o.geometry.boundingSphere.radius*2+28){
    feature.remove=contacts.add(o.geometry.attributes.position.array,o.position,o.rotation.y);
   }else if(feature.remove&&dist>o.geometry.boundingSphere.radius*2+48){feature.remove();feature.remove=null;}
  }
  const cold=snowAt(p.i),blossom=bloomAt(p.i),inside=Math.abs(P.x-DOJO.x)<11&&Math.abs(P.z-DOJO.z)<10||Math.abs(P.x-CASTLE.x)<27&&P.z>CASTLE.z-40&&P.z<CASTLE.z+67;
  lightHall(P,nightK);
  animateBasins(now*.001);wind.value=now*.001;air.copy(summer).lerp(winter,cold).lerp(night,nightK*.66);
  if(fog&&w>.01){fog.color.lerp(air,w*.82);fog.near+=(34+22*cold-fog.near)*w;fog.far+=(760-cold*60-fog.far)*w;}
  sky.update(camera,now*.001,cold,blossom,nightK,w,air);
  for(const b of buildings){const d=Math.hypot(b.p.x-P.x,b.p.z-P.z),within=d<(b.wood?200:310);
   if(within&&!b.rich){const m=batch(T);b.richModel(m);b.surface??=surfaceFinish(T,b.wood);b.rich=new T.Mesh(m.geometry(),b.surface);b.rich.position.copy(b.far.position);b.rich.name=b.name;root.add(b.rich);}
   if(b.rich&&d<(b.wood?32:110)&&!b.removeContacts){
    b.removeContacts=contacts.add(b.rich.geometry.attributes.position.array,b.rich.position,0,b.wood?9:17);
   }
   if(b.rich){b.rich.visible=within;if(d>(b.wood?410:610)){b.removeContacts?.();b.removeContacts=null;root.remove(b.rich);b.rich.geometry.dispose();b.rich=null;}}
   b.far.visible=!within&&d<(b.wood?1100:2250);b.haze.value.copy(air);b.mix.value=.34+.58*smooth(250,1960,d);
  }
  water.update(now*.001,fog?.color||air,640);for(let i=0;i<2;i++)water.group.children[i].visible=near(P.x,P.z,i?ICE_LAKE:SPRING_LAKE,i?520:425);
  snow.update(P,now*.001,cold,inside?0:Math.max(blossom*.78,cold*.92)*w,innerHeight);
  townGlow.color.setScalar(.5+.55*nightK);smoke.mesh.visible=near(P.x,P.z,TOWN,520);if(smoke.mesh.visible)smoke.update(now*.001,innerHeight,nightK);
 }
 /** `fino` (Mod 561): ignora poste, braseiro, poço e tronco mais finos que isso; a câmera passa por eles sem encolher. */
 function solidAt(x,z,y,step,head,fino=0){
  if(!active)return false;
  if(Number.isFinite(y)&&contacts.blocked(x,z,y,step,head))return true;
  const hits=p=>p.r>=fino&&(p.x-x)**2+(p.z-z)**2<(p.r+.18)**2;
  if(landmarkSolids.some(hits))return true;
  for(let ix=Math.floor((x-2)/TILE);ix<=Math.floor((x+2)/TILE);ix++)
   for(let iz=Math.floor((z-2)/TILE);iz<=Math.floor((z+2)/TILE);iz++)
    if(groveSolids.get(key(ix,iz))?.some(hits))return true;
  return false;
 }
 return {update,solidAt,heightAt:(x,z,limit,ceiling=false)=>active?contacts.height(x,z,limit,ceiling):(ceiling?Infinity:-Infinity),root,stats:()=>({active,nearTiles:tileCache.size,farTiles:[...coarse.values()].filter(Boolean).length,waiting:pending.length})};
}
