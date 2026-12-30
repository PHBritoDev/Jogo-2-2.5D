/**
 * Mod 542 — pedra lavrada de Eldória.
 * A ruína da vila era feita de quatro caixas lisas e o adro da praça tinha a cor chapada. Aqui: bloco de pedra com quinas
 * gastas e face irregular, montado em fiadas desencontradas com topo quebrado e musgo; e a tinta de cantaria (juntas, grão e
 * umidade no pé) desenhada pela posição no mundo, sem textura nova para baixar.
 */
const fr = v => v - Math.floor(v), h3 = (a, b, c) => fr(Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453), sv = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, passo = (a, b, v) => sv(Math.min(1, Math.max(0, (v - a) / (b - a))));
function ruido(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sv(x - i), v = sv(y - j), w = sv(z - k), l = c => mix(mix(h3(i, j, c), h3(i + 1, j, c), u), mix(h3(i, j + 1, c), h3(i + 1, j + 1, c), u), v); return mix(l(k), l(k + 1), w); }

/** Divide um volume [largura, altura, fundo] em pedras: fiadas de 24 a 34 cm, desencontradas; as de cima faltam aos pedaços. */
export function fiadas(w, h, d, semente = 1) {
  const out = []; let y = 0, f = 0;
  while (y < h - .1) { const a = Math.min(h - y, .24 + .1 * h3(f, semente, 1)), alto = (y + a) / h; let x = -w / 2, k = 0; const ini = f % 2 ? .2 + .16 * h3(f, semente, 2) : 0;
    while (x < w / 2 - .06) { const c = Math.min(w / 2 - x, k === 0 && ini ? ini : .4 + .32 * h3(k, f, semente + 3)); if (h3(k + 9, f, semente) > passo(.55, 1.12, alto) * .95) out.push({ x: x + c / 2, y: y + a / 2, z: (h3(k, f, 5) - .5) * .05, w: c, h: a, d: d * (.93 + .07 * h3(k, f, 8)) }); x += c; k++; }
    y += a; f++; }
  return out;
}
/** Ruína: `volumes` = [x, z, largura, altura, fundo]; volta uma malha só, com cor por vértice, e pedras caídas em volta. */
export function ruinaGeo(T, volumes) {
  const pos = [], cor = [], nor = [], poe = (o, cx, cz, ry, tomba, s) => {
    const g = new T.BoxGeometry(o.w, o.h, o.d, 5, 4, 5).toNonIndexed(), p = g.attributes.position, r = Math.min(.055, o.h * .2), P = [], c = Math.cos(ry), n = Math.sin(ry), ct = Math.cos(tomba), nt = Math.sin(tomba);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const ix = Math.max(-o.w / 2 + r, Math.min(o.w / 2 - r, x)), iy = Math.max(-o.h / 2 + r, Math.min(o.h / 2 - r, y)), iz = Math.max(-o.d / 2 + r, Math.min(o.d / 2 - r, z)), dx = x - ix, dy = y - iy, dz = z - iz, l = Math.hypot(dx, dy, dz) || 1, k = r / l * (.75 + .5 * ruido(x * 7 + s, y * 7, z * 7)); // quina arredondada e lascada
      x = ix + dx * Math.min(1.1, k); y = iy + dy * Math.min(1.1, k); z = iz + dz * Math.min(1.1, k); const q = (ruido(x * 4 + s * 3, y * 4 + 5, z * 4) - .5) * .05; x += q; z -= q; y += q * .5;
      const yy = y * ct - z * nt, zz = y * nt + z * ct; P.push([cx + (o.x + x) * c + (o.z + zz) * n, o.y + yy, cz - (o.x + x) * n + (o.z + zz) * c]); }
    const tom = .82 + .3 * h3(s, o.x * 10, o.y * 10);
    for (let i = 0; i < P.length; i += 3) { const [a, b, e] = [P[i], P[i + 1], P[i + 2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...N) || 1;
      for (const q of [a, b, e]) { pos.push(...q); nor.push(N[0] / L, N[1] / L, N[2] / L); const m = ruido(q[0] * 3.1, q[1] * 3.1, q[2] * 3.1), musgo = passo(.42, .7, m + N[1] / L * .28 - Math.min(.2, q[1] * .08)), pe = passo(.45, 0, q[1]) * .35, g2 = (.75 + .5 * ruido(q[0] * 9, q[1] * 9, q[2] * 9)) * tom * (1 - pe); cor.push(mix(.27 * g2, .085, musgo * .8), mix(.255 * g2, .13, musgo * .8), mix(.215 * g2, .04, musgo * .8)); } }
    g.dispose(); };
  volumes.forEach(([x, z, w, h, d], i) => { const ry = (x + z) * .11; fiadas(w, h, d, i + 2).forEach((o, k) => poe(o, x, z, ry, 0, i * 31 + k)); });
  for (let k = 0; k < 9; k++) { const a = k * 2.4, d = 1.9 + 1.1 * h3(k, 4, 4), s = .16 + .22 * h3(k, 2, 7); poe({ x: 0, y: s * .22, z: 0, w: s * 1.5, h: s, d: s * 1.2 }, Math.cos(a) * d, Math.sin(a) * d * .8 - .3, a * 1.7, (h3(k, 6, 1) - .5) * .9, 200 + k); } // caídas
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.computeBoundingSphere(); return g;
}

/** Tinta de cantaria para material com cor por vértice: só pega no que é cinza (madeira e papel do mesmo lote ficam como estão). */
export function tintaDePedra(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw,vPn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw=(modelMatrix*vec4(position,1.)).xyz;vPn=normalize(mat3(modelMatrix)*normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPw,vPn;
float pH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float pN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pH(i),pH(i+vec2(1.,0.)),f.x),mix(pH(i+vec2(0.,1.)),pH(i+1.),f.x),f.y);}`).replace('#include <color_fragment>', `#include <color_fragment>
{float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)),pedra=1.-smoothstep(.28,.42,(mx-mn)/max(mx,.001));
vec3 an=abs(vPn);vec2 q=an.y>.6?vPw.xz:an.x>an.z?vPw.zy:vPw.xy;vec2 b=vec2(q.x/.62,q.y/.3);float fi=floor(b.y);b.x+=.5*mod(fi,2.)+.23*pH(vec2(fi,3.));vec2 id=floor(b),f=fract(b);f+=(vec2(pN(q*9.),pN(q*9.+7.))-.5)*.05;
float j=min(min(f.x,1.-f.x)*.62,min(f.y,1.-f.y)*.3),junta=smoothstep(.004,.02,j),luz=smoothstep(.05,.02,j)*junta;
float grao=pN(q*3.)*.5+pN(q*11.)*.3+pN(q*34.)*.2;vec3 c=diffuseColor.rgb*(.78+.3*pH(id+17.))*(.72+.5*grao)*(.42+.58*junta)*(1.+.12*luz);
float musgo=smoothstep(.55,.78,pN(q*1.7+3.)+.18*vPn.y)*(1.-.5*junta*(1.-grao));c=mix(c,c*vec3(.55,.72,.36),musgo*.7);diffuseColor.rgb=mix(diffuseColor.rgb,c,pedra);}`);
  };
  mat.customProgramCacheKey = () => 'pedra-lavrada-mod542'; return mat;
}
