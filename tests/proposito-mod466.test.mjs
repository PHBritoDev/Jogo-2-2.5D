// Mod 466 (N4) — lutas com propósito: regras, textos, chão livre e a vela que segura o demônio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROPOSITOS, criaProposito, embaralha, VELA_VOLTA, ALCANCE } from '../proposito-flow.js';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import '../enemy2-squad3d.js';
import { VOLCANO, volcanoWalkable } from '../volcano3d.js';
import { TOWER_HALL, towerWalkable } from '../tower3d.js';
import { TOWN_STORY } from '../invernalia-town3d.js';

const vila = () => criaProposito('vila', { itens: TOWN_STORY.captives });

test('cada propósito conta o que falta, fala curto e termina uma vez só', () => {
  for (const key of Object.keys(PROPOSITOS)) {
    const p = key === 'vila' ? vila() : criaProposito(key), D = p.def;
    assert.equal(D.falas.length, p.total, key);
    for (const [who, text] of D.falas) assert.ok(who && text.length <= 100, key + ': ' + text);
    assert.ok(p.objetivo().length <= 90, key); let fins = 0;
    D.itens.forEach((_, i) => { const r = p.usa(i); if (r && r.fim) fins++; });
    assert.equal(fins, 1, key); assert.ok(p.pronto); assert.equal(p.usa(0), null, 'não repete');
    assert.ok(p.objetivo().length <= 90); assert.equal(p.perto(D.itens[0].x, D.itens[0].z), -1);
  }
});

test('a mala certa é só a 1.204, e a ordem muda', () => {
  const p = criaProposito('torre2', { rand: () => 0 }), k = p.def.numeros.indexOf('1.204'), errada = (k + 1) % 4;
  const r = p.usa(errada); assert.equal(r.certo, false); assert.equal(p.feitos, 0); assert.ok(!p.livre(errada));
  assert.ok(p.usa(k).fim); assert.match(p.rotulo(k), /1\.204/);
  assert.deepEqual(embaralha([1, 2, 3, 4], () => .5).slice().sort(), [1, 2, 3, 4]);
});

test('todo item fica em chão que se anda, longe de onde os demônios nascem', () => {
  for (const it of PROPOSITOS.galeria.itens) { assert.ok(volcanoWalkable(it.x, it.z), JSON.stringify(it)); assert.ok(VOLCANO.hallSpots.every(s => Math.hypot(s.x - it.x, s.z - it.z) > 1.2)); }
  for (const k of ['torre2', 'torre4']) for (const it of PROPOSITOS[k].itens) { assert.ok(towerWalkable(it.x, it.z), k); assert.ok(Math.hypot(it.x - TOWER_HALL.center.x, it.z - TOWER_HALL.center.z) > 3 + ALCANCE, 'fora do portal de subir'); }
  assert.equal(TOWN_STORY.captives.length, 3);
});

test('as três velas cobrem os cinco demônios, sem sobrar nenhum', () => {
  assert.deepEqual(PROPOSITOS.galeria.itens.flatMap(i => i.liga).sort(), VOLCANO.hallSpots.map((_, i) => i));
  const p = criaProposito('galeria'); assert.ok([0, 1, 2, 3, 4].every(n => p.sustenta(n)));
  p.usa(0); assert.deepEqual([0, 1, 2, 3, 4].map(n => p.sustenta(n)), [false, true, false, true, true]);
});

test('com a vela acesa o demônio levanta; apagada, cai; o modo ADM sempre derruba', () => {
  const ev = [], s = new Enemy1Squad({ event: t => ev.push(t) }); s.spawn([{ x: 0, z: 0, kind: 'e2', hp: 200 }, { x: 3, z: 0, kind: 'e2', hp: 200 }]);
  const [a, b] = s.actors; a.vela = b.vela = VELA_VOLTA;
  s.damageActor(a.id, 999, { x: 0, z: 2, kind: 'area', by: 'hero' });
  assert.ok(a.alive); assert.equal(a.hp, 70); assert.ok(ev.includes('velaSegura'));
  a.vela = 0; s.damageActor(a.id, 999, { x: 0, z: 2, kind: 'area', by: 'hero' }); assert.ok(!a.alive);
  s.damageActor(b.id, 9999, { x: 3, z: 2, kind: 'area', by: 'adm-kill' }); assert.ok(!b.alive);
});

test('o jogo abre cada propósito na luta certa e a praça espera por quem está preso', () => {
  const m = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  for (const t of ["abreProposito('galeria',volcanoLocal)", "abreProposito('vila',null,SC.captives)", "abreProposito('torre'+n,towerLocal)", 'terminaProposito(raidCleared)']) assert.ok(m.includes(t), t);
  assert.ok(vila().def.exige && PROPOSITOS.galeria.exige && !PROPOSITOS.torre2.exige && !PROPOSITOS.torre4.exige);
});
