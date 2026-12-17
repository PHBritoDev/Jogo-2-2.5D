// Mod 435 (C4): ultimate dos chefes só abaixo de 50 % da vida e no máximo 2 vezes; poder mais frequente com a vida
// caindo; dash + pulo combinados na perseguição.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ultimateDue, ultimateFor } from '../ultimates3d.js';
import { BD, bdPhase } from '../boss-director3d.js';

const BOSSES = ['zarkhael', 'veraxion', 'vorgazhek', 'vhazrael'];

test('nenhuma ultimate de chefe sai com 50 % da vida ou mais, e nunca mais de 2 por luta', () => {
  for (const p of BOSSES) {
    const u = ultimateFor(p); if (!u) continue;
    assert.ok(u.at.length <= 2, p + ' no máximo 2');
    for (const k of u.at) assert.ok(k <= .5, `${p}: limiar ${k}`);
    for (let hp = 1; hp >= .5; hp -= .01) assert.equal(ultimateDue(p, hp, 0), -1, `${p} com ${hp.toFixed(2)}`);
    let used = 0; for (let hp = .49; hp > 0; hp -= .01) if (ultimateDue(p, hp, used) >= 0) used++;
    assert.ok(used >= 1 && used <= 2, `${p}: ${used} usos`);
  }
});

test('Bispo 1: Extinção Orbital exige vida abaixo de 50 %', () => {
  const src = readFileSync(new URL('../vhazrael3d.js', import.meta.url), 'utf8');
  assert.match(src, /if \(a\.hp >= a\.maxHp \* \.5\) return null; \/\/ Mod 435/);
});

test('poder fica mais frequente e cadeias de esgrima mais longas conforme a vida cai', () => {
  for (let i = 1; i < 4; i++) { assert.ok(BD.power.every[i] < BD.power.every[i - 1]); assert.ok(BD.power.clock[i] < BD.power.clock[i - 1]); assert.ok(BD.furyCd[i] < BD.furyCd[i - 1]); }
  assert.deepEqual([1, .6, .3, .1].map(k => bdPhase({ hp: k * 100, maxHp: 100 })), [0, 1, 2, 3]);
  assert.ok(BD.string.perPhase > 0);
});

test('perseguição longe termina em salto (dash + pulo combinados)', () => {
  const src = readFileSync(new URL('../boss-director3d.js', import.meta.url), 'utf8');
  assert.match(src, /far \? 'power' : air \? 'leap' : 'melee'/);
  assert.match(src, /if \(p === 'leap' && leap\(sq, a, t, B, gap\)\) return true;/);
});
