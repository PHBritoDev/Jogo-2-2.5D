/**
 * MOD 464 (C7) — Corpo do Monstro de Areia por código.
 * O rig antigo abria e fechava a boca girando duas metades de um anel: a parte de cima dobrava sobre a de baixo e a pele
 * rasgava dos lados. A boca dele é redonda (como a de uma lampreia), então agora ela fecha como um diafragma: todo o anel
 * de dentes corre para o centro ao mesmo tempo, sem dobrar nada.
 * O corpo segue uma curva: cada osso fica no ponto da curva que corresponde à distância dele até a cabeça, com o
 * comprimento real do modelo. Assim ele salta, atravessa a areia e se ergue sem esticar.
 */
// medidas do modelo na pose original (unidades do GLB)
export const VERME = Object.freeze({
  mouth: Object.freeze([-.01, .725, .4]), axis: Object.freeze([.34, -.08, .937]), // centro do anel de dentes e para onde a boca olha
  neck: Object.freeze([.02, .57, .24]), ring: .17, body: .115, depth: .36, head: Object.freeze(['b12', 'b13', 'b14', 'b15', 'jawU', 'jawL', 'boca'])
});
const SPINE = ['b11', 'b10', 'b09', 'b08', 'b07', 'b06', 'b05', 'b04', 'b03', 'b02', 'b01', 'b00'];
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Quanto um ponto do anel corre para o centro: nada na nuca, tudo na beirada da boca. h = profundidade (0 = beirada, negativo = nuca). */
export function closeWeight(h) { return smooth((h + .3) / .3); }

/** Distância de cada ponto até a beirada da boca ANDANDO pela pele (o pescoço passa rente ao queixo, então a distância reta não serve). */
function skinDistance(geo, seed, max) {
  const P = geo.attributes.position, I = geo.index, id = new Int32Array(P.count), key = new Map(), adj = [];
  for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 2e4) + ',' + Math.round(P.getY(i) * 2e4) + ',' + Math.round(P.getZ(i) * 2e4); let n = key.get(k); if (n === undefined) { n = adj.length; key.set(k, n); adj.push([]); adj[n].v = i; } id[i] = n; }
  for (let t = 0; t < I.count; t += 3) for (let e = 0; e < 3; e++) { const a = id[I.getX(t + e)], b = id[I.getX(t + (e + 1) % 3)]; if (a === b) continue; const u = adj[a].v, w = adj[b].v, L = Math.hypot(P.getX(u) - P.getX(w), P.getY(u) - P.getY(w), P.getZ(u) - P.getZ(w)); adj[a].push(b, L); adj[b].push(a, L); }
  const d = new Float32Array(adj.length).fill(9); let open = []; adj.forEach((n, i) => { if (seed(n.v)) { d[i] = 0; open.push(i); } });
  while (open.length) { const next = []; for (const a of open) for (let k = 0; k < adj[a].length; k += 2) { const b = adj[a][k], v = d[a] + adj[a][k + 1]; if (v < max && v < d[b] - 1e-6) { d[b] = v; next.push(b); } } open = next; }
  return i => d[id[i]];
}

/** O lábio de baixo tinha ficado preso ao pescoço no rig antigo (por isso a boca esticava): devolve esses pontos à cabeça. */
export function fixLipWeights(THREE, geo) {
  if (geo.userData.lipFixed) return geo; geo.userData.lipFixed = true;
  const P = geo.attributes.position, J = geo.attributes.skinIndex, W = geo.attributes.skinWeight, headIx = geo.userData.headIx, h0 = [...headIx][0];
  const c = new THREE.Vector3(...VERME.mouth), a = new THREE.Vector3(...VERME.axis).normalize(), v = new THREE.Vector3();
  const dist = skinDistance(geo, i => { v.fromBufferAttribute(P, i); return v.y > .56 && v.sub(c).dot(a) > -.05; }, .4);
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const want = 1 - smooth((dist(i) - .1) / .14); if (want <= 0) continue;
    let w = 0, slot = -1, low = 0; const ws = [0, 1, 2, 3].map(k => W.getComponent(i, k));
    ws.forEach((x, k) => { if (headIx.has(J.getComponent(i, k))) { w += x; slot = k; } if (x < ws[low]) low = k; });
    if (w >= want) continue; if (slot < 0) { slot = low; ws[slot] = 0; J.setComponent(i, slot, h0); }
    const rest = ws.reduce((t, x, k) => t + (headIx.has(J.getComponent(i, k)) ? 0 : x), 0) || 1; let other = 0;
    ws.forEach((x, k) => { if (!headIx.has(J.getComponent(i, k))) { ws[k] = x / rest * (1 - want); other += ws[k]; } else if (k !== slot) ws[k] = 0; }); ws[slot] = 1 - other;
    ws.forEach((x, k) => W.setComponent(i, k, x));
  }
  J.needsUpdate = W.needsUpdate = true; return geo;
}

/** Cria o alvo "boca fechada" na geometria (uma vez; os clones dividem a mesma geometria). */
export function addMouthMorph(THREE, geo) {
  if (geo.morphAttributes.position) return geo;
  const P = geo.attributes.position, J = geo.attributes.skinIndex, W = geo.attributes.skinWeight, N = geo.attributes.normal;
  const c = new THREE.Vector3(...VERME.mouth), a = new THREE.Vector3(...VERME.axis).normalize(), v = new THREE.Vector3(), r = new THREE.Vector3(), n = new THREE.Vector3();
  const d = new Float32Array(P.count * 3), dn = new Float32Array(P.count * 3), headIx = geo.userData.headIx || new Set();
  for (let i = 0; i < P.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) if (headIx.has(J.getComponent(i, k))) w += W.getComponent(i, k);
    if (w < .02) continue;
    v.fromBufferAttribute(P, i).sub(c); const h = v.dot(a), f = closeWeight(h) * smooth(w * 1.4); if (f <= 0) continue;
    r.copy(v).addScaledVector(a, -h); const R = r.length();
    // para o centro (sobra um miolo por onde os dentes se cruzam) e um pouco para a frente, em bico
    d[i * 3] = -r.x * .76 * f + a.x * .03 * f; d[i * 3 + 1] = -r.y * .76 * f + a.y * .03 * f; d[i * 3 + 2] = -r.z * .76 * f + a.z * .03 * f;
    if (R > 1e-4) { n.fromBufferAttribute(N, i); const out = Math.sign(n.dot(r)) || 1; r.multiplyScalar(1 / R); // a parede que era do lado passa a olhar para a frente
      const k = .75 * f; dn[i * 3] = (a.x * out - n.x) * k * .6 + r.x * .2 * k * out; dn[i * 3 + 1] = (a.y * out - n.y) * k * .6 + r.y * .2 * k * out; dn[i * 3 + 2] = (a.z * out - n.z) * k * .6 + r.z * .2 * k * out; }
  }
  geo.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; geo.morphAttributes.normal = [new THREE.BufferAttribute(dn, 3)]; geo.morphTargetsRelative = true;
  return geo;
}

/** Ponto e direção na curva (lista de pontos da CABEÇA para a CAUDA) a uma distância `s` da cabeça. */
export function sampleCurve(pts, s, out, dir) {
  let i = 0, acc = 0;
  for (; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); if (acc + L >= s || i === pts.length - 2) { const k = L > 1e-6 ? (s - acc) / L : 0;
    out.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k); if (dir) dir.set(a.x - b.x, a.y - b.y, a.z - b.z).normalize(); return out; } acc += L; }
  return out;
}

export function createWormRig(THREE, source, { scale = 54 } = {}) {
  const V = () => new THREE.Vector3(), root = new THREE.Group(); let src = null;
  source.updateMatrixWorld(true); source.traverse(o => { if (o.isSkinnedMesh) src = o; });
  if (!src.geometry.userData.headIx) src.geometry.userData.headIx = new Set(src.skeleton.bones.map((b, i) => VERME.head.includes(b.name) ? i : -1).filter(i => i >= 0));
  fixLipWeights(THREE, src.geometry); addMouthMorph(THREE, src.geometry);
  // ossos soltos (sem hierarquia): cada um recebe direto o lugar dele na curva
  const bones = src.skeleton.bones.map(b => { const n = new THREE.Bone(); n.name = b.name; n.matrixAutoUpdate = false; root.add(n); return n; });
  const inv = src.skeleton.boneInverses, mesh = new THREE.SkinnedMesh(src.geometry, src.material.clone());
  mesh.bindMode = 'attached'; mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh);
  mesh.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4()); mesh.updateMorphTargets(); { const m = mesh.material; m.roughness = .92; m.emissive = new THREE.Color(0xa88468); m.emissiveMap = m.map; m.emissiveIntensity = .75; } // contra o sol a pele não vira um vulto preto
  const bindW = inv.map(m => m.clone().invert()), ix = n => bones.findIndex(b => b.name === n), pos = bindW.map(m => V().setFromMatrixPosition(m));
  const mouth = V().fromArray(VERME.mouth), axis = V().fromArray(VERME.axis).normalize(), neck = V().fromArray(VERME.neck);
  // referencial de cada osso na pose original: tangente (rumo à cabeça) + dorso levado sem torção ao longo da curva
  const chain = SPINE.map((n, k) => { const i = ix(n), p = k ? pos[i] : neck.clone(); return { i, p }; });
  const frame = (T, D, m) => { const X = V().crossVectors(D, T).normalize(), Y = V().crossVectors(T, X); return m.makeBasis(X, Y, T); };
  let dorso = axis.clone().negate(), prevT = null, s = 0;
  chain.forEach((c, k) => {
    const up = k ? chain[k - 1].p : V().copy(neck).add(V().set(0, .08, 0)), dn = chain[Math.min(k + 1, chain.length - 1)].p;
    c.T = V().subVectors(up, k === chain.length - 1 ? c.p : dn).normalize(); if (k) s += c.p.distanceTo(chain[k - 1].p); c.s = s;
    if (prevT) dorso.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(prevT, c.T)); dorso.addScaledVector(c.T, -dorso.dot(c.T)).normalize();
    prevT = c.T; c.B = frame(c.T, dorso, new THREE.Matrix4()).transpose();
  });
  const NECK_S = VERME.depth * .8, LEN = (s + NECK_S) * scale; // do anel de dentes até a cauda
  const headB = frame(axis, V().set(0, 1, 0), new THREE.Matrix4()).transpose();
  const F = new THREE.Matrix4(), M = new THREE.Matrix4(), A = new THREE.Matrix4(), S = new THREE.Matrix4().makeScale(scale, scale, scale), P = V(), T = V(), D = V(), off = V(), nw = V(), Q = new THREE.Quaternion();
  const up = V().set(0, 1, 0), pv = V(), spine = chain.map(() => V()), headDir = V(), headUp = V();
  const place = (i, from, to) => { // mundo = T(to) · giro · escala · T(-from) · pose original
    M.copy(A).multiply(S); const e = M.elements; pv.copy(from).applyMatrix4(M); e[12] = to.x - pv.x; e[13] = to.y - pv.y; e[14] = to.z - pv.z;
    bones[i].matrix.multiplyMatrices(M, bindW[i]); bones[i].matrixWorldNeedsUpdate = true; };
  /** pts: curva da cabeça para a cauda (mundo). face: para onde a boca olha (padrão: o rumo da curva). dorsal: lado das costas. */
  function pose(pts, { face = null, dorsal = up, close = 0, roll = 0 } = {}) {
    const m = pts[0]; sampleCurve(pts, 0, P, T); headDir.copy(face || T).normalize();
    D.copy(dorsal); D.addScaledVector(headDir, -D.dot(headDir)); if (D.lengthSq() < .02) { D.copy(T).negate(); D.addScaledVector(headDir, -D.dot(headDir)); } if (D.lengthSq() < 1e-4) D.set(1, 0, 0); D.normalize();
    if (roll) D.applyAxisAngle(headDir, roll); headUp.copy(D);
    A.multiplyMatrices(frame(headDir, D, F), headB);
    for (const n of VERME.head) place(ix(n), mouth, m);
    nw.subVectors(neck, mouth).multiplyScalar(scale).applyMatrix4(A).add(m); // onde o pescoço ficou
    sampleCurve(pts, NECK_S * scale, P, T); off.subVectors(nw, P);
    let first = true;
    chain.forEach((c, k) => {
      sampleCurve(pts, (NECK_S + c.s) * scale, P, T); const w = 1 - smooth(c.s / .42); P.addScaledVector(off, w);
      if (first) { D.copy(headUp).applyQuaternion(Q.setFromUnitVectors(headDir, T)); first = false; } // o dorso acompanha a dobra da nuca, sem torcer a pele
      else if (prevT2.lengthSq()) D.applyQuaternion(Q.setFromUnitVectors(prevT2, T));
      D.addScaledVector(T, -D.dot(T)); if (D.lengthSq() < 1e-4) D.copy(headDir).negate().addScaledVector(T, headDir.dot(T)); D.normalize(); prevT2.copy(T);
      A.multiplyMatrices(frame(T, D, F), c.B); place(c.i, c.p, P); spine[k].copy(P);
    });
    mesh.morphTargetInfluences[0] = close; root.updateMatrixWorld(true); mouthW.copy(m);
  }
  const prevT2 = V(), mouthW = V();
  return { root, mesh, pose, spine, mouth: mouthW, dir: headDir, length: LEN, scale, radius: VERME.ring * scale, body: VERME.body * scale, dispose() { mesh.material.dispose(); mesh.skeleton.dispose(); } };
}
