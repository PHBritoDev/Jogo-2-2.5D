/**
 * Mod 553 — postura dos moradores. Os clipes da biblioteca foram redirecionados de um corpo com outra pose de repouso: a diferença virou costas
 * curvadas ("corcunda") em escutar e conversar, ombro erguido e braço aberto com a palma para a frente em todos os parados. Aqui cada clipe é
 * corrigido uma vez, ao carregar: a pose MÉDIA volta para o corpo ereto, o ombro desce, o braço pende ao lado, e o movimento continua inteiro.
 */
const EM_PE = /^(idle|stand|talk|listen|short_breathe|agree|wave)/i, TRONCO = /^(spine|chest|upperchest|neck|head)$/i, ANDA = /^walk/i;
export const AJUSTE = Object.freeze({ curva: .22, ombro: 9, abre: 13, giraBraco: 18, giraAntebraco: 34 });
/** Clipes que recebem a correção: 'pe' (corpo todo), 'anda' (só o ombro) ou null (sentado, deitado, colhendo, lutando). */
export const tipoDoClipe = nome => EM_PE.test(nome) ? 'pe' : ANDA.test(nome) ? 'anda' : null;
export function endireita(THREE, clipe, corpo) {
  const tipo = tipoDoClipe(clipe.name); if (!tipo || clipe.userData?.reto || !corpo?.skeleton) return clipe; (clipe.userData ??= {}).reto = true;
  const Q = THREE.Quaternion, V = THREE.Vector3, G = Math.PI / 180, O = new Map(), S = corpo.skeleton, m = new THREE.Matrix4();
  S.bones.forEach((b, i) => { const w = new THREE.Matrix4().copy(S.boneInverses[i]).invert(), p = new V(), q = new Q(); w.decompose(p, q, new V()); O.set(b.name.toLowerCase(), { b, p, q }); }); // repouso, no espaço do corpo
  const pai = n => { const o = O.get(n); return o && O.get(o.b.parent?.name.toLowerCase()); }, local = n => { const o = O.get(n), P = pai(n); return P ? P.q.clone().invert().multiply(o.q) : o.q.clone(); };
  const trilha = n => clipe.tracks.find(t => t.name.toLowerCase() === n + '.quaternion'), media = t => { const s = [0, 0, 0, 0], v = t.values; for (let i = 0; i < v.length; i += 4) { const k = v[i] * v[0] + v[i + 1] * v[1] + v[i + 2] * v[2] + v[i + 3] * v[3] < 0 ? -1 : 1; for (let c = 0; c < 4; c++) s[c] += v[i + c] * k; } return new Q(...s).normalize(); };
  const troca = (t, de, para) => { const k = para.clone().multiply(de.clone().invert()), q = new Q(), v = t.values = Float32Array.from(t.values); for (let i = 0; i < v.length; i += 4) q.fromArray(v, i).premultiply(k).toArray(v, i); }; // a oscilação em volta da média é a mesma
  const antes = new Map(), depois = new Map(), mundo = (M, n) => { const o = O.get(n); if (!o) return new Q(); if (!M.has(n)) { const P = o.b.parent?.name.toLowerCase(), t = trilha(n); M.set(n, (O.has(P) ? mundo(M, P).clone() : new Q()).multiply(t ? media(t) : local(n))); } return M.get(n); };
  const nomes = [...O.keys()].filter(n => trilha(n)); for (const n of nomes) mundo(antes, n);
  if (tipo === 'pe') for (const n of nomes) if (TRONCO.test(n)) { const t = trilha(n), M = media(t); troca(t, M, local(n).slerp(M, AJUSTE.curva)); }
  for (const [lado, s] of [['left', 1], ['right', -1]]) {
    const om = lado + 'shoulder', br = lado + 'upperarm', an = lado + 'lowerarm', mao = lado + 'hand', to = trilha(om), tb = trilha(br), ta = trilha(an); if (!to || !tb || !O.has(mao)) continue;
    const eixoL = new V(0, 0, 1), Pq = mundo(depois, O.get(om).b.parent.name.toLowerCase()).clone(), mo = media(to), reto = tipo === 'pe' ? local(om).slerp(mo, .3) : mo.clone(), k = tipo === 'pe' ? 1 : .6;
    const desce = new Q().setFromAxisAngle(eixoL, -s * AJUSTE.ombro * G * k); troca(to, mo, Pq.clone().invert().multiply(desce).multiply(Pq).multiply(reto)); // só depois do tronco já corrigido
    const osso = new V().copy(O.get(an).p).sub(O.get(br).p).applyQuaternion(O.get(br).q.clone().invert()).normalize(), quer = antes.get(br).clone(), d = osso.clone().applyQuaternion(quer), Pb = mundo(depois, om).clone();
    if (tipo === 'pe' && d.y < -.72) { // braço solto: cai ao lado do corpo, a palma vira para a coxa
      const a = AJUSTE.abre * G, alvo = new V(s * Math.sin(a), -Math.cos(a), Math.max(-.02, Math.min(.12, d.z))).normalize(); quer.premultiply(new Q().setFromUnitVectors(d, alvo)).premultiply(new Q().setFromAxisAngle(alvo, s * AJUSTE.giraBraco * G));
      if (ta) { const e = new V().copy(O.get(mao).p).sub(O.get(an).p).applyQuaternion(O.get(an).q.clone().invert()).normalize(), g = new Q().setFromAxisAngle(e, s * AJUSTE.giraAntebraco * G), q = new Q(), v = ta.values = Float32Array.from(ta.values); for (let i = 0; i < v.length; i += 4) q.fromArray(v, i).multiply(g).toArray(v, i); }
    }
    troca(tb, media(tb), Pb.invert().multiply(quer));
  }
  return clipe;
}
