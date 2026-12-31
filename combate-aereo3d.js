/**
 * Mod 549 (B6) — combos especiais no ar. Regras puras: nada de three.js aqui.
 *
 * Sequência no ar: corte, corte, corte, descida. Em cima dela entram três coisas que o jogador provoca sem botão novo:
 *  - Broca: o alvo está longe → o herói deita no ar e vai girando até ele, com a lâmina abrindo uma espiral, e sai por cima.
 *  - Roda: depois de um corte, esperar um instante antes do próximo → cambalhotas com a espada, que levam o inimigo junto.
 *  - Pisão: pular em cima do inimigo → usa o corpo dele de degrau e o combo recomeça.
 * Cada especial vale uma vez por salto; o pisão devolve os dois.
 */
export const AR = Object.freeze({
  cortes: 3,
  broca: { de: 3.1, ate: 9.6 },
  roda: { espera: [.08, .8], alcance: 3.6 },
  pisao: { alcance: 1.75, abaixo: .5, acima: 1.9, impulso: 8.4, vezes: 3, protege: .3 },
});
export const novoAr = () => ({ broca: false, roda: false, pisoes: 0, corteEm: -9 });
/** O que o próximo golpe no ar vira. n = cortes já dados; dist = metros até o alvo (null = sem alvo); parado = s desde o último corte. */
export function golpeNoAr({ n = 0, dist = null, parado = 99, alto = true, ar = novoAr() } = {}) {
  if (dist != null && !ar.broca && dist >= AR.broca.de && dist <= AR.broca.ate) return 'broca';
  if (n > 0 && !ar.roda && dist != null && dist <= AR.roda.alcance && parado >= AR.roda.espera[0] && parado <= AR.roda.espera[1]) return 'roda';
  return n >= AR.cortes && alto ? 'plunge' : 'air';
}
/** Alvo que serve de degrau: o mais perto dentro do alcance, com o herói na altura do corpo ou logo acima da cabeça. */
export function degrau(p, alvos, ar = novoAr()) {
  if (ar.pisoes >= AR.pisao.vezes) return null; let melhor = null, m = AR.pisao.alcance;
  for (const t of alvos) { if (!t?.alive) continue; const topo = t.y + (t.height || 1.8) * .5, dy = p.y - topo; if (dy < -(t.height || 1.8) * AR.pisao.abaixo || dy > AR.pisao.acima) continue; const d = Math.hypot(t.x - p.x, t.z - p.z) - (t.radius || .5) + .5; if (d < m) { m = d; melhor = t; } }
  return melhor;
}
/* Os dois usam o mesmo corpo em todas as espadas; a cor, o rastro e o dano vêm da espada na mão. */
const BASE = {
  broca: { name: 'Broca', clip: 'Triple_Combo_Attack', start: 1.10, end: 1.76, open: .06, close: .52, rehit: [.20, .30, .40], dmg: .52, speed: .92, until: .34, warp: { max: 9.2, speed: 34 }, aim: { r: 1.25, ang: -.61 }, hitstop: .035, shake: .03, voltas: 3, tomba: 1.32, pattern: 'broca', cancelAt: .57 },
  roda: { name: 'Roda', clip: 'Weapon_Combo', start: .98, end: 1.44, open: .07, close: .38, rehit: [.18, .28], dmg: .74, speed: .74, until: .16, warp: { max: 2.6, speed: 20 }, aim: { r: 1.35, ang: 0 }, hitstop: .045, shake: .05, voltas: 2, pattern: 'roda', cancelAt: .41, lift: 5.4 },
};
export const ESPECIAIS = Object.keys(BASE);
export const especialId = q => `Prota302_${q}_0`;
export const especialSegments = () => ESPECIAIS.map(q => ({ id: especialId(q), clip: BASE[q].clip, start: BASE[q].start, end: BASE[q].end }));
/** Definição no formato do SwordRites. `peso` = dano por golpe aéreo da própria espada: a lenta bate forte, a rápida bate fraco. */
export function especialDef(q, peso = 1, trail = 1.9) {
  const m = BASE[q]; if (!m) return null; const duration = m.end - m.start;
  return { ...m, especial: q, id: especialId(q), step: 0, count: 1, duration, multiplier: m.dmg * peso, warp: { ...m.warp, until: m.until }, trail, energy: null, projected: null, hit: 'physical', drive: true, chain: .5, buffer: .05 };
}
const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** Corpo durante o especial: `rola` = giro em volta do próprio corpo, `tomba` = inclinação para a frente (rad). Começa e acaba em pé. */
export function corpoNoAr(def, t) {
  const u = Math.max(0, Math.min(1, t / def.duration));
  if (def.especial === 'roda') return { rola: 0, tomba: def.voltas * Math.PI * 2 * (u * .55 + suave(u) * .45) };
  const deita = suave(u / .16) * (1 - suave((u - .74) / .26));
  return { rola: def.voltas * Math.PI * 2 * (u * .6 + suave(u) * .4), tomba: def.tomba * deita };
}
/** Velocidade vertical para chegar na altura do alvo na hora do corte (a broca sobe e desce mirando o peito, sem raspar no chão). */
export function subidaDaBroca({ y, alvo, piso, falta }) { const quer = Math.max(piso + .7, alvo - 1); return Math.max(-15, Math.min(15, (quer - y) / Math.max(.05, falta))); }
