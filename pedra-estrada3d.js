/** Mod 561 — as pedras soltas das estradas dos Atos IV e V. Antes eram um sólido de vinte lados com
 *  cor chapada: de perto virava um bloco liso de polígonos. Agora a pedra é talhada por planos com a quina gasta, tem veio, sujeira
 *  no pé e musgo (ou poeira) em cima, no lado que olha para o céu. */
const acaso = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Pedra de raio ~1 e altura ~0,65 (o mesmo tamanho de antes: a colisão não muda). */
export function geoPedra(T, { leve = false, semente = 7, alto = .66 } = {}) {
  const g = new T.IcosahedronGeometry(1, leve ? 2 : 4), p = g.attributes.position, r = acaso(semente), planos = [];
  for (let i = 0; i < 13; i++) { const y = 1 - 2 * (i + .5) / 13, a = i * 2.39996 + r() * .9, q = Math.sqrt(1 - y * y); planos.push([Math.cos(a) * q, y, Math.sin(a) * q, .7 + r() * .3]); }
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); let soma = 0; const K = 16; // mínimo suave entre os planos: a quina fica gasta, não afiada
    for (const [x, y, z, d] of planos) { const c = v.x * x + v.y * y + v.z * z; if (c > .05) soma += Math.exp(-K * d / c); }
    const R = Math.min(1.12, -Math.log(soma) / K) * (1 + .035 * Math.sin(v.x * 9 + v.z * 5 + semente) * Math.sin(v.y * 8 + v.x * 4)); p.setXYZ(i, v.x * R, v.y * R * alto, v.z * R);
  }
  // normal macia só entre faces quase no mesmo plano
  const n = p.count / 3, F = [], M = new Map(), out = new Float32Array(p.count * 3), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), k = i => Math.round(p.getX(i) * 900) + ',' + Math.round(p.getY(i) * 900) + ',' + Math.round(p.getZ(i) * 900);
  for (let f = 0; f < n; f++) { a.fromBufferAttribute(p, f * 3); b.fromBufferAttribute(p, f * 3 + 1).sub(a); c.fromBufferAttribute(p, f * 3 + 2).sub(a); F.push(b.clone().cross(c)); for (let j = 0; j < 3; j++) { const q = k(f * 3 + j); (M.get(q) || M.set(q, []).get(q)).push(f); } }
  const U = F.map(x => x.clone().normalize());
  for (let i = 0; i < p.count; i++) { const f = (i / 3) | 0; v.set(0, 0, 0); for (const q of M.get(k(i))) if (U[q].dot(U[f]) > .82) v.add(F[q]); v.normalize(); out.set([v.x, v.y, v.z], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); g.computeBoundingSphere(); return g;
}
/** `cima` = cor do musgo ou da poeira que assenta por cima; `quanto` = quanto ela cobre (0 a 1). */
export function matPedra(T, { cor = 0x8d8790, cima = 0x6d7a45, quanto = .6 } = {}) {
  const m = new T.MeshStandardMaterial({ color: cor, roughness: .94, metalness: 0 }), uCima = { value: new T.Color(cima) }, uQ = { value: quanto };
  m.onBeforeCompile = s => {
    s.uniforms.uCima = uCima; s.uniforms.uQ = uQ;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPe,vPo;varying float vCeu;').replace('#include <begin_vertex>', `#include <begin_vertex>
vPe=position;vec4 wp=vec4(position,1.);vec3 wn=normal;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
#endif
vPo=(modelMatrix*wp).xyz;vCeu=normalize(mat3(modelMatrix)*wn).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPe,vPo;varying float vCeu;uniform vec3 uCima;uniform float uQ;
float pH(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(pH(i),pH(i+vec3(1,0,0)),f.x),mix(pH(i+vec3(0,1,0)),pH(i+vec3(1,1,0)),f.x),f.y),mix(mix(pH(i+vec3(0,0,1)),pH(i+vec3(1,0,1)),f.x),mix(pH(i+vec3(0,1,1)),pH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 q=mod(vPo,97.);float g=pN(q*1.3),f=pN(q*5.),x=pN(q*17.);diffuseColor.rgb*=.66+.38*g+.22*f+.14*x;
float veio=smoothstep(.05,.0,abs(pN(q*vec3(1.1,2.6,1.1)+5.)-.5));diffuseColor.rgb*=1.-.28*veio;
diffuseColor.rgb*=mix(.62,1.,smoothstep(-.3,.2,vPe.y));
float mu=smoothstep(.45,.8,vCeu+(g-.5)*.7+(f-.5)*.35)*uQ;diffuseColor.rgb=mix(diffuseColor.rgb,uCima*(.75+.5*x),mu);}`);
  };
  m.customProgramCacheKey = () => 'pedra-estrada561'; return m;
}
/** Marco de milha romano: bloco no pé, coluna que afina, dois frisos e o topo lascado (era um cilindro liso). Centro na mesma altura de antes. */
export function geoMarco(T) {
  const perfil = [[.33, -.48], [.36, -.45], [.36, -.38], [.31, -.34], [.3, -.1], [.285, .3], [.275, .62], [.305, .65], [.315, .7], [.3, .75], [.27, .77], [.265, .86], [.23, .93], [0, .95]].map(p => new T.Vector2(...p));
  const col = new T.LatheGeometry(perfil, 20).toNonIndexed(), c = col.attributes.position; for (let i = 0; i < c.count; i++) { const x = c.getX(i), y = c.getY(i), z = c.getZ(i), a = Math.atan2(z, x); if (y > .8) c.setY(i, y - .13 * Math.max(0, Math.sin(a + .8)) * Math.min(1, Math.hypot(x, z) / .2)); const k = 1 - .035 * Math.max(0, Math.sin(a * 3 + y * 9)); c.setX(i, x * k); c.setZ(i, z * k); } col.computeVertexNormals();
  { const n = new T.LatheGeometry(perfil, 20).toNonIndexed().attributes.normal; col.setAttribute('normal', n); }
  const f = new T.Shape(); { const w = .43, b = .05; f.moveTo(-w + b, -w); f.lineTo(w - b, -w); f.lineTo(w, -w + b); f.lineTo(w, w - b); f.lineTo(w - b, w); f.lineTo(-w + b, w); f.lineTo(-w, w - b); f.lineTo(-w, -w + b); }
  const pe = new T.ExtrudeGeometry(f, { depth: .4, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -.92, 0), p2 = pe.index ? pe.toNonIndexed() : pe;
  const g = new T.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3]]) { const A = col.attributes[n].array, B = p2.attributes[n].array, o = new Float32Array(A.length + B.length); o.set(A); o.set(B, A.length); g.setAttribute(n, new T.BufferAttribute(o, k)); }
  g.computeBoundingSphere(); return g;
}
