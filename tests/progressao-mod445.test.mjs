/** Mod 445 — N5 (nível, mana, poderes e loja) e C5 (mini-chefes de verdade). */
import { CENA } from '../moedas3d.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SHOP_ITEMS, LEVELS, XP_REWARDS, KILL_REWARDS, killReward, levelFromXp, statsForLevel, shopStatus, ACHIEVEMENTS, BESTIARY } from '../progression3d.js';
import { regenMana, manaFromHit, MANA, SKILLS } from '../skills3d.js';
import { unlockedItems, freshUnlocks, levelGains, nextGoal, shopBadge, HOWTO, howTo } from '../unlock3d.js';
import { migrateProgress, ACT1 } from '../act1-flow.js';
import { ACT2 } from '../act2-flow.js';
import { ACT3N } from '../act3-flow.js';
import { TRENO } from '../gelo3d.js';
import { ONDAS } from '../cerco3.js';
import { ESPECIES } from '../demonios-estrada.js';
import { ACT4N } from '../act4-flow.js';
import { MINI, MINI_KINDS, MINI_MOVES, miniHp } from '../miniboss3d.js';
import { KINDS } from '../enemy1-squad3d.js';
import { BOSS_MOVES } from '../boss-choreography3d.js';

const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

const CERCO_FOES = {}; for (const [k] of ONDAS.flatMap(o => o.foes)) CERCO_FOES[ESPECIES[k].perfil] = (CERCO_FOES[ESPECIES[k].perfil] || 0) + 1;
/** Caminho principal, sem missões de lado: [etapa em que termina, inimigos, XP e moedas da história]. */
const JOURNEY = [
  [2, { bandit1: 5 }, 0, ACT1.purse - ACT1.bribe], [3, { captor: 3 }, 0, 0], [4, { captor: 2 }, 0, ACT1.rescueReward],
  [5, { captor: 3 }, XP_REWARDS.rescue, 0], [6, { captor: 5 }, 0, 0], [7, { warden: 1 }, 0, ACT1.wardenReward + ACT1.portalReward], [8, {}, XP_REWARDS.vhazrael, ACT1.vhazraelReward],
  [12, { demon2: ACT2.gateEnemies }, 0, 0], [13, { demon2: ACT2.labEnemies + ACT2.deepEnemies, miniboss2: 1 }, 0, 0], [14, {}, ACT2.xp, ACT2.reward],
  [16, { demon3: TRENO.foes.length }, XP_REWARDS.rescue * 3, CENA[2] * 2], [18, CERCO_FOES, XP_REWARDS.rescue * 4 + XP_REWARDS.ruin, CENA[2] * 4 + 180], [19, { demon3: ACT3N.hallFoes + ACT3N.vaultFoes }, XP_REWARDS.ruin, 180], [21, {}, ACT3N.xp, ACT3N.reward],
  [22, { bandit4: ACT4N.bandits }, 0, 0], [23, { demon4: 12, miniboss4: 1, leader4: 1 }, 0, 0], [25, {}, ACT4N.xp, ACT4N.reward]
];
function walk() {
  let xp = 0, gold = 0; const at = {};
  for (const [step, foes, sx, sg] of JOURNEY) { for (const [p, n] of Object.entries(foes)) { xp += killReward(p).xp * n; gold += killReward(p, step - 1).gold * n; } xp += sx; gold += sg; at[step] = { level: levelFromXp(xp), gold, xp }; }
  return at;
}
const atStep = (at, step) => at[Math.max(...Object.keys(at).map(Number).filter(s => s <= step))];

test('N5: no caminho principal o jogador já tem o nível de cada poder e espada quando a etapa dele chega', () => {
  const at = walk();
  for (const i of SHOP_ITEMS.filter(i => !i.disabled && i.step <= 25)) assert.ok(atStep(at, i.step + 1).level >= i.level, i.id + ': nível ' + atStep(at, i.step + 1).level + ' na etapa ' + i.step + ', precisa de ' + i.level);
  assert.ok(at[8].level < LEVELS.length && at[14].level < LEVELS.length, 'o nível máximo não chega cedo');
});
test('N5: o ouro da jornada paga os poderes do Ato I e obriga a escolher depois', () => {
  const at = walk(), cost = max => SHOP_ITEMS.filter(i => !i.disabled && i.step <= max).reduce((a, i) => a + i.cost, 0);
  const extra = ACHIEVEMENTS.reduce((a, x) => a + x.reward, 0);
  assert.ok(at[4].gold >= 200, 'a primeira Palavra cabe no bolso logo que libera');
  assert.ok(at[8].gold + extra >= cost(8), 'Ato I: dá para comprar tudo com as conquistas');
  assert.ok(at[14].gold >= 2400, 'a ultimate é alcançável no Ato II');
  assert.ok(at[21].gold < cost(21), 'não dá para comprar tudo só andando: há escolha');
});
test('N5: todo perfil de inimigo da jornada paga o que vale; mini-chefe paga mais que o comum do ato', () => {
  for (const [mini, common] of [['warden', 'captor'], ['miniboss2', 'demon2'], ['miniboss3', 'demon3'], ['miniboss4', 'demon4'], ['leader4', 'demon4']]) assert.ok(killReward(mini).xp >= killReward(common).xp * 2, mini);
  assert.equal(killReward('demon3').beast, 'zealot'); assert.equal(killReward('demon4').beast, 'hollow'); assert.equal(killReward('bandit1').beast, null);
  const beasts = new Set([...BESTIARY.map(b => b.id), 'sentry']); for (const r of Object.values(KILL_REWARDS)) assert.ok(r.beast === null || beasts.has(r.beast));
  for (const p of new Set([...src.matchAll(/startPack\(\{rig:'[^']+',profile:'([^']+)'/g)].map(m => m[1]))) if (p !== 'mestra') /* Mod 549: ela não morre; quem vence recebe DUELO.xp e a espada */ assert.ok(Object.hasOwn(KILL_REWARDS, p), p + ' sem recompensa própria');
});
test('N5: a mana máxima cresce com o nível e é usada no jogo', () => {
  assert.ok(statsForLevel(12).maxMana > statsForLevel(1).maxMana);
  assert.equal(regenMana(140, 10, false, 148), 148); assert.equal(regenMana(99, 10, false), MANA.max);
  assert.equal(manaFromHit(147, -1e9, 0, 148).mana, 148);
  assert.ok(statsForLevel(13).maxMana >= SKILLS.ultimate.mana + SKILLS.magic2.mana, 'com a ultimate liberada ainda sobra mana para outro poder');
  assert.ok(!/playerMana=MANA\.max;pending|Math\.min\(MANA\.max,playerMana/.test(src));
});
test('N5: liberar, anunciar uma vez, contar na setinha e ensinar', () => {
  const base = { questStep: 4, level: 1, coins: 500, owned: new Set() };
  assert.deepEqual(unlockedItems({ questStep: 0, level: 12, owned: new Set() }), [], 'no começo é só a espada');
  assert.equal(nextGoal(base).id, 'magic');
  const ctx = { ...base, level: 3 }, fresh = freshUnlocks(ctx).map(i => i.id); assert.deepEqual(fresh, ['magic']);
  assert.deepEqual(freshUnlocks(ctx, new Set(fresh)), []);
  assert.equal(shopBadge(ctx).count, 1); assert.equal(shopBadge({ ...ctx, coins: 0 }, new Set(fresh)).count, 0, 'visto e sem dinheiro: a setinha some');
  assert.equal(shopBadge({ ...ctx, coins: 250 }, new Set(fresh)).affordable, 1);
  assert.deepEqual(levelGains(1, 2), { level: 2, hp: statsForLevel(2).maxHP - 500, mana: statsForLevel(2).maxMana - statsForLevel(1).maxMana, damage: Math.round(statsForLevel(2).damageBonus * 100) });
  for (const i of SHOP_ITEMS.filter(i => !i.disabled)) { assert.ok(HOWTO[i.id]?.length >= 2, i.id + ' sem explicação'); for (const k of [null, '2']) assert.ok(!howTo(i.id, k).join(' ').includes('{K}'), i.id); }
  assert.match(howTo('magic', '1')[0], /^Aperte 1:/);
});
test('N5: o salvamento guarda o que já foi anunciado e visto, e a Quantum continua equipada ao voltar', () => {
  const s = migrateProgress({ version: ACT1.version, questStep: 17, owned: ['quantum'], sword: 'quantum', announced: ['magic'], shopSeen: ['magic', 'magic'] });
  assert.deepEqual([s.announced, s.shopSeen, s.sword], [['magic'], ['magic'], 'quantum']);
  assert.equal(migrateProgress({ version: ACT1.version, questStep: 8 }).announced, null, 'save antigo: sem fila de cartões');
  assert.ok(src.includes('announced:[...announcedShop],shopSeen:[...shopSeen]'));
});
test('C5: mini-chefes maiores, com mais vida, golpes próprios, salto e IA de chefe', () => {
  for (const k of MINI_KINDS) {
    assert.ok(MINI[k].height >= 1.4 && KINDS[k].brain && KINDS[k].mini !== undefined, k);
    assert.ok(miniHp(k, 100) >= 300, k); assert.ok(MINI_MOVES[k === 'e4boss' ? 'warden' : k].every(m => BOSS_MOVES[k === 'e4boss' ? 'warden' : k].includes(m)), k);
  }
  for (const k of ['e2boss', 'e3boss', 'e4boss']) assert.equal(typeof KINDS[k].bdAir, 'function', k);
  assert.ok(miniHp('warden', ACT1.wardenHp) < 3000);
});
test('Mod 445: tudo o que a loja vende continua com o jogador depois de recarregar', () => {
  const ids = SHOP_ITEMS.filter(i => !i.disabled).map(i => i.id), s = migrateProgress({ version: ACT1.version, questStep: 27, owned: ids });
  assert.deepEqual([...s.owned].sort(), [...ids].sort());
});
test('C4: com menos vida o chefe e o mini-chefe usam mais poder, sem largar a espada', async () => {
  const { Enemy1Squad } = await import('../enemy1-squad3d.js'); await import('../veraxion-squad3d.js'); await import('../zarkhael-squad3d.js'); await import('../vorgazhek3d.js'); await import('../greed-boss3d.js');
  const run = (kind, hp) => { let power = 0, sword = 0; for (const seed of [3, 7, 11, 19]) for (const back of [0, 1]) {
    let on = false; const sq = new Enemy1Squad({ seed, meleeTrace: (a, act, t) => Math.hypot(t.x - a.x, t.z - a.z) <= 3.1, damageTarget: () => 'hit' }); sq.kitBridge = { ready: () => true, fire: () => true, busy: () => false };
    sq.hitWindow = (a, m, n) => { if (m.win === undefined) m.win = m.hits.map(h => [h - .1, h + .11]); return m.win[n]; }; // como o runtime do navegador: grava no golpe
    const o = sq.event.bind(sq); sq.event = (t, d) => { if (on && t === 'bdPower') power++; if (on && t === 'windup') sword++; return o(t, d); };
    const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .4, height: 1.85, alive: true, priority: 1, ccResist: 0 }; sq.setTargets([h]); const [a] = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind }]);
    for (let i = 0; i < 60 * 40; i++) { if (i === 120 && hp < 1) sq.damageActor(a, a.hp - a.maxHp * hp, { by: 'hero', kind: 'spell' }); if (i === 420) on = true; const d = Math.hypot(a.x - h.x, a.z - h.z) || 1, v = back ? -2.6 : 0; h.vx = (a.x - h.x) / d * v; h.vz = (a.z - h.z) / d * v; if (Math.hypot(h.x + h.vx / 60, h.z + h.vz / 60) < 14) { h.x += h.vx / 60; h.z += h.vz / 60; } sq.update(1 / 60); assert.ok(!a.act?.move || a.act.t <= a.act.dur + .1, kind + ': golpe preso em ' + a.act?.move?.id); }
  } return { power, sword }; };
  for (const k of ['vorgazhek', 'zarkhael', 'veraxion', 'greedA', 'warden', 'e4boss']) { const full = run(k, 1), low = run(k, .14); assert.ok(low.power > full.power * 1.15, `${k}: ${full.power} → ${low.power} poderes`); assert.ok(low.sword > full.sword * .5, `${k}: espada ${full.sword} → ${low.sword}`); }
});
test('C5: nenhuma chave de treino deixa mini-chefe sem poder no jogo publicado', () => {
  for (const f of ['enemy2-squad3d.js', 'enemy3-squad3d.js', 'enemy4-squad3d.js', 'miniboss3d.js']) assert.ok(!/BISHOP_DUEL_ONLY/.test(readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f);
  for (const k of ['e2boss', 'e3boss', 'e4boss']) assert.ok(KINDS[k].kit.length >= 2, k);
});
