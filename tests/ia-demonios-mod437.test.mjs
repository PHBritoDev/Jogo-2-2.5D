// Mod 437 (C2): diretor dos Demônios 1–4 — sequência de golpes, recuo com dash + poder, perseguição de quem foge,
// revezamento no grupo (só um pressiona por vez) e nada disso nos chefes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import '../enemy2-squad3d.js';
import '../enemy3-squad3d.js';
import '../enemy4-squad3d.js';
import { DD, DIRECTED_DEMONS, ddStats } from '../demon-director3d.js';

const hero = () => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .4, height: 1.8, alive: true, priority: 1, iframes: false });
function luta(kind, { n = 1, secs = 40, off = false, foge = false, seed = 11 } = {}) {
  const ev = []; const h = hero();
  const sq = new Enemy1Squad({ seed, damageTarget: () => 'hit', event: (k, p) => ev.push({ k, id: p?.actor?.id, t: sq.time, type: p?.actor?.act?.type }) });
  sq.directorOff = off; sq.setTargets([h]);
  sq.spawn(Array.from({ length: n }, (_, i) => ({ kind, x: Math.sin(i * 2.1) * 4, z: Math.cos(i * 2.1) * 4 })));
  const sim = { maxMelee: 0, busy: 0, steps: 0 };
  for (let i = 0; i < secs * 60; i++) {
    if (foge && Math.floor(i / 300) % 2) { h.vx = 3.5; h.x += 3.5 / 60; } else h.vx = 0;
    for (const a of sq.actors) if (a.hp < a.maxHp * .5) a.hp = a.maxHp;
    sq.update(1 / 60);
    const m = sq.actors.filter(a => a.alive && a.act && a.act.type === 'melee').length; sim.maxMelee = Math.max(sim.maxMelee, m); if (m) sim.busy++; sim.steps++;
  }
  return { sq, ev, sim, count: k => ev.filter(e => e.k === k).length };
}

test('os quatro demônios comuns (e só eles) têm diretor', () => {
  assert.deepEqual(Object.keys(DIRECTED_DEMONS).sort(), ['common', 'e2', 'e3', 'e4']);
  const src = readFileSync(new URL('../enemy1-squad3d.js', import.meta.url), 'utf8');
  assert.match(src, /if \(!a\.T\.boss && DIRECTED_DEMONS\[a\.kind\]\) directDemon\(this, a, dt, tgt, null, SKILLS\);/);
  assert.match(src, /if \(kind === 'melee' && a\.dd && this\.time < \(a\.dd\.yieldUntil \|\| 0\)\) return false;/);
});

for (const kind of ['common', 'e2', 'e3', 'e4']) {
  test(`${kind}: com diretor ataca mais, emenda sequências e usa dash/recuo`, () => {
    const off = luta(kind, { off: true }), on = luta(kind);
    const st = ddStats(on.sq.actors[0]);
    const acoes = r => r.count('windup') + r.count('cast'); // Mod 482: o Demônio 3 voltou a ter magia; magia também é ataque
    assert.ok(acoes(on) > acoes(off), `ataques ${acoes(off)} → ${acoes(on)}`);
    assert.ok(st.strings >= 2, 'sequências completas: ' + st.strings);
    assert.ok(st.maxString >= 2, 'sequência mais longa: ' + st.maxString);
    assert.ok(st.kite + st.chase >= 2, `recuo ${st.kite} · perseguição ${st.chase}`);
    assert.ok(on.count('dashStart') >= 2, 'dashes: ' + on.count('dashStart'));
  });
}

test('quem tem poder combina esgrima e poder (Demônio 1 a 4); o Demônio 3 continua sendo, antes de tudo, esgrimista', () => {
  for (const kind of ['common', 'e2', 'e4']) { const r = luta(kind, { secs: 60 }); assert.ok(r.count('cast') >= 2, kind + ' poderes: ' + r.count('cast')); assert.ok(r.count('windup') >= 4, kind + ' golpes: ' + r.count('windup')); }
  const r = luta('e3', { secs: 40 }), m = r.count('cast'), g = r.count('windup'); assert.ok(m >= 1 && g > m * 4, `Demônio 3: ${g} golpes, ${m} magias`);
});

test('herói fugindo é perseguido com dash', () => {
  const r = luta('e3', { foge: true, secs: 30 });
  assert.ok(ddStats(r.sq.actors[0]).chase >= 2, 'perseguições: ' + ddStats(r.sq.actors[0]).chase);
});

test('grupo de 3: revezam (mais de um demônio pressiona) e nunca 3 golpes ao mesmo tempo', () => {
  for (const kind of ['e2', 'e3']) {
    const r = luta(kind, { n: 3, secs: 40 });
    assert.ok(r.sim.maxMelee <= 2, kind + ' golpes simultâneos: ' + r.sim.maxMelee);
    const quem = new Set(r.ev.filter(e => e.k === 'windup').map(e => e.id));
    assert.ok(quem.size >= 2, kind + ' quem atacou: ' + [...quem]);
  }
});

test('chefes não recebem o diretor dos demônios', () => {
  const r = luta('e2boss', { secs: 10 });
  assert.equal(r.sq.actors[0].dd, undefined);
  assert.ok(DD.clock[1] < DD.clock[0]);
});
