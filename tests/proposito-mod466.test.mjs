// Mod 466 (N4) — lutas com propósito: regras, textos e chão livre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROPOSITOS, criaProposito } from '../proposito-flow.js';
import { VOLCANO, volcanoWalkable } from '../volcano3d.js';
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

test('todo item fica em chão que se anda, longe de onde os demônios nascem', () => {
  for (const it of PROPOSITOS.galeria.itens) { assert.ok(volcanoWalkable(it.x, it.z), JSON.stringify(it)); assert.ok(VOLCANO.hallSpots.every(s => Math.hypot(s.x - it.x, s.z - it.z) > 1.2)); }
  assert.equal(TOWN_STORY.captives.length, 3);
});

test('o jogo abre cada propósito na luta certa e a praça espera por quem está preso', () => {
  const m = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  for (const t of ["abreProposito('galeria',volcanoLocal)", "abreProposito('vila',null,SC.captives)", "abreProposito('anos',", 'W.presos?terminaProposito(cercoVence)']) assert.ok(m.includes(t), t);
  assert.ok(vila().def.exige && PROPOSITOS.galeria.exige);
});
