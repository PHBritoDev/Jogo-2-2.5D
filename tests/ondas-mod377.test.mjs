// Mod 377 — batalha em ondas do Campo da Última Guerra (loading-waves3d.js): tetos simultâneos, reposição, IA por estados.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createWaveFight, WAVE_CAPS, NPC_STATES, BOSS_STATES, STYLES, NPC_HP } from '../loading-waves3d.js';

const run = (f, sec, cb) => { const all = []; for (let i = 0; i < Math.round(sec * 60); i++) { const e = f.step(1 / 60); all.push(...e); if (cb) cb(f, e); } return all; };

test('tetos simultâneos exatos (Mod 484: 3/3/4/4/5, pedido do criador) — atingidos e NUNCA excedidos, várias sementes', () => {
  assert.deepEqual({ ...WAVE_CAPS }, { bispo1: 3, bispo2: 3, bispo3: 4, bispo4: 4, ganancia: 5 });
  for (const boss of Object.keys(WAVE_CAPS)) for (const seed of [1, 7, 377]) { const f = createWaveFight({ boss, seed }); let max = 0;
    run(f, 20, f => { assert.ok(f.F.alive <= f.cap, `${boss}/${seed}: ${f.F.alive} > ${f.cap}`); max = Math.max(max, f.F.alive); });
    assert.equal(max, WAVE_CAPS[boss], boss + ' chega ao teto'); assert.equal(f.stats().overCap, 0); assert.equal(f.N.length, WAVE_CAPS[boss] + 5, 'pool fixo'); }
});

test('cada morte é reposta já, escalonada e por pontos de entrada diferentes (várias reposições)', () => {
  const f = createWaveFight({ boss: 'bispo4', seed: 3 }); const ev = run(f, 25); const defeats = ev.filter(e => e.type === 'defeat'), spawns = ev.filter(e => e.type === 'spawn');
  assert.ok(defeats.length >= 10, 'várias mortes: ' + defeats.length); assert.ok(spawns.length >= WAVE_CAPS.bispo4 + defeats.length - 2, 'reposição');
  for (const d of defeats.slice(0, -3)) { const next = spawns.find(s => s.t >= d.t); assert.ok(next && next.t - d.t <= .65, 'reforço em até ~0,6 s'); }
  const pts = new Set(spawns.map(s => s.x.toFixed(1) + ',' + s.z.toFixed(1))); assert.ok(pts.size >= spawns.length * .9, 'entradas em pontos diferentes');
  const byFrame = {}; for (const s of spawns) byFrame[s.t] = (byFrame[s.t] || 0) + 1; assert.ok(Math.max(...Object.values(byFrame)) <= 3, 'não reaparecem todos no mesmo quadro');
});

test('NPCs vivos: atacam, defendem, esquivam, perseguem, saltam e reagem; nenhum morre de golpe básico único', () => {
  for (const boss of Object.keys(WAVE_CAPS)) { const f = createWaveFight({ boss, seed: 11 }); run(f, 24); const s = f.stats();
    for (const st of ['approach', 'circle', 'attack', 'defend', 'evade', 'chase', 'airborne', 'recover', 'defeated']) assert.ok(s.npcStates[st] > 0, boss + ' sem estado ' + st);
    assert.equal(s.oneHitKills, 0, boss + ': morte com um golpe básico'); assert.ok(s.npcHits > 5, 'NPCs golpeiam'); assert.ok(s.blocked + s.evaded > 0, 'guarda/esquiva funcionam');
    for (const m of Object.values(STYLES[boss].moves)) for (const h of m.hits) if (!h.fin) assert.ok(h.dmg < NPC_HP / 2, boss + ': golpe básico forte demais'); }
  assert.deepEqual([...NPC_STATES], ['approach', 'circle', 'attack', 'combo', 'defend', 'evade', 'chase', 'airborne', 'recover', 'down', 'arise', 'defeated']);
});

test('chefes: combos variados, dash, contra-ataque, salto; estilos distintos; sem alvo a corrente para (nunca golpeia o vazio)', () => {
  const sig = {}; for (const boss of Object.keys(WAVE_CAPS)) { const f = createWaveFight({ boss, seed: 5 }); run(f, 40); const s = f.stats();
    assert.ok(Object.keys(s.bossMoves).length >= 2, boss + ' repete um só golpe'); assert.ok(s.dashes >= 1, boss + ' sem dash'); assert.ok(s.bossStates.attack > 0 && s.bossStates.recover > 0);
    assert.ok(s.whiffs <= Math.max(2, s.hits * .15), boss + ' golpeando o vazio: ' + s.whiffs);
    sig[boss] = JSON.stringify(Object.keys(STYLES[boss].moves)) + STYLES[boss].slash; }
  assert.equal(new Set(Object.values(sig)).size, 5, 'cada chefe com golpes/rastro próprios');
  let air = 0; for (const seed of [1, 2, 3, 4]) { const f = createWaveFight({ boss: 'bispo3', seed }); run(f, 30); air += f.stats().bossStates.airborne || 0; } assert.ok(air > 0, 'combate aéreo acontece');
  // sem ninguém: o chefe interrompe e não ataca o ar
  const f = createWaveFight({ boss: 'ganancia', seed: 9 }); run(f, 6); f.stopReinforcements(); f.special(f.B.x, f.B.z, 99); run(f, 1.5); const ev = run(f, 4);
  assert.equal(ev.filter(e => e.type === 'bossSwing' || e.type === 'bossMove').length, 0, 'continuou golpeando sem alvo'); assert.equal(f.F.alive, 0); assert.ok(['circle', 'recover'].includes(f.B.st));
  for (const st of BOSS_STATES) assert.ok(typeof st === 'string');
});

test('determinístico por semente e sem crescimento do pool (reuso)', () => {
  const a = createWaveFight({ boss: 'bispo2', seed: 42 }), b = createWaveFight({ boss: 'bispo2', seed: 42 }); run(a, 10); run(b, 10); assert.deepEqual(a.stats(), b.stats());
  const f = createWaveFight({ boss: 'ganancia', seed: 2 }); run(f, 60); assert.equal(f.N.length, WAVE_CAPS.ganancia + 5); assert.ok(f.stats().spawned > WAVE_CAPS.ganancia + 5, 'NPCs reciclados');
});

test('evidências in-game registradas: tetos na abertura real e ordem da execução (corte → cabeça no ar enquanto ela anda → corpo cai → cabeça para)', () => {
  const rd = f => JSON.parse(fs.readFileSync(new URL('../docs/combate/evidencias/' + f, import.meta.url), 'utf8'));
  const b = rd('377-batalha-ondas.json'); for (const [seg, cap] of Object.entries(b.tetos)) { const s = b.amostras.filter(x => x.segmento === seg); assert.ok(s.length, seg); assert.equal(Math.max(...s.map(x => x.max_no_segmento)), cap, seg); assert.ok(s.every(x => x.npcs_vivos <= cap)); }
  const o = rd('377-execucao-ordem.json').ordem.map(x => x.estado), i = s => o.findIndex(x => x.includes(s));
  assert.ok(i('cortou · cabeça no ar · Ganância anda') > i('cortou · cabeça no ar · Ganância parada'), 'volta a andar com a cabeça no ar');
  assert.ok(i('corpo caído') > i('cortou') && i('cabeça parada') > i('corpo caído'), 'corpo cai, depois a cabeça para');
});
