// Mod 423 — Ato VII · O Que Fica: dados, rastro de ouro, cenas e integração com o mundo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACT7N, GASPAR, NYRA7, isAct7Step, act7Presentation, act7Reward, homecomingScene, reunionScene, gasparScene, gasparFallScene, halfScene, ACT7_TRAIL, MARCO7, GASPAR_SPOT, ARENA7, BRIDGE7, trailLength, trailPoint, trailNearest, goldTrailSpots } from '../act7-flow.js';

const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const scenes = { homecomingScene, reunionScene, gasparScene, gasparFallScene, halfScene };

test('etapas 31–34 com objetivo; 35 encerra; recompensa só uma vez', () => {
  for (let s = 31; s <= 34; s++) { assert.ok(isAct7Step(s)); for (const sub of [0, 1]) { const p = act7Presentation(s, sub); assert.ok(p && p.title.startsWith('ATO VII') && p.objective.length > 6, s + '/' + sub); } }
  assert.ok(!isAct7Step(30) && !isAct7Step(ACT7N.done)); assert.match(act7Presentation(35, 0).objective, /pedidos da vila/, 'depois do fim ainda há o que fazer (antes voltava o texto do Ato I)'); assert.equal(act7Presentation(36, 0), null);
  assert.deepEqual(act7Reward(false), { coins: ACT7N.reward, xp: ACT7N.xp }); assert.deepEqual(act7Reward(true), { coins: 0, xp: 0 });
  assert.equal(GASPAR.name, 'GASPAR · O QUE FICOU');
});

test('o rastro sai da vila, passa pelo Marco do Dízimo e termina no prado do dragão', () => {
  assert.ok(trailLength(ACT7_TRAIL) > 200);
  assert.ok(trailNearest(ACT7_TRAIL, MARCO7.x, MARCO7.z).d < 2.5, 'o rastro passa no Marco');
  const end = trailPoint(ACT7_TRAIL, 1e9); assert.ok(Math.hypot(end.x - ARENA7.x, end.z - ARENA7.z) < ARENA7.r, 'termina no prado');
  assert.ok(Math.hypot(GASPAR_SPOT.x - ARENA7.x, GASPAR_SPOT.z - ARENA7.z) < ARENA7.r);
  const spots = goldTrailSpots(ACT7_TRAIL); assert.ok(spots.length > 40);
  assert.deepEqual(spots, goldTrailSpots(ACT7_TRAIL), 'determinístico');
  for (const p of spots) assert.ok(!(Math.abs(p.x - BRIDGE7.x) < BRIDGE7.hx && Math.abs(p.z - BRIDGE7.z) < BRIDGE7.hz), 'sem poça na ponte');
});

test('cenas não vazias, falas da Bíblia e só ações que o mundo conhece', () => {
  const doIds = new Set();
  for (const [name, fn] of Object.entries(scenes)) {
    const steps = fn(); assert.ok(steps.length >= 4, name);
    for (const s of steps) { if (s.type === 'say') assert.ok(s.text && s.who, name); for (const d of [s, ...(s.with || [])]) if (d.type === 'do') doIds.add(d.id); }
  }
  const text = Object.values(scenes).flatMap(fn => fn()).filter(s => s.type === 'say').map(s => s.text).join('\n');
  for (const line of ['Você voltou. Então deve.', 'Não. Fica na terra.', 'O que sobrou de mim', 'Guardei a metade maior']) assert.ok(text.includes(line), line);
  assert.ok(NYRA7.length >= 3);
  const generic = ['titulo', 'som-descoberta']; // ações compartilhadas dos outros atos
  const body = src.slice(src.indexOf('function storyDo7('), src.indexOf('function jumpAct7('));
  for (const id of doIds) if (!generic.includes(id)) assert.ok(body.includes("'" + id + "'") || src.includes("case '" + id + "'"), 'ação sem tratamento: ' + id);
});

test('integração: fim do Ato VI abre o Ato VII, a galáxia só se liberta no fim dele', () => {
  const f6 = src.slice(src.indexOf('function finishAct6('), src.indexOf('\n}', src.indexOf('function finishAct6(')));
  assert.ok(f6.includes('startAct7(false)') && !f6.includes('freeNextGalaxy'));
  const f7 = src.slice(src.indexOf('function finishAct7('), src.indexOf('\n}', src.indexOf('function finishAct7(')));
  assert.ok(f7.includes('freeNextGalaxy'));
  assert.match(src, /import \{ createDragonVFX as createGasparVFX \} from '\.\/dragao-vfx3d\.js/); // não colide com a skill do dragão do herói
  assert.ok(src.includes('updateAct7(dt,now)') && src.includes('updateDragonFight(dt,now)'));
});
