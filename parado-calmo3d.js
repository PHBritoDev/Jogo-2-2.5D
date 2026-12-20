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
