// Mod 395 — Enemy1 (Demônio1): mais combos físicos e dashes, menos poderes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Enemy1Squad, E1 } from '../enemy1-squad3d.js';
import { DEMON1_COMBOS, demon1Tactics } from '../demon1-combat3d.js';

function fight(seed, heroStep) {
  const ev = []; const sq = new Enemy1Squad({ seed, blocked: () => false, damageTarget: () => 'hit', event: (t, d) => ev.push([t, d]) });
  sq.spawn([{ x: 0, z: 6, yaw: Math.PI }]).forEach(a => (a.alert = 0));
  const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, iframes: false };
  sq.setTargets([h]);
  for (let i = 0; i < 60 * 60; i++) { heroStep(h, i / 60); sq.update(1 / 60); }
  return ev;
}
test('cadeias de 3 garras e a esquadra prefere o corpo a corpo aos poderes', () => {
  assert.ok(Object.values(DEMON1_COMBOS).every(c => c.length >= 2) && DEMON1_COMBOS.pressao.length === 3);
  let melee = 0, cast = 0;
  for (let s = 1; s <= 4; s++) for (const [t] of fight(s, () => {})) { if (t === 'windup') melee++; if (t === 'cast' || t === 'castStart') cast++; }
  assert.ok(melee > cast * 6, `garras ${melee} × poderes ${cast}`);
  assert.ok(E1.demon1.claws.cd >= 18 && E1.demon1.judgment.cd >= 30, 'poderes raros');
});
test('dash de perseguição quando o herói foge; flanco quando defende', () => {
  assert.equal(demon1Tactics({ see: true, cds: {}, gap: 6, closing: -3, blocking: false })[0][0], 'dashPursue');
  assert.equal(demon1Tactics({ see: true, cds: {}, gap: 1.5, closing: 0, blocking: true })[0][0], 'dashFlank');
  let dashes = 0;
  for (let s = 1; s <= 4; s++) dashes += fight(s, (h, t) => { const k = Math.floor(t / 3) % 2 ? 1 : -1; h.vx = 4 * k; h.x += h.vx / 60; }).filter(([t, d]) => t === 'dashStart' && d.tactic).length;
  assert.ok(dashes >= 4, `dashes táticos ${dashes}`);
});
