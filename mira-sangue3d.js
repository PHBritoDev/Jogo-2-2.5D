/**
 * Mod 524 — as duas espadas e os poderes de sangue da Mira.
 * O sangue é um líquido de verdade: escuro no meio, vivo na borda e com brilho molhado; ele espirra, cai e mancha o chão.
 *  · Lâminas de Sangue  — dois cortes cruzados saem das espadas e atravessam quem estiver na linha;
 *  · Espinhos de Sangue — cristais furam o chão em anéis, do centro para fora, e se desfazem em gotas;
 *  · Correntes de Sangue — elos saem das mãos, prendem os demônios e trazem todos para perto;
 *  · Lua de Sangue      — a lua vermelha abre atrás dela, asas de sangue, chuva de lâminas e a queda com a coroa.
 * Tudo em peças fixas e reaproveitadas; nada é criado no meio da luta.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const V = `varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec2 vUv;
void main(){ vUv = uv; vL = position; vec4 m = vec4(position, 1.); vec3 n = normal;
#ifdef USE_INSTANCING
 m = instanceMatrix * m; n = mat3(instanceMatrix) * n;
#endif
 vN = normalize(normalMatrix * n); m = modelViewMatrix * m; vP = -m.xyz; gl_Position = projectionMatrix * m; }`;
const RUIDO = `float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
float fb(vec2 p){ return rn(p) * .55 + rn(p * 2.1 + 7.) * .3 + rn(p * 4.3 + 3.) * .15; }`;
/* sangue líquido: três faixas de luz e um ponto de brilho; `calor` acende por dentro */
const F_SANGUE = `uniform float calor, tempo, some; varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec2 vUv; ${RUIDO}
void main(){ if (some > 0. && fb(vL.xy * 7. + vL.z * 5.) < some) discard;
 vec3 n = normalize(vN), v = normalize(vP); if (dot(n, v) < 0.) n = -n; float f = 1. - max(0., dot(n, v)); vec3 l = normalize(vec3(.35, .8, .5));
 float d = smoothstep(-.1, .75, dot(n, l)); float e = pow(max(0., dot(reflect(-l, n), v)), 42.);
 float veio = smoothstep(.55, .75, fb(vL.xy * 5. + vec2(0., -tempo * .9)));
 vec3 c = mix(vec3(.045, 0., .006), vec3(.34, .006, .016), d) + vec3(.95, .035, .03) * pow(f, 2.4) * .85 + vec3(1., .10, .06) * veio * calor * .55 + vec3(1., .72, .66) * e * .9;
 float esc = mix(.42, 1., smoothstep(-.1, 1., vL.y + fb(vL.xz * 6.) * .4)); // perto do chão o sangue é mais fundo e escuro
 gl_FragColor = vec4(pow(c * esc, vec3(1.22, 1.5, 1.5)) * .72, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* mancha e poça: borda irregular, meio brilhante, seca e some */
const F_MANCHA = `uniform float some, tempo; varying vec2 vUv; varying vec3 vL; ${RUIDO}
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), b = .62 + .3 * fb(vec2(a * 1.6 + 9., 2.)) + .1 * rn(vec2(a * 7., 5.)); float k = smoothstep(b, b - .07, r); if (k < .02) discard;
 float br = smoothstep(.62, .7, fb(p * 3.2 + tempo * .15)); vec3 c = mix(vec3(.09, .001, .006), vec3(.42, .01, .018), smoothstep(b - .3, b, r)) + vec3(.5, .06, .05) * br * .16 * (1. - some); c *= .55;
 gl_FragColor = vec4(c, k * .92 * (1. - some));
 #include <colorspace_fragment>
}`;
/* lua: disco com crateras, coroa que pulsa e halo largo */
const F_LUA = `uniform float k, tempo; varying vec2 vUv; ${RUIDO}
void main(){ vec2 p = (vUv * 2. - 1.) * 1.7; float r = length(p), a = atan(p.y, p.x), R = .82 * k; float disco = smoothstep(R, R - .018, r); vec2 q = p / max(.05, k);
 float cr = fb(q * 3.1 + 4.) * .62 + fb(q * 8.) * .28; float esf = sqrt(max(0., 1. - r * r / max(.001, R * R)));
 vec3 lua = mix(vec3(.16, .001, .008), vec3(.98, .06, .035), smoothstep(.22, .72, cr)) * (.35 + .75 * esf) + vec3(1., .30, .16) * pow(1. - esf, 5.) * .9;
 float raio = fb(vec2(a * 3., r * 2. - tempo * .7)); float coroa = exp(-max(0., r - R) * 5.2) * (.5 + .8 * raio); float halo = exp(-max(0., r - R) * 2.) * .28;
 float fora = 1. - disco; vec3 c = lua * disco + vec3(1., .06, .035) * (coroa + halo) * fora; float al = clamp(disco + (coroa + halo) * fora, 0., 1.) * smoothstep(1.7, 1.3, r) * smoothstep(0., .25, k);
 if (al < .005) discard; gl_FragColor = vec4(c / max(al, .2) * min(1., al * 1.2), al);
 #include <colorspace_fragment>
}`;
/* onda no chão: crista líquida fina com espuma escura atrás */
const F_ONDA = `uniform float k; varying vec2 vUv; ${RUIDO}
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), b = .9 * k + .05 * rn(vec2(a * 5., 1.)) * k; float c1 = smoothstep(.035, 0., abs(r - b)); float c2 = smoothstep(b - .3 * k, b, r) * step(r, b) * smoothstep(.35, .65, fb(vec2(a * 9., r * 6.)));
 float al = (c1 + c2 * .7) * (1. - smoothstep(.55, 1., k)); if (al < .01) discard; gl_FragColor = vec4(mix(vec3(.30, .003, .012), vec3(1., .16, .10), c1), al);
 #include <colorspace_fragment>
}`;
/* cópia vermelha que fica para trás na investida e na esquiva (malha com esqueleto) */
const V_COPIA = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vN; varying vec3 vP; varying float vY;
void main(){
 #include <skinbase_vertex>
 #include <begin_vertex>
 #include <beginnormal_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 vec4 m = modelViewMatrix * vec4(transformed, 1.); vN = normalize(normalMatrix * objectNormal); vP = -m.xyz; vY = (modelMatrix * vec4(transformed, 1.)).y; gl_Position = projectionMatrix * m; }`;
const F_COPIA = `uniform float k, base; varying vec3 vN; varying vec3 vP; varying float vY; ${RUIDO}
void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vP))), h = (vY - base) * .55; if (fb(vec2(h * 6., vP.x * 5.)) < k * 1.15 - .1) discard; vec3 c = vec3(.22, .002, .01) + vec3(1., .07, .05) * pow(f, 1.6);
 gl_FragColor = vec4(c, (.25 + f * .7) * (1. - k * .6));
 #include <colorspace_fragment>
}`;

export function createMiraSangue(T, scene, { chao = () => 0, cloneSkinned, slash = null, leve = () => false } = {}) {
  const raiz = new T.Group(); raiz.name = 'mira-sangue'; scene.add(raiz); const geos = [], mats = [], tempo = { value: 0 };
  const G = g => { geos.push(g); return g; };
  const M = (fs, u = {}, o = {}) => { const m = new T.ShaderMaterial({ vertexShader: V, fragmentShader: fs, uniforms: { tempo, some: { value: 0 }, calor: { value: .4 }, ...u }, side: T.DoubleSide, ...o }); mats.push(m); return m; };
  const _m = new T.Matrix4(), _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), NADA = new T.Matrix4().makeScale(0, 0, 0);
  const lote = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setMatrixAt(i, NADA); o.visible = false; raiz.add(o); return o; };
  const sujo = o => { o.instanceMatrix.needsUpdate = true; };

  /* ---- gotas (esticam na direção em que voam) e manchas ---- */
  const gotaG = G(new T.SphereGeometry(1, 8, 6)); { const p = gotaG.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 0) { const k = 1 - Math.pow(-z, 1.4) * .9; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, z * 1.9); } } gotaG.computeVertexNormals(); }
  const gotaM = M(F_SANGUE, { calor: { value: .1 } }), NG = 220, gotas = lote(gotaG, gotaM, NG), vg = Array.from({ length: NG }, () => ({ t: 0, p: new T.Vector3(), v: new T.Vector3(), r: 0, y: 0, m: false })); let ig = 0;
  const manchaG = G(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), manchas = Array.from({ length: 26 }, () => { const o = new T.Mesh(manchaG, M(F_MANCHA, {}, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); o.visible = false; o.renderOrder = 3; raiz.add(o); return { o, t: -1, dur: 1, r: 1 }; }); let im = 0;
  function mancha(x, z, r, dur = 5) { const q = manchas[im++ % manchas.length]; q.t = 0; q.dur = dur; q.r = r; q.o.visible = true; q.o.position.set(x, chao(x, z) + .03 + (im % 7) * .002, z); q.o.rotation.y = Math.random() * 6.3; q.o.scale.setScalar(r * .3); }
  function gota(x, y, z, vx, vy, vz, r, suja = false) { const g = vg[ig++ % NG]; g.t = 1; g.p.set(x, y, z); g.v.set(vx, vy, vz); g.r = r; g.m = suja; g.y = chao(x, z); }
  function espirra(p, dir, n, f = 5, r = .055) { if (leve()) n = Math.ceil(n * .5); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = Math.random(); gota(p.x, p.y, p.z, dir.x * f * (.4 + k) + Math.cos(a) * f * .5, dir.y * f * .6 + 1.4 + Math.random() * f * .55, dir.z * f * (.4 + k) + Math.sin(a) * f * .5, r * (.4 + Math.random()), i % 6 === 0); } }

  /* ---- Lâminas: duas meias-luas maciças de sangue, com fio aceso ---- */
  const fio = new T.Shape(); { const n = 22, fo = [], de = []; for (let i = 0; i <= n; i++) { const a = -1.25 + 2.5 * i / n, w = Math.pow(Math.cos(a / 1.25 * Math.PI / 2), .7); fo.push([Math.sin(a) * 1.9, Math.cos(a) * 1.9]); de.push([Math.sin(a) * (1.9 - .62 * w), Math.cos(a) * (1.9 - .5 * w) - .12 * w * Math.abs(Math.sin(a * 9))]); } fio.moveTo(...fo[0]); for (const p of fo.slice(1)) fio.lineTo(...p); for (const p of de.reverse()) fio.lineTo(...p); }
  const lamG = G(new T.ExtrudeGeometry(fio, { depth: .03, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 2, steps: 1, curveSegments: 6 }).translate(0, -1.4, -.015).rotateX(Math.PI / 2)), lamM = M(F_SANGUE, { calor: { value: 1 } }), lams = lote(lamG, lamM, 2); let corte = null;

  /* ---- Espinhos: cristais de seis faces, tortos ---- */
  const espG = G(new T.ConeGeometry(.2, 1, 6, 5).translate(0, .5, 0)); { const p = espG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + y * y * .16 + Math.sin(y * 9) * .014); } } const espF = G(espG.toNonIndexed()); espF.computeVertexNormals();
  const espM = M(F_SANGUE, { calor: { value: .8 } }), NE = 46, esps = lote(espF, espM, NE), ve = []; let bosque = null;

  /* ---- Correntes: elos alternados e uma garra na ponta ---- */
  const eloG = G(new T.TorusGeometry(.075, .024, 6, 12).scale(1, 1.55, 1)), NC = 4, NL = 44, elos = lote(eloG, M(F_SANGUE, { calor: { value: .7 } }), NC * NL), garraG = G(new T.ConeGeometry(.09, .5, 5).rotateX(Math.PI / 2)), garras = lote(garraG, elos.material, NC * 3); let preso = null;

  /* ---- Lua, asas, chuva e coroa ---- */
  const lua = new T.Mesh(G(new T.PlaneGeometry(1, 1)), M(F_LUA, { k: { value: 0 } }, { transparent: true, depthWrite: false })); lua.visible = false; lua.frustumCulled = false; lua.renderOrder = 4; raiz.add(lua);
  const pena = new T.Shape(); pena.moveTo(0, 0); pena.quadraticCurveTo(.17, .5, .05, 1.25); pena.lineTo(.02, 1.55); pena.quadraticCurveTo(-.03, 1.1, -.1, .85); pena.lineTo(-.05, .8); pena.quadraticCurveTo(-.13, .4, 0, 0);
  const penaG = G(new T.ExtrudeGeometry(pena, { depth: .01, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 1, curveSegments: 5 })), asas = lote(penaG, M(F_SANGUE, { calor: { value: .9 } }), 22);
  const chuvaG = G(new T.OctahedronGeometry(1, 0).scale(.1, 1.1, .035)), NR = 20, chuva = lote(chuvaG, M(F_SANGUE, { calor: { value: 1 } }), NR), vr = Array.from({ length: NR }, () => ({ t: 0, x: 0, y: 0, z: 0, a: 0, b: 0 })); let ir = 0;
  const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new T.Vector2(.72 + k * k * .5 + (k > .8 ? (k - .8) * .35 : 0), k)); } const coroaG = G(new T.LatheGeometry(pts, leve() ? 72 : 156)); { const p = coroaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), o = Math.abs(Math.sin(a * 6 + Math.sin(a * 3) * .6)), d = .42 + .16 * o + .42 * o ** 5 * (.7 + .3 * Math.sin(a * 5 + 1)), q = 1 + Math.sin(a * 14 + y * 5) * .02 * y; p.setXYZ(i, x * q, y * d, z * q); } coroaG.computeVertexNormals(); }
  const coroa = new T.Mesh(coroaG, M(F_SANGUE, { calor: { value: .6 } })); coroa.visible = false; raiz.add(coroa); let cor = null;
  const ondas = [0, 1, 2].map(() => { const o = new T.Mesh(manchaG, M(F_ONDA, { k: { value: 0 } }, { transparent: true, depthWrite: false })); o.visible = false; o.renderOrder = 5; raiz.add(o); return { o, t: -1, r: 1, dur: .5 }; }); let io = 0;
  function onda(x, z, r, dur = .5) { const q = ondas[io++ % 3]; q.t = 0; q.r = r; q.dur = dur; q.o.visible = true; q.o.position.set(x, chao(x, z) + .07, z); q.o.scale.setScalar(r * 2); }
  let ceu = null;

  /* ---- cópia ---- */
  const copias = [0, 1].map(() => { const m = new T.ShaderMaterial({ vertexShader: V_COPIA, fragmentShader: F_COPIA, uniforms: { k: { value: 0 }, base: { value: 0 } }, transparent: true, depthWrite: false }); mats.push(m); return { m, o: null, t: 0 }; }); let ic = 0;
  const tiraCopia = c => { if (!c.o) return; raiz.remove(c.o); c.o.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); c.o = null; };

  /* ---- espadas: nascem do sangue na mão e se desfazem nele ---- */
  function arma(modelo, molde) {
    modelo.updateMatrixWorld(true); const osso = n => { let r = null; modelo.traverse(o => { if (!r && o.isBone && o.name === n) r = o; }); return r; }, lados = [];
    for (const lado of ['Right', 'Left']) { const h = osso(lado + 'Hand'), m = osso(lado + 'HandMiddle4'); if (!h || !m) continue;
      // a pose de repouso do esqueleto (não a do quadro atual) diz para onde a palma aponta
      let pele = null; modelo.traverse(o => { if (!pele && o.isSkinnedMesh) pele = o; }); const inv = b => pele.skeleton.boneInverses[pele.skeleton.bones.indexOf(b)], R = inv(h).clone().invert(), a = new T.Vector3().setFromMatrixPosition(R), im4 = inv(m), b = im4 ? new T.Vector3().setFromMatrixPosition(im4.clone().invert()) : m.position.clone().applyMatrix4(R), f = b.sub(a);
      const x = f.clone().normalize(), y = new T.Vector3(0, 0, 1).addScaledVector(x, -x.z).normalize(), z = x.clone().cross(y), g = new T.Group(), e = molde.clone(); e.position.y = .15; g.add(e); const E = new T.Matrix4().makeBasis(x, y, z).setPosition(a.clone().addScaledVector(f, .55)); E.premultiply(R.clone().invert()); E.decompose(g.position, g.quaternion, g.scale); const s = g.scale.x * .66; g.scale.setScalar(s); h.add(g);
      e.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } }); const ponta = new T.Object3D(), base = new T.Object3D(); ponta.position.set(0, 1.38, 0); base.position.set(0, .4, 0); g.add(ponta, base); lados.push({ lado, g, s, ponta, base, mao: h }); }
    return { modelo, lados, k: 0, quer: 1 };
  }
  const E = {
    raiz, arma, espirra, mancha,
    /** Rastro da ponta das espadas enquanto o corte passa. */
    rastro(A, chave, forte) { if (!slash) return; for (const l of A.lados) { l.ponta.getWorldPosition(_a); l.base.getWorldPosition(_b); slash.sample('mira:' + chave + l.lado, _b, _a, { style: forte ? 'miraF' : 'mira', gain: forte ? 1.1 : .9, extend: forte ? .55 : .3, inner: 0 }); if (Math.random() < .3) gota(_a.x, _a.y, _a.z, (Math.random() - .5) * 2, Math.random(), (Math.random() - .5) * 2, .035); } },
    pontas(A) { return A.lados.map(l => l.ponta.getWorldPosition(new T.Vector3())); },
    copia(fonte) { if (!cloneSkinned || !fonte) return; const c = copias[ic++ % 2]; tiraCopia(c); const o = cloneSkinned(fonte); const fora = []; o.traverse(q => { if (q.isSkinnedMesh) { q.material = c.m; q.castShadow = false; q.frustumCulled = false; q.onBeforeRender = () => {}; } else if (q.isMesh) fora.push(q); }); for (const q of fora) q.visible = false; fonte.updateWorldMatrix(true, true); fonte.matrixWorld.decompose(o.position, o.quaternion, o.scale); raiz.add(o); c.o = o; c.t = 0; c.m.uniforms.base.value = o.position.y; },
    laminas(x, y, z, yaw, vel, alcance) { corte = { x, y, z, yaw, vel, fim: alcance / vel, t: 0, pinga: 0 }; lams.visible = true; onda(x, z, 1.6, .3); },
    espinhos(x, z, raio) { ve.length = 0; const N = leve() ? 26 : NE; let i = 0; for (const [r, n] of [[0, 1], [1.1, 6], [2.3, 10], [3.6, 13], [4.8, 16]]) for (let j = 0; j < n && i < N; j++, i++) { const a = j / n * 6.283 + r * 1.7 + (Math.random() - .5) * .3, q = r * raio / 5.2 + (Math.random() - .5) * .4, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; ve.push({ x: px, z: pz, y: chao(px, pz), t: -r / 15, h: (r ? 1.25 + Math.random() * 1.1 : 3.3) * (1 - r * .055), g: .8 + Math.random() * .7, a, i: .16 + r * .085, ok: false }); }
      bosque = { t: 0 }; esps.visible = true; onda(x, z, raio * 1.1, .45); mancha(x, z, raio * .95, 5.5); },
    /** `maos` e `alvos` são funções que dizem onde cada ponta está agora. */
    correntes(maos, alvos, dur) { preso = { maos, alvos, t: 0, dur }; elos.visible = garras.visible = true; },
    soltaCorrentes() { if (preso) preso.t = Math.max(preso.t, preso.dur); },
    lua(corpo) { ceu = { t: 0, corpo, fim: Infinity }; lua.visible = asas.visible = chuva.visible = true; for (const r of vr) r.t = 0; },
    laminaDaLua(x, z) { const r = vr[ir++ % NR]; r.t = 1e-4; r.ok = false; r.x = x + (Math.random() - .5) * 1.1; r.z = z + (Math.random() - .5) * 1.1; r.y = chao(r.x, r.z); r.a = (Math.random() - .5) * .5; r.b = (Math.random() - .5) * .5; },
    luaFim(x, z, raio) { if (ceu) ceu.fim = ceu.t; cor = { x, z, y: chao(x, z), t: 0, r: raio }; coroa.visible = true; onda(x, z, raio * 1.35, .75); onda(x, z, raio * .8, .5); mancha(x, z, raio * .9, 6.5); const n = leve() ? 34 : 80; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = 5 + Math.random() * 6; gota(x + Math.cos(a) * 1.2, cor.y + .4, z + Math.sin(a) * 1.2, Math.cos(a) * v, 6 + Math.random() * 6, Math.sin(a) * v, .06 + Math.random() * .1, i % 9 === 0); } },
    luz() { return ceu ? suave(ceu.t / .8) * (1 - suave((ceu.t - ceu.fim - .4) / 1.1)) : 0; },
    estado() { return { gotas: vg.filter(g => g.t > 0).length, manchas: manchas.filter(q => q.t >= 0).length, laminas: !!corte, espinhos: !!bosque, correntes: !!preso, lua: !!ceu, copias: copias.filter(c => c.o).length }; },
    update(dt, camera, A) {
      tempo.value += dt;
      if (A) { A.k += Math.max(-dt * 2.2, Math.min(dt * 2.6, A.quer - A.k)); const k = suave(A.k); for (const l of A.lados) { l.g.visible = k > .01; l.g.scale.setScalar(l.s * (.35 + .65 * k)); l.g.children[0].scale.set(1, .15 + .85 * k, 1); if (A.k > .02 && A.k < .98 && Math.random() < dt * 40) { l.base.getWorldPosition(_a); gota(_a.x, _a.y, _a.z, (Math.random() - .5) * 1.6, 1 + Math.random(), (Math.random() - .5) * 1.6, .05); } } }
      let vivo = false; for (let i = 0; i < NG; i++) { const g = vg[i]; if (g.t <= 0) { if (g.t > -1) { g.t = -1; gotas.setMatrixAt(i, NADA); vivo = true; } continue; } vivo = true; g.v.y -= 15 * dt; g.p.addScaledVector(g.v, dt); g.t -= dt * .55; if (g.p.y < g.y + .03) { g.t = 0; gotas.setMatrixAt(i, NADA); if (g.m) mancha(g.p.x, g.p.z, .3 + g.r * 5, 3.5); continue; } const v = g.v.length(); _q.setFromUnitVectors(Z, _a.copy(g.v).multiplyScalar(1 / (v || 1))); gotas.setMatrixAt(i, _m.compose(g.p, _q, _s.set(g.r, g.r, g.r * (1 + Math.min(2.4, v * .16))))); } gotas.visible = vivo; if (vivo) sujo(gotas);
      for (const q of manchas) if (q.t >= 0) { q.t += dt; const k = q.t / q.dur; q.o.scale.setScalar(q.r * 2 * (.35 + .65 * (1 - (1 - Math.min(1, q.t * 3.2)) ** 3))); q.o.material.uniforms.some.value = suave((k - .55) / .45); if (k >= 1) { q.t = -1; q.o.visible = false; } }
      for (const q of ondas) if (q.t >= 0) { q.t += dt; const k = q.t / q.dur; q.o.material.uniforms.k.value = 1 - (1 - Math.min(1, k)) ** 2; if (k >= 1) { q.t = -1; q.o.visible = false; } }
      if (corte) { const c = corte; c.t += dt; const l = c.t * c.vel, ux = Math.sin(c.yaw), uz = Math.cos(c.yaw), k = Math.min(1, c.t / .1), some = suave((c.t / c.fim - .7) / .3), x = c.x + ux * l, z = c.z + uz * l, y = chao(x, z) + 1.05; lamM.uniforms.some.value = some * .95;
        for (let i = 0; i < 2; i++) { _q.setFromAxisAngle(Y, c.yaw); _q.multiply(new T.Quaternion().setFromAxisAngle(Z, (i ? -1 : 1) * .72)); lams.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s.set(.35 + .75 * k, 1, .5 + .6 * k))); } sujo(lams);
        c.pinga += dt * (leve() ? 30 : 80); while (c.pinga > 1) { c.pinga--; const w = (Math.random() - .5) * 2.6; gota(x + uz * w, y + (Math.random() - .5) * 1.4, z - ux * w, -ux * 2, .5 + Math.random() * 2, -uz * 2, .045, Math.random() < .12); }
        if (c.t >= c.fim) { corte = null; lams.visible = false; } }
      if (bosque) { bosque.t += dt; const some = suave((bosque.t - 1.5) / .5); espM.uniforms.some.value = some * .95; ve.forEach((e, i) => { e.t += dt; const k = e.t <= 0 ? 0 : e.t < .13 ? 1.18 * suave(e.t / .13) : 1 + .18 * Math.exp(-(e.t - .13) * 12); if (e.t > 0 && !e.ok) { e.ok = true; for (let j = 0; j < 3; j++) gota(e.x, e.y + .2, e.z, Math.cos(e.a) * 2 + Math.random() - .5, 4 + Math.random() * 4, Math.sin(e.a) * 2 + Math.random() - .5, .06); } _q.setFromAxisAngle(_a.set(Math.sin(e.a), 0, -Math.cos(e.a)), -e.i); _q.multiply(new T.Quaternion().setFromAxisAngle(Y, e.a * 3)); esps.setMatrixAt(i, _m.compose(_p.set(e.x, e.y - .12, e.z), _q, _s.set(e.g, e.h * k + .001, e.g))); }); for (let i = ve.length; i < NE; i++) esps.setMatrixAt(i, NADA); sujo(esps); if (some >= 1) { bosque = null; esps.visible = false; } }
      if (preso) { const c = preso; c.t += dt; const vai = suave(c.t / .16), some = suave((c.t - c.dur) / .28), maos = c.maos(), fins = c.alvos(); elos.material.uniforms.some.value = some * .95; let n = 0, g = 0;
        for (let i = 0; i < NC; i++) { const b = fins[i], a = maos[i % Math.max(1, maos.length)]; if (!b || !a) continue; const L = Math.max(.3, a.distanceTo(b)), N = Math.min(NL, Math.ceil(L * vai / .17)), dir = _b.copy(b).sub(a).multiplyScalar(1 / L).clone(), lado = new T.Vector3().crossVectors(Y, dir).normalize(), cai = c.t < .2 ? .5 : .12;
          const em = k => _p.copy(a).addScaledVector(dir, L * k).addScaledVector(Y, -Math.sin(k * Math.PI) * cai * L * .12 + Math.sin(k * 14 - c.t * 26 + i) * .06).addScaledVector(lado, Math.sin(k * 9 + c.t * 20 + i * 2) * .1 * Math.sin(k * Math.PI));
          for (let j = 0; j < N; j++) { const k = (j + .5) * .17 / L; if (k > vai) break; em(k); _q.setFromUnitVectors(Y, dir); _q.multiply(new T.Quaternion().setFromAxisAngle(Y, j % 2 ? 1.571 : 0)); elos.setMatrixAt(n++, _m.compose(_p, _q, _s.setScalar(1.25))); }
          for (let j = 0; j < 3; j++) { em(vai); const f = j / 3 * 6.283 + c.t * 6, ab = .75; _a.copy(dir).multiplyScalar(Math.cos(ab)).addScaledVector(lado, Math.cos(f) * Math.sin(ab)).addScaledVector(Y, Math.sin(f) * Math.sin(ab)); _q.setFromUnitVectors(Z, _a.normalize()); garras.setMatrixAt(g++, _m.compose(_p.addScaledVector(_a, .16), _q, _s.setScalar(1.2))); }
          if (c.t > .15 && Math.random() < dt * 22) gota(b.x, b.y, b.z, (Math.random() - .5) * 3, 1 + Math.random() * 2, (Math.random() - .5) * 3, .055, true); }
        while (n < NC * NL) elos.setMatrixAt(n++, NADA); while (g < NC * 3) garras.setMatrixAt(g++, NADA); sujo(elos); sujo(garras); if (some >= 1) { preso = null; elos.visible = garras.visible = false; } }
      if (ceu) { const c = ceu; c.t += dt; const sai = suave((c.t - c.fim) / .9), k = suave(c.t / .9) * (1 - sai), h = c.corpo; h.getWorldPosition(_p); lua.material.uniforms.k.value = k;
        // a lua fica atrás dela para quem olha, sempre no alto
        if (camera && c.fim === Infinity) { c.lx = _p.x - camera.position.x; c.lz = _p.z - camera.position.z; const d = Math.hypot(c.lx, c.lz) || 1; lua.position.set(_p.x + c.lx / d * 5.5, _p.y + 2.1, _p.z + c.lz / d * 5.5); } if (camera) lua.quaternion.copy(camera.quaternion); lua.scale.setScalar(11.5);
        const ab = suave((c.t - .25) / .6) * (1 - suave((c.t - c.fim) / .35)), yaw = h.rotation.y, bate = Math.sin(c.t * 5) * .1; asas.material.uniforms.some.value = (1 - ab) * .9; for (let s = 0; s < 2; s++) for (let i = 0; i < 11; i++) { const q = i / 10, l = s ? 1 : -1, a = l * (.35 + q * 1.75 * ab + bate * q); _q.setFromAxisAngle(Y, yaw + l * .32); _q.multiply(new T.Quaternion().setFromAxisAngle(Z, -a)); _a.set(l * .1 * Math.cos(yaw) - Math.sin(yaw) * .22, 1.32 - q * .16, -l * .1 * Math.sin(yaw) - Math.cos(yaw) * .22).add(_p); asas.setMatrixAt(s * 11 + i, ab < .02 ? NADA : _m.compose(_a, _q, _s.set(1.5, (1.65 - Math.abs(q - .35) * 1.1) * (.3 + .7 * ab), 1))); } sujo(asas);
        for (let i = 0; i < NR; i++) { const r = vr[i]; if (r.t <= 0) { chuva.setMatrixAt(i, NADA); continue; } r.t += dt; const q = Math.min(1, r.t / .2), y = r.y + .75 + (1 - q) * 11; _q.setFromEuler(new T.Euler(r.a, 0, r.b)); chuva.setMatrixAt(i, r.t > .95 ? NADA : _m.compose(_a.set(r.x + r.b * -(1 - q) * 11, y, r.z + r.a * (1 - q) * 11), _q, _s.setScalar(r.t > .7 ? 1 - (r.t - .7) * 4 : 1))); if (q >= 1 && !r.ok) { r.ok = true; espirra({ x: r.x, y: r.y + .2, z: r.z }, { x: 0, y: 1, z: 0 }, 5, 3.6); if (i % 2) mancha(r.x, r.z, .7, 4); } if (r.t > .95) { r.t = 0; } } sujo(chuva);
        if (c.t > c.fim + 1) { ceu = null; lua.visible = asas.visible = chuva.visible = false; } }
      if (cor) { cor.t += dt; const k = cor.t / .85, r = cor.r * .62 * (1 - (1 - Math.min(1, k * 1.5)) ** 3) + .4, al = Math.sin(Math.min(1, k) * Math.PI * .92 + .15); coroa.position.set(cor.x, cor.y - .1, cor.z); coroa.scale.set(r, Math.max(.01, 2.9 * al), r); coroa.material.uniforms.some.value = suave((k - .55) / .45) * .95; if (k >= 1) { cor = null; coroa.visible = false; } }
      for (const c of copias) if (c.o) { c.t += dt; c.m.uniforms.k.value = c.t / .5; if (c.t > .5) tiraCopia(c); }
    },
    clear() { corte = bosque = preso = ceu = cor = null; for (const o of [lams, esps, elos, garras, lua, asas, chuva, coroa]) o.visible = false; for (const c of copias) tiraCopia(c); for (const q of ondas) { q.t = -1; q.o.visible = false; } }
  };
  return E;
}
