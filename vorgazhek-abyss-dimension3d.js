/** Local abyss lighting: stronger actor fill, unchanged black horizon and light count. */
export function getVorgazhekLighting(radius = 85) {
 const R = Number.isFinite(radius) && radius > 0 ? radius : 85;
 return {
  bg: 0x000000, fog: 0x010102, fogNear: R * .7, fogFar: R * 2.7,
  // Cool sky fill and a restrained rim keep armor readable without lifting the abyss.
  hemi: [0xa3abb1, 0x030304, 1.1],
  sun: [0xc1cad1, .48],
  // Retarget the same single local point light over the combat center; no added light or shadow pass.
  light: [0xe7e7ec, 8, Math.max(150, R * 2), [0, 8, 7]],
  exposure: 1.12
 };
}

/** Mod 560 — A guerra que VORGAZHEK perdeu queima no horizonte: muralha e torres quebradas de Cinzária na frente da
 *  fumaça acesa por baixo. A arena era preto sobre preto; agora a silhueta dele e a do herói têm um fundo claro atrás.
 *  O alto continua preto (o abismo é dele), o fogo é mais forte para o lado de onde ele chega. */
const HORIZONTE_V='varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HORIZONTE_F=`precision highp float;varying vec3 vP;uniform float uTime;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// uma fila de casas, torres e muralha: cada coluna tem largura e altura próprias, com ameias e pontas quebradas
float cidade(float u,float passo,float alto,float sem){float k=u/passo,i=floor(k),f=fract(k),r=h1(i*17.3+sem),q=h1(i*5.7+sem+3.);
 float H=alto*(.34+.5*r*r);if(q>.8)H+=alto*.55*step(abs(f-.5),.24);if(q<.32)H+=alto*.34*max(0.,1.-abs(f-.5)*2.6);
 H+=alto*.055*step(.5,fract(f*5.))*step(.32,q);H-=alto*.3*step(.55,r)*smoothstep(.35,1.,f)*n2(vec2(u*1.7,sem));return H;}
void main(){float a=atan(vP.x,-vP.z),u=a/6.2831853*380.,y=vP.y;vec2 c=vec2(cos(a),sin(a));
 float lado=.3+.7*pow(.5+.5*cos(a),2.);
 vec2 q=vec2(u*.03,y*.034);q.y-=uTime*.018;float borda=smoothstep(3.14159,2.7,abs(a));
 float f1=fbm(q+vec2(fbm(q*1.7+uTime*.01)*1.5,0.)),f2=fbm(q*2.7+vec2(f1*2.,-uTime*.03));
 float alto=exp(-y*.03),fumo=smoothstep(.28,.8,f1*.65+f2*.45);
 float foco=.35+.65*smoothstep(.35,.75,n2(vec2(u*.055,uTime*.05)));
 vec3 cor=mix(vec3(.05,.012,.012),vec3(.95,.27,.06),alto*foco)*alto*(.35+.9*fumo)*lado;
 cor+=vec3(1.,.55,.16)*pow(max(0.,1.-y*.05),3.)*foco*.55*lado;
 float H2=cidade(u+40.,9.,26.,8.),H1=cidade(u,6.2,17.,1.);
 float longe=smoothstep(.5,-.3,y-H2),perto=smoothstep(.35,-.2,y-H1);
 cor=mix(cor,vec3(.11,.026,.014)*lado*(.5+.7*alto),longe);
 vec2 jan=vec2(fract(u*.9),fract(y*.42));float acesa=step(.8,h2(floor(vec2(u*.9,y*.42))))*step(abs(jan.x-.5),.2)*step(abs(jan.y-.5),.26)*step(y,H1-1.6)*step(2.5,y);
 cor=mix(cor,vec3(.012,.006,.007),perto);cor+=vec3(1.,.38,.08)*acesa*.55*lado*(.7+.3*sin(uTime*5.+u));
 vec2 b=vec2(u*1.3+sin(y*.3+uTime)*.6,y*.75-uTime*2.4);vec2 bi=floor(b),bf=fract(b)-.5;float fa=step(.965,h2(bi))*smoothstep(.16,.0,length(bf));
 cor+=vec3(1.,.42,.1)*fa*exp(-y*.035)*lado;
 cor*=1.3*mix(.55,1.,borda)*smoothstep(118.,55.,y);gl_FragColor=vec4(cor,1.);
 #include <colorspace_fragment>
}`;

/** VORGAZHEK: midnight water and authored abyssal witnesses. Owns and disposes its resources. */
export function buildVorgazhekAbyss(T,g,spec,ctx){
 const R=spec.radius,geo=[],mat=[],tex=[],watchers=[];
 const own=(a,o)=>{a.push(o);return o;};
 const water=own(mat,new T.ShaderMaterial({fog:false,uniforms:{uTime:{value:0},uR:{value:R},uPlayer:{value:new T.Vector2(0,12)},uCamera:{value:new T.Vector3(0,8,12)}},
 vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',

 fragmentShader:`precision mediump float;
 varying vec2 p;
 uniform float uTime;
 uniform float uR;
 uniform vec2 uPlayer;
 uniform vec3 uCamera;
 void main(){
   float t=uTime;
   float r=length(p);
   vec2 q=p+vec2(sin(p.y*.09+t*.36),cos(p.x*.11-t*.31))*1.45;
   // One broken, uneven current; no repetitive arena-wide circles.
   float current=sin(q.y*.14+sin(q.x*.071+t*.12)*2.8-t*.28);
   float fast=sin(q.x*1.32+sin(q.y*.12+t*.22)*5.2);
   float mid=sin(q.x*.56+q.y*.028+sin(q.y*.19-t*.22)*3.4);
   float breakup=.5+.5*sin(q.x*.11+sin(q.y*.075+t*.19)*4.0);
   float line=pow(max(0.0,fast*.5+.5),13.0)*.48+
              pow(max(0.0,mid*.5+.5),11.0)*.27;
   float ribbons=line*pow(max(0.0,current*.5+.5),3.0)*(.23+breakup*.77);
   float crossCurrent=sin(q.x*.23+q.y*.08+t*.31);
   float silverPatch=pow(max(0.0,crossCurrent*.5+.5),8.0)*
                    pow(max(0.0,sin(q.y*.27+sin(q.x*.13+t*.18)*4.0)*.5+.5),5.0);
   float pr=length(p-uPlayer);
   float foot=pow(max(0.0,sin(pr*2.1-t*4.3)),11.0)*
              exp(-pr*.35)*smoothstep(.5,1.5,pr);
   // A low-frequency liquid gleam distinguishes water from a static patterned floor.
   float gleam=pow(max(0.0,sin(q.x*.095+q.y*.032+t*.21)*.5+.5),7.0)*.065;
   // Camera-local Fresnel: a restrained silver sheen appears only at grazing angles.
   // Mobile-friendly equivalent: one inverse square root and three multiplies in the fragment path.
   vec3 viewDelta=vec3(uCamera.xy-p,uCamera.z);
   float invViewDistance=inversesqrt(max(dot(viewDelta,viewDelta),.000001));
   float viewCos=clamp(abs(uCamera.z)*invViewDistance,0.0,1.0);
   float grazing=1.0-viewCos;
   // A soft knee broadens mid-angle readability without pow()/sqrt() in the fragment path.
   float fresnel=grazing*grazing*(.60+.40*grazing);
   float edge=1.0-smoothstep(uR*.78,uR*1.21,r);
   // Keep the arena abyssal, but make foot contact readable without adding a light or pass.
   // Only the existing localized ripple receives the extra silver reflection.
   float glancingReflection=fresnel*(.02+ribbons*.37+silverPatch*.17+gleam*.54);
   float shine=(ribbons*.82+silverPatch*.17+foot*.52+gleam+glancingReflection)*edge;
   // A faint, broad reflection reveals the water plane between sparse silver currents.
   // Keep the center readable while the outer abyss falls off naturally; no extra lights/passes.
   float horizonFade=1.0-smoothstep(uR*.28,uR*.98,r);
   vec3 base=mix(vec3(.0045,.006,.010),vec3(.014,.021,.030),horizonFade);
   vec3 silver=vec3(.86,.88,.90);
   // Mod 560: a cidade em chamas do horizonte risca a água só no ângulo rasante, na direção dela.
   vec2 olhar=normalize(p-uCamera.xy+vec2(.0001));
   float lado=.34+.66*pow(max(0.0,olhar.y*.5+.5),2.0);
   float risco=.35+.65*pow(max(0.0,sin(p.y*.9+sin(p.x*.21+t*.4)*2.6+t*.7)*.5+.5),2.0);
   vec3 brasa=vec3(.62,.15,.035)*fresnel*fresnel*lado*risco*.42;
   gl_FragColor=vec4(base+silver*shine+brasa,1.0);
 }` }));
 const floor=new T.Mesh(own(geo,new T.CircleGeometry(R+25,128)),water);floor.rotation.x=-Math.PI/2;floor.position.y=.03;floor.name='VorgazhekMidnightWater';g.add(floor);
 const outer=new T.Mesh(own(geo,new T.RingGeometry(R+23,R+280,128)),own(mat,new T.MeshBasicMaterial({color:0x010102,side:T.DoubleSide,fog:false})));outer.rotation.x=-Math.PI/2;g.add(outer);
 const horizonte=own(mat,new T.ShaderMaterial({fog:false,side:T.BackSide,depthWrite:false,uniforms:{uTime:{value:0}},vertexShader:HORIZONTE_V,fragmentShader:HORIZONTE_F}));
 const guerra=new T.Mesh(own(geo,new T.CylinderGeometry(R+215,R+215,150,96,1,true).translate(0,74.9,0)),horizonte);guerra.name='VorgazhekGuerraPerdida';guerra.renderOrder=-5;g.add(guerra);
 const types=[
 {name:'ScarletGrin',color:'#c91d27',mouth:0,eyes:[[-.28,.24],[.3,.29]],skin:false},
 {name:'HollowWitness',color:'#e9b2ab',mouth:1,eyes:[[-.29,.21],[.30,.21]],skin:false},
 {name:'VeiledWatcher',color:'#b9b3ac',mouth:2,eyes:[[-.25,.32],[.22,.34]],skin:false},
 {name:'ThornMouth',color:'#8d241d',mouth:3,eyes:[[-.27,.27],[.25,.30]],skin:true}
 ];
 function drawFace(type){
  const c=document.createElement('canvas');c.width=256;c.height=320;const x=c.getContext('2d');
  const grad=x.createRadialGradient(128,150,10,128,150,148);grad.addColorStop(0,type.skin?'rgba(92,28,25,.95)':'rgba(10,5,7,.98)');grad.addColorStop(.68,'rgba(3,2,4,.93)');grad.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=grad;x.beginPath();x.ellipse(128,160,type.skin?113:100,140,type.skin?.15:0,0,6.283);x.fill();
  x.fillStyle=type.skin?'rgba(27,6,7,.89)':'rgba(8,7,9,.85)';x.beginPath();x.moveTo(75,236);x.lineTo(47,292);x.lineTo(22,320);x.lineTo(242,320);x.lineTo(207,279);x.lineTo(170,222);x.closePath();x.fill();
  x.strokeStyle=type.skin?'rgba(176,47,35,.25)':'rgba(113,97,103,.20)';x.lineWidth=4;x.beginPath();x.moveTo(52,285);x.quadraticCurveTo(29,164,62,79);x.quadraticCurveTo(133,-10,205,69);x.quadraticCurveTo(234,174,204,290);x.stroke();
  if(type.mouth===2){x.fillStyle='rgba(0,0,0,.94)';x.beginPath();x.moveTo(20,320);x.lineTo(39,104);x.quadraticCurveTo(122,-35,215,103);x.lineTo(236,320);x.closePath();x.fill();x.strokeStyle='rgba(145,140,143,.26)';x.lineWidth=9;x.beginPath();x.moveTo(42,257);x.lineTo(51,105);x.quadraticCurveTo(128,7,207,108);x.stroke();}
  if(type.skin){x.strokeStyle='rgba(196,60,40,.55)';x.lineWidth=2;for(let i=0;i<17;i++){const px=23+i*13;x.beginPath();x.moveTo(px,25+(i%3)*11);x.lineTo(px-11,56+(i%4)*17);x.stroke();}for(let i=0;i<9;i++){const px=23+i*25;x.beginPath();x.moveTo(px,86+(i%3)*32);x.lineTo(px-12,130+(i%2)*17);x.stroke();}}
  if(type.mouth===1){x.strokeStyle='rgba(239,195,183,.24)';x.lineWidth=7;x.beginPath();x.ellipse(128,143,89,111,-.12,.2,5.3);x.stroke();}
  for(const [ex,ey] of type.eyes){const xx=128+ex*172,yy=164-ey*160;const gr=x.createRadialGradient(xx,yy,2,xx,yy,40);gr.addColorStop(0,type.color);gr.addColorStop(.5,type.color);gr.addColorStop(1,'rgba(80,0,0,0)');x.fillStyle=gr;x.beginPath();x.ellipse(xx,yy,40,24,0,0,6.283);x.fill();x.fillStyle='#020102';x.beginPath();x.ellipse(xx,yy,17,19,0,0,6.283);x.fill();}
  if(type.mouth!==2){x.save();x.translate(128,209);x.fillStyle='#000';x.beginPath();if(type.mouth===3){x.ellipse(0,5,51,66,0,0,6.283);}else{x.moveTo(-82,-13);x.quadraticCurveTo(0,85,82,-13);x.quadraticCurveTo(0,31,-82,-13);}x.fill();x.strokeStyle=type.color;x.lineWidth=type.mouth===1?6:2;x.stroke();
   if(type.mouth!==3){x.fillStyle=type.mouth===1?'#e1b7b1':'#9c2e31';for(let i=0;i<14;i++){const t=i/13,xx=-75+t*150,yy=-5+Math.sin(Math.PI*t)*22;x.beginPath();x.moveTo(xx-5,yy);x.lineTo(xx+5,yy);x.lineTo(xx,yy+13+(i%3)*5);x.fill();}}x.restore();}

  // Individual morphologies instead of repeating the same cartoon mouth/eyes.
  if(type.mouth===1){
    x.fillStyle='rgba(2,1,2,.95)';x.beginPath();x.moveTo(63,205);x.quadraticCurveTo(142,276,204,198);x.quadraticCurveTo(145,228,63,205);x.fill();
    x.fillStyle='rgba(234,186,176,.95)';
    for(let i=0;i<7;i++){const px=82+i*18,py=216+Math.sin((i/6)*Math.PI)*8;x.beginPath();x.moveTo(px-8,py);x.lineTo(px+7,py+1);x.lineTo(px+5,py+20);x.lineTo(px-4,py+19);x.closePath();x.fill();}
    x.strokeStyle='rgba(229,137,131,.44)';x.lineWidth=5;x.beginPath();x.moveTo(43,190);x.quadraticCurveTo(122,289,219,181);x.stroke();
  }
  if(type.mouth===2){
    // Inhuman horizontal headdress and tiny irregular eyes, like a figure seen through film grain.
    x.fillStyle='rgba(2,2,4,.97)';x.beginPath();x.moveTo(25,93);x.lineTo(228,93);x.lineTo(189,119);x.lineTo(74,120);x.closePath();x.fill();
    x.strokeStyle='rgba(182,181,173,.17)';x.lineWidth=5;x.beginPath();x.moveTo(29,94);x.lineTo(229,94);x.stroke();
    x.fillStyle='rgba(221,215,202,.66)';x.beginPath();x.arc(86,126,8,0,6.283);x.fill();x.beginPath();x.ellipse(165,120,5,9,-.45,0,6.283);x.fill();
  }
  if(type.mouth===3){
    // Exposed asymmetrical jaw, angled sockets and thin thornlike scalp appendages.
    x.strokeStyle='rgba(153,52,40,.67)';x.lineWidth=3;
    for(let i=0;i<13;i++){
      const px=35+i*15,py=49+Math.abs(i-6)*7;
      x.beginPath();x.moveTo(px,py);x.lineTo(px+(i%3-1)*10,py-20-(i%4)*12);x.stroke();
    }
    x.fillStyle='rgba(0,0,0,.92)';x.beginPath();x.ellipse(128,222,53,60,-.13,0,6.283);x.fill();
    x.strokeStyle='rgba(191,67,50,.40)';x.lineWidth=5;x.beginPath();x.arc(125,220,59,-.2,2.95);x.stroke();
    x.fillStyle='rgba(140,43,33,.90)';
    for(let i=0;i<9;i++){let a=i/8*Math.PI,xx=130+50*Math.cos(a),yy=221+50*Math.sin(a);x.beginPath();x.moveTo(xx-6,yy-2);x.lineTo(xx+5,yy-2);x.lineTo(xx,yy-17);x.fill();}
  }
  // Analog film grit integrated into the head's alpha, not a fullscreen postprocess.
  const image=x.getImageData(0,0,256,320),p=image.data;
  let seed=type.mouth*173+19;
  for(let i=0;i<9000;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const idx=(seed%81920)*4;
    if(p[idx+3]<30)continue;
    const grain=((seed>>>17)&31)-16;
    p[idx]=Math.min(255,Math.max(0,p[idx]+grain));
    p[idx+1]=Math.min(255,Math.max(0,p[idx+1]+grain));
    p[idx+2]=Math.min(255,Math.max(0,p[idx+2]+grain));
  }
  x.putImageData(image,0,0);
  const t=own(tex,new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t;
 }
 const faces=types.map(drawFace),faceGeo=own(geo,new T.PlaneGeometry(1,1));
 const eyeC=document.createElement('canvas');eyeC.width=64;eyeC.height=64;const ex=eyeC.getContext('2d'),eg=ex.createRadialGradient(32,32,1,32,32,30);eg.addColorStop(0,'#020102');eg.addColorStop(.37,'#030103');eg.addColorStop(.43,'rgba(205,40,43,.9)');eg.addColorStop(.78,'rgba(140,24,26,.6)');eg.addColorStop(1,'rgba(0,0,0,0)');ex.fillStyle=eg;ex.fillRect(0,0,64,64);
 const eyeT=own(tex,new T.CanvasTexture(eyeC));eyeT.colorSpace=T.SRGBColorSpace;eyeT.generateMipmaps=false;
 const eyeG=own(geo,new T.PlaneGeometry(1,1));
 // Hand-composed silhouettes around the arena, with deep staggered distances.
 // Stable dedicated sectors prevent entities occupying the same spot as others.
 const sectors=11;
 const angles=Array.from({length:sectors},(_,i)=>-Math.PI+.18+i*(Math.PI*2/sectors));
 const depth=[1.76,2.05,1.85,2.18,1.80,2.12,1.90,2.15,1.79,2.04,1.88];
 for(let i=0;i<11;i++){
  const type=types[i%4],scale=.74+(i%4)*.042,root=new T.Group();root.name='VorgazhekWatcher_'+i;
  const fm=own(mat,new T.MeshBasicMaterial({map:faces[i%4],transparent:true,depthWrite:false,opacity:0,fog:false,toneMapped:false,side:T.DoubleSide}));
  const face=new T.Mesh(faceGeo,fm);face.scale.set(12.4*scale,17.1*scale,1);root.add(face);
  const eyes=[];
  for(const [xp,yp] of type.eyes){const em=own(mat,new T.MeshBasicMaterial({map:eyeT,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide}));const eye=new T.Mesh(eyeG,em);eye.position.set(xp*(172/256)*12.4*scale,(yp*(160/320)-4/320)*17.1*scale,.08);eye.userData.baseX=eye.position.x;eye.userData.baseY=eye.position.y;eye.scale.set(1.9*scale,1.25*scale,1);root.add(eye);eyes.push(eye);}
  root.visible=false;g.add(root);watchers.push({root,face,eyes,i,phase:i*.77,scale});
 }
 const cameraPos=new T.Vector3(),focus=new T.Vector3(),localGaze=new T.Vector3(),inverseFace=new T.Quaternion();
 const sm=(a,b,x)=>{let v=T.MathUtils.clamp((x-a)/(b-a),0,1);return v*v*(3-2*v);};
 ctx.tick.push((t,dt,camera,options)=>{
  water.uniforms.uTime.value=t;horizonte.uniforms.uTime.value=t;
  const p=options?.playerPosition||options?.player?.position||options?.player||null;
  // CircleGeometry rotated -90 degrees about X maps local +Y to world -Z.
  // Convert the player's world Z into the shader's local Y for aligned foot ripples.
  if(p)water.uniforms.uPlayer.value.set(p.x-spec.x,-(p.z-spec.z));
  if(p)focus.set(p.x-spec.x,(p.y||0)-spec.y,p.z-spec.z);
  else if(camera)focus.copy(camera.position).sub(g.position);
  if(camera){
   cameraPos.copy(camera.position).sub(g.position);
   // Plane-local axes match the foot ripple: world X, negative world Z, then height.
   water.uniforms.uCamera.value.set(cameraPos.x,-cameraPos.z,cameraPos.y);
  }
  for(const w of watchers){
   const progress=(t*.055+w.phase*.39)%1,opacity=sm(.025,.13,progress)*(1-sm(.72,.91,progress));
   const budget=options?.quality==='low'?5:options?.quality==='medium'?8:11;
   w.root.visible=w.i<budget&&opacity>.015;if(!w.root.visible)continue;
   const turn=Math.floor(t*.055+w.phase*.39);
   const angle=angles[w.i]+Math.sin(turn*1.71+w.i*3.2)*.075;
   const r=R*depth[w.i]+9+6*Math.sin(turn*2.1+w.i);
   w.root.position.set(Math.cos(angle)*r,11+(w.i%4)*3.5,Math.sin(angle)*r);
   if(camera)w.root.lookAt(cameraPos.x,w.root.position.y,cameraPos.z);
   else w.root.lookAt(focus.x,w.root.position.y,focus.z);
   w.face.material.opacity=opacity*(w.i%4===2?.55:.86);
   // Aim in the observer's own face plane, not world X/Z: tracking works from every camera angle.
   inverseFace.copy(w.root.quaternion).invert();
   localGaze.copy(focus).sub(w.root.position).applyQuaternion(inverseFace);
   const dx=T.MathUtils.clamp(localGaze.x/75,-.26,.26);
   const dy=T.MathUtils.clamp(localGaze.y/90,-.16,.16);
   // One soft closure every 5.4–8.1 s, with each entity on a different phase.
   const blinkPeriod=5.4+(w.i%5)*.67;
   const blinkPhase=((t+w.phase*4.3)%blinkPeriod+blinkPeriod)%blinkPeriod;
   const close=sm(0,.068,blinkPhase)*(1-sm(.08,.18,blinkPhase));
   const blink=1-close*.93;
   for(const eye of w.eyes){eye.position.x=eye.userData.baseX+dx;eye.position.y=eye.userData.baseY+dy;eye.scale.y=1.25*w.scale*blink;eye.material.opacity=opacity*.70;}
  }
 });
 ctx.refs.vorgazhekAbyss={watchers:watchers.length,dispose(){geo.forEach(o=>o.dispose());mat.forEach(o=>o.dispose());tex.forEach(o=>o.dispose());}};
 return getVorgazhekLighting(R);
}
