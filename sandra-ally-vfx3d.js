/**
 * Mod 396 — poderes da Pessoa Misteriosa (Sandra) no Ato I: identidade própria, energia VERMELHA com núcleo branco.
 *  · Corte Carmesim  — o chute em avanço deixa uma meia-lua vermelha nítida (miolo branco na borda de ataque);
 *  · Selo Escarlate  — um selo de runas se fecha sob o alvo e uma lança de luz desce do céu (núcleo branco, borda carmim);
 *  · Ilusão Rubra    — uma cópia vermelha translúcida dela fica no lugar e some em fatias (o golpe sai dos dois lados).
 * Nada de fumaça: tudo aditivo, de borda definida, com pools fixos (sem alocação por quadro) e sem luz dinâmica.
 */
export const SANDRA_VFX_BUILD = '396-sandra-poderes';

const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

/* meia-lua: uv.x ao longo do arco (0→1), uv.y do raio interno (0) ao externo (1). A frente do arco é mais quente. */
const F_ARC = `uniform float k, alpha; varying vec2 vUv;
void main(){ float along = vUv.x, r = vUv.y;
  float head = smoothstep(k - .55, k, along) * (1. - smoothstep(k, k + .04, along));
  float edge = pow(1. - abs(r * 2. - 1.), 2.2);
  float core = smoothstep(.55, .9, 1. - abs(r - .35) * 3.) * head;
  vec3 col = vec3(1., .08, .12) * edge * head * 1.6 + vec3(1., .92, .9) * core * 1.8;
  float a = clamp(edge * head * .9 + core, 0., 1.) * alpha; if (a < .004) discard; gl_FragColor = vec4(col * a, a); }`;

/* selo: anéis concêntricos + 8 runas em cunha que giram; lock 0→1 fecha o círculo. */
const F_SIGIL = `uniform float time, lock, alpha; varying vec2 vUv;
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x);
  float ring = smoothstep(.035, 0., abs(r - .92)) + smoothstep(.025, 0., abs(r - .7)) * .8 + smoothstep(.02, 0., abs(r - .36)) * .6;
  float sweep = step(fract((a / 6.2832) + .5), lock);
  float rune = smoothstep(.03, 0., abs(fract((a + time * .8) / .7854) - .5) * .7854 * r - .02) * step(.72, r) * step(r, .9);
  float star = smoothstep(.05, 0., abs(sin(a * 4. + time)) * r) * step(r, .68) * .6;
  float core = exp(-r * r * 30.) * lock;
  float m = (ring + rune * .8 + star) * sweep;
  vec3 col = vec3(1., .1, .14) * m * 1.4 + vec3(1., .9, .9) * core * 1.2;
  float al = clamp(m + core, 0., 1.) * alpha; if (al < .004) discard; gl_FragColor = vec4(col * al, al); }`;

/* lança: cilindro aberto; miolo branco estreito e borda carmim; uv.y sobe. */
const F_LANCE = `uniform float alpha; varying vec2 vUv;
void main(){ float x = abs(fract(vUv.x * 2.) - .5) * 2.;
  float core = pow(1. - x, 6.), rim = pow(1. - x, 1.6);
  float fade = smoothstep(0., .08, vUv.y) * (1. - smoothstep(.6, 1., vUv.y));
  vec3 col = vec3(1., .95, .95) * core * 2. + vec3(1., .08, .14) * rim * .9;
  float a = clamp(core + rim * .45, 0., 1.) * fade * alpha; if (a < .004) discard; gl_FragColor = vec4(col * a, a); }`;

/* ilusão: fresnel vermelho com faixas que se apagam de baixo para cima. */
// a cópia é um SkinnedMesh: o vertex shader precisa do skinning para manter a pose congelada (senão volta à pose de bind)
const V_GHOST = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 m = modelViewMatrix * vec4(transformed, 1.); vN = normalize(normalMatrix * objectNormal); vV = -m.xyz;
  vY = (modelMatrix * vec4(transformed, 1.)).y; gl_Position = projectionMatrix * m; }`;
const F_GHOST = `uniform float alpha, cut, base; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ float f = 1. - clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.);
  float h = vY - base; if (h < cut) discard;
  float band = .75 + .25 * step(.5, fract(h * 9.));
  vec3 col = vec3(1., .12, .16) * (.25 + pow(f, 1.5) * 1.6) * band + vec3(1., .85, .85) * pow(f, 5.) * .8;
  float a = (.18 + pow(f, 1.5) * .8) * alpha; gl_FragColor = vec4(col * a, a); }`;

export function createSandraVFX(T, scene, { cloneSkinned } = {}) {
  const geos = [], mats = [];
  const mk = (fs, u, side = T.DoubleSide, vs = V) => { const m = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { alpha: { value: 0 }, ...u }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side }); mats.push(m); return m; };
  const root = new T.Group(); root.name = 'SandraPoderes396'; scene.add(root);

  // arco: RingGeometry tem uv cartesiano; refazemos o uv para (ao longo do arco, raio)
  const arcG = new T.RingGeometry(.9, 1.6, 48, 1, -1.25, 2.5), uv = arcG.attributes.uv, pos = arcG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), a = Math.atan2(y, x), r = Math.hypot(x, y); uv.setXY(i, (a + 1.25) / 2.5, (r - .9) / .7); }
  arcG.rotateX(-Math.PI / 2); geos.push(arcG);
  const arcs = [0, 1, 2].map(() => { const m = new T.Mesh(arcG, mk(F_ARC, { k: { value: 0 } })); m.visible = false; m.frustumCulled = false; m.renderOrder = 9; root.add(m); return { m, t: -1 }; });

  const quad = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); geos.push(quad);
  const uTime = { value: 0 };
  const sigil = new T.Mesh(quad, mk(F_SIGIL, { time: uTime, lock: { value: 0 } })); sigil.visible = false; sigil.renderOrder = 8; root.add(sigil);
  const lanceG = new T.CylinderGeometry(.35, .5, 1, 24, 1, true); lanceG.translate(0, .5, 0); geos.push(lanceG);
  const lance = new T.Mesh(lanceG, mk(F_LANCE, {})); lance.visible = false; lance.frustumCulled = false; lance.renderOrder = 10; root.add(lance);
  const flash = new T.Mesh(quad, mk(F_SIGIL, { time: uTime, lock: { value: 1 } })); flash.visible = false; flash.renderOrder = 9; root.add(flash);
  let seal = null; // {x,y,z,t,onHit,hit}

  const ghostMat = mk(F_GHOST, { cut: { value: -1 }, base: { value: 0 } }, T.FrontSide, V_GHOST); ghostMat.depthWrite = false;
  let ghost = null; // {obj,t}

  return {
    stats() { return { arcs: arcs.filter(a => a.t >= 0).length, seal: !!seal, ghost: !!ghost }; },
    /** Corte Carmesim: meia-lua horizontal à frente de quem chuta (yaw do corpo), na altura do quadril. */
    crescent(x, y, z, yaw, scale = 1) {
      const a = arcs.find(q => q.t < 0) || arcs[0]; a.t = 0; a.m.visible = true; a.m.position.set(x, y + .95, z);
      a.m.rotation.set(0, yaw - Math.PI / 2, (Math.random() - .5) * .5); a.m.scale.setScalar(scale);
    },
    /** Selo Escarlate: fecha em .55 s sob o alvo; a lança cai e chama onHit uma vez. */
    seal(x, y, z, onHit) { seal = { x, y, z, t: 0, onHit, hit: false }; },
    /** Ilusão Rubra: congela a pose atual de `source` numa cópia vermelha que se desfaz em .7 s. */
    afterimage(source) {
      if (!cloneSkinned || !source) return; this.clearGhost();
      const obj = cloneSkinned(source); obj.traverse(o => { if (o.isMesh) { o.material = ghostMat; o.castShadow = false; o.frustumCulled = false; } });
      source.updateWorldMatrix(true, true); source.matrixWorld.decompose(obj.position, obj.quaternion, obj.scale); obj.matrixAutoUpdate = true;
      root.add(obj); ghost = { obj, t: 0, base: obj.position.y };
    },
    clearGhost() { if (ghost) { root.remove(ghost.obj); ghost.obj.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose?.(); }); ghost = null; } },
    update(dt) {
      uTime.value += dt;
      for (const a of arcs) { if (a.t < 0) continue; a.t += dt; const u = a.t / .38, U = a.m.material.uniforms; U.k.value = 1.1 * smooth(u * 1.4); U.alpha.value = 1 - smooth((u - .55) / .45); a.m.scale.multiplyScalar(1 + dt * .9); if (u >= 1) { a.t = -1; a.m.visible = false; } }
      if (seal) {
        const s = seal; s.t += dt; const lock = smooth(s.t / .55), fall = smooth((s.t - .55) / .12), out = 1 - smooth((s.t - .85) / .35);
        sigil.visible = true; sigil.position.set(s.x, s.y + .05, s.z); sigil.scale.setScalar(3.2); sigil.material.uniforms.lock.value = lock; sigil.material.uniforms.alpha.value = Math.min(1, s.t * 4) * out;
        lance.visible = s.t > .5 && out > .01; lance.position.set(s.x, s.y, s.z); lance.scale.set(1 + .4 * (1 - fall), 14 * fall + .01, 1 + .4 * (1 - fall)); lance.material.uniforms.alpha.value = out;
        flash.visible = s.t > .66 && out > .01; flash.position.set(s.x, s.y + .08, s.z); flash.scale.setScalar(2 + 5 * smooth((s.t - .66) / .3)); flash.material.uniforms.alpha.value = out * (1 - smooth((s.t - .66) / .5));
        if (!s.hit && s.t >= .67) { s.hit = true; try { s.onHit && s.onHit(); } catch (e) { console.warn(e); } }
        if (s.t > 1.2) { seal = null; sigil.visible = lance.visible = flash.visible = false; }
      }
      if (ghost) { ghost.t += dt; const u = ghost.t / .7; ghostMat.uniforms.alpha.value = 1 - smooth((u - .6) / .4); ghostMat.uniforms.base.value = ghost.base; ghostMat.uniforms.cut.value = -.2 + 2.2 * smooth((u - .25) / .75); if (u >= 1) this.clearGhost(); }
    },
    clear() { for (const a of arcs) { a.t = -1; a.m.visible = false; } seal = null; sigil.visible = lance.visible = flash.visible = false; this.clearGhost(); },
    dispose() { this.clear(); scene.remove(root); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); }
  };
}
