import {createCelestialBlade,bladeHalfWidth,CELESTIAL_BLADE} from './celestial-blade3d.js';
import {SIEGE} from './celestial-siege3d.js';
const ease=x=>1-Math.pow(1-x,3),soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/** Mod 450: o cerco no chão. Um arco por lâmina, que apaga quando ela é disparada; acompanha o terreno por 40 alturas lidas só quando o alvo anda. */
function createSiegeSigil(T,groundAt){
 const N=40,R=SIEGE.radius,pos=[],seg=[],along=[],idx=[],local=[];
 const put=(x,z,s,a)=>{local.push([x,z]);pos.push(x,0,z);seg.push(s);along.push(a);return local.length-1;};
 const strip=(s,n,f)=>{let p=null;for(let j=0;j<=n;j++){const k=j/n,[x0,z0,x1,z1]=f(k),q=[put(x0,z0,s,0),put(x1,z1,s,1)];if(p)idx.push(p[0],p[1],q[0],p[1],q[1],q[0]);p=q;}};
 for(let i=0;i<5;i++){const a0=i*Math.PI*2/5,ring=(r,w,gap)=>strip(i,16,k=>{const a=a0+(k-.5)*(Math.PI*2/5-gap),c=Math.sin(a),d=Math.cos(a),q=w*Math.sin(Math.PI*Math.min(1,.12+k*.76));return[c*(r-q),d*(r-q),c*(r+q),d*(r+q)];});
  ring(R,.05,.16);ring(R*.86,.018,.5);
  // raio que liga a lâmina ao alvo, e a estrela de quatro pontas embaixo dela
  strip(i,8,k=>{const r=R*(.3+k*.5),c=Math.sin(a0),d=Math.cos(a0),w=.03*(1-k*.6);return[c*r-d*w,d*r+c*w,c*r+d*w,d*r-c*w];});
  const c=Math.sin(a0)*R,d=Math.cos(a0)*R,m=put(c,d,i,.5);for(let q=0;q<4;q++){const a=a0+q*Math.PI/2,l=q%2?.2:.4,p=put(c+Math.sin(a)*l,d+Math.cos(a)*l,i,0),s1=put(c+Math.sin(a-.6)*.07,d+Math.cos(a-.6)*.07,i,0),s2=put(c+Math.sin(a+.6)*.07,d+Math.cos(a+.6)*.07,i,0);idx.push(m,s1,p,m,p,s2);}}
 const geo=new T.BufferGeometry(),arr=new Float32Array(pos),attr=new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);geo.setAttribute('seg',new T.Float32BufferAttribute(seg,1));geo.setAttribute('along',new T.Float32BufferAttribute(along,1));geo.setIndex(idx);
 const lit=[0,0,0,0,0],mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:{lit:{value:lit},k:{value:0}},
  vertexShader:'attribute float seg;attribute float along;uniform float lit[5];varying float vL;varying float vA;void main(){int i=int(seg+.5);vL=i==0?lit[0]:i==1?lit[1]:i==2?lit[2]:i==3?lit[3]:lit[4];vA=along;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float k;varying float vL;varying float vA;void main(){float e=1.-abs(vA-.5)*2.;vec3 c=mix(vec3(.5,.78,1.),vec3(1.,.9,.62),clamp(vL*1.1,0.,1.));gl_FragColor=vec4(mix(c,vec3(1.),e*.45+max(0.,vL-1.)*.4),k*min(1.,vL)*(.45+.55*e));}'});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=2;
 // feixe final: uma folha de luz que gira para a câmera, sem borda dura nem tampa
 const pGeo=new T.PlaneGeometry(2.6,8);pGeo.translate(0,3.6,0);
 const pMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,uniforms:{k:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float k;varying vec2 vUv;void main(){float x=abs(vUv.x-.5)*2.;float nucleo=exp(-x*x*90.),veu=exp(-x*x*9.)*.32;float y=smoothstep(0.,.07,vUv.y)*pow(1.-vUv.y,1.4);float a=(nucleo+veu)*y*k;gl_FragColor=vec4((vec3(1.,.96,.88)*nucleo+vec3(.55,.74,1.)*veu)*y*k*1.5,a);}'});
 const pillar=new T.Mesh(pGeo,pMat);pillar.visible=false;pillar.frustumCulled=false;let ax=1e9,az=1e9,k=0,burst=-1;const ys=new Float32Array(N);
 function seat(x,z,baseY){if(Math.hypot(x-ax,z-az)<.1)return;ax=x;az=z;const h=(a,b)=>groundAt?groundAt(a,b):baseY-1.15,c=h(x,z);for(let i=0;i<N;i++){const a=i/N*Math.PI*2;ys[i]=h(x+Math.sin(a)*R,z+Math.cos(a)*R);}
  for(let v=0;v<local.length;v++){const [lx,lz]=local[v],r=Math.min(1.15,Math.hypot(lx,lz)/R),a=(Math.atan2(lx,lz)/(Math.PI*2)+1)%1*N,i=Math.floor(a)%N,f=a-Math.floor(a),e=ys[i]*(1-f)+ys[(i+1)%N]*f;arr[v*3]=x+lx;arr[v*3+1]=c+(e-c)*r+.07;arr[v*3+2]=z+lz;}attr.needsUpdate=true;}
 return{mesh,pillar,strike(p){burst=0;pillar.position.set(p.x,(groundAt?groundAt(p.x,p.z):p.y-1.15)-.1,p.z);},
  update(dt,state,target,camera){const on=state.active;k+=((on?1:0)-k)*Math.min(1,dt*(on?9:5));mesh.visible=k>.02;if(mesh.visible){if(on)seat(target.x,target.z,target.y);for(let i=0;i<5;i++){const b=state.blades[i],ready=on&&b&&b.phase==='ready',go=on&&b&&b.phase==='flight',want=ready?soft(i*.06,i*.06+.3,state.time)*.85:go?2.4:.1;lit[i]+=(want-lit[i])*Math.min(1,dt*(go?26:7));}mat.uniforms.k.value=k;}
   if(burst>=0){burst+=dt;const t=burst/.6;pillar.visible=t<1;pMat.uniforms.k.value=Math.max(0,1-t)*Math.min(1,burst/.05);pillar.rotation.y=Math.atan2(camera.position.x-pillar.position.x,camera.position.z-pillar.position.z);pillar.scale.set(1.5-t*1.2,.55+ease(Math.min(1,t*2))*.6,1);if(t>=1)burst=-1;}},
  clear(){k=0;burst=-1;ax=1e9;lit.fill(0);mesh.visible=pillar.visible=false;},dispose(){geo.dispose();mat.dispose();pGeo.dispose();pMat.dispose();}};
}
/** Five persistent blades + five reusable ribbon buffers and contact pools. No lights/post pass. */
export function createSiegeVFX(T,scene,{groundAt=null}={}){
 const group=new T.Group();group.name='CercoCincoLaminas';scene.add(group);
 const up=new T.Vector3(0,0,1),dir=new T.Vector3(),side=new T.Vector3(),tmp=new T.Vector3();
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,uniforms:{time:{value:0}},vertexShader:'attribute float fade; varying vec2 vUv; varying float vFade; void main(){vUv=uv;vFade=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv; varying float vFade; uniform float time; void main(){float edge=pow(max(0.,1.-abs(vUv.y*2.-1.)),1.6); float core=pow(edge,9.); vec3 c=mix(vec3(.08,.38,1.),vec3(1.,1.,1.),core);if(vUv.x>1.5&&vUv.x<3.5)c=mix(vec3(.6,.32,.07),vec3(1.,.88,.52),edge);if(vUv.x>3.5)c=vec3(.7,.92,1.); float pulse=.85+.15*sin(vUv.x*30.-time*18.);gl_FragColor=vec4(c,edge*vFade*pulse);}' });
 const flashMat=new T.MeshBasicMaterial({color:0xbceeff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const sparkGeo=new T.ConeGeometry(.025,.26,3);sparkGeo.rotateX(Math.PI/2);
 const sparkMat=new T.MeshBasicMaterial({color:0xd9f5ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const sparks=new T.InstancedMesh(sparkGeo,sparkMat,80);sparks.frustumCulled=false;group.add(sparks);const dummy=new T.Object3D();
 // Narrow animated edge ribbons follow the actual blade silhouette, leaving steel and guard legible.
 const edgeGeo=new T.BufferGeometry(),ep=[],eu=[],ef=[],ei=[];
 for(let edge=0;edge<2;edge++)for(let j=0;j<12;j++){const t=j/11,y=.12+t*1.5,z=y*CELESTIAL_BLADE.scale,x=(edge?1:-1)*bladeHalfWidth(y)*CELESTIAL_BLADE.scale,w=.016*Math.sin(Math.PI*t)+.007;for(let k=0;k<2;k++){ep.push(x+(k?1:-1)*w,.004,z);eu.push(t,k);ef.push(.8);}if(j<11){const k=edge*24+j*2;ei.push(k,k+1,k+2,k+1,k+3,k+2);}}
 edgeGeo.setAttribute('position',new T.Float32BufferAttribute(ep,3));edgeGeo.setAttribute('uv',new T.Float32BufferAttribute(eu,2));edgeGeo.setAttribute('fade',new T.Float32BufferAttribute(ef,1));edgeGeo.setIndex(ei);
 const blade=createCelestialBlade(T),sigil=createSiegeSigil(T,groundAt);group.add(sigil.mesh,sigil.pillar);
 const slots=Array.from({length:7},(_,i)=>{
  const pivot=new T.Group();pivot.add(blade.make());pivot.add(new T.Mesh(edgeGeo,material));group.add(pivot);
  const geo=new T.BufferGeometry(),pos=new Float32Array(24*2*3*3),uv=new Float32Array(24*2*2*3),fade=new Float32Array(48*3),indices=[];
  for(let band=0;band<3;band++)for(let j=0;j<24;j++){const v=band*24+j;uv[v*4]=uv[v*4+2]=j/23+band*2;uv[v*4+1]=0;uv[v*4+3]=1;if(j<23){const k=v*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}}
  geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setAttribute('fade',new T.BufferAttribute(fade,1).setUsage(T.DynamicDrawUsage));geo.setIndex(indices);const ribbon=new T.Mesh(geo,material);ribbon.frustumCulled=false;group.add(ribbon);
  const flash=new T.Mesh(new T.SphereGeometry(.13,8,6),flashMat.clone());group.add(flash);
  const halo=new T.Mesh(new T.RingGeometry(.1,.112,24),flashMat.clone());halo.material.side=T.DoubleSide;group.add(halo);
  return {pivot,ribbon,geo,pos,fade,history:Array.from({length:24},()=>new T.Vector3()),count:0,flash,halo,burst:-1,impact:new T.Vector3(),direction:new T.Vector3(0,0,1)};
 });
 let low=false,time=0,hits=0;const axisX=new T.Vector3(),axisY=new T.Vector3(),basis=new T.Matrix4(),roll=new T.Quaternion();
 function event(type,b){if(type==='summon'){hits=0;for(const s of slots){s.count=0;s.burst=-1;}}if(type==='impact'&&++hits===(b.n||5))sigil.strike(b.aim);/* o cerco completo fecha com um feixe de luz */if(type==='impact'||type==='blocked'||type==='guarda'){const s=slots[b.i];s.burst=0;s.fresh=true;s.impact.set(b.p.x,b.p.y,b.p.z);s.flash.position.copy(s.impact);s.halo.position.copy(s.impact);}}
 function update(dt,state,target,camera,isLow=false){low=isLow;time+=dt;material.uniforms.time.value=time;blade.bodyMat.opacity=blade.lightMat.opacity=Math.min(1,state.time/.2);sigil.update(dt,state,target,camera);let particleCount=0;
  slots.forEach((s,i)=>{const b=state.blades[i],visible=state.active&&b&&b.phase!=='gone';s.pivot.visible=!!visible;
   if(visible){const p=b.p;/* descem do alto com a ponta para baixo, uma depois da outra, e só então apontam para o alvo */
    const a=Math.max(0,Math.min(1,(state.time-i*.055)/.42)),drop=(1-ease(a))*3.4;s.pivot.position.set(p.x,p.y+drop,p.z);const aim=b.phase==='flight'?b.aim:target;dir.set(aim.x-p.x,aim.y-p.y,aim.z-p.z).normalize();
    axisX.set(dir.z,0,-dir.x);if(axisX.lengthSq()<1e-6)axisX.set(1,0,0);axisX.normalize();dir.lerp(tmp.set(0,-1,0),1-soft(.5,1,a)).normalize();axisY.crossVectors(dir,axisX).normalize();basis.makeBasis(axisX,axisY,dir);s.pivot.quaternion.setFromRotationMatrix(basis);
    s.pivot.quaternion.multiply(roll.setFromAxisAngle(up,b.phase==='flight'?Math.min(1,b.age/.5)*Math.PI*2:Math.sin(time*1.4+i*1.3)*.16));s.pivot.scale.setScalar(.5+.5*a);s.direction.copy(dir);
    if(b.phase==='flight'&&dt>0){for(let j=23;j>0;j--)s.history[j].copy(s.history[j-1]);s.history[0].copy(s.pivot.position);s.count=Math.min(24,s.count+1);}else if(b.phase==='ready'){s.count=0;}
   }
   s.ribbon.visible=s.count>1&&(visible||s.burst>=0);if(s.ribbon.visible){const n=low?Math.min(12,s.count):s.count;for(let j=0;j<24;j++){const idx=Math.min(j,n-1),p=s.history[idx],prev=s.history[Math.max(0,idx-1)];dir.copy(prev).sub(p);if(dir.lengthSq()<.00001)dir.copy(s.direction);tmp.copy(camera.position).sub(p);side.crossVectors(dir,tmp).normalize();const taper=Math.max(0,1-j/(n-1)),wave=Math.sin(j/(n-1)*Math.PI);for(let band=0;band<3;band++){const width=taper*(band===0?.14+.18*wave:.018),offset=band===0?0:(band===1?1:-1)*.24*wave;for(let k=0;k<2;k++){const vertex=(band*24+j)*2+k,o=vertex*3,sign=k?1:-1;s.pos[o]=p.x+side.x*(width*sign+offset);s.pos[o+1]=p.y+side.y*(width*sign+offset);s.pos[o+2]=p.z+side.z*(width*sign+offset);s.fade[vertex]=taper*(visible?1:Math.max(0,1-s.burst/.25));}}}s.geo.attributes.position.needsUpdate=true;s.geo.attributes.fade.needsUpdate=true;}
   if(s.burst>=0){if(s.fresh){s.burst=.025;s.fresh=false;}else s.burst+=dt;const t=s.burst;s.flash.visible=t<.12;s.flash.scale.setScalar(1+t*13);s.flash.material.opacity=Math.max(0,1-t/.12);s.halo.visible=t<.3;s.halo.quaternion.copy(camera.quaternion);s.halo.scale.setScalar(1+t*16);s.halo.material.opacity=Math.max(0,.65-t*2.2);const n=low?7:16;if(t<.42)for(let j=0;j<n;j++){const a=j*2.39996,spread=.3+(j%4)*.18;dir.set(Math.cos(a)*spread,Math.sin(a)*spread,.5).normalize();dir.applyQuaternion(s.pivot.quaternion);dummy.position.copy(s.impact).addScaledVector(dir,t*(2+j%4));dummy.scale.set(.6,1,Math.max(0,1-t/.42));dummy.quaternion.setFromUnitVectors(up,dir);dummy.updateMatrix();sparks.setMatrixAt(particleCount++,dummy.matrix);}if(t>.42){s.burst=-1;s.count=0;}}
   else{s.flash.visible=false;s.halo.visible=!!visible&&state.time<.32;if(s.halo.visible){s.halo.position.copy(s.pivot.position);s.halo.quaternion.copy(camera.quaternion);s.halo.scale.setScalar(1+state.time*7);s.halo.material.opacity=Math.max(0,.6-state.time*1.9);}}
  });sparks.count=particleCount;sparks.instanceMatrix.needsUpdate=true;
 }
 function clear(){for(const s of slots){s.count=0;s.burst=-1;s.pivot.visible=s.ribbon.visible=s.flash.visible=s.halo.visible=false;}sparks.count=0;hits=0;sigil.clear();}
 clear();return{event,update,clear,group,dispose(){scene.remove(group);slots.forEach(s=>{s.geo.dispose();s.flash.geometry.dispose();s.flash.material.dispose();s.halo.geometry.dispose();s.halo.material.dispose();});blade.dispose();sigil.dispose();sparkGeo.dispose();sparkMat.dispose();edgeGeo.dispose();flashMat.dispose();material.dispose();}};
}
