/**
 * Mod 528 — mão que segura de verdade. Os Bispos foram esculpidos de mão aberta e sem ossos nos dedos: a arma ficava presa no pulso, com os dedos
 * esticados. Aqui os dedos são dobrados na própria malha, uma vez por modelo, em volta do cabo; e a arma passa a sair da palma.
 *
 * Medidas no espaço do osso da mão DIREITA (y = pulso → dedos). `n`: para onde a palma olha; `e`: linha do cabo; `y0`/`d0`: nó dos dedos (altura e
 * profundidade); `L`: distância do nó até a segunda junta; `a`/`b`: quanto cada junta fecha (graus); `cabo`: centro do cabo [profundidade, y, ao longo do cabo].
 * A mão esquerda é o espelho em x.
 */
export const PUNHOS = Object.freeze({
  vhazrael: { n: [-1, 0, 0], e: [0, 0, 1], y0: 14, d0: -1.5, L: 7, a: 62, b: 62, cabo: [4.2, 11.5, -3], polegar: null },
  vorgazhek: { n: [0, 0, 1], e: [1, 0, 0], y0: 12.4, d0: -.6, L: 5.6, a: 88, b: 88, cabo: [3.4, 10, -1.5], polegar: { e: 2.6, y: 6, a: -48 } },
  zarkhael: { n: [-1, 0, 0], e: [0, 0, 1], y0: .205, d0: -.005, L: .075, a: 62, b: 48, cabo: [.05, .165, .03], polegar: null },
  veraxion: { n: [-1, 0, 0], e: [0, 0, 1], y0: .2, d0: .0, L: .1, a: 62, b: 58, cabo: [.075, .16, -.02], polegar: null }
});
const RAD = Math.PI / 180, suave = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
/** Dobra um ponto (espaço da mão). `lado`: 1 direita, -1 esquerda. Devolve o próprio `p`. */
export function dobraDedo(p, C, lado = 1) {
  const x = p[0] * lado, dep = x * C.n[0] + p[2] * C.n[2], eix = x * C.e[0] + p[2] * C.e[2]; let u = dep - C.d0, v = p[1] - C.y0, ex = eix;
  if (C.polegar && eix > C.polegar.e && dep > C.d0 + 1.5) { // polegar: fecha por cima dos outros dedos
    const P = C.polegar, r = Math.max(0, p[1] - P.y), a = P.a * RAD * suave(r / 4), de = eix - P.e; ex = P.e + de * Math.cos(a) + r * Math.sin(a) * .9; v = P.y - C.y0 - de * Math.sin(a) * .6 + r * Math.cos(a); u += r * .12;
  } else if (v > 0) {
    const r = Math.hypot(u, v), a2 = C.b * RAD * suave((r - C.L * .7) / (C.L * .6));
    if (a2 > 0) { // segunda junta, no ponto médio do dedo (a direção vem da curva que o dedo já tem)
      const dir = Math.atan2(u, v), k = C.L / (r || 1), hu = Math.sin(dir * (C.dir ?? .8)) * r * k, hv = Math.cos(dir * (C.dir ?? .8)) * r * k, du = u - hu, dv = v - hv; u = hu + du * Math.cos(a2) + dv * Math.sin(a2); v = hv + dv * Math.cos(a2) - du * Math.sin(a2);
    }
    const a1 = C.a * RAD * suave(r / (C.L * .5)), du = u, dv = v; u = du * Math.cos(a1) + dv * Math.sin(a1); v = dv * Math.cos(a1) - du * Math.sin(a1);
  }
  const d2 = u + C.d0; p[0] = (d2 * C.n[0] + ex * C.e[0] + (C.n[0] || C.e[0] ? 0 : x)) * lado; p[1] = v + C.y0; p[2] = d2 * C.n[2] + ex * C.e[2]; return p;
}
/** Centro do cabo no espaço da mão. */
export function centroDoCabo(T, tipo, lado = 1) { const C = PUNHOS[tipo]; if (!C) return null; const [d, y, k] = C.cabo; return new T.Vector3((d * C.n[0] + k * C.e[0]) * lado, y, d * C.n[2] + k * C.e[2]); }
/** Fecha as mãos do modelo (malha de origem: os clones usam a mesma geometria, então basta uma vez). */
export function fechaPunhos(T, model, tipo, lados = ['Right']) {
  const C = PUNHOS[tipo]; if (!C) return 0; let feitos = 0; const v = new T.Vector3(), M = new T.Matrix4(), I = new T.Matrix4();
  model.traverse(o => {
    if (!o.isSkinnedMesh || !o.skeleton) return; const G = o.geometry, U = G.userData; for (const lado of lados) {
      if (U['punho' + lado]) continue; const B = o.skeleton.bones, ji = B.findIndex(b => new RegExp('^(mixamorig:?)?' + lado + 'Hand$').test(b.name)); if (ji < 0) continue; U['punho' + lado] = true;
      const dedo = new Set(); B[ji].traverse(b => { const i = B.indexOf(b); if (i >= 0) dedo.add(i); });
      const P = G.attributes.position, S = G.attributes.skinIndex, W = G.attributes.skinWeight; if (!P || !S || !W) continue;
      const Q = P.isInterleavedBufferAttribute || !(P.array instanceof Float32Array) ? new T.BufferAttribute(new Float32Array(P.count * 3), 3) : P; if (Q !== P) for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); Q.setXYZ(i, v.x, v.y, v.z); }
      M.multiplyMatrices(o.skeleton.boneInverses[ji], o.bindMatrix); I.copy(M).invert(); const p = [0, 0, 0], y1 = C.polegar ? C.polegar.y : C.y0;
      for (let i = 0; i < P.count; i++) { let s = 0; for (let k = 0; k < 4; k++) if (dedo.has(S.getComponent(i, k))) s += W.getComponent(i, k); if (s < .5) continue; v.fromBufferAttribute(Q, i).applyMatrix4(M); if (v.y <= y1) continue;
        p[0] = v.x; p[1] = v.y; p[2] = v.z; dobraDedo(p, C, lado === 'Left' ? -1 : 1); v.fromArray(p).applyMatrix4(I); Q.setXYZ(i, v.x, v.y, v.z); feitos++; }
      Q.needsUpdate = true; if (Q !== P) G.setAttribute('position', Q); const N = G.attributes.normal; if (N) { const T2 = G.clone(); T2.setAttribute('position', Q); T2.computeVertexNormals(); const n2 = T2.attributes.normal, N2 = new T.BufferAttribute(new Float32Array(N.count * 3), 3); for (let i = 0; i < N.count; i++) { let s = 0; for (let k = 0; k < 4; k++) if (dedo.has(S.getComponent(i, k))) s += W.getComponent(i, k); v.fromBufferAttribute(s < .5 ? N : n2, i); N2.setXYZ(i, v.x, v.y, v.z); } G.setAttribute('normal', N2); }
    }
  });
  return feitos;
}
