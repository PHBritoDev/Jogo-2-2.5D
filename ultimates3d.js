/**
 * MOD 210/212 — quando cada inimigo usa a ultimate (docs/roteiro/M8-POLIMENTO.md e M10-PODERES.md). Só regras.
 * Desde o Marco 10 toda família tem ultimate (powers3d.js); os limiares dependem do nível: chefes duas vezes
 * (abaixo de 50% e de 20% da vida — Mod 435, pedido do criador: nunca acima da metade, no máximo 2), elites uma (50%) e comuns uma (30%).
 */
import { meleeOnlyProfile } from './combat-melee-test-mode.js';
import { kitFor, ultThresholds } from './powers3d.js';
export const ULTIMATES = {
  zarkhael: { kind: 'zarkhael_six_seals', name: 'OS SEIS SELOS DO JUÍZO ETERNO', at: [0.5, 0.2] }, // Mod 435: < 50 %, no máx. 2
  veraxion: { kind: 'veraxion_lunar_devourer', name: 'A QUEDA DO DEVORADOR LUNAR', at: [0.4] }, // MOD 288: filme de ~26 s, UMA vez por luta
  fallen4: { kind: 'veraxion_lunar_devourer', name: 'A QUEDA DO DEVORADOR LUNAR', at: [0.4] }
  // MOD 342: Supernova genérica da Ganância removida (a luta é das três fases autorais, greed-boss3d.js).
};
/** Ultimate deste perfil: { kind, name, at } (ou null). */
export function ultimateFor(profile) {
  if (meleeOnlyProfile(profile)) return null;
  if (ULTIMATES[profile]) return ULTIMATES[profile];
  const k = kitFor(profile); if (!k || !k.ult || k.ult.disabled) return null; // MOD 260: ultimate reservada não sai
  return { kind: k.ult.type, name: k.ult.name, at: ultThresholds(profile) };
}
/** Índice do próximo limiar já cruzado e ainda não usado (ou -1). `used` = quantas já saíram nesta luta. */
export function ultimateDue(profile, hpFrac, used = 0) {
  const u = ultimateFor(profile);
  if (!u || used >= u.at.length) return -1;
  return hpFrac < u.at[used] ? used : -1;
}
