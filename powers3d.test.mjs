import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILY, KITS, kitFor, tierOf, powerStats, pickMove } from './powers3d.js';

test('cada família preserva seus poderes autorais; Bispo 3 tem só a Hidra sem ataques genéricos', () => {
  for (const [f, k] of Object.entries(KITS)) {
    if (f === 'zarkhael') {
      assert.deepEqual(k.skills.map(s => s.id), ['s1', 's2'], 'Skills 1 e 2 autorais do Bispo 3');
      assert.deepEqual(k.skills.map(s => s.type), ['hydra_judgment', 'zarkhael_black_moon_flames'], 'sem skills genéricas');
      assert.equal(k.sword?.type, 'zarkhael_circular_sword', 'espada autoral da Mod 278, sem genérico');
      assert.equal(k.ult?.type, 'zarkhael_six_seals', 'somente ultimate autoral da Mod 280');
    } else if (f === 'veraxion') {
      assert.deepEqual(k.skills.map(s => s.type), ['veraxion_four_swords', 'veraxion_four_blue_tornadoes'], 'Bispo 4: só as duas magias autorais');
      assert.equal(k.sword, null, 'sem Corte do Abismo especial'); assert.equal(k.ult?.type, 'veraxion_lunar_devourer', 'só a ultimate autoral (sem Buraco Negro genérico)');
    } else if (/^greed[123]$/.test(f)) {
      assert.deepEqual([k.skills.length, k.sword, k.ult], [0, null, null], f + ': MOD 342 — sem poderes genéricos (kit autoral em greed-boss3d.js)');
    } else {
      assert.equal(k.skills.length, 3, f);
      assert.deepEqual(k.skills.map(s => s.id), ['s1', 's2', 's3']);
    }
    for (const m of [...k.skills, k.sword, k.ult].filter(Boolean)) { assert.ok(m.name && m.type, f + ' ' + m.id); assert.ok(m.dmg > 0); }
  }
  for (const p of ['captor', 'demon2', 'demon3', 'demon4', 'vhazrael', 'vorgazhek', 'zarkhael', 'veraxion', 'greed1', 'greed2', 'greed3', 'miniboss2', 'elite4'])
    assert.ok(kitFor(p), p);
  assert.equal(KITS.veraxion.ult.type, 'veraxion_lunar_devourer'); assert.equal(KITS.greed3.ult, null);
  for (const f of ['vhazrael', 'vorgazhek', 'zarkhael']) assert.ok(KITS[f].book, f + ' invoca com grimório');
});

test('nível ajusta dano e recarga; comuns são mais fracos que chefes', () => {
  assert.equal(tierOf('vhazrael'), 'boss'); assert.equal(tierOf('miniboss3'), 'elite'); assert.equal(tierOf('captor'), 'common'); assert.equal(tierOf('rival'), null);
  const c = powerStats('captor', KITS.seguidor.skills[0]), e = powerStats('elite1', KITS.seguidor.skills[0]);
  assert.ok(c.dmg < e.dmg && c.cd > e.cd);
  assert.equal(Object.keys(FAMILY).length, 29); assert.ok(!FAMILY.sombra, 'Mod 558: nenhum inimigo com o corpo do herói');
});

test('escolha do poder: espada de perto, habilidades à distância, em rodízio', () => {
  assert.equal(pickMove('vhazrael', {}, 3).id, 'sw');
  assert.equal(pickMove('vhazrael', { sw: 2 }, 3.5).id, 's1');
  assert.equal(pickMove('vhazrael', { sw: 2 }, 8, 's1').id, 's2');
  assert.equal(pickMove('vhazrael', { s1: 1, s2: 1, s3: 1, sw: 1 }, 8), null);
  assert.equal(pickMove('vhazrael', {}, 30), null);
  assert.equal(pickMove('rival', {}, 5), null);
});
