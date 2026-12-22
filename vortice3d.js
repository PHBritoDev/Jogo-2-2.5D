/**
 * Mod 468 — Vórtice com fundo: um plano que parece um poço. A luz entra em espiral e cada camada do poço anda conforme o
 * olhar (o ponto é projetado em profundidades diferentes), então não precisa de cone nem de tubo atrás e funciona de
 * qualquer ângulo. A borda não é um aro: é fogo rasgado que corre em volta.
 * Uma malha, uma textura pequena de ruído que o fogo do herói já usa, nenhuma luz.
 */
import { ruidoFogo, RAMPA, FOGOS, premult } from './chamas3d.js';

const V = `varying vec2 vP;varying vec3 vE;void main(){vP=position.xy;vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
/* textureLod: o ângulo salta de volta ao zero numa linha, e o mip automático deixaria uma costura ali */
const F = `uniform sampler2D uN;uniform float uT,uK,uAbre,uGiro,uChao;uniform vec3 c0,c1,c2,c3;varying vec2 vP;varying vec3 vE;${RAMPA}
const float TAU=6.2831853;
float n1(vec2 p){return textureLod(uN,p,1.).r;}float n2(vec2 p){return textureLod(uN,p,0.).g;}
void main(){
 float r=length(vP)/max(uAbre,.001),an=atan(vP.y,vP.x);if(r>1.5)discard;
 float e1=n1(vec2(an/TAU*2.+uT*.06*uGiro,r*.5-uT*.22)),e2=n2(vec2(an/TAU*4.-uT*.10*uGiro,r*.9-uT*.5));
 float borda=.92+(e1-.5)*.20;
 vec2 desl=-vE.xy/max(abs(vE.z),.35)*sign(vE.z)*mix(1.,.0,uChao);
 vec3 cor=vec3(0.);float al=0.;
 for(int i=0;i<4;i++){float d=float(i)*.30;vec2 p=(vP/max(uAbre,.001)+desl*d*.55)*(1.+d*.8);float rr=length(p),a=atan(p.y,p.x),l=log(rr+.06);
  float f=n1(vec2(a/TAU*2.+l*.55+uT*(.10+.05*float(i))*uGiro+float(i)*.37,l*.55+uT*.16)),g=n2(vec2(a/TAU*5.+l*1.1+uT*.2*uGiro,l*1.6+uT*.45+float(i)*.21));
  float braco=.5+.5*cos(a*3.+l*6.+uT*2.6*uGiro+(f-.5)*5.),x=smoothstep(.42,.92,f*.55+g*.25+braco*.38)*smoothstep(1.12,.80,rr);
  float olho=exp(-rr*rr*9.)*float(i)*.16;
  float h=clamp(x*(.60-.08*float(i))+pow(x,6.)*.16+olho,0.,1.);float w=(1.-al)*clamp(x*.85+olho,0.,1.);cor+=rampa(h,c0,c1,c2,c3)*w*(1.-.14*float(i));al+=w;}
 cor+=c3*.22*(1.-al);
 float dentro=smoothstep(borda+.03,borda-.05,r);
 float lab=clamp((e1*.75+e2*.65-.30)-max(0.,r-borda)*2.1,0.,1.)*smoothstep(borda-.22,borda,r);
 float aro=exp(-pow((r-borda)/.045,2.))*(.55+.75*e2),hb=clamp(lab*.95+aro,0.,1.),ab=clamp(smoothstep(.10,.42,lab)+aro,0.,1.)*smoothstep(1.5,1.2,r);
 vec3 c=mix(cor*dentro,rampa(hb,c0,c1,c2,c3)*1.15,ab);float a=clamp(max(dentro*mix(.93,.70,uChao),ab*.8),0.,1.)*uK;
 gl_FragColor=vec4(c*uK,a);}`;

/** Vórtice no plano XY (raio 1 = boca). set(t, abre 0..1, força 0..1). chao=true: visto de cima, deitado, sem poço. */
export function createVortice(T, pai, { cor = 'carmim', giro = 1, chao = false, ordem = 9 } = {}) {
  const u = { uN: { value: ruidoFogo(T) }, uT: { value: 0 }, uK: { value: 1 }, uAbre: { value: 1 }, uGiro: { value: giro }, uChao: { value: chao ? 1 : 0 } }; FOGOS[cor].forEach((c, i) => { u['c' + i] = { value: new T.Vector3(...c) }; });
  const g = new T.PlaneGeometry(3, 3), m = new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: F, ...premult(T) }), mesh = new T.Mesh(g, m); mesh.name = 'Vortice'; mesh.renderOrder = ordem; mesh.visible = false; pai.add(mesh);
  return { mesh, u, set(t, abre, k = 1) { u.uT.value = t; u.uAbre.value = abre; u.uK.value = k; mesh.visible = abre > .01 && k > .01; }, some() { mesh.visible = false; }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}
