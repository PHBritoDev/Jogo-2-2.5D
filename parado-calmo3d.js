/**
 * Mod 458 (D5) — repouso calmo. O clipe "Idle" que veio do Meshy no Anjo-guia e na Mira não é um repouso: em 4 s o quadril
 * gira 90° e a cabeça vai de um ombro ao outro (+100° a -143°). Era isso que o criador via como "ficar olhando pro lado
 * exageradamente" no meio da conversa. Aqui o mesmo clipe é puxado para a pose inicial (que olha para a frente) e só uma
 * fração do movimento sobra: peso trocando de perna e peito respirando.
 */
/** Copia o clipe com cada osso preso à pose do primeiro quadro; `sobra` é a parte do movimento que continua (0 a 1). */
export function acalmaParado(T, clipe, sobra = .1) {
  const c = clipe.clone(), a = new T.Quaternion(), b = new T.Quaternion();
  for (const t of c.tracks) { const v = t.values, n = t.getValueSize();
    if (t.name.endsWith('.quaternion')) { a.fromArray(v, 0); for (let i = n; i < v.length; i += n) { b.fromArray(v, i); if (a.dot(b) < 0) b.set(-b.x, -b.y, -b.z, -b.w); b.slerpQuaternions(a, b.clone(), sobra).toArray(v, i); } }
    else for (let i = n; i < v.length; i++) v[i] = v[i % n] + (v[i] - v[i % n]) * sobra; }
  c.userData = { ...(clipe.userData || {}), calmo: sobra }; return c;
}
/** Troca, numa lista de clipes, só o de repouso. */
export const comRepousoCalmo = (T, clipes, sobra) => clipes.map(c => /^idle$/i.test(c.name) ? acalmaParado(T, c, sobra) : c);

/**
 * Mod 544 — respiração do herói. O clipe calmo do Meshy balançava a cabeça 40° para os lados e 48° para cima e para baixo:
 * parecia bêbado. Aqui o corpo fica numa pose só do clipe e o que se mexe é o ar entrando: barriga, peito, ombros e pescoço,
 * um depois do outro (Animation Mentor), inspirar mais curto que soltar, e a cabeça desfaz o balanço para o olhar ficar parado.
 */
export const RESPIRA = Object.freeze({ dura: 4.4, quadros: 30, sobe: .42 });
/** Quanto ar há no peito (0 a 1) no ponto `u` da volta (0 a 1). Começa e termina vazio, sem tranco. */
export function ar(u) { u = ((u % 1) + 1) % 1; const s = RESPIRA.sobe, k = u < s ? u / s : 1 - (u - s) / (1 - s); return k * k * (3 - 2 * k); }
/** [osso, eixo no corpo (x = inclina, z = ombro sobe), graus, atraso na volta] */
const PARTES = [['Spine', 'x', -.5, 0], ['Chest', 'x', -.9, .03], ['UpperChest', 'x', -1.1, .06], ['LeftShoulder', 'z', 1.5, .08], ['RightShoulder', 'z', -1.5, .08], ['Neck', 'x', 1.3, .07], ['Head', 'x', .9, .1]];
export function respiraDe(T, raiz, clipe, { pose = 0, nome = clipe.name, forca = 1 } = {}) {
  const ossos = {}; raiz.traverse(o => { if (o.isBone && !ossos[o.name]) ossos[o.name] = o; });
  const guarda = Object.values(ossos).map(o => [o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
  const mix = new T.AnimationMixer(raiz), a = mix.clipAction(clipe); a.play(); mix.setTime(pose); raiz.updateMatrixWorld(true);
  const n = RESPIRA.quadros, tempos = Array.from({ length: n + 1 }, (_, i) => i / n * RESPIRA.dura), trilhas = [], base = raiz.getWorldQuaternion(new T.Quaternion()), qp = new T.Quaternion(), giro = new T.Quaternion(), eixo = new T.Vector3();
  const partes = new Map(PARTES.map(p => [p[0], p]));
  for (const t of clipe.tracks) {
    const [nomeOsso, prop] = t.name.split('.'), o = ossos[nomeOsso]; if (!o || !o[prop]) continue;
    const p = prop === 'quaternion' && partes.get(nomeOsso);
    if (!p) { trilhas.push(new t.constructor(t.name, [0], o[prop].toArray())); continue; }
    o.parent.getWorldQuaternion(qp).invert(); eixo.set(p[1] === 'x' ? 1 : 0, 0, p[1] === 'z' ? 1 : 0).applyQuaternion(base).applyQuaternion(qp).normalize();
    const v = []; for (let i = 0; i <= n; i++) v.push(...giro.setFromAxisAngle(eixo, p[2] * forca * Math.PI / 180 * ar(i / n - p[3])).multiply(o.quaternion).toArray());
    trilhas.push(new T.QuaternionKeyframeTrack(t.name, tempos, v));
  }
  a.stop(); mix.uncacheRoot(raiz); for (const [o, p, q, s] of guarda) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); } raiz.updateMatrixWorld(true);
  const c = new T.AnimationClip(nome, RESPIRA.dura, trilhas); c.userData = { respira: true }; return c;
}

/**
 * Mod 558 — a guarda do herói. O clipe de combate deixava o rosto 32° para o lado e o corpo balançando 10 cm sem parar.
 * Sobra um terço do balanço e o pescoço devolve o olhar para a frente, onde está o inimigo.
 */
export function guardaFirme(T, raiz, clipe, { sobra = .34, lado = 26, cima = -14 } = {}) {
  const c = acalmaParado(T, clipe, sobra), ossos = {}; raiz.traverse(o => { if (o.isBone && !ossos[o.name]) ossos[o.name] = o; });
  const guarda = Object.values(ossos).map(o => [o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]), mix = new T.AnimationMixer(raiz), a = mix.clipAction(c); a.play(); mix.setTime(0); raiz.updateMatrixWorld(true);
  const base = raiz.getWorldQuaternion(new T.Quaternion()), qp = new T.Quaternion(), eixo = new T.Vector3(), g = new T.Quaternion(), h = new T.Quaternion(), q = new T.Quaternion(), rad = Math.PI / 180;
  for (const [nome, parte] of [['Neck', .45], ['Head', .55]]) {
    const o = ossos[nome], t = c.tracks.find(x => x.name === nome + '.quaternion'); if (!o || !t) continue; o.parent.getWorldQuaternion(qp).invert();
    g.setFromAxisAngle(eixo.set(0, 1, 0).applyQuaternion(base).applyQuaternion(qp).normalize(), lado * parte * rad); h.setFromAxisAngle(eixo.set(1, 0, 0).applyQuaternion(base).applyQuaternion(qp).normalize(), cima * parte * rad); g.multiply(h);
    for (let i = 0; i < t.values.length; i += 4) q.fromArray(t.values, i).premultiply(g).toArray(t.values, i);
  }
  a.stop(); mix.uncacheRoot(raiz); for (const [o, p, r, s] of guarda) { o.position.copy(p); o.quaternion.copy(r); o.scale.copy(s); } raiz.updateMatrixWorld(true);
  c.userData = { ...(clipe.userData || {}), guarda: true }; return c;
}
