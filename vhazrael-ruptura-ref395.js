/**
 * Mod 395 — Lâmina do Crepúsculo: os momentos do vídeo de referência do criador (26,78 s) que faltavam no jogo.
 * Quadros estudados (ver docs/auditorias/BISPO1-RUPTURA-REFERENCIA-MOD275.md e a nota Mod 395):
 *   C · MIRA: no alvo distante abre-se um retículo vermelho (círculo, cruz fina) com uma ESTRELA DE 4 PONTAS (X)
 *       branca de núcleo incandescente e halo violeta — o golpe "trava" antes de cair;
 *   E · DOMO: no contato, uma cúpula vermelha translúcida com miolo branco cobre o ponto de impacto;
 *   H · ANÉIS: anéis brancos FINOS e inclinados se expandem em volta do clarão;
 *   I · PILAR: depois da explosão sobe um pilar de luz branco-violeta com raios correndo por ele.
 * Tudo tem NÚCLEO (branco/amarelo) — nenhuma camada é fumaça. Só desenha o estado de vhazrael3d.js (`throne`): não muda
 * dano, colisão, tempo nem câmera. Malhas fixas, nenhuma alocação por quadro, nenhuma luz dinâmica.
 */
export const RUPTURA_REF_BUILD = '395-referencia-video';

const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const V_BILL = 'varying vec2 vUv; void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); c.xy += position.xy * s; gl_Position = projectionMatrix * c; }';
const V_MESH = 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = -m.xyz; gl_Position = projectionMatrix * m; }';

/* C · retículo + estrela de 4 pontas. lock 0→1 fecha o círculo; flare 0→1 acende a estrela. */
const F_RETICLE = `uniform float time, alpha, lock, flare; varying vec2 vUv;
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p);
  float R = mix(.95, .62, lock);
  float ring = smoothstep(.016, 0., abs(r - R)) * (.55 + .45 * step(.18, abs(fract(atan(p.y, p.x) / 6.2832 * 8. + time * .05) - .5)));
  float ring2 = smoothstep(.008, 0., abs(r - R * 1.18)) * .45;
  float cross = (smoothstep(.006, 0., abs(p.x)) + smoothstep(.006, 0., abs(p.y))) * smoothstep(.1, .2, r) * (1. - smoothstep(.75, 1., r));
  vec2 q = mat2(.7071, -.7071, .7071, .7071) * p;
  float star = (.004 / (abs(q.x * q.y) + .004)) * (1. - smoothstep(0., .95, r)) * flare;
  float core = exp(-r * r * 90.) * (.4 + 1.6 * flare);
  float halo = exp(-r * r * 6.) * (.25 + .5 * flare);
  vec3 col = vec3(1., .08, .16) * (ring + ring2 + cross * .8) + vec3(.62, .2, 1.) * halo + vec3(1., .9, .9) * min(star, 2.) + vec3(1.) * core;
  float a = clamp(ring + ring2 + cross * .8 + halo + min(star, 1.5) + core, 0., 1.) * alpha;
  if (a < .004) discard; gl_FragColor = vec4(col * alpha, a); }`;

/* E · domo vermelho com miolo branco (fresnel: borda carmim forte, centro branco que esvazia). */
const F_DOME = `uniform float time, alpha, hot; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ float f = clamp(dot(normalize(vN), normalize(vV)), 0., 1.);
  float rim = pow(1. - f, 2.2), center = pow(f, 6.) * hot;
  float bands = .85 + .15 * sin(vUv.y * 40. - time * 9.);
  vec3 rimC = mix(vec3(.62, .18, 1.), vec3(1., .13, .04), smoothstep(.0, .5, hot)); // H: ao esfriar, a cúpula vermelha vira esfera violeta
  vec3 col = rimC * rim * 1.6 * bands + vec3(1., .82, .65) * center * 1.8;
  float a = clamp(rim * .9 + center, 0., 1.) * alpha; if (a < .004) discard; gl_FragColor = vec4(col * alpha, a); }`;

/* H · anel branco fino (uv radial do RingGeometry). */
const F_RING = `uniform float alpha; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ float e = 1. - abs(vUv.y * 2. - 1.); float a = pow(e, 1.6) * alpha; if (a < .004) discard;
  gl_FragColor = vec4(mix(vec3(.75, .82, 1.), vec3(1.), e) * a * 1.4, a); }`;

/* I · pilar de luz: núcleo branco onde encara a câmera, borda violeta-rosa, estrias que sobem. */
const F_PILLAR = `uniform float time, alpha; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ float f = clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.);
  float lane = vUv.x * 23., id = floor(lane), col1 = h(vec2(id, 1.));
  float line = pow(abs(sin((lane - id - .5) * 3.1416 + .0)), 1.) ; line = smoothstep(.97, 1., 1. - abs(fract(lane) - .5) * 2. * (1.2 + col1));
  float run = fract(vUv.y * (1.2 + col1) - time * (.9 + col1 * 1.4) + col1), streak = line * smoothstep(0., .25, run) * (1. - smoothstep(.45, .9, run));
  float nearK = mix(.5, 1., smoothstep(5., 16., length(vV))); // de perto não vira parede branca (herói legível)
  float core = pow(f, 6.) * nearK, mid = pow(f, 2.) * (1. - pow(f, 6.));
  float top = 1. - smoothstep(.7, 1., vUv.y), foot = smoothstep(0., .06, vUv.y);
  float edgeG = pow(1. - f, 1.5);
  vec3 col = vec3(1., .97, 1.) * core * 1.6 + vec3(.85, .45, 1.) * mid * .9 + vec3(.8, .25, 1.) * edgeG * .7 + vec3(1., .85, 1.) * streak * 1.6;
  float a = clamp(core * .95 + mid * .35 + edgeG * .18 + streak * .9, 0., 1.) * top * foot * alpha; if (a < .004) discard;
  gl_FragColor = vec4(col * a, a); }`;

export function createRupturaRef395(T, { root, ground, boltRib }) {
  const geos = [], mats = [], uTime = { value: 0 };
  const mat = (vs, fs, extra = {}, side = T.FrontSide) => { const m = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { time: uTime, alpha: { value: 0 }, ...extra }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side }); mats.push(m); return m; };
  const g = new T.Group(); g.name = 'VhazraelRupturaRef395'; root.add(g);

  const quad = new T.PlaneGeometry(2, 2); geos.push(quad);
  const reticle = new T.Mesh(quad, mat(V_BILL, F_RETICLE, { lock: { value: 0 }, flare: { value: 0 } })); reticle.renderOrder = 12; reticle.frustumCulled = false;
  const half = new T.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2); geos.push(half);
  const dome = new T.Mesh(half, mat(V_MESH, F_DOME, { hot: { value: 1 } }, T.DoubleSide)); dome.renderOrder = 9; dome.frustumCulled = false;
  const ringG = new T.RingGeometry(.94, 1, 96, 1); geos.push(ringG);
  const ringM = mat(V_MESH, F_RING, {}, T.DoubleSide);
  const rings = [0, 1, 2].map(() => { const m = new T.Mesh(ringG, ringM.clone()); mats.push(m.material); m.renderOrder = 10; m.frustumCulled = false; return m; });
  const colG = new T.CylinderGeometry(1, 1.25, 1, 40, 1, true); colG.translate(0, .5, 0); geos.push(colG);
  const pillar = new T.Mesh(colG, mat(V_MESH, F_PILLAR, {}, T.DoubleSide)); pillar.renderOrder = 11; pillar.frustumCulled = false;
  for (const o of [reticle, dome, pillar, ...rings]) { o.visible = false; g.add(o); }
  let stats = { reticle: 0, dome: 0, rings: 0, pillar: 0 };
  const TILT = [[.22, 0], [-.16, .9], [.08, 2.1]];

  function draw(s, low) {
    if (!s || s.cancel) return; const C = s.T || { raise: .55, charge: 1.5, cut: 1.95 };
    // C · mira: do meio da carga até o feixe tocar o chão
    const pre = s.phase === 'raise' || s.phase === 'charge' || s.phase === 'slash' || s.phase === 'wave';
    if (pre) {
      let ax = s.aimX, az = s.aimZ; if (s.phase === 'slash' || s.phase === 'wave' || ax === undefined) { ax = s.x + s.dx * s.len; az = s.z + s.dz * s.len; }
      const k = smooth((s.age - C.raise * .6) / .5); if (k > .01) {
        const lock = smooth((s.age - C.raise) / Math.max(.2, C.cut - C.raise - .15)), fl = smooth((s.age - (C.cut - .45)) / .4);
        reticle.visible = true; reticle.position.set(ax, ground(ax, az) + 1.3, az); reticle.scale.setScalar(4.2 - 1.2 * lock);
        const u = reticle.material.uniforms; u.alpha.value = k * (s.phase === 'wave' ? .8 : 1); u.lock.value = lock; u.flare.value = Math.max(fl, s.phase === 'wave' ? 1 : 0);
        stats.reticle = 1;
      }
    }
    if ((s.phase !== 'impact' && s.phase !== 'fade') || s.ix === undefined) return;
    const it = s.phase === 'impact' ? s.t : (C.impact ?? 1.6) + s.t, x = s.ix, z = s.iz, y = s.iy ?? ground(x, z), R = (C.second && C.second.r) || 4.8;
    // estrela final no instante do contato (a mira "explode" em luz)
    if (it < .35) { reticle.visible = true; reticle.position.set(x, y + 1.3, z); reticle.scale.setScalar(3 + it * 18); const u = reticle.material.uniforms; u.alpha.value = 1 - smooth(it / .35); u.lock.value = 1; u.flare.value = 1; stats.reticle = 1; }
    // E · domo
    const kd = smooth(it / .28) * (1 - smooth((it - .9) / .7));
    if (kd > .01) { dome.visible = true; dome.position.set(x, y, z); dome.scale.set(R * 1.25 * (.5 + .5 * smooth(it / .3)), R * .9 * (.4 + .6 * smooth(it / .35)), R * 1.25 * (.5 + .5 * smooth(it / .3))); const u = dome.material.uniforms; u.alpha.value = kd; u.hot.value = 1 - smooth((it - .2) / .6); stats.dome = 1; }
    // H · anéis finos inclinados
    rings.forEach((m, i) => { const t0 = .12 + i * .16, k = (it - t0) / 1.25; if (k <= 0 || k >= 1 || (low && i === 2)) return;
      const e = 1 - Math.pow(1 - k, 3); m.visible = true; m.position.set(x, y + 1.4 + i * .9, z); m.rotation.set(-Math.PI / 2 + TILT[i][0], 0, TILT[i][1]); m.scale.setScalar(R * (.6 + 3.4 * e));
      m.material.uniforms.alpha.value = (1 - smooth((k - .45) / .55)) * .95; stats.rings++; });
    // I · pilar de luz com raios
    const kp = smooth((it - .45) / .35) * (1 - smooth((it - 2.2) / .8));
    if (kp > .01) { pillar.visible = true; pillar.position.set(x, y, z); const r = 1.35 + .45 * kp; pillar.scale.set(r, 34 * smooth((it - .45) / .5), r); pillar.material.uniforms.alpha.value = kp; stats.pillar = 1;
      if (boltRib) for (let i = 0; i < (low ? 2 : 4); i++) { const a = i * 1.57 + s.id, y0 = y + 1 + i * 3, y1 = y0 + 9 + i * 2; boltRib(s.id * 31 + i + Math.floor(it * 12), x + Math.cos(a) * r, y0, z + Math.sin(a) * r, x + Math.cos(a + .6) * r * 1.2, y1, z + Math.sin(a + .6) * r * 1.2, .14, [.9, .75, 1], .9 * kp); } }
  }

  return {
    get stats() { return stats; },
    begin(time) { uTime.value = time; stats = { reticle: 0, dome: 0, rings: 0, pillar: 0 }; for (const o of [reticle, dome, pillar, ...rings]) o.visible = false; },
    draw,
    clear() { for (const o of [reticle, dome, pillar, ...rings]) o.visible = false; },
    dispose() { root.remove(g); for (const x of geos) x.dispose(); for (const m of mats) m.dispose(); }
  };
}
