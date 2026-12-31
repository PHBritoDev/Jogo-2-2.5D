/** Mod 561 — relva viva das estradas dos Atos IV e V. Antes eram 2 mil tufos pontudos espalhados por mais de um quilômetro: o chão
 *  parecia pelado. Agora um tapete de capim macio e flores acompanha o herói: a peça que sai por um lado volta pelo outro, sempre no
 *  mesmo lugar do mundo (a semente vem da posição), e cresce do chão antes de chegar perto. */
import { geometriaCapim, luzDosDoisLados } from './capim3d.js';

export const RELVA = Object.freeze({ lado: 68, some: 33, cheia: 23, capim: 9000, capimLeve: 2200, flores: 700, floresLeve: 200, fatias: 6 });
const h2 = (a, b, s) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Em qual cópia do ladrilho a peça `u` (0 a lado) está mais perto do herói. */
export const voltaNoLado = (u, p, lado = RELVA.lado) => u + lado * Math.round((p - u) / lado);

function geoFlor(THREE) { // haste fina e cinco pétalas abertas em copo
  const P = [], N = [], C = [], tri = (a, b, c, cor) => { for (const v of [a, b, c]) { P.push(...v); N.push(0, 1, 0); C.push(...cor); } }, V = [.1, .2, .05], B = [1, 1, 1], M = [.32, .2, .06];
  for (const [x, z, h, k] of [[0, 0, .42, 1], [.13, .06, .33, .8], [-.08, .12, .37, .9]]) {
    tri([x - .008, 0, z], [x + .008, 0, z], [x, h, z], V); tri([x, 0, z - .008], [x, 0, z + .008], [x, h, z], V);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + h * 9, b = a + .62, c = a - .62, r = .062 * k, q = .044 * k, t = [x + Math.cos(a) * r, h + .022, z + Math.sin(a) * r], e = [x + Math.cos(b) * q, h + .017, z + Math.sin(b) * q], d = [x + Math.cos(c) * q, h + .017, z + Math.sin(c) * q]; tri([x, h, z], e, t, B); tri([x, h, z], t, d, B); }
    for (let i = 0; i < 4; i++) { const a = i * 1.571, b = a + 1.571, r = .017 * k; tri([x, h + .014, z], [x + Math.cos(b) * r, h + .009, z + Math.sin(b) * r], [x + Math.cos(a) * r, h + .009, z + Math.sin(a) * r], M); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
/** altura(x,z); chao(x,z) → {d: densidade 0..1, r,g,b} ou null; flores = cores em hexadecimal. */
export function criaRelva(THREE, raiz, { altura, chao, flores = [], leve = false, time, nome = 'relva', alto = 1.4 }) {
  const eu = { value: new THREE.Vector3(1e6, 0, 1e6) }, L = RELVA.lado, camadas = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), cor = new THREE.Color();
  const material = () => {
    const m = luzDosDoisLados(THREE, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), antes = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      antes.call(m, s, r); s.uniforms.uT = time; s.uniforms.uEu = eu;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform vec3 uEu;').replace('#include <begin_vertex>', `#include <begin_vertex>
vec3 rb=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float rd=distance(rb.xz,uEu.xz),rk=1.-smoothstep(${RELVA.cheia.toFixed(1)},${RELVA.some.toFixed(1)},rd);
transformed*=rk;float ra=position.y*position.y*3.2,rv=.6+.4*sin(uT*.4+rb.x*.03);
transformed.x+=(sin(uT*1.7+rb.x*.21+rb.z*.13)*.5+sin(uT*3.1+rb.x*.7)*.18)*rv*ra*rk;transformed.z+=sin(uT*1.3+rb.z*.19)*.22*rv*ra*rk;
vec2 rp=rb.xz-uEu.xz;float re=(1.-smoothstep(.25,1.05,rd))*step(abs(rb.y-uEu.y),1.2);transformed.y*=1.-.62*re;`); // o capim deita onde o herói pisa
    };
    m.customProgramCacheKey = () => 'relva-estrada561'; return m;
  };
  const camada = (geo, N, tipo) => { const im = new THREE.InstancedMesh(geo, material(), N); im.name = nome + '-' + tipo; im.frustumCulled = false; im.receiveShadow = true; im.setColorAt(0, cor.setRGB(1, 1, 1)); M.makeScale(0, 0, 0); for (let i = 0; i < N; i++) im.setMatrixAt(i, M); raiz.add(im); camadas.push({ im, N, tipo, cx: new Int32Array(N).fill(1e9), cz: new Int32Array(N).fill(1e9), fatia: 0 }); };
  camada(geometriaCapim(THREE, { laminas: leve ? 6 : 8, gomos: 2, altura: .4 * alto, largura: .021, raio: .36, curva: .17, semente: 561, base: [.62, .66, .5], ponta: [1.5, 1.5, 1.2] }), leve ? RELVA.capimLeve : RELVA.capim, 'capim');
  if (flores.length) camada(geoFlor(THREE), leve ? RELVA.floresLeve : RELVA.flores, 'flores');
  function peca(c, i, px, pz) {
    const flor = c.tipo === 'flores', u = h2(i, 1, flor ? 9 : 5) * L, w = h2(i, 2, flor ? 9 : 5) * L, x = voltaNoLado(u, px), z = voltaNoLado(w, pz), tx = Math.round((x - u) / L), tz = Math.round((z - w) / L); if (c.cx[i] === tx && c.cz[i] === tz) return false;
    c.cx[i] = tx; c.cz[i] = tz; const g = chao(x, z), canteiro = flor ? Math.sin(x * .16 + Math.sin(z * .11) * 2) * Math.sin(z * .14 + 1.7) : 1;
    if (!g || g.d < h2(x, z, 3) || flor && canteiro < .28) { M.makeScale(0, 0, 0); M.setPosition(x, -999, z); c.im.setMatrixAt(i, M); return true; }
    const s = .75 + .55 * h2(x, z, 4); Q.setFromAxisAngle(UP, h2(x, z, 6) * 6.283); M.compose(P.set(x, altura(x, z) - .03, z), Q, S.set(s, s * (.65 + .75 * h2(Math.floor(x / 5), Math.floor(z / 5), 8)), s)); c.im.setMatrixAt(i, M);
    if (flor) cor.setHex(flores[Math.floor(h2(Math.floor(x / 9), Math.floor(z / 9), 7) * flores.length)]); else { const k = .88 + .3 * h2(x, z, 2); cor.setRGB(g.r * k, g.g * k, g.b * k); }
    c.im.setColorAt(i, cor); return true;
  }
  return { camadas, tick(P0, tudo = false) {
    const longe = Math.hypot(P0.x - eu.value.x, P0.z - eu.value.z) > 12; eu.value.copy(P0); // surgiu em outro lugar: refaz de uma vez
    for (const c of camadas) { let mudou = false; const T = tudo || longe ? 1 : RELVA.fatias; for (let i = T === 1 ? 0 : c.fatia; i < c.N; i += T) mudou = peca(c, i, P0.x, P0.z) || mudou; c.fatia = (c.fatia + 1) % RELVA.fatias; if (mudou) { c.im.instanceMatrix.needsUpdate = true; c.im.instanceColor.needsUpdate = true; } }
  }, visivel(v) { for (const c of camadas) c.im.visible = v; } };
}
