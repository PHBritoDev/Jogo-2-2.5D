import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, levelFromXp, levelProgress, statsForLevel, SHOP_ITEMS, shopStatus, buyItem, ACHIEVEMENTS, achievementState, BESTIARY, bestiaryEntry, XP_REWARDS } from './progression3d.js';

const item = id => SHOP_ITEMS.find(i => i.id === id);

test('níveis sobem com XP e param no máximo', () => {
  assert.equal(levelFromXp(0), 1);
  assert.equal(levelFromXp(LEVELS[1]), 2);
  assert.equal(levelFromXp(LEVELS[1] - 1), 1);
  assert.equal(levelFromXp(1e9), LEVELS.length);
  assert.equal(levelProgress(1e9).max, true);
  assert.ok(statsForLevel(3).maxHP > statsForLevel(1).maxHP);
});

test('o Ato I rende XP suficiente para as Palavras antes de VHAZRAEL', () => {
  const beforeVhazrael = XP_REWARDS.captor * 13 + XP_REWARDS.rescue + XP_REWARDS.warden; // Mod 204: 3+2+5 Seguidores, 3 Demônios e o Guardião
  assert.ok(levelFromXp(beforeVhazrael) >= item('magic2').level, 'Skill 2 precisa ser alcançável antes do Bispo');
});

test('ouro sozinho não compra: etapa e nível vêm antes', () => {
  const rich = { coins: 9999, level: 10, owned: new Set() };
  assert.equal(shopStatus(item('magic'), { ...rich, questStep: 2 }).state, 'locked');
  assert.match(shopStatus(item('magic'), { ...rich, questStep: 2 }).reason, /crianças/);
  assert.equal(shopStatus(item('magic'), { ...rich, questStep: 4, level: 1 }).state, 'level');
  assert.equal(shopStatus(item('magic'), { questStep: 4, level: 3, coins: 50 }).state, 'gold');
  assert.equal(shopStatus(item('magic'), { questStep: 4, level: 3, coins: 200 }).state, 'buyable');
  assert.equal(shopStatus(item('ultimate'), { ...rich, questStep: 8 }).state, 'locked', 'ultimate não aparece comprável no Ato I');
  const bought = buyItem(item('magic'), { questStep: 4, level: 3, coins: 250, owned: new Set() });
  assert.equal(bought.ok, true); assert.equal(bought.coins, 50);
  assert.equal(shopStatus(item('magic'), { questStep: 4, level: 2, coins: 25, owned: new Set(['magic']) }).state, 'owned');
});

test('conquistas mostram progresso e não pagam duas vezes', () => {
  const explorer = ACHIEVEMENTS.find(a => a.id === 'explorador');
  assert.deepEqual(achievementState(explorer, { places: 3 }), { value: 3, done: false, claimed: false });
  assert.equal(achievementState(explorer, { places: 9 }).value, explorer.goal);
  assert.equal(achievementState(explorer, { places: 9 }, new Set(['explorador'])).claimed, true);
});

test('catálogo esconde inimigos não derrotados', () => {
  const e = bestiaryEntry(BESTIARY[0]);
  assert.equal(e.known, false); assert.equal(e.name, '???'); assert.ok(!('lore' in e) || !/garras/.test(e.lore));
  assert.equal(bestiaryEntry(BESTIARY[0], new Set(['captor'])).name, 'Seguidor da Ganância');
});

test('Palavras do Ato III exigem a versão anterior e o Ato III', () => {
  const up = SHOP_ITEMS.find(i => i.id === 'magic_plus');
  assert.equal(shopStatus(up, { questStep: 16, level: 16, coins: 999, owned: new Set() }).state, 'locked');
  assert.equal(shopStatus(up, { questStep: 12, level: 9, coins: 9990, owned: new Set(['magic']) }).state, 'locked');
  assert.equal(shopStatus(up, { questStep: 16, level: 16, coins: 9990, owned: new Set(['magic']) }).state, 'buyable');
});

test('MOD 211 — Espada do Círculo: aprimoramento do Sol da Justiça no Ato IV', () => {
  const up = SHOP_ITEMS.find(i => i.id === 'magic3_plus');
  assert.ok(up); assert.equal(up.requires, 'magic3'); assert.equal(up.kind, 'upgrade'); assert.equal(up.step, 21);
});

test('saldo corrompido não permite comprar nem gravar moedas inválidas', () => {
  const offer = item('magic');
  for (const coins of [NaN, Infinity, -Infinity, -1, undefined]) {
    const ctx = { questStep: 4, level: 3, coins, owned: new Set() };
    assert.notEqual(shopStatus(offer, ctx).state, 'buyable', 'saldo inválido não libera compra');
    assert.equal(buyItem(offer, ctx).ok, false, 'compra com saldo inválido deve falhar');
  }
  assert.equal(buyItem(offer, { questStep: 4, level: 3, coins: 200, owned: new Set() }).coins, 0);
});


test('conquistas não são desbloqueadas por contadores não finitos de save', () => {
  const explorer = ACHIEVEMENTS.find(a => a.id === 'explorador');
  for (const places of [Infinity, -Infinity, NaN, 'Infinity', 'NaN']) {
    assert.deepEqual(achievementState(explorer, { places }),
      { value: 0, done: false, claimed: false },
      'contador inválido não pode concluir conquista');
  }
  assert.equal(achievementState(explorer, { places: '3' }).value, 3,
    'save legado com número em string continua aceito');
});

test('XP corrompido não libera níveis nem produz progresso não finito', () => {
  for (const xp of [Infinity, -Infinity, NaN, -30, 'Infinity', 'inválido']) {
    assert.equal(levelFromXp(xp), 1, 'XP inválido não concede nível');
    assert.deepEqual(levelProgress(xp), { level: 1, into: 0, need: LEVELS[1], max: false },
      'XP inválido mantém barra de experiência válida');
  }
  assert.equal(levelFromXp(String(LEVELS[2])), 3, 'save legado com XP numérico em string permanece válido');
  assert.deepEqual(levelProgress(LEVELS[1]), { level: 2, into: 0, need: LEVELS[2] - LEVELS[1], max: false });
  assert.deepEqual(levelProgress(1e9), { level: LEVELS.length, into: 0, need: 0, max: true },
    'nível máximo não pode deixar XP residual ilimitado na barra sem próximo nível');
});

test('nível corrompido não contamina vida, mana ou dano do personagem', () => {
  const base = statsForLevel(1);
  for (const level of [NaN, Infinity, -Infinity, -3, 'inválido', undefined]) {
    assert.deepEqual(statsForLevel(level), base, 'nível inválido deve usar atributos iniciais');
  }
  assert.equal(statsForLevel(1).maxHP, 500, 'preservar multiplicador de vida do Mod 320');
  assert.deepEqual(statsForLevel('3'), statsForLevel(3), 'nível legado numérico em string continua válido');
  assert.ok(statsForLevel(3).maxHP > base.maxHP && statsForLevel(3).damageBonus > base.damageBonus);
});

test('progresso corrompido não ignora requisitos de ato e nível da loja', () => {
  const offer = item('magic');
  for (const questStep of [NaN, Infinity, -Infinity, 'inválido']) {
    assert.notEqual(shopStatus(offer, { questStep, level: 3, coins: 1000 }).state, 'buyable');
  }
  for (const level of [NaN, Infinity, -Infinity, 'inválido']) {
    assert.notEqual(shopStatus(offer, { questStep: 4, level, coins: 1000 }).state, 'buyable');
  }
  assert.equal(shopStatus(offer, { questStep: '4', level: '3', coins: 1000 }).state, 'buyable',
    'save legado com progresso numérico em string permanece aceito');
});
