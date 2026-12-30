/**
 * Mod 548 (B2) — o inimigo lê o poder do herói e tenta sair dele com dash ou pulo.
 *
 * Justo com quem joga: ele reage ao golpe que já saiu (nunca ao botão), precisa estar livre, pode errar o tempo, só tenta de
 * novo depois de alguns segundos e no máximo metade do bando desvia do mesmo golpe. Quem apanhou do mesmo poder antes aprende
 * um pouco. Regra pura: quem anda, pula e fica invulnerável é o motor do bando (enemy1-squad3d.js).
 */
export const LEITURA = Object.freeze({
  chance: Object.freeze({ common: .3, e2: .38, e3: .44, e4: .48, bandit: .3, banditR: .34, banditP: .26, mestra: .4, campeao: .4 }), chefe: .4, aprende: .08, teto: .68,
  espera: [4.5, 7], antes: .13, erro: .16, pulo: .4, impulso: 6.4, dash: 12, tempo: .34, menor: .08
});
/** Cada poder que dá para ler: r = raio do estouro, em = segundos até bater. b e sys vêm do próprio poder. */
export const AVISOS = Object.freeze({
  'magic:launch': (b, s, alvo) => ({ x: alvo.x, z: alvo.z, r: 2.6, em: .5 }),
  'magic3:flight': (b, s, alvo) => ({ x: alvo.x, z: alvo.z, r: 2.4, em: Math.max(.35, Math.hypot(alvo.x - s.bird.x, alvo.z - s.bird.z) / 8) }),
  'skill_x_rupture:travel': (b, s, alvo) => ({ x: alvo.x, z: alvo.z, r: 2.2, em: Math.hypot(alvo.x - s.p.x, alvo.z - s.p.z) / 16, lado: s.dir }),
  'skill_twin_portals:compress': (b, s) => ({ x: s.center.x, z: s.center.z, r: 3.6, em: .42 }),
  'skill_judgment_dragon:fire': (b, s, alvo) => ({ x: alvo.x, z: alvo.z, r: 2.6, em: 1 }),
  'skill_judgment_dragon:engulf': (b, s, alvo) => ({ x: alvo.x, z: alvo.z, r: 3, em: .85 }),
  'skill_storm_eye:aperta': (b, s) => ({ x: s.at.x, z: s.at.z, r: 4.2, em: .4 })
});
let serie = 0;
/** Traduz o evento do poder num perigo no chão, ou null. */
export function perigoDe(id, tipo, b, sys, alvo) {
  const f = AVISOS[id + ':' + tipo]; if (!f) return null; let p; try { p = f(b, sys || {}, alvo); } catch { return null; }
  return p && Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isFinite(p.em) ? { ...p, id: ++serie, poder: id, viram: new Set(), fogem: 0 } : null;
}
export function chanceDeLer(a, vezes = 0) { const L = LEITURA, c = a.T.boss ? L.chefe : L.chance[a.kind] ?? .3; return Math.min(L.teto, c + vezes * L.aprende); }

/** Uma vez por quadro e por inimigo. Devolve a fuga que ele agenda ({t, dx, dz, pula}), ou null. */
export function lePerigos(sq, a) {
  const L = LEITURA; if (!sq.perigos?.length || a.cds.leitura || a.airY > 0 || a.react || a.act && !['move', 'block'].includes(a.act.type)) return null;
  for (const p of sq.perigos) {
    if (p.viram.has(a.id) || p.em < L.menor) continue; const x = a.x - p.x, z = a.z - p.z, d = Math.hypot(x, z); if (d > p.r + a.T.radius) continue;
    p.viram.add(a.id); if (p.fogem >= Math.max(1, Math.ceil(sq.alive.length / 2))) continue;
    if (sq.rand() >= chanceDeLer(a, sq.apanhou?.[p.poder] || 0)) continue;
    p.fogem++; a.cds.leitura = L.espera[0] + sq.rand() * (L.espera[1] - L.espera[0]);
    let dx = x, dz = z; if (p.lado || d < .4) { const l = p.lado || { x: Math.sin(a.yaw), z: Math.cos(a.yaw) }, s = sq.rand() < .5 ? 1 : -1; dx = l.z * s; dz = -l.x * s; }
    const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; if (sq.blocked(a.x + dx * 2.5, a.z + dz * 2.5)) { dx = -dx; dz = -dz; }
    return { type: 'foge', t: Math.max(.03, p.em - L.antes + (sq.rand() - .5) * 2 * L.erro), dx, dz, pula: sq.rand() < L.pulo };
  }
  return null;
}
/** O tempo dos perigos anda aqui; quem estava dentro quando bateu e não saiu ensina o bando. */
export function andaPerigos(sq, dt) {
  if (!sq.perigos?.length) return; for (const p of sq.perigos) { p.em -= dt; if (p.em <= 0 && !p.contou) { p.contou = true; if (p.viram.size > p.fogem) (sq.apanhou ||= {})[p.poder] = Math.min(4, (sq.apanhou[p.poder] || 0) + 1); } }
  sq.perigos = sq.perigos.filter(p => p.em > -.3);
}
