/**
 * Mod 474 — tabelas que o servidor usa para conferir o progresso, tiradas das regras do próprio jogo.
 * `node tools/seguranca/tabelas.mjs` mostra o SQL; o teste tests/seguranca-mod474.test.mjs compara com a migração.
 * Teto por etapa = campanha até ali com folga + tudo o que é opcional. O que passa do teto é cortado, não vira punição.
 */
import { SHOP_ITEMS, ACHIEVEMENTS, BESTIARY, killReward } from '../../progression3d.js';
import { LAST_STEP } from '../../act1-flow.js';
import { VOO } from '../../voo3d.js';
import { simula } from '../balanco/jornada.mjs';

export const ASAS_ETAPA = 25;
export function itens() {
  return [...SHOP_ITEMS.map(i => ({ id: i.id, custo: i.cost, nivel: i.level, etapa: i.step, requer: i.requires || null })),
    { id: VOO.item, custo: 0, nivel: 1, etapa: ASAS_ETAPA, requer: null }];
}
export function etapas() {
  const ouro = Array(LAST_STEP + 1).fill(0), xp = Array(LAST_STEP + 1).fill(0), seg = Array(LAST_STEP + 1).fill(0);
  for (const l of simula().linhas) {
    const r = l.perfil ? killReward(l.perfil) : { xp: 0, gold: 0 };
    ouro[l.step] += r.gold * l.n + (l.ouro || 0); xp[l.step] += r.xp * l.n + (l.xp || 0); seg[l.step] += l.segundos;
  }
  const opc = ACHIEVEMENTS.reduce((n, a) => n + a.reward, 0) + BESTIARY.reduce((n, b) => n + b.discoveryReward, 0);
  const out = []; let o = 0, x = 0;
  // a luta da etapa paga ANTES de a etapa virar: o teto da etapa já inclui o que se ganha nela
  for (let e = 0; e <= LAST_STEP; e++) {
    o += ouro[e]; x += xp[e];
    out.push({ etapa: e, moedas: Math.round(o * 1.3 + 60 + Math.min(1, e / 20) * (opc + 260)), xp: Math.round(x * 1.35 + 150 + e * 60), segundos: Math.round(3 + (e ? seg[e - 1] * .25 : 0)) });
  }
  return out;
}
const q = v => (v === null ? 'null' : typeof v === 'number' ? String(v) : `'${v}'`);
export function sql() {
  return 'insert into jogo.item (id, custo, nivel, etapa, requer) values\n' + itens().map(i => `  (${[i.id, i.custo, i.nivel, i.etapa, i.requer].map(q).join(', ')})`).join(',\n') + ';\n' +
    'insert into jogo.etapa (etapa, moedas, xp, segundos) values\n' + etapas().map(e => `  (${e.etapa}, ${e.moedas}, ${e.xp}, ${e.segundos})`).join(',\n') + ';\n' +
    'insert into jogo.conquista (id, premio, meta, contador) values\n' + ACHIEVEMENTS.map(a => `  (${[a.id, a.reward, a.goal, a.stat].map(q).join(', ')})`).join(',\n') + ';\n';
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) process.stdout.write(sql());
