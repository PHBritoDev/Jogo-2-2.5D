// Mod 502 (E3) — moedas que crescem por ato, conversão do que já estava salvo e tetos do servidor.
import test from 'node:test'; import { PROVAS, PREMIO } from '../provas-torre.js'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as M from '../moedas3d.js'; import { SHOP_ITEMS, ACHIEVEMENTS, BESTIARY, killReward, shopStatus } from '../progression3d.js'; import { simula } from '../tools/balanco/jornada.mjs';
import { etapas } from '../tools/seguranca/tabelas.mjs'; import { moedas, MOEDAS } from '../tools/seguranca/monta-migracao.mjs'; import { ATIVIDADES, EXTRA } from '../atividades.js';
import { SIDE_QUESTS, createSideState } from '../sidequests3d.js'; import { migrateProgress } from '../act1-flow.js';
import { SAKURA_RELICS } from '../sakura-relics3d.js'; import { DEMONIOS_ESTRADA, ESPECIES } from '../demonios-estrada.js'; import { LETTER_COINS, CELESTE_REWARD, CARTAS_LETTERS } from '../estrada-cartas3d.js';
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), item = id => SHOP_ITEMS.find(i => i.id === id);

test('cada ato paga mais que o anterior, e o último paga pelo menos 15 vezes o primeiro', () => {
  const g = Array(8).fill(0); for (const l of simula().linhas) g[l.ato] += (l.perfil ? killReward(l.perfil, l.step).gold : 0) * l.n + (l.ouro || 0);
  for (let a = 2; a <= 7; a++) assert.ok(g[a] > g[a - 1], a + ': ' + g[a]); assert.ok(g[7] >= g[1] * 15);
  for (const t of [M.COMUM, M.FORTE, M.CENA]) { assert.equal(t.length, 7); for (let i = 1; i < 7; i++) assert.ok(t[i] > t[i - 1]); }
  assert.equal(killReward('captor', 3).gold, 40); assert.equal(killReward('captor', 33).gold, 1000); assert.equal(typeof killReward('nada', NaN).gold, 'number');
});
test('todo ato tem o que comprar, e um degrau da Forja pede o anterior', () => {
  for (let a = 1; a <= 7; a++) assert.ok(SHOP_ITEMS.some(i => M.atoDaEtapa(i.step) === a), 'ato ' + a);
  assert.match(shopStatus(item('forja2'), { questStep: 35, level: 25, coins: 1e6, owned: new Set() }).reason, /Forja da Espada 1/);
  assert.equal(M.degrausDaForja(new Set(['forja1', 'forja3'])), 1); assert.equal(M.forcaDaForja(new Set()), 1); assert.ok(M.forcaDaForja(new Set(M.DEGRAUS.map(f => f.id))) < 1.25);
  assert.ok(migrateProgress({ version: 6, act1Rev: 2, questStep: 30, owned: ['forja1', 'forja2'] }).owned.includes('forja2')); assert.match(src, /espada\?forcaDaForja\(ownedItems\)/);
});
test('save antigo: compra tudo que já comprava, e converte uma vez só', () => {
  const antes = { magic: 20, magic2: 35, magic3: 70, ultimate: 160, magic_plus: 90, magic2_plus: 120, magic3_plus: 160, skill_x_rupture: 55, skill_twin_portals: 95, skill_judgment_dragon: 140, skill_storm_eye: 150, aurora: 30, vigilia: 110, quantum: 165, celeste: 220 };
  for (let e = 0; e <= 35; e++) for (const [id, velho] of Object.entries(antes)) if (item(id).step <= e) for (const coins of [velho, velho + 7]) assert.ok(M.converteEconomia({ questStep: e, coins }, SHOP_ITEMS).coins >= item(id).cost, e + ' ' + id);
  const c = M.converteEconomia({ questStep: 20, coins: 100 }, SHOP_ITEMS); assert.equal(c.economia, 2); assert.equal(M.converteEconomia(c, SHOP_ITEMS), c);
  for (const coins of [NaN, Infinity, -5, null, [9], 'x']) assert.equal(M.converteEconomia({ coins }, SHOP_ITEMS).coins, 0); assert.equal(M.converteEconomia(null), null);
  assert.match(src, /economia:ECONOMIA/); assert.match(src, /converteEconomia\(raw,SHOP_ITEMS\)/);
});
test('entrega da vila que ficou pendente com o prêmio antigo é paga pelo valor novo', () => {
  const q = SIDE_QUESTS[0], s = { [q.id]: { state: 'done', progress: q.goal.count }, pendingReward: { claimId: 'side:' + q.id + ':v2', questId: q.id, coins: q.reward.coins / 10, xp: q.reward.xp, beforeCoins: 5, afterCoins: 5 + q.reward.coins / 10, beforeXp: 0, afterXp: q.reward.xp } };
  const p = createSideState(s).pendingReward; assert.equal(p.coins, q.reward.coins); assert.equal(p.afterCoins, 5 + q.reward.coins);
});
test('servidor: quem faz tudo que é opcional não passa do teto de nenhuma etapa', () => {
  assert.equal(readFileSync(MOEDAS, 'utf8').replace(/\r\n/g, '\n'), moedas());
  const O = Array(8).fill(0); O[1] += SIDE_QUESTS.reduce((n, q) => n + q.reward.coins, 0) + 60 + 100 + 30 + 50 + 130 + 80; O[3] += SAKURA_RELICS.reduce((n, r) => n + r.coins, 0); O[4] += LETTER_COINS * CARTAS_LETTERS.length + CELESTE_REWARD.coins + 200; O[5] += 350; O[6] += 600;
  for (const a of Object.values(ATIVIDADES)) O[a.ato] += Math.round(M.CENA[a.ato - 1] * (1 + EXTRA)); // Mod 506
  O[4] += Object.keys(PROVAS).length * Math.round(M.CENA[3] * PREMIO.cenas * EXTRA); // Mod 507: as provas da torre sem errar
  for (const a of ACHIEVEMENTS) O[a.id === 'dunas' ? 6 : 1] += a.reward; for (const b of BESTIARY) O[Math.min(7, b.act + (b.id === 'ganancia'))] += b.discoveryReward;
  for (const e of DEMONIOS_ESTRADA) { const a = { road4: 4, via5: 5, rio6: 6 }[e.etapa] || M.atoDaEtapa(e.etapa), st = [1, 9, 15, 21, 25, 27, 31][a - 1]; O[a] += e.moedas + e.foes.reduce((n, f) => n + killReward(ESPECIES[f.kind].perfil, st).gold, 0); }
  let soma = 80, i = 0; const L = simula().linhas; for (const t of etapas()) { for (; i < L.length && L[i].step <= t.etapa; i++) soma += (L[i].perfil ? killReward(L[i].perfil, L[i].step).gold : 0) * L[i].n + (L[i].ouro || 0);
    const op = O.slice(0, M.atoDaEtapa(t.etapa) + 1).reduce((a, b) => a + b); if (t.etapa >= 3) assert.ok(soma + op <= t.moedas, 'etapa ' + t.etapa + ': ' + (soma + op) + ' > ' + t.moedas); }
});
test('número na tela nunca promete moeda que não existe', () => { assert.equal(M.num(12500), '12.500'); assert.equal(M.curto(999999), '999.999'); assert.equal(M.curto(1299999), '1,2 mi'); });
