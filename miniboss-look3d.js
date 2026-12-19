/**
 * Mod 445 (C5) — VISUAL DOS MINI-CHEFES: a versão evoluída do demônio se reconhece de longe pela silhueta.
 *
 * O corpo é o mesmo GLB da espécie (sem modelo novo); por cima entram peças modeladas aqui, presas aos ossos (acompanham
 * todos os golpes): coroa, ombreiras e espinhos das costas, cada espécie com o próprio desenho e a própria cor. A ponta de
 * cada peça brilha; na fúria (metade da vida) o brilho sobe e pulsa, junto com o selo no chão e as brasas.
 *   Guardião do Portal — coroa de ossos e ombreiras de garra, violeta
 *   Guardião do Trono — leque de lâminas nas costas (trono) e ombreiras largas, brasa
 *   Guardião da Distorção — crista de dragão da nuca às costas, carmim
 *   Guardiões da Torre — espinhaço e coroa de ouro; o Líder leva o leque maior
 */
export const MINI_LOOK = Object.freeze({
  warden: Object.freeze({ glow: 0xb04cff, base: 0x1c1420, crown: { n: 5, len: .34, r: .032, arc: 1.5, bend: .5 }, shoulder: { n: 3, len: .34, r: .05, bend: .55 }, back: { n: 4, len: .3, r: .038, fan: 0 } }),
  e2boss: Object.freeze({ glow: 0xff7a22, base: 0x241610, crown: null, shoulder: { n: 4, len: .4, r: .055, bend: .4 }, back: { n: 6, len: .74, r: .03, fan: 2.5 } }),
  e3boss: Object.freeze({ glow: 0xff2438, base: 0x1a0a0e, crown: { n: 3, len: .3, r: .036, arc: .8, bend: .7 }, shoulder: { n: 3, len: .42, r: .055, bend: .8 }, back: { n: 6, len: .42, r: .05, fan: 0 } }),
  e4boss: Object.freeze({ glow: 0xffb838, base: 0x1c1424, crown: { n: 5, len: .3, r: .034, arc: 1.9, bend: .35 }, shoulder: { n: 4, len: .38, r: .055, bend: .6 }, back: { n: 7, len: .4, r: .052, fan: 0 } })
});
const BONES = { head: /^(Head)$/i, spine: /^(UpperChest|Spine02|Chest)$/i, left: /^(LeftShoulder|L_Clavicle)$/i, right: /^(RightShoulder|R_Clavicle)$/i };
const ARMS = { left: /^(LeftUpperArm|LeftArm|L_Upperarm)$/i, right: /^(RightUpperArm|RightArm|R_Upperarm)$/i }; // a ombreira fica no ombro, presa à clavícula (não gira com o braço)

/** Chifre/lâmina curva: parte da origem na direção dir, curva para bend; cor do vértice = brilho na ponta. */
function horn(out, [ox, oy, oz], dir, bend, len, r, flat = 1) {
  const SEG = 9, RAD = 8, base = out.pos.length / 3, d = norm(dir), b = norm(bend), side = norm(cross(d, b)), up = cross(side, d);
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG, k = u * u * len * .62, cx = ox + d[0] * u * len + b[0] * k, cy = oy + d[1] * u * len + b[1] * k, cz = oz + d[2] * u * len + b[2] * k, w = r * Math.pow(1 - u, .75) * (u < .12 ? .75 + u * 2 : 1) + .0012;
    for (let j = 0; j < RAD; j++) { const q = j / RAD * Math.PI * 2, c = Math.cos(q) * w * flat, s = Math.sin(q) * w, n = [side[0] * Math.cos(q) + up[0] * Math.sin(q), side[1] * Math.cos(q) + up[1] * Math.sin(q), side[2] * Math.cos(q) + up[2] * Math.sin(q)];
      out.pos.push(cx + side[0] * c + up[0] * s, cy + side[1] * c + up[1] * s, cz + side[2] * c + up[2] * s); out.nor.push(...n); const fio = flat > 1 ? Math.pow(Math.abs(Math.cos(q)), 6) * (.25 + u * .75) : 0, g = Math.min(1, Math.pow(u, 5) + fio * .55); out.glow.push(g, g, g); } // ponta acesa; nas lâminas, também o fio
  }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const p = base + i * RAD + j, q = base + i * RAD + (j + 1) % RAD; out.idx.push(p, q, p + RAD, q, q + RAD, p + RAD); }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

/** Peças de cada osso (metros, no espaço do corpo: +z frente, +y alto). Puro: testado sem Three.js. */
export function miniPieces(kind, lead = false) {
  const L = MINI_LOOK[kind], out = {}, piece = () => ({ pos: [], nor: [], glow: [], idx: [] });
  if (L.crown) { const C = L.crown, p = out.head = piece(), n = C.n + (lead ? 2 : 0);
    for (let i = 0; i < n; i++) { const q = n === 1 ? 0 : (i / (n - 1) - .5) * C.arc, mid = 1 - Math.abs(i / (n - 1) - .5) * .9; horn(p, [Math.sin(q) * .12, .16, -.06], [Math.sin(q) * .9, 1, -.35], [Math.sin(q) * .2, .25, -1], C.len * (.55 + mid * .6) * (lead ? 1.3 : 1), C.r); } }
  for (const s of [1, -1]) { const S = L.shoulder, p = out[s > 0 ? 'left' : 'right'] = piece();
    for (let i = 0; i < S.n; i++) { const u = i / Math.max(1, S.n - 1); horn(p, [s * (.02 + u * .07), .07 - u * .03, .05 - u * .12], [s * (.55 + u * .5), 1 - u * .55, .15 - u * .5], [s * .35, .55, -.5 - S.bend], S.len * (1 - u * .32), S.r * (1 - u * .2)); } }
  const B = L.back, p = out.spine = piece(), n = B.n + (lead ? 2 : 0);
  if (B.fan) for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, q = u * B.fan; horn(p, [Math.sin(q) * .16, .04 + Math.cos(q) * .05, -.17], [Math.sin(q), Math.cos(q) * .8, -.45], [-Math.sin(q) * .9, .9, .35], B.len * (1 - Math.abs(u) * .4) * (i % 2 ? .78 : 1), B.r, 2.2); } // leque: o encosto do trono
  else for (let i = 0; i < n; i++) { const u = i / (n - 1); for (const s of i % 2 ? [.055] : [-.055]) horn(p, [s, .16 - u * .5, -.12 - Math.sin(u * Math.PI) * .04], [s * 3, .45, -1], [0, 1, .1], B.len * (1 - Math.abs(u - .35) * .7) * (lead ? 1.25 : 1), B.r); } // espinhaço
  return out;
}

const RING_FS = `varying vec2 vUv;uniform vec3 uC;uniform float uT,uK;
float seg(float a,float n,float w){float f=fract(a/6.2832*n);return smoothstep(0.,.04,f)*smoothstep(w,w-.04,f);}
void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);
 float ring=smoothstep(.02,.0,abs(r-.94))+smoothstep(.012,.0,abs(r-.70))*.8;
 float run=smoothstep(.075,.06,abs(r-.82))*seg(a+uT*.35,14.,.46)*(.55+.45*sin(a*7.+uT*2.));
 float spoke=smoothstep(.02,.0,abs(sin(a*3.-uT*.22))*r)*step(.28,r)*step(r,.70)*.5;
 float fog=smoothstep(1.,.25,r)*.10;
 float m=(ring+run+spoke)*smoothstep(1.,.96,r)+fog;gl_FragColor=vec4(uC*m*uK,m*uK);}`;
const EMBER_VS = `attribute vec4 aS;uniform float uT,uH,uP,uK;varying float vA;
void main(){float l=fract(uT*aS.w+aS.z);float q=aS.x+uT*.5*aS.w+l*2.2;float r=aS.y*(1.-l*.45);vec3 p=vec3(cos(q)*r,l*uH,sin(q)*r);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=smoothstep(0.,.12,l)*smoothstep(1.,.45,l)*uK;gl_PointSize=uP*(1.-l*.6)/max(.5,-mv.z);}`;
const EMBER_FS = `uniform vec3 uC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float m=smoothstep(.5,.0,d);gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.22,.0,d)*.6)*m*vA,m*vA);}`;

const shared = new Map(); // peças por espécie: a geometria é uma só, cada corpo só cria as malhas
export function createMiniLook(T) {
  const geoOf = (kind, lead) => { const k = kind + (lead ? '+' : ''); if (shared.has(k)) return shared.get(k); const out = {};
    for (const [slot, p] of Object.entries(miniPieces(kind, lead))) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(p.glow, 3)); g.setIndex(p.idx); out[slot] = g; }
    shared.set(k, out); return out; };
  const ringGeo = new T.PlaneGeometry(2, 2); ringGeo.rotateX(-Math.PI / 2);

  function attach(b, a) {
    const L = MINI_LOOK[a.kind]; if (!L) return; const lead = !!a.lead, geo = geoOf(a.kind, lead), glow = new T.Color(L.glow), h = b.height || 2.4, k = h / 1.85;
    const metal = new T.MeshStandardMaterial({ color: L.base, roughness: .38, metalness: .5, emissive: L.glow, emissiveIntensity: .03 });
    const hot = new T.MeshBasicMaterial({ color: glow.clone(), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    b.holder.updateMatrixWorld(true); const found = {}, arms = {}, at = new T.Vector3(), parts = [], wq = new T.Quaternion(), hq = new T.Quaternion(), ws = new T.Vector3(); b.holder.getWorldQuaternion(hq);
    b.model.traverse(o => { if (o.isBone) for (const [s, re] of Object.entries(BONES)) if (re.test(o.name) && (!found[s] || s === 'spine' && /UpperChest|Spine02/i.test(o.name))) found[s] = o; if (o.isBone) for (const [s, re] of Object.entries(ARMS)) if (re.test(o.name)) arms[s] = o; });
    for (const [slot, g] of Object.entries(geo)) { const bone = found[slot]; if (!bone) continue;
      const G = new T.Group(); bone.getWorldQuaternion(wq); bone.getWorldScale(ws); G.quaternion.copy(wq.invert().multiply(hq)); G.scale.setScalar(k / (ws.x || 1)); // alinhado ao corpo na pose de guarda; depois segue o osso
      const m = new T.Mesh(g, metal), e = new T.Mesh(g, hot); if (arms[slot]) { arms[slot].getWorldPosition(at); G.position.copy(bone.worldToLocal(at)); } m.castShadow = true; m.frustumCulled = e.frustumCulled = false; e.renderOrder = 3; G.add(m, e); bone.add(G); parts.push(G); }
    const U = { uC: { value: glow }, uT: { value: 0 }, uK: { value: .55 } }, ring = new T.Mesh(ringGeo, new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: RING_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }));
    ring.scale.setScalar(h * .56); ring.position.y = .06; ring.renderOrder = 2; b.holder.add(ring);
    const N = 34, seed = new Float32Array(N * 4); for (let i = 0; i < N; i++) { seed[i * 4] = i * 2.399; seed[i * 4 + 1] = .35 + (i * .618 % 1) * .95; seed[i * 4 + 2] = i * .381 % 1; seed[i * 4 + 3] = .22 + (i * .271 % 1) * .3; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); pg.setAttribute('aS', new T.BufferAttribute(seed, 4));
    const EU = { uC: { value: glow }, uT: U.uT, uH: { value: h * 1.05 }, uP: { value: 62 }, uK: { value: .7 } }, embers = new T.Points(pg, new T.ShaderMaterial({ uniforms: EU, vertexShader: EMBER_VS, fragmentShader: EMBER_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    embers.frustumCulled = false; embers.renderOrder = 4; b.holder.add(embers);
    b.mini = { parts, metal, hot, glow, ring, embers, U, EU, pg, f: 0 };
  }
  /** Brilho e selo; some junto com a vida. ground = altura do chão sob o corpo (o selo não sobe no salto). */
  function tick(b, a, dt, time, ground, quality = 1) {
    const M = b.mini; if (!M || M.gone) return; const want = !a.alive ? -1 : a.phase2 ? 1 : 0; M.f += (want - M.f) * Math.min(1, dt * 2.5);
    const life = 1 + Math.min(0, M.f), fury = Math.max(0, M.f), beat = .5 + .5 * Math.sin(time * (3 + fury * 4));
    M.U.uT.value = time * (1 + fury * .8); M.U.uK.value = life * (.42 + fury * .45 + beat * .1); M.EU.uK.value = life * (.55 + fury * .55);
    M.metal.emissiveIntensity = life * (.02 + fury * .05 + beat * .015); M.hot.color.copy(M.glow).multiplyScalar(life * (.42 + fury * .4 + beat * .1));
    M.ring.position.y = ground - b.holder.position.y + .06; M.ring.visible = life > .02; M.embers.visible = life > .02 && quality > 0;
  }
  /** O corpo vira cinza: selo, brasas e brilho saem; as peças sólidas viram cinza com ele. */
  function strip(b) { const M = b.mini; if (!M) return; for (const G of M.parts) G.children[1].visible = false; M.ring.visible = M.embers.visible = false; M.gone = true; }
  function dispose(b) { const M = b.mini; if (!M) return; for (const G of M.parts) G.removeFromParent(); M.metal.dispose(); M.hot.dispose(); M.ring.material.dispose(); M.embers.material.dispose(); M.pg.dispose(); M.ring.removeFromParent(); M.embers.removeFromParent(); b.mini = null; }
  return { attach, tick, strip, dispose };
}
