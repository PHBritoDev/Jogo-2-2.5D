/** Mod 560 — a pedra que voa nos golpes, uma só para o jogo inteiro. Antes cada efeito usava um sólido regular
 *  quase preto (dodecaedro), que na tela virava "bola facetada" preta. Agora é lasca irregular, com veio claro,
 *  quina gasta e brasa só nas rachaduras. Aceita Mesh e InstancedMesh. */
export function lascaGeo(T) {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, h = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) { const x = +p.getX(i).toFixed(3), y = +p.getY(i).toFixed(3), z = +p.getZ(i).toFixed(3), k = .55 + .75 * h(x, y, z); p.setXYZ(i, x * k * .62, y * k * .95, z * k * .46); } g.computeVertexNormals(); return g;
}
export function lascaMat(T, { cor = 0x6d6068, brasa = 0xff2a5c, calor = .9 } = {}) {
  const m = new T.MeshStandardMaterial({ color: cor, roughness: .9, metalness: 0, flatShading: true }), uB = { value: new T.Color(brasa) }, uC = { value: calor };
  m.onBeforeCompile = s => {
    s.uniforms.uBrasa = uB; s.uniforms.uCalor = uC;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLasca;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLasca=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vLasca;uniform vec3 uBrasa;uniform float uCalor;
float lH(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float lN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(lH(i),lH(i+vec3(1,0,0)),f.x),mix(lH(i+vec3(0,1,0)),lH(i+vec3(1,1,0)),f.x),f.y),mix(mix(lH(i+vec3(0,0,1)),lH(i+vec3(1,0,1)),f.x),mix(lH(i+vec3(0,1,1)),lH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{float a=lN(vLasca*3.2),b=lN(vLasca*11.);diffuseColor.rgb*=.62+.55*a+.3*b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.58,.54),smoothstep(.74,.9,lN(vLasca*vec3(2.,9.,2.)+7.))*.5);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float v=1.-smoothstep(.0,.055,abs(lN(vLasca*2.6+3.)-.5)),fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=uBrasa*uCalor*(v*1.1+fr*.14)+diffuseColor.rgb*.16;}`);
  };
  m.customProgramCacheKey = () => 'lasca560'; return m;
}
