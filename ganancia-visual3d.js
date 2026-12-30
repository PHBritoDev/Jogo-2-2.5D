/**
 * Mod 559 (G5) — o traje da Ganância. O criador achou o modelo "meio feinho": o enfeite era bege fosco, o preto virava uma mancha e o forro, marrom.
 * Nada é colado por cima: o próprio material dela muda. O mapa de metal já separa o que é enfeite; ali entra ouro de verdade (rampa de reflexo presa à
 * câmera, como o metal de Genshin Impact), o forro vira veludo, o pano preto ganha brilho de seda e o ouro líquido sobe pelas barras e pelas mãos.
 * `ouro` vai de 0 a 1: a cada forma ela vira mais ouro, que é o que ela faz com os outros. Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md.
 */
import { RUIDO, RACHA } from './forma-final3d.js';
/** Quanto do corpo o ouro líquido já tomou em cada forma. */
export const OURO_DA_FORMA = Object.freeze([0, .42, .7, 1]);
const tempo = { value: 0 }, vestidos = new WeakMap(); // fora do userData: material.clone() copiaria a marca sem copiar o desenho
export const passaGanancia = t => { tempo.value = t; };

export function vesteGanancia(T, m, ouro = OURO_DA_FORMA[1]) {
  if (!m.isMeshStandardMaterial) return null; if (vestidos.has(m)) return vestidos.get(m);
  const U = { value: ouro }, antes = m.onBeforeCompile, chave = antes && m.customProgramCacheKey ? m.customProgramCacheKey() : ''; vestidos.set(m, U);
  m.onBeforeCompile = (sh, r) => {
    antes && antes.call(m, sh, r); sh.uniforms.uOuro = U; sh.uniforms.uGT = tempo;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGan;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGan=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGan;uniform float uOuro,uGT;${RUIDO}
${RACHA}
/* rampa do ouro: sombra parda, corpo dourado, faixa clara de estúdio e um segundo reflexo fino */
vec3 ouroVivo(float k,float lado){vec3 c=mix(vec3(.07,.022,.004),vec3(.5,.24,.035),smoothstep(.08,.5,k));c=mix(c,vec3(1.,.66,.2),smoothstep(.5,.74,k));c+=vec3(1.,.9,.62)*smoothstep(.8,.93,k)*.8;c+=vec3(.9,.42,.1)*smoothstep(.07,0.,abs(k-.27+lado*.08))*.4;return c;}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{vec3 a=diffuseColor.rgb;float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b)),sat=(mx-mn)/max(mx,.015);
vec3 V=normalize(vViewPosition),N=normalize(normal);float nv=saturate(dot(N,V));vec3 R=reflect(-V,N);
/* a beirada borrada do enfeite é bege: ela também vira ouro */float bege=smoothstep(.1,.2,mn)*smoothstep(1.22,1.45,a.r/max(a.b,.01))*(1.-smoothstep(.62,.8,sat))*smoothstep(.55,.7,a.g/max(a.r,.01))*(1.-smoothstep(1.17,1.21,vGan.y)*(1.-smoothstep(.1,.13,abs(vGan.x)))*smoothstep(-.03,.01,vGan.z));/* o rosto fica de pele; a joia, vermelha */float metal=max(smoothstep(.3,.5,metalnessFactor),bege),rubro=(1.-metal)*smoothstep(.5,.78,sat)*smoothstep(.012,.05,a.r),claro=(1.-metal)*(1.-rubro)*smoothstep(.16,.34,mn),preto=(1.-metal)*(1.-rubro)*(1.-claro);
/* o ouro líquido: sobe das barras e das mãos em veios, com a frente irregular */
float longe=max(1.05-vGan.y,abs(vGan.x)*2.3-.62);float sobe=smoothstep(.0,.3,longe-1.08+uOuro*1.02+(fbm(vGan.xy*5.+vGan.z*4.)-.5)*.5);
vec2 q=vec2(vGan.x*7.+vGan.z*6.,vGan.y*4.2);q+=(vec2(fn(q*1.4),fn(q*1.4+9.))-.5)*.9;float rr=racha(q),fio=fbm(q*.6+5.),veio=smoothstep(.012+.06*fio*fio,.004,rr)*smoothstep(.3,.46,fio)*sobe*(preto+rubro*.7),brasa=smoothstep(.3,.02,rr)*sobe*preto;
float o=max(metal,veio);float k=R.y*.42+.5+R.x*.13+(fn(vGan.xy*26.+vGan.z*19.)-.5)*.07;vec3 g=ouroVivo(k,R.x);
float corre=.5+.5*sin(uGT*1.6-vGan.y*9.+fbm(vGan.xz*4.)*5.);
diffuseColor.rgb=mix(a,vec3(.62,.33,.07),o);roughnessFactor=mix(roughnessFactor,.27,o);metalnessFactor=mix(metalnessFactor,.85,o);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.008,.022)*(.55+2.4*mx),rubro*(1.-veio));
diffuseColor.rgb=mix(diffuseColor.rgb,a*.75+vec3(.006,.005,.009),preto*(1.-veio));
totalEmissiveRadiance+=g*o*(.62+.38*nv)+vec3(1.,.5,.1)*veio*corre*.5+vec3(.5,.2,.03)*brasa*.07;
totalEmissiveRadiance+=rubro*(1.-veio)*(vec3(.34,.008,.03)*pow(1.-nv,2.2)+vec3(.05,.0,.004));
/* seda preta: brilho largo que acompanha a dobra, com a beirada quente */
totalEmissiveRadiance+=preto*(1.-veio)*(vec3(.05,.045,.065)*pow(saturate(R.y*.5+.5),5.)+vec3(.3,.13,.03)*pow(1.-nv,5.)*(gl_FrontFacing?.3:0.));
totalEmissiveRadiance+=claro*a*.12;}`);
  };
  m.customProgramCacheKey = () => chave + '|ganancia559'; m.needsUpdate = true; return U;
}
/** Veste um corpo inteiro (a Ganância fora de luta: na arquibancada, nas cenas e na abertura). */
export function vesteCorpoGanancia(T, raiz, ouro) { const U = []; raiz.traverse(o => { if (o.isSkinnedMesh) for (const m of [].concat(o.material)) { const u = vesteGanancia(T, m, ouro); if (u) U.push(u); } }); return U; }
