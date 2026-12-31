/** Mod 524 — o Guardião rasga o chão e os demônios sobem pela fenda (antes inimigo novo aparecia do nada). */
const V = 'varying vec2 vUv; void main(){ vUv = uv; vec4 m = vec4(position, 1.);\n#ifdef USE_INSTANCING\n m = instanceMatrix * m;\n#endif\n gl_Position = projectionMatrix * modelViewMatrix * m; }';
const R = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}float fb(vec2 p){return rn(p)*.55+rn(p*2.1+7.)*.3+rn(p*4.3+3.)*.15;}';
const F_CHAO = `uniform float k, t, s; varying vec2 vUv; ${R}
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), b = .72 * k * (.82 + .3 * fb(vec2(a * 2. + s, s))); float racha = smoothstep(.09, .0, abs(fract(a * 1.75 + rn(vec2(r * 7., s)) * .5) - .5)) * smoothstep(1., .5, r / max(.01, k)) * step(b, r);
 float dentro = smoothstep(b, b - .05, r); float g = fb(vec2(a * 1.3 + r * 5. - t * 1.8, r * 6. - t)); vec3 c = mix(vec3(.004, 0., .012), vec3(.30, .03, .95), pow(g, 3.) * 1.6 * smoothstep(0., b, r)); float borda = smoothstep(.07, 0., abs(r - b));
 c = c * dentro + vec3(.72, .22, 1.) * borda * 1.3 + vec3(.5, .1, 1.) * racha; float al = clamp(dentro + borda + racha * .9, 0., 1.) * step(.01, k); if (al < .01) discard; gl_FragColor = vec4(c, al);
 #include <colorspace_fragment>
}`;
const F_LUZ = `uniform float k, t, s; varying vec2 vUv; ${R}
void main(){ float f = pow(fb(vec2(vUv.x * 14. + s, vUv.y * 1.6 - t * 2.4)), 3.) * 2.6 * pow(1. - vUv.y, 1.7) * k; if (f < .01) discard; gl_FragColor = vec4(vec3(.42, .08, 1.) * f, 1.);
 #include <colorspace_fragment>
}`;
export const SOBE = 1.05, DURA = 1.7;
export function createChamado(T, scene, { chao = () => 0, n = 5 } = {}) {
  const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), cg = new T.CylinderGeometry(.9, .72, 3.4, 28, 1, true).translate(0, 1.7, 0), pg = new T.DodecahedronGeometry(.1, 0), pm = new T.MeshStandardMaterial({ color: 0x2b2433, roughness: .95 });
  const F = Array.from({ length: n }, (_, i) => { const u = { k: { value: 0 }, t: { value: 0 }, s: { value: i * 3.7 } }, G = new T.Group(), c = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: V, fragmentShader: F_CHAO, uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), l = new T.Mesh(cg, new T.ShaderMaterial({ vertexShader: V, fragmentShader: F_LUZ, uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), p = new T.InstancedMesh(pg, pm, 14);
    c.scale.setScalar(3.6); c.position.y = .05; c.renderOrder = 3; l.renderOrder = 6; p.frustumCulled = false; G.add(c, l, p); G.visible = false; scene.add(G); return { G, u, p, t: -1, v: Array.from({ length: 14 }, (_, j) => [j / 14 * 6.283, 1.5 + Math.random() * 2, 3 + Math.random() * 3, .5 + Math.random()]) }; });
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), a = new T.Vector3(), s = new T.Vector3(); let i = 0;
  return {
    abre(x, z) { const f = F[i++ % n]; f.t = 0; f.G.visible = true; f.G.position.set(x, chao(x, z), z); },
    update(dt) { for (const f of F) { if (f.t < 0) continue; f.t += dt; const k = Math.min(1, f.t / .22), fim = Math.max(0, (f.t - DURA + .4) / .4); f.u.t.value += dt; f.u.k.value = (1 - (1 - k) ** 3) * (1 - fim * fim);
      f.v.forEach((w, j) => { const y = w[2] * f.t - 7 * f.t * f.t; q.setFromEuler(e.set(f.t * 7 + j, f.t * 5, 0)); p0(a, w, f.t, y); f.p.setMatrixAt(j, m.compose(a, q, s.setScalar(y < 0 ? 0 : w[3]))); }); f.p.instanceMatrix.needsUpdate = true; if (f.t > DURA) { f.t = -1; f.G.visible = false; } } },
    clear() { for (const f of F) { f.t = -1; f.G.visible = false; } }
  };
}
const p0 = (a, w, t, y) => a.set(Math.cos(w[0]) * (.7 + w[1] * t), y, Math.sin(w[0]) * (.7 + w[1] * t));
/** Quanto o corpo ainda está abaixo do chão, `t` segundos depois de a fenda abrir. */
export const enterrado = (t, altura = 2) => altura * Math.max(0, 1 - Math.max(0, t - .2) / (SOBE - .2)) ** 1.6;
