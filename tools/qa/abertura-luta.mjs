/* C6 — mede a luta da abertura (lógica pura de loading-waves3d.js), por chefe, na duração real de cada confronto.
   Uso: node tools/qa/abertura-luta.mjs  → tabela: NPCs no teto, golpes do chefe, % do tempo do chefe parado,
   dashes, saltos, golpes dos NPCs que acertam o chefe, defesas/esquivas, quedas e levantadas. */
import { createWaveFight, WAVE_CAPS } from '../../loading-waves3d.js';
import { readFileSync } from 'node:fs';
// SEGMENTS vem de loading-battle3d.js (que importa Three): lido do texto para rodar no Node
const SEGMENTS = Function('return ' + readFileSync(new URL('../../loading-battle3d.js', import.meta.url), 'utf8').match(/export const SEGMENTS = (\[[\s\S]*?\n\]);/)[1])();
const out = {};
for (const seg of SEGMENTS.filter(s => s.boss)) {
  const f = createWaveFight({ boss: seg.boss, seed: 377 + Math.round(seg.from * 10), arena: { x: seg.arena[0], z: seg.arena[1], r: seg.boss === 'ganancia' ? 10 : 9 } });
  const dt = 1 / 60; let still = 0, swingStill = 0, px = f.B.x, pz = f.B.z, T = 0, ev = {};
  for (let i = 0; i < seg.fight * 60; i++) { const e = f.step(dt); for (const x of e) ev[x.type] = (ev[x.type] || 0) + 1; const v = Math.hypot(f.B.x - px, f.B.z - pz) / dt; px = f.B.x; pz = f.B.z; T += dt; if (v < .3 && !f.B.air) { still += dt; if (f.B.st === 'attack' || f.B.st === 'combo') swingStill += dt; } }
  const s = f.stats();
  out[seg.boss] = { seg: seg.fight, teto: s.cap, golpes: ev.bossSwing || 0, paradoPct: Math.round(still / T * 100), golpeParadoPct: Math.round(swingStill / T * 100), dash: ev.dash || 0, salto: ev.jump || 0, npcGolpes: s.npcHits, npcAcertaChefe: ev.bossHurt || 0, aparou: s.parries, contraNpc: s.npcCounters || 0, repos: s.repositions || 0, defesa: s.blocked, esquiva: ev.evaded || 0, derrotas: s.defeated, caiu: ev.knockdown || 0, levantou: ev.arise || 0, vazio: s.whiffs };
}
console.table(out);
