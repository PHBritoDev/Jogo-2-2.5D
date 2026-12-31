// Mod 395 — Loja Central em 3D (Relicário das Lâminas Caídas) e o provador TESTAR com posse temporária.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SHOP_ITEMS } from '../progression3d.js';
import { demoScript, dueSteps, snapshotDemo } from '../shop-demo3d.js';
import { DIMENSIONS, arenaSpots, arenaSpec } from '../dimensions3d.js';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('todo item da loja tem demonstração com o item real', () => {
  for (const it of SHOP_ITEMS.filter(i => !i.disabled)) {
    const s = demoScript(it); assert.ok(s, it.id); assert.ok(s.dur >= 4 && s.dur <= 12, `${it.id} ${s.dur}`);
    if (it.kind === 'sword') { assert.ok(s.steps.some(x => x.act === 'equip' && x.arg === it.id)); assert.ok(s.steps.filter(x => x.act === 'attack').length >= 3); }
    else if (it.kind === 'forja') assert.ok(s.steps.filter(x => x.act === 'attack').length >= 3 && s.grant.own.includes(it.id), it.id);
    else assert.ok(s.steps.some(x => x.act === 'cast'), it.id);
  }
  assert.deepEqual(demoScript({ id: 'magic3_plus', kind: 'upgrade', name: 'x' }).grant.own.sort(), ['magic3', 'magic3_plus']);
  assert.ok(demoScript({ id: 'magic', kind: 'skill', name: 'x' }).steps.length === 1, 'o Cerco sai inteiro com um toque');
  assert.ok(demoScript({ id: 'coat', kind: 'coat', name: 'Casaco' }).steps.some(x => x.act === 'coat'));
});
test('linha do tempo dispara cada passo uma única vez', () => {
  const s = demoScript(SHOP_ITEMS.find(i => i.id === 'aurora')); let n = 0;
  for (let t = 0; t < s.dur; t += 1 / 60) n += dueSteps(s, t, t + 1 / 60).length;
  assert.equal(n, s.steps.length);
});
test('instantâneo independe do estado vivo (nada vaza para o save)', () => {
  const owned = new Set(['magic']), cds = { magic: 5 }, snap = snapshotDemo({ owned, skillSet: new Set(['magic']), equippedSword: 'prota', mana: 40, hp: 90, cooldowns: cds });
  owned.add('quantum'); cds.magic = 0; assert.ok(!snap.owned.has('quantum')); assert.equal(snap.cooldowns.magic, 5);
});
test('Relicário: dimensão própria, herói dentro do raio, tema registrado', () => {
  const d = DIMENSIONS.reliquia; assert.equal(d.theme, 'reliquary');
  const s = arenaSpots('reliquia'), sp = arenaSpec('reliquia'); assert.ok(Math.hypot(s.player.x - sp.x, s.player.z - sp.z) < sp.radius);
  assert.match(read('dimension-arenas3d.js'), /reliquary: buildReliquary/);
  const r = read('reliquary-arena3d.js'); assert.ok(!/puff|smoke/i.test(r.replace(/nunca fumaça|não fumaça/g, '')), 'sem fumaça');
});
test('integração: TESTAR em cada carta, salvamento bloqueado durante a demonstração, painel adaptado ao celular', () => {
  const w = read('mundo-3d-prototype.js');
  assert.match(w, /function save3DProgress\(\)\{if\(relicDemo\)return;/);
  assert.match(w, /acts\.push\(testa\(item\)\)/); assert.match(w, /relicEnter\(\);const panel=document\.getElementById\('shop-panel'\)/);
  assert.match(w, /function closeShop\(\)\{if\(relicDemo\)return;/); assert.match(w, /updateRelic\(dt\)/);
  const css = read('loja.css'); assert.match(css, /@media \(orientation:portrait\)\{[^\n]*#shop-panel\{/); assert.match(css, /max-height:430px/);
  assert.match(read('mundo-3d-prototype.html'), /id="relic-skip"/);
});
