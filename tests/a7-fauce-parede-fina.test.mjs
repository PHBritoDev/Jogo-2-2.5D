import test from 'node:test';
import assert from 'node:assert/strict';
import { Enemy1Squad, SKILLS } from '../enemy1-squad3d.js';
import '../enemy4-squad3d.js';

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

const thin = (x) => x > 4 && x < 4.01;

function castBelly({ blocked, wallBlocked, ground = () => 0, heroX = 8 }) {
  const hits = [];
  const sq = new Enemy1Squad({
    ground, blocked, wallBlocked,
    damageTarget: (id, damage, info) => { hits.push({ id, damage, kind: info && info.kind }); return 'hit'; }
  });
  const [actor] = sq.spawn([{ x: 0, z: 0, yaw: Math.PI / 2, kind: 'e4' }]);
  const hero = { id: 'hero', x: heroX, y: 0, z: 0, vx: 0, vz: 0, radius: .4, height: 1.8, alive: true };
  sq.setTargets([hero]);
  const spell = SKILLS.d4belly.spawn(sq, actor, hero);
  actor.act = { type: 'cast', spellId: spell.id };
  let reach = null;
  for (let i = 0; i < 400 && !spell.boomed && spell.phase !== 'fade'; i++) {
    sq.stepSpell(spell, 1 / 60);
    if (reach === null && spell.phase === 'lock') reach = spell.len;
  }
  return { hits, spell, actor, reach };
}

test('A7: Fauce do Ventre para na parede de 1 cm e não fere quem está atrás', () => {
  const coarse = cachedLikeSquad(thin);
  assert.equal(coarse(3.9, 0), false);
  assert.equal(coarse(4.005, 0), false, 'a parede cai na célula já marcada como livre');

  const leaked = castBelly({ blocked: coarse, wallBlocked: coarse });
  assert.ok(leaked.reach > 10, 'no cache grosso o raio ainda atravessa');
  assert.ok(leaked.hits.some(h => h.id === 'hero' && h.kind === 'd4belly'), 'sem consulta exata a descarga fere atrás da parede');

  const stopped = castBelly({ blocked: coarse, wallBlocked: thin });
  assert.ok(stopped.reach > 2.5 && stopped.reach < 3.6, 'o feixe para no último ponto livre, antes da parede');
  assert.equal(stopped.spell.boomed, true);
  assert.ok(stopped.spell.bx < 4.01, 'a explosão fica do lado de cá');
  assert.deepEqual(stopped.hits.filter(h => h.id === 'hero'), []);
  assert.equal(stopped.actor.x, 0, 'o demônio não anda: só a descarga muda');
});

test('A7: sem parede a Fauce chega no herói; um degrau alto ainda corta', () => {
  const open = castBelly({ blocked: () => false, wallBlocked: () => false, heroX: 6 });
  assert.equal(open.reach, 15);
  assert.ok(open.hits.some(h => h.id === 'hero' && h.kind === 'd4belly'));

  const cliff = castBelly({
    blocked: () => false,
    wallBlocked: () => false,
    ground: (x) => x > 3.2 ? 3 : 0,
    heroX: 8
  });
  assert.ok(cliff.reach < 3.2, 'degrau acima de 1,4 m continua cortando o raio');
  assert.deepEqual(cliff.hits.filter(h => h.id === 'hero'), []);
});
