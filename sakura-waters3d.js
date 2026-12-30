import {SPRING_LAKE,ICE_LAKE} from './sakura-route3d.js';
import {seeded} from './sakura-grove3d.js';
/** Mod 540 (W1): o lago das pétalas era um disco opaco por cima de um leito que já existia. Agora cada ponto sabe a sua fundura
 * (`fundura` = superfície menos chão): na margem aparece o leito, no meio a água fecha escura, e a linha d'água é onde o chão sobe de verdade. */
export function discoComFundo(T,lake,chao,aneis=34,lados=128){
 const pos=[0,0,0],fundura=[lake.y+.085-chao(lake.x,lake.z)],idx=[];
 for(let j=1;j<=aneis;j++){const r=j<=8?j/8*.72:.72+(j-8)/(aneis-8)*.42;for(let i=0;i<lados;i++){const a=i/lados*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;pos.push(x,0,z);fundura.push(lake.y+.085-chao(lake.x+x*lake.rx,lake.z+z*lake.rz));}}
 for(let i=0;i<lados;i++)idx.push(0,1+(i+1)%lados,1+i);
 for(let j=0;j<aneis-1;j++)for(let i=0;i<lados;i++){const a=1+j*lados+i,b=1+j*lados+(i+1)%lados,c=a+lados,d=b+lados;if(Math.max(fundura[a],fundura[b],fundura[c],fundura[d])<0)continue;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('fundura',new T.Float32BufferAttribute(fundura,1));g.setIndex(idx);return g;
}
export function lakes(T,chao){
 const group=new T.Group(),clock={value:0},mist={value:new T.Color(0x9eb9cb)},far={value:620};
 for(const [lake,ice] of [[SPRING_LAKE,0],[ICE_LAKE,1]]){
  const agua=!ice&&!!chao;let g;if(agua)g=discoComFundo(T,lake,chao);else{g=new T.CircleGeometry(1,110);g.rotateX(-Math.PI/2);}
  const mat=new T.ShaderMaterial({defines:agua?{AGUA:1,GALHO:'.34'}:{GALHO:'.86'},transparent:agua,depthWrite:!agua,uniforms:{clock,mist,far,frozen:{value:ice},origin:{value:new T.Vector2(lake.x,lake.z)},axes:{value:new T.Vector2(lake.rx,lake.rz)}},
   vertexShader:`varying vec3 W;
#ifdef AGUA
attribute float fundura;varying float F;
#endif
void main(){
#ifdef AGUA
F=fundura;
#endif
W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
   fragmentShader:`varying vec3 W;
#ifdef AGUA
varying float F;
#endif
uniform vec2 origin,axes;uniform vec3 mist;uniform float clock,far,frozen;
   vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
   float onde(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i).x,hash2(i+vec2(1,0)).x,f.x),mix(hash2(i+vec2(0,1)).x,hash2(i+1.).x,f.x),f.y);}
   float seam(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<=1;j++){for(int k=-1;k<=1;k++){vec2 n=vec2(float(k),float(j));float d=length(n+hash2(i+n)*.78+.11-f);if(d<a){b=a;a=d;}else b=min(b,d);}}return b-a;}
   void main(){vec2 P=W.xz-origin,q=P/axes;float shore=length(q);vec3 v=normalize(cameraPosition-W);
   float f=pow(1.-abs(v.y),3.);float wave=sin(P.x*.58+P.y*.34+clock*.73)*.52+sin(P.y*1.04-P.x*.16-clock*.57)*.29+sin(P.y*2.52+clock*.41)*.19;
   vec3 color;if(frozen<.5){
   // Intersect the reflected ray with the actual elliptical bank. Trunks, crowns
   // and sky stay on that bank as the camera moves, even at grazing angles.
   vec3 N=normalize(vec3(.035*cos(P.x*.5+P.y*.31+clock*.73)+.019*cos(P.y*.8-clock*.6),1.,.029*sin(P.y*.44-P.x*.28-clock*.57)));
   #ifdef AGUA
   {float perto=1.-smoothstep(18.,120.,distance(cameraPosition,W));vec2 o=vec2(onde(P*.55+clock*.22)+.55*onde(P*1.5-clock*.35),onde(P*.55+17.-clock*.19)+.55*onde(P*1.5+31.+clock*.31))-.78;N=normalize(N+vec3(o.x,0.,o.y)*(.05+.17*perto));float junto=1.-smoothstep(6.,34.,distance(cameraPosition,W));N=normalize(N+vec3(onde(P*3.7+clock*.6)-.5,0.,onde(P*3.7+53.-clock*.55)-.5)*.13*junto);}
   #endif
   vec3 R=reflect(-v,N);vec2 V=R.xz/axes;float A=max(dot(V,V),1e-6),B=dot(q,V);
   float t=max(0.,(-B+sqrt(max(0.,B*B+A*(1.-dot(q,q)))))/A);
   vec2 bank=q+V*t;float arc=atan(bank.y,bank.x)*8.276;float h=R.y*t+.65;
   float crown=9.+2.8*sin(arc*1.3)+2.3*cos(arc*2.)+1.3*cos(arc*4.1);
   float canopy=(1.-smoothstep(crown-1.,crown+1.8,h))*smoothstep(1.5,5.5,h);
   float twig=1.-smoothstep(.025,.085,abs(fract(arc+.18*sin(h*.28))-.5));
   vec3 mirror=mix(vec3(.18,.40,.57),vec3(.45,.60,.73),max(R.y,0.));
   mirror=mix(mirror,vec3(.063,.069,.095),twig*(1.-smoothstep(5.,8.,h))*GALHO);
   mirror=mix(mirror,mix(vec3(.24,.087,.17),vec3(.69,.32,.45),.55+.45*sin(arc*7.2+wave)),canopy*.9);
   float fresnel=.16+.72*pow(1.-max(v.y,0.),3.4);
   #ifdef AGUA
   fresnel=.04+.8*pow(1.-max(dot(v,N),0.),4.2);
   #endif
   color=mix(mix(vec3(.009,.069,.113),vec3(.019,.17,.21),smoothstep(.63,1.,shore)),mirror,fresnel);
   color+=vec3(.22,.18,.14)*pow(max(0.,wave),16.)*(.15+.55*f);
      vec2 pet=floor(P*1.6);float seed=hash2(pet).y;vec2 delta=fract((P+vec2(sin(clock*.19+seed),cos(clock*.21+seed))*.035)*1.6)-.5;
   color=mix(color,vec3(.93,.65,.73),step(.90,seed)*(1.-smoothstep(.045,.18,length(delta*vec2(.8,1.6)))));}
   else{float d=seam(P*.098+vec2(.12*sin(P.y*.33),.1*sin(P.x*.48)));float s=seam(P*.39);color=mix(vec3(.067,.22,.32),vec3(.50,.67,.74),f*.6+.23+.12*sin(P.y*.12+P.x*.032));
   color+=vec3(.24,.36,.38)*(1.-smoothstep(.006,.053,d)) + vec3(.09,.13,.13)*(1.-smoothstep(.008,.038,s))*smoothstep(.18,.61,sin(P.x*.14));
   float hole=min(length((W.xz-vec2(825.,-1702.))*vec2(.77,1.))-23.,min(length((W.xz-vec2(726.,-1790.))*vec2(.77,1.))-15.,length((W.xz-vec2(900.,-1820.))*vec2(.77,1.))-12.));
   color=mix(vec3(.035,.12,.17)*(1.+wave*.14),color,smoothstep(-.15,.45,hole));color+=.23*(1.-smoothstep(.1,1.4,abs(hole)));}
   color=mix(color,mist,smoothstep(75.,far,distance(cameraPosition,W))*.91);float alfa=1.;
   #ifdef AGUA
   // o caminho da luz na água cresce quando se olha de lado; o vermelho morre primeiro (Beer-Lambert)
   float raio=max(F,0.)/max(.32,v.y);vec3 passa=exp(-raio*vec3(1.05,.46,.34));
   float onda=sin(F*9.-clock*1.5+sin(P.x*.7)*.8+sin(P.y*.9)*.8);
   float espuma=smoothstep(.16,.02,F)*.75+smoothstep(.45,.95,onda)*smoothstep(.55,.12,F)*.42;
   float luz=pow(max(0.,1.-abs(sin(P.x*1.7+sin(P.y*1.3+clock*.8)*1.2)*sin(P.y*1.9+sin(P.x*1.1-clock*.7)*1.3))),9.)*passa.g*smoothstep(.05,.4,F);
   color=mix(color,vec3(.12,.36,.37),passa.g*.75*(1.-f));color+=vec3(.30,.36,.28)*luz*.5;color=mix(color,vec3(.93,.93,.95),clamp(espuma,0.,1.));
   alfa=clamp(1.-passa.g*.93+f*.5+espuma+luz*.12,0.,1.)*smoothstep(-.01,.05,F);
   #endif
   gl_FragColor=vec4(color,alfa);
   #include <colorspace_fragment>
   }`});
  const mesh=new T.Mesh(g,mat);mesh.scale.set(lake.rx,1,lake.rz);mesh.position.set(lake.x,lake.y+.085,lake.z);if(agua){mesh.renderOrder=1;mesh.name='lago-petalas';}group.add(mesh);
 }
 return {group,update(t,color,range){clock.value=t;mist.value.copy(color);far.value=range;}};
}
export function weather(T,low){
 // MOD 392 — neve leve e "nostálgica": flocos lentos que balançam, uma camada perto (flocos maiores, macios) e uma
 // longe (pontinhos que dão profundidade ao vale). Na primavera o mesmo sistema solta pétalas, como antes.
 const rand=seeded(971),N=low?560:1150,g=new T.BufferGeometry(),pos=[],seeds=[],layers=[];
 for(let i=0;i<N;i++){pos.push(rand(),rand(),rand());seeds.push(rand());layers.push(i%5<2?1:0);}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));g.setAttribute('layer',new T.Float32BufferAttribute(layers,1));
 const uniforms={clock:{value:0},cold:{value:0},amount:{value:0},anchor:{value:new T.Vector3()},pixels:{value:400}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform vec3 anchor;uniform float clock,cold,amount,pixels;attribute float seed;attribute float layer;varying float phase;varying float alpha;varying float winter;
  void main(){float box=mix(26.+seed*32.,80.+seed*60.,layer);phase=seed*18.+clock*mix(.7+seed,.32+.38*seed,cold);
   float fall=mix(.43+seed*.92,.48+seed*.5,cold);
   vec3 drift=vec3(clock*mix(.6,.32,cold)+sin(phase)*mix(.65,1.05,cold),-clock*fall,sin(phase*.66+seed*3.)*mix(.8,.9,cold));
   vec3 p=mod(position*box+drift-anchor,box)-box*.5+anchor;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp(pixels*mix(.043+.045*seed,.05+.06*seed,cold)/max(1.,-mv.z),mix(1.2,1.,layer),7.);
   float fade=1.-smoothstep(mix(13.,box*.28,layer),box*.5,length(p-anchor));
   alpha=amount*smoothstep(.5,2.,-mv.z)*fade*mix(1.,mix(.25,.7,cold),layer)*mix(1.,.82,cold);winter=cold;}`,
  fragmentShader:`varying float phase;varying float alpha;varying float winter;void main(){vec2 q=gl_PointCoord-.5;float c=cos(phase),s=sin(phase);q=mat2(c,-s,s,c)*q;q.x*=mix(1.65,1.,winter);float a=1.-smoothstep(mix(.22,.12,winter),.5,length(q));gl_FragColor=vec4(mix(vec3(1.,.64,.74),vec3(.93,.96,1.),winter),alpha*a);}`});
 const mesh=new T.Points(g,mat);mesh.frustumCulled=false;mesh.renderOrder=5;
 return {mesh,update(p,t,cold,amount,size){uniforms.clock.value=t;uniforms.anchor.value.copy(p);uniforms.cold.value=cold;uniforms.amount.value=amount;uniforms.pixels.value=size;mesh.visible=amount>.01;}};
}
