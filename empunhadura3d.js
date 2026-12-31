/**
 * Mod 544 — mão fechada no cabo. Os modelos dos Bispos e da Ganância vieram com a mão aberta e sem osso nos dedos: a arma
 * ficava encostada na palma ou solta no ar. Aqui os dedos da própria malha são enrolados em volta do cabo (uma vez, na carga)
 * e a arma é presa no centro desse punho: anda, gira e respira junto com a mão.
 */
/** Para onde a palma olha e onde fica o polegar, no referencial do osso da mão (medido em cada modelo). */
export const PALMA = Object.freeze({
  vhazrael: { Right: ['-x', '-z'], Left: ['+x', '-z'] }, vorgazhek: { Right: ['+z', '+x'], Left: ['+z', '-x'] },
  zarkhael: { Right: ['-x', '-z'], Left: ['+x', '-z'] }, veraxion: { Right: ['-x', '-z'], Left: ['+x', '-z'] },
  heroi: { Right: ['-x', '-z'], Left: ['+x', '-z'] },
  ganancia2: { Right: ['+z', '+x'], Left: ['+z', '-x'] }
});
const eixo = (T, s) => new T.Vector3(s[1] === 'x' ? 1 : 0, 0, s[1] === 'z' ? 1 : 0).multiplyScalar(s[0] === '-' ? -1 : 1);
const quantil = (v, q) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.round((s.length - 1) * q)))]; };
/**
 * Enrola os dedos num cabo de raio `raio` (metros no mundo, com o modelo já na escala final). Devolve o punho:
 * { osso, centro (no referencial do osso), cabo (sentido do polegar), nos (sentido dos nós dos dedos), palma }.
 */
export function fechaMao(T, modelo, osso, [palma, polegar], { raio = .03, meio = .5, aperta = 250 } = {}) {
  modelo.updateMatrixWorld(true);
  const esc = osso.getWorldScale(new T.Vector3()).x, N = eixo(T, palma), G = eixo(T, polegar), U = new T.Vector3(0, 1, 0), v = new T.Vector3(), nv = new T.Vector3(), pontos = [];
  modelo.traverse(o => {
    if (!o.isSkinnedMesh) return; const S = o.skeleton, ok = new Set(); osso.traverse(b => { const k = S.bones.indexOf(b); if (k >= 0) ok.add(k); });
    const M = S.boneInverses[S.bones.indexOf(osso)].clone().multiply(o.bindMatrix), P = o.geometry.attributes.position, I = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight;
    for (let k = 0; k < P.count; k++) { let w = 0; for (let c = 0; c < 4; c++) if (ok.has(I.getComponent(k, c))) w += W.getComponent(k, c); if (w < .9) continue;
      v.fromBufferAttribute(P, k).applyMatrix4(M).multiplyScalar(esc); if (v.y < 0 || Math.hypot(v.x, v.z) > .24) continue; pontos.push({ o, k, M, u: v.y, n: v.dot(N), g: v.dot(G) }); }
  });
  if (pontos.length < 20) return null;
  // a palma quase nunca corre reta no eixo do osso: endireita o referencial pela inclinação medida do pulso aos nós
  { const L0 = quantil(pontos.map(p => p.u), .995), q = pontos.filter(p => p.u > L0 * .08 && p.u < L0 * .62), g0 = quantil(q.map(p => p.g), .5), f = q.filter(p => p.g < g0 + L0 * .16), mu = f.reduce((s, p) => s + p.u, 0) / f.length, mn = f.reduce((s, p) => s + p.n, 0) / f.length;
    let a = 0, b = 0; for (const p of f) { a += (p.u - mu) * (p.n - mn); b += (p.u - mu) ** 2; } const k = Math.max(-.7, Math.min(.7, a / b)), l = Math.hypot(1, k), U0 = U.clone(), N0 = N.clone();
    U.copy(U0).addScaledVector(N0, k).multiplyScalar(1 / l); N.copy(N0).addScaledVector(U0, -k).multiplyScalar(1 / l); for (const p of pontos) { const { u, n } = p; p.u = (u + k * n) / l; p.n = (n - k * u) / l; } }
  const L = quantil(pontos.map(p => p.u), .995), uc = L * meio, faixa = pontos.filter(p => p.u > uc * .7 && p.u < uc * 1.25), gm = quantil(faixa.map(p => p.g), .5), nm = quantil(faixa.map(p => p.n), .3);
  // polegar: sai para o lado e para a frente da palma, abaixo da metade dos dedos
  const dedao = p => p.g > gm + L * .2 && p.n - nm > L * .1 && p.u < L * .66, dedos = pontos.filter(p => p.u > uc * .85 && !dedao(p)), B = 9, linha = [];
  for (let i = 0; i <= B; i++) { const c = uc + (L - uc) * i / B, h = (L - uc) / B * .9, q = dedos.filter(p => Math.abs(p.u - c) < h); linha.push(q.length ? q.reduce((s, p) => s + p.n, 0) / q.length : linha[i - 1] ?? 0); }
  const centro = u => { const f = Math.max(0, Math.min(B - 1e-6, (u - uc) / (L - uc) * B)), i = Math.floor(f); return linha[i] + (linha[i + 1] - linha[i]) * (f - i); };
  const base = dedos.filter(p => p.u < uc + (L - uc) * .35), esp = Math.max(L * .05, Math.min(L * .16, quantil(base.map(p => p.n - centro(p.u)), .85) - quantil(base.map(p => p.n - centro(p.u)), .15))), p0 = linha[0] + esp / 2;
  const total = aperta * Math.PI / 180, natural = (L - uc) / (raio + esp / 2), passo = Math.min(1, total / natural) / (raio + esp / 2), mexidas = new Set();
  for (const p of pontos) {
    if (p.u <= uc || dedao(p)) continue; const h = p.n - centro(p.u) - esp / 2, a = (p.u - uc) * passo, r = Math.max(raio * .92, raio - h), s = Math.sin(a), c = Math.cos(a);
    if (!mexidas.has(p.o)) { mexidas.add(p.o); for (const nome of ['position', 'normal']) { const A = p.o.geometry.attributes[nome]; if (!A) continue; const F = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { F[i * 3] = A.getX(i); F[i * 3 + 1] = A.getY(i); F[i * 3 + 2] = A.getZ(i); } p.o.geometry.setAttribute(nome, new T.BufferAttribute(F, 3)); } }
    const inv = p.inv = p.M.clone().invert(), geo = p.o.geometry.attributes;
    v.set(0, 0, 0).addScaledVector(U, uc + r * s).addScaledVector(N, p0 + raio - r * c).addScaledVector(G, p.g).multiplyScalar(1 / esc).applyMatrix4(inv); geo.position.setXYZ(p.k, v.x, v.y, v.z);
    if (geo.normal) { nv.fromBufferAttribute(geo.normal, p.k).transformDirection(p.M); const nu = nv.dot(U), nn = nv.dot(N), ng = nv.dot(G); nv.set(0, 0, 0).addScaledVector(U, nu * c - nn * s).addScaledVector(N, nu * s + nn * c).addScaledVector(G, ng).transformDirection(inv); geo.normal.setXYZ(p.k, nv.x, nv.y, nv.z); }
  }
  const meioG = quantil(dedos.filter(p => p.u < uc * 1.3).map(p => p.g), .5);
  return { osso, centro: new T.Vector3().addScaledVector(U, uc).addScaledVector(N, p0 + raio).addScaledVector(G, meioG).multiplyScalar(1 / esc), cabo: G.clone(), nos: U.clone(), palma: N.clone(), comprimento: L };
}
/**
 * Mod 569 — fecha a mão pelos OSSOS dos dedos, sem tocar na malha. Cada junta gira só o bastante para o osso encostar no cabo,
 * da base para a ponta (a mão "embrulha" o cabo, como no estudo de pega de força da Universidade de Michigan), e o polegar passa
 * por cima dos outros dedos. O cabo cruza a palma um pouco na diagonal, como numa mão de verdade.
 * Devolve o mesmo punho de fechaMao, ou null se o modelo não tem ossos nos dedos.
 */
const DEDOS = ['Index', 'Middle', 'Ring', 'Little'], JUNTAS = ['Proximal', 'Intermediate', 'Distal', 'DistalEnd'];
export const temDedos = (ossos, lado) => DEDOS.every(d => JUNTAS.every(j => ossos[lado + d + j])) && JUNTAS.every(j => ossos[lado + 'Thumb' + j]);
export function fechaDedos(T, modelo, ossos, lado, { raio = .02, carne = .3, diagonal = 12, fundo = .7, dedao = 1 } = {}) {
  if (!temDedos(ossos, lado)) return null; modelo.updateMatrixWorld(true);
  const V = () => new T.Vector3(), P = o => o.getWorldPosition(V()), mao = ossos[lado + 'Hand'], q = new T.Quaternion(), qi = new T.Quaternion(), base = DEDOS.map(d => P(ossos[lado + d + 'Proximal'])), ponta = DEDOS.map(d => P(ossos[lado + d + 'DistalEnd']));
  const K = base.reduce((s, p) => s.add(p), V()).multiplyScalar(.25), A = base[0].clone().sub(base[3]).normalize(), pulso = P(mao), F = K.clone().sub(pulso); F.addScaledVector(A, -F.dot(A)).normalize();
  const N = V().crossVectors(A, F).normalize(), tp = P(ossos[lado + 'ThumbDistalEnd']); { const c = ponta.reduce((s, p) => s.add(p), V()).multiplyScalar(.25).sub(K).normalize(), d = c.dot(N) + tp.clone().sub(K).normalize().dot(N); if (d < 0) N.negate(); }
  const largo = base[0].distanceTo(base[3]) / 3, t = largo * carne, R = raio + t, eixo = A.clone().applyAxisAngle(N, diagonal * Math.PI / 180 * (V().crossVectors(A, F).dot(N) > 0 ? -1 : 1)).normalize();
  const U = F.clone().addScaledVector(eixo, -F.dot(eixo)).normalize(), M = V().crossVectors(eixo, U); if (M.dot(N) < 0) M.negate(); // no corte do cabo: U = dos nós para as pontas, M = para fora da palma
  const C = K.clone().addScaledVector(M, R * 1.02).addScaledVector(U, -R * fundo), gira = (o, de, para, max) => { const a = Math.min(max, de.angleTo(para)); if (a < 1e-4) return; const e = V().crossVectors(de, para).normalize(); q.setFromAxisAngle(e, a); o.parent.getWorldQuaternion(qi); o.quaternion.premultiply(qi.clone().invert().multiply(q).multiply(qi)); o.updateMatrixWorld(true); };
  const MAX = [95, 115, 80];
  for (const d of DEDOS) for (let k = 0; k < 3; k++) {
    const o = ossos[lado + d + JUNTAS[k]], p = P(o), dir = P(ossos[lado + d + JUNTAS[k + 1]]).sub(p), l = dir.length(); dir.normalize();
    const r = p.clone().sub(C), ru = r.dot(U), rm = r.dot(M), D = Math.hypot(ru, rm), fi = Math.atan2(ru, -rm); // ângulo da junta em volta do cabo; 0 = na palma, cresce passando pelas pontas
    // quanto o osso precisa dobrar para sair encostado no cabo: tangente; se a junta está longe, mira a tangente
    const alfa = D > R ? Math.acos(Math.min(1, R / D)) : 0, passo = Math.atan2(l / 2, R), ang = fi + (D > R * 1.05 ? alfa * 0 + passo * .5 : passo * .5), alvo = V().addScaledVector(U, Math.cos(ang)).addScaledVector(M, Math.sin(ang));
    if (D > R * 1.05) { const m = V().addScaledVector(U, -ru).addScaledVector(M, -rm).normalize(), s = Math.asin(Math.min(1, R / D)), lado2 = V().crossVectors(eixo, m); if (lado2.dot(alvo) < 0) lado2.negate(); alvo.copy(m).multiplyScalar(Math.cos(s)).addScaledVector(lado2, Math.sin(s)); }
    const aoLongo = Math.max(-.35, Math.min(.35, dir.dot(eixo))) * (k ? .4 : .75); alvo.normalize().multiplyScalar(Math.sqrt(1 - aoLongo * aoLongo)).addScaledVector(eixo, aoLongo); gira(o, dir, alvo, MAX[k] * Math.PI / 180);
  }
  // polegar: por cima do indicador e do médio, do outro lado do cabo
  { const cadeia = JUNTAS.map(j => ossos[lado + 'Thumb' + j]), alvo = C.clone().addScaledVector(M, (R + t * 1.5) * 1.02).addScaledVector(U, R * dedao).addScaledVector(eixo, base[0].clone().sub(C).dot(eixo) - largo * .55);
    for (let i = 0; i < 26; i++) for (let k = 2; k >= 0; k--) { const p = P(cadeia[k]), a = P(cadeia[3]).sub(p).normalize(), b = alvo.clone().sub(p).normalize(); gira(cadeia[k], a, b, (k ? .09 : .13)); } }
  modelo.updateMatrixWorld(true); mao.getWorldQuaternion(qi).invert(); const esc = mao.getWorldScale(V()).x, loc = v => v.clone().applyQuaternion(qi);
  return { osso: mao, centro: loc(C.clone().sub(pulso)).multiplyScalar(1 / esc), cabo: loc(eixo), nos: loc(U), palma: loc(M), comprimento: largo * 4, dedos: true };
}
/**
 * Giro da arma no referencial da mão: o cabo (+Y da arma; `invertida` = a lâmina sai por −Y) corre no sentido do polegar e o
 * gume (+X) aponta para os nós dos dedos, `giro` graus em volta do cabo.
 */
export function encaixe(T, punho, { giro = 0, invertida = false, contrario = false } = {}) {
  const y = punho.cabo.clone().multiplyScalar((invertida ? -1 : 1) * (contrario ? -1 : 1)), x = punho.nos.clone().applyAxisAngle(y, giro * Math.PI / 180), z = new T.Vector3().crossVectors(x, y);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
}
/** Põe a arma no punho. `pega` = altura do cabo (Y da arma, já na escala final dela) que fica dentro da mão. */
export function naMao(T, arma, punho, giro, pega = 0, _q = new T.Quaternion(), _v = new T.Vector3()) {
  punho.osso.updateWorldMatrix(true, false); punho.osso.getWorldQuaternion(_q).multiply(giro); arma.quaternion.copy(_q);
  arma.position.copy(punho.centro).applyMatrix4(punho.osso.matrixWorld).sub(_v.set(0, pega, 0).applyQuaternion(_q));
}

/**
 * Pose de guarda: braço dobrado até a mão chegar em `onde` e a arma apontar para `ponta`, com o gume para `gume`. Tudo no corpo do
 * personagem, em frações da altura H a partir do quadril e de frente para onde o modelo olha: [direita, cima, frente]. `dobra` diz para onde o cotovelo aponta.
 */
export function poeBraco(T, twoBoneIK, a, lado, punho, giro, { onde, ponta, gume, dobra = [.6, -1, -.3] }) {
  const b = a.bones, R = new T.Vector3(-1, 0, 0).applyQuaternion(a.model.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(), U = new T.Vector3(0, 1, 0), F = new T.Vector3().crossVectors(U, R), Q = b.Hips.getWorldPosition(new T.Vector3());
  const m = v => new T.Vector3().addScaledVector(R, v[0]).addScaledVector(U, v[1]).addScaledVector(F, v[2]);
  const y = m(ponta).normalize(), x = m(gume); x.addScaledVector(y, -x.dot(y)).normalize();
  const arma = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, new T.Vector3().crossVectors(x, y))), mao = arma.multiply(giro.clone().invert());
  const alvo = Q.addScaledVector(m(onde), a.H).sub(punho.centro.clone().multiplyScalar(punho.osso.getWorldScale(new T.Vector3()).x).applyQuaternion(mao));
  twoBoneIK(T, b[lado + 'UpperArm'], b[lado + 'LowerArm'], b[lado + 'Hand'], alvo, m(dobra).normalize(), mao);
  a.model.updateMatrixWorld(true);
}
