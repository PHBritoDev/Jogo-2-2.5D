/**
 * Mod 317 — Abrigos de Eldória: plataforma ritual circular AUTORAL em pedra antiga (inspiração só de categoria: altar
 * circular com degraus e pilares; nenhuma malha, textura ou composição de referência comercial é usada).
 *
 *  - Dois anéis de lajes (degraus reais de 0,22 m, caminháveis por todos os lados) feitos de blocos em cunha com juntas,
 *    leve desnível e quinas gastas; centro ABERTO com uma marchetaria de bronze esverdeado em anel e um disco gravado
 *    (textura de canvas gerada por código: círculos concêntricos e traços — nada copiado).
 *  - Quatro pilares de pedra (um partido), com musgo nas faces de cima e na base (cor por vértice, sem textura nova).
 *  - Ativo: o anel de bronze acende em azul-ciano suave e respira; registro faz uma onda curta.
 *  - Colisão (eldoria-walkable): anel do degrau 1, disco do degrau 2, pilares sólidos — nada de caixa invisível.
 * Custo: 3 malhas mescladas por abrigo (pedra, bronze, disco gravado), materiais compartilhados entre abrigos.
 */
const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const SHELTER = Object.freeze({ r1: 3.35, r2: 2.35, step: .22, pillarR: 2.95, pillarH: 2.75, centerR: 1.25 });

/** Mod 460: pedra lavrada (manchas, poros, marcas de cinzel e trincas) desenhada por código; repete sem emenda. */
function pedraLavrada(THREE) {
  const W = 512, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); let n = 0; const r = () => hash(++n, 7);
  g.fillStyle = '#c9c5ba'; g.fillRect(0, 0, W, W);
  const em = fn => { for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.save(); g.translate(dx, dy); fn(); g.restore(); } };
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * W, q = 20 + r() * 70, v = r() > .5 ? '255,250,236' : '70,62,50', a = .05 + r() * .09; em(() => { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, 'rgba(' + v + ',' + a + ')'); k.addColorStop(1, 'rgba(' + v + ',0)'); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); }); }
  g.lineCap = 'round';
  for (let i = 0; i < 520; i++) { const x = r() * W, y = r() * W, L = 8 + r() * 16, a = -.9 + r() * .35; g.lineWidth = 1 + r() * 1.6; for (const [o, cor] of [[0, 'rgba(48,42,34,.26)'], [1.8, 'rgba(255,252,240,.22)']]) em(() => { g.strokeStyle = cor; g.beginPath(); g.moveTo(x + o, y + o); g.lineTo(x + o + Math.cos(a) * L, y + o + Math.sin(a) * L); g.stroke(); }); }
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * W, q = .7 + r() * 2.2; g.fillStyle = r() > .3 ? 'rgba(52,46,38,.42)' : 'rgba(255,250,238,.4)'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const P = [[r() * W, r() * W]]; let a = r() * 6.3; for (let k = 0; k < 9; k++) { a += (r() - .5) * 1.1; const [x, y] = P[P.length - 1]; P.push([x + Math.cos(a) * 17, y + Math.sin(a) * 17]); } for (const [o, w, cor] of [[1.6, 2, 'rgba(255,252,240,.3)'], [0, 2.4, 'rgba(30,25,19,.6)']]) em(() => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], k) => k ? g.lineTo(x + o, y + o) : g.moveTo(x + o, y + o)); g.stroke(); }); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/** Bloco de pedra com as quinas chanfradas. */
function bloco(THREE, w, h, d, q = .05) {
  const b = new THREE.BoxGeometry(w, h, d, 4, Math.max(2, Math.round(h / .4)), 4), P = b.attributes.position, lim = (v, m) => { const k = v / (m / 2); return Math.abs(Math.abs(k) - .5) < .01 ? Math.sign(v) * (m / 2 - q) : v; };
  for (let i = 0; i < P.count; i++) { let x = lim(P.getX(i), w), z = lim(P.getZ(i), d), y = P.getY(i); const ex = Math.abs(x) > w / 2 - .001, ez = Math.abs(z) > d / 2 - .001, ey = Math.abs(y) > h / 2 - .001; if (ex && ez) { x -= Math.sign(x) * q * .5; z -= Math.sign(z) * q * .5; } if (ey && (ex || ez)) y -= Math.sign(y) * q * .7; P.setXYZ(i, x, y, z); }
  return b;
}
let shared = null;
function sharedMaterials(THREE) {
  if (shared) return shared;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#7d7a6e'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(40,36,30,.65)'; g.lineWidth = 3;
  for (const r of [118, 92, 64, 30]) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64); g.lineTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.stroke(); }
  for (let k = 0; k < 24; k++) { const a = (k + .5) / 24 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 105, 128 + Math.sin(a) * 105, 4 + (k % 3), 0, Math.PI * 2); g.stroke(); }
  g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2 - Math.PI / 2; const x = 128 + Math.cos(a) * 44, y = 128 + Math.sin(a) * 44; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  shared = {
    stone: (() => { const t = pedraLavrada(THREE); return new THREE.MeshStandardMaterial({ vertexColors: true, map: t, bumpMap: t, bumpScale: 1.6, roughness: .9, metalness: 0 }); })(),
    inlay: new THREE.MeshStandardMaterial({ map: tex, roughness: .9, metalness: 0, color: 0x9c968a }),
  };
  return shared;
}
/** Bloco em cunha (setor de anel) com quinas levemente rebaixadas. */
function wedge(THREE, r0, r1, a0, a1, y0, y1, seed) {
  const pos = [], seg = 4, inset = .025;
  const P = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  for (let i = 0; i < seg; i++) {
    const aa = a0 + (a1 - a0) * i / seg + inset * (i === 0), ab = a0 + (a1 - a0) * (i + 1) / seg - inset * (i === seg - 1);
    const t0 = y1 - (hash(seed, i) * .012), t1 = y1 - (hash(seed, i + 1) * .012);
    const A = P(r0 + inset, aa, t0), B = P(r1 - inset, aa, t0), C = P(r1 - inset, ab, t1), D = P(r0 + inset, ab, t1);
    tri(A, B, C); tri(A, C, D); // topo
    const Ab = P(r1, aa, y0), Bb = P(r1, ab, y0); tri(B, Ab, Bb); tri(B, Bb, C); // face externa (degrau)
    if (r0 > .01) { const Ai = P(r0, aa, y0), Di = P(r0, ab, y0); tri(A, D, Di); tri(A, Di, Ai); }
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.computeVertexNormals(); return out;
}
function merge(THREE, list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of list) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.color) C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = Math.abs(N[i * 3]), b = Math.abs(N[i * 3 + 1]), c = Math.abs(N[i * 3 + 2]), k = .62; U[i * 2] = (b >= a && b >= c ? x : a > c ? z : x) * k; U[i * 2 + 1] = (b >= a && b >= c ? z : y) * k; } // projeção por face
  const m = new THREE.BufferGeometry(); m.setAttribute('uv', new THREE.BufferAttribute(U, 2)); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3)); return m;
}
/** Cor de pedra antiga com musgo onde a face olha para cima e perto do chão. */
function paint(THREE, g, seed, mossK) {
  const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const up = Math.max(0, n.getY(i)), base = .5 + .1 * hash(seed, i % 7), low = Math.max(0, 1 - p.getY(i) / .7), streak = hash(seed + 7, Math.floor(p.getY(i) * 4) + Math.floor((p.getX(i) + p.getZ(i)) * 5) * 31) > .78 ? .35 : 0;
    const moss = Math.min(.92, mossK * (up * .7 + low * .6 + streak) * (.45 + .55 * hash(seed + 3, Math.floor(p.getX(i) * 3) + Math.floor(p.getZ(i) * 3) * 17)));
    c[i * 3] = base * (1 - moss) + .17 * moss; c[i * 3 + 1] = base * .98 * (1 - moss) + .27 * moss; c[i * 3 + 2] = base * .9 * (1 - moss) + .11 * moss;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}

/** Monta um abrigo em (x, y, z). walk = eldoria-walkable (createWalkables). Devolve { group, setActive(on), pulse(), update(t) }. */
export function buildShelter(THREE, { x, y, z, yaw = 0, seed = 1, walk = null, lowSpec = false, skirt = .25 } = {}) {
  const M = sharedMaterials(THREE), S = SHELTER, group = new THREE.Group(); group.position.set(x, y, z); group.rotation.y = yaw; group.name = 'abrigo-ritual-mod317';
  const parts = [], topos = [];
  const nB1 = lowSpec ? 16 : 22, nB2 = lowSpec ? 12 : 16;
  for (let i = 0; i < nB1; i++) { const a0 = i / nB1 * Math.PI * 2, a1 = (i + 1) / nB1 * Math.PI * 2; parts.push(paint(THREE, wedge(THREE, S.r2 - .05, S.r1, a0, a1, -skirt, S.step, seed * 50 + i), seed + i, .9)); }
  for (let i = 0; i < nB2; i++) { const a0 = i / nB2 * Math.PI * 2 + .1, a1 = (i + 1) / nB2 * Math.PI * 2 + .1; parts.push(paint(THREE, wedge(THREE, S.centerR + .02, S.r2, a0, a1, S.step - .05, S.step * 2, seed * 70 + i), seed + 40 + i, .45)); }
  // pilares: base larga, fuste com anéis, capitel; um deles partido e inclinado
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2 + (hash(seed, k) - .5) * .12, px = Math.sin(a) * S.pillarR, pz = Math.cos(a) * S.pillarR, broken = k === (seed % 4);
    const h = broken ? S.pillarH * .46 : S.pillarH * (.92 + hash(seed, k + 9) * .1);
    const pieces = [[.72, .3, .72, .15], [.52, h - .62, .52, .3 + (h - .62) / 2], [.66, .22, .66, h - .2], [.58, .14, .58, h - .02]];
    if (broken) pieces.length = 2; else pieces.push([.34, .16, .34, h + .13], [.5, .07, .5, h + .22]); // braseiro de pedra
    for (const [w, hh, d, cy] of pieces) { const b = bloco(THREE, w, hh, d, w > .6 ? .07 : .05); const P = b.attributes.position;
      for (let i = 0; i < P.count; i++) { const n = (hash(i, k * 13 + seed) - .5) * .03; P.setXYZ(i, P.getX(i) + n, P.getY(i) + cy + S.step, P.getZ(i) + n); }
      if (broken) b.rotateZ(.06); b.rotateY(a); b.translate(px, 0, pz); const nb = b.toNonIndexed(); b.dispose(); nb.computeVertexNormals(); parts.push(paint(THREE, nb, seed + 90 + k, 1.1)); }
    if (!broken) topos.push([px, h + .26 + S.step, pz]);
    if (walk) walk.addPillar(x + Math.sin(a + yaw) * S.pillarR, z + Math.cos(a + yaw) * S.pillarR, .42, y - 1, y + h + .4, 'abrigo-pilar');
  }
  const stone = new THREE.Mesh(merge(THREE, parts), M.stone); stone.name = 'abrigo-pedra'; stone.castShadow = !lowSpec; stone.receiveShadow = true; group.add(stone);
  // marchetaria central (aberta, pisável): disco gravado + anel de bronze patinado
  const disc = new THREE.Mesh(new THREE.CircleGeometry(S.centerR, 40), M.inlay); disc.rotation.x = -Math.PI / 2; disc.position.y = S.step * 2 - .045; disc.receiveShadow = true; group.add(disc);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x5f8a7c, metalness: .55, roughness: .42, emissive: 0x3fd0e0, emissiveIntensity: 0 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(S.centerR + .06, .05, 6, 56), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = S.step * 2 - .02; group.add(ring);
  const outer = new THREE.Mesh(new THREE.TorusGeometry(S.r2 - .02, .035, 5, 64), ringMat); outer.rotation.x = Math.PI / 2; outer.position.y = S.step * 2 - .02; group.add(outer);
  // Mod 460: chama azul em cada pilar inteiro quando o abrigo está registrado — vê-se de longe para onde voltar
  const fogoMat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uK: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'attribute float aS; varying vec2 vU; varying float vS; void main(){ vU = uv; vS = aS; vec4 c = modelViewMatrix * vec4(position, 1.); c.xy += (uv - vec2(.5, .08)) * vec2(.62, 1.05); gl_Position = projectionMatrix * c; }',
    fragmentShader: `uniform float uT, uK; varying vec2 vU; varying float vS; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = vU; float y = p.y; p.x += (n(vec2(p.x * 3. + vS, y * 4. - uT * 2.2)) - .5) * .38 * y; float w = .3 * (1. - y) * smoothstep(-.05, .2, y) + .015; float b = 1. - smoothstep(w * .35, w, abs(p.x - .5)); b *= .65 + .5 * n(vec2(p.x * 9., y * 6. - uT * 3.4 + vS)); b *= 1. - smoothstep(.6, .98, y);
        float q = exp(-length((vU - vec2(.5, .2)) * vec2(1.5, 1.)) * 5.5) * .4; vec3 c = mix(vec3(.08, .5, .85), vec3(.8, 1., 1.), smoothstep(.35, 1., b)); gl_FragColor = vec4((c * b * 1.25 + vec3(.1, .5, .75) * q) * uK, 1.); }` });
  const fp = [], fu = [], fs = [], fi = [];
  topos.forEach(([tx, ty, tz], k) => { for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { fp.push(tx, ty, tz); fu.push(u, v); fs.push(k * 7.3 + seed); } const o = k * 4; fi.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fg.setAttribute('aS', new THREE.Float32BufferAttribute(fs, 1)); fg.setIndex(fi);
  const fogo = new THREE.Mesh(fg, fogoMat); fogo.name = 'abrigo-chamas'; fogo.frustumCulled = false; fogo.visible = false; fogo.renderOrder = 4; group.add(fogo);
  if (walk) { walk.addRing(x, z, S.r2, S.r1, y + S.step, 'abrigo-degrau1'); walk.addRing(x, z, 0, S.r2, y + S.step * 2, 'abrigo-degrau2'); }
  let active = false, pulseT = -1;
  return {
    group, center: { x, z, y: y + S.step * 2 },
    setActive(on) { active = !!on; },
    pulse() { pulseT = 0; },
    update(t, dt = 1 / 60) {
      let e = active ? .55 + .25 * Math.sin(t * 1.6) : 0;
      if (pulseT >= 0) { pulseT += dt; e += Math.max(0, 2.2 * (1 - pulseT / 1.4)); if (pulseT > 1.4) pulseT = -1; }
      ringMat.emissiveIntensity = e; const U = fogoMat.uniforms; U.uT.value = t % 1000; U.uK.value += ((active ? 1 : 0) - U.uK.value) * Math.min(1, dt * 2.5); fogo.visible = U.uK.value > .02;
    },
  };
}
