import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIDE_QUESTS, createSideState, refreshSide, acceptSide, collectSide, turnInSide, activeSideLines } from '../sidequests3d.js';
import { REQUEST_GIVERS, GRAIN_SPOTS, REMANSO_SPRING, NAME_STONE, EDRIK_SACKS, FLOWER_NOTES, requestPickupLine } from '../village-requests3d.js';
import { FOREST_CLEARINGS } from '../act1-world-layout.js';

const NEW = ['agua', 'graos', 'nomes'];

test('Mod 411: três pedidos novos, cada um de uma pessoa da vila', () => {
  const givers = new Set(Object.values(REQUEST_GIVERS).map(g => g.shortName));
  for (const id of NEW) {
    const q = SIDE_QUESTS.find(x => x.id === id);
    assert.ok(q, id);
    assert.ok(givers.has(q.giver), id + ' tem giver real');
    assert.equal(q.goal.type, 'collect');
    assert.ok(q.offer.length >= 2 && q.turnIn.length >= 1);
    assert.ok(q.offer.every(p => p.text.length < 170), 'falas curtas');
  }
  assert.equal(new Set(NEW.map(id => SIDE_QUESTS.find(x => x.id === id).giver)).size, 3);
  assert.equal(GRAIN_SPOTS.length, SIDE_QUESTS.find(q => q.id === 'graos').goal.count);
});

test('Mod 411: pedidos levam a cantos da mata que estavam vazios', () => {
  const near = (p, id, r) => { const c = FOREST_CLEARINGS.find(k => k.id === id); return Math.hypot(p.x - c.x, p.z - c.z) <= r; };
  assert.ok(near(REMANSO_SPRING, 'remanso', 5.5));
  assert.ok(near(NAME_STONE, 'circulo-pedras', .1));
  assert.ok(near(EDRIK_SACKS, 'reserva-oeste', 6));
});

test('Mod 411: ciclo completo aceita, coleta e paga uma vez', () => {
  const s = createSideState(null);
  refreshSide(s, { questStep: 1 });
  for (const id of NEW) assert.equal(s[id].state, 'available');
  assert.ok(acceptSide(s, 'graos'));
  for (let i = 0; i < 4; i++) assert.equal(collectSide(s, 'grao').id, 'graos');
  assert.equal(s.graos.state, 'ready');
  assert.deepEqual(activeSideLines(s), ['O Trigo do Edrik · volte ao carregador']);
  assert.deepEqual(turnInSide(s, 'graos'), { coins: 120, xp: 35 });
  assert.equal(turnInSide(s, 'graos'), null);
});

test('Mod 411: ao escrever o nome, o herói promete voltar', () => {
  assert.match(requestPickupLine('nome', 'Davi'), /EDRIK.*apagar esse nome/);
  assert.equal(requestPickupLine('grao', 'Davi'), null);
});

test('Mod 411: conversa com morador passa pelo pedido antes do papo', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /if\(REQUEST_GIVERS\[talker\.id\]\)\{villageTalkPartner=talker\.c;if\(trySideQuestTalk\(REQUEST_GIVERS\[talker\.id\]\)\).{0,200}startVillageConversation/);
  assert.match(src, /SIDE_ITEMS\.push\(\.\.\.villageRequests\.items\)/);
});

test('Mod 446: pedidos com motivo — cada flor tem um nome e as pedras servem para uma fuga', () => {
  const q = id => SIDE_QUESTS.find(x => x.id === id);
  assert.equal(FLOWER_NOTES.length, q('ervas').goal.count);
  assert.match(requestPickupLine('flor', 'Davi', 4), /Nyra/); assert.equal(requestPickupLine('flor', 'Davi', 9), null);
  assert.match(q('ervas').offer.map(p => p.text).join(' '), /pra cada criança/);
  assert.match(q('abrigos').offer.map(p => p.text).join(' '), /duas famílias/);
  for (const s of SIDE_QUESTS) for (const p of [...s.offer, ...s.turnIn]) assert.ok(p.text.length < 170, s.id + ': ' + p.text);
});
