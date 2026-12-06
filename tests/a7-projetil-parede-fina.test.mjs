import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import { projectileWallFraction } from '../projectile-occlusion3d.js';

const hero = { id: 'hero', team: 'hero', x: 3.4, y: 1, z: 0, radius: .45, height: 1.8, alive: true };
const thin = (x) => x > 3 && x < 3.01;
const bolt = () => ({
  id: 'thin-wall-bolt', type: 'spiral', phase: 'fly', t: 0, x: 2.95, y: 1, z: 0,
  dx: 1, dz: 0, speed: 16, r: .2, power: 14, traveled: 0, spin: 0,
  T: { steerT: 0, steer: 0, knock: .8, range: 20, burst: .8 }
});

/** Mesmo cache da esquadra: célula de 25 cm, a primeira amostra vale para a célula inteira. */
function cachedLikeSquad(exact) {
  const cache = new Map();
  return (x, z) => {
    const k = Math.round(x * 4) + ':' + Math.round(z * 4);
    if (cache.has(k)) return cache.get(k);
    const v = exact(x, z);
    cache.set(k, v);
    return v;
  };
}

test('A7: varredura de 8 mm para numa parede de 1 cm e preserva o alvo da frente', () => {
  const hits = [];
  const sq = new Enemy1Squad({
    blocked: thin,
    damageTarget: (id, damage) => { hits.push({ id, damage }); return 'hit'; }
  });
  sq.setTargets([hero]);
  const s = bolt();
  sq.stepBolt(s, 1 / 120);
  assert.deepEqual(hits, []);
  assert.equal(s.phase, 'burst');
  assert.equal(s.why, 'wall');
  assert.ok(s.x < 3 && s.x > 2.9, 'impacto no último ponto livre');

  const before = [];
  const front = new Enemy1Squad({
    blocked: thin,
    damageTarget: (id) => { before.push(id); return 'hit'; }
  });
  front.setTargets([{ ...hero, x: 2.98 }]);
  front.stepBolt(bolt(), 1 / 120);
  assert.deepEqual(before, ['hero']);

  const clear = [];
  const open = new Enemy1Squad({
    blocked: () => false,
    damageTarget: (id) => { clear.push(id); return 'hit'; }
  });
  open.setTargets([hero]);
  const free = bolt();
  open.stepBolt(free, 1 / 120);
  assert.deepEqual(clear, ['hero']);
  assert.equal(free.why, 'hit');
});

test('A7: o cache de 25 cm esconde a parede; wallBlocked exato não', () => {
  const coarse = cachedLikeSquad(thin);
  // A primeira consulta da célula é chão livre — é o que a locomoção faz o tempo todo.
  assert.equal(coarse(2.9, 0), false);
  assert.equal(coarse(3.005, 0), false, 'a parede de 1 cm cai na mesma célula e herdaria "livre"');
  assert.equal(thin(3.005), true);
  assert.equal(projectileWallFraction(2.95, 0, 3.083, 0, coarse), null, 'varredura no cache grosso não vê a parede');
  assert.equal(typeof projectileWallFraction(2.95, 0, 3.083, 0, thin), 'number');

  const leaked = [];
  const poisoned = new Enemy1Squad({
    blocked: coarse,
    wallBlocked: coarse,
    damageTarget: (id) => { leaked.push(id); return 'hit'; }
  });
  poisoned.setTargets([hero]);
  poisoned.stepBolt(bolt(), 1 / 120);
  assert.deepEqual(leaked, ['hero'], 'sem consulta exata o tiro ainda fere atrás da parede');

  const stopped = [];
  const fixed = new Enemy1Squad({
    blocked: coarse,
    wallBlocked: thin,
    damageTarget: (id) => { stopped.push(id); return 'hit'; }
  });
  fixed.setTargets([hero]);
  const s = bolt();
  fixed.stepBolt(s, 1 / 120);
  assert.deepEqual(stopped, []);
  assert.equal(s.why, 'wall');
  assert.equal(fixed.blocked(2.9, 0), false, 'a locomoção continua no cache grosso');
});

test('A7: o jogo liga a consulta exata só no projétil', () => {
  const mundo = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  const runtime = fs.readFileSync(new URL('../enemy1-squad-runtime3d.js', import.meta.url), 'utf8');
  assert.match(mundo, /function squadBlockedExact\(x,z\)\{return squadObstacle\(x,z\);\}/);
  assert.match(mundo, /blocked:squadBlocked,wallBlocked:squadBlockedExact/);
  assert.match(mundo, /function squadBlocked\(x,z\)\{const k=Math\.round\(x\*4\)/);
  assert.match(runtime, /wallBlocked: ctx\.wallBlocked \|\| ctx\.blocked/);
});
