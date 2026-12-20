// Mod 422 — Ato III · O Gelo (gelo3d.js): lugares na estrada das pétalas em ordem e caminháveis, a Escada do Sol com os
// ajoelhados (corredor livre, Leif e Arne), a noite do vigia, falas sem nome fixo e o mundo ligado no jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../gelo3d.js';
import { ROUTE, CASTLE, sampleRoad, roadBlocked } from '../sakura-route3d.js';

let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Mod 422: quem fala e onde se luta na estrada fica perto do caminho e em chão livre', () => {
  const spots = [G.MIRA3, G.ROMEIROS.ragna, G.ROMEIROS.bo, G.GALERIA, ...G.GALERIA.foes, G.LANTERNA, G.PESTE, G.SAPATOS, G.CORTE, ...G.CORTE.foes, G.VIGIA, G.BONECOS, ...G.BONECOS.foes, G.MURALHA];
  for (const p of spots) {
    const r = sampleRoad(p.x, p.z);
    assert.ok(r && r.d < 9, 'longe da estrada: ' + JSON.stringify(p).slice(0, 70));
    assert.ok(!roadBlocked(p.x, p.z, r), 'em chão bloqueado: ' + JSON.stringify(p).slice(0, 70));
  }
});

test('Mod 422: os eventos seguem a estrada em ordem e a noite do vigia começa depois do corte do gelo', () => {
  const order = [G.MIRA3, G.ROMEIROS, G.GALERIA, G.LANTERNA, G.PESTE, G.SAPATOS, G.CORTE, G.VIGIA, G.BONECOS, G.MURALHA].map(p => sampleRoad(p.x, p.z).i);
  for (let i = 1; i < order.length; i++) assert.ok(order[i] > order[i - 1], 'fora de ordem: ' + i);
  for (let i = 1; i < order.length; i++) assert.ok(order[i] - order[i - 1] <= 20, 'trecho longo sem nada entre ' + (i - 1) + ' e ' + i);
  assert.equal(G.nightWeight(sampleRoad(G.CORTE.x, G.CORTE.z).i, false), 0, 'o corte do gelo ainda é de dia');
  assert.ok(G.nightWeight(sampleRoad(G.VIGIA.x, G.VIGIA.z).i, false) > 0, 'a noite cai no vigia');
  assert.equal(G.nightWeight(sampleRoad(G.MURALHA.x, G.MURALHA.z).i, false), 1);
  assert.equal(G.nightWeight(-1, true), 1, 'na vila é noite');
  assert.equal(G.nightWeight(-1, false), 0);
  assert.ok(G.NIGHT_HOUR > 22 && G.NIGHT_HOUR < 24);
  for (const e of G.GELO_EVENTS) assert.ok(e.title && e.line && e.r > 0, e.id);
  assert.deepEqual(G.GELO_EVENTS.map(e => e.id), ['galeria', 'lanterna', 'peste', 'sapatos', 'corte', 'foice', 'bonecos', 'quadro']);
});

test('Mod 422: a Escada do Sol — ajoelhados nos degraus, de frente para o vale, com um corredor livre no meio', () => {
  const E = G.ESCADA;
  assert.ok(G.AJOELHADOS.length >= 20, 'gente bastante para "estão todos de joelhos"');
  const ids = new Set();
  for (const k of G.AJOELHADOS) {
    assert.ok(!ids.has(k.id), 'id repetido ' + k.id); ids.add(k.id);
    assert.ok(k.z > E.z0 && k.z < E.z1, 'fora da escada: ' + k.id);
    assert.ok(Math.abs(k.x - E.x) < E.half - 1, 'fora da largura: ' + k.id);
    assert.ok(Math.abs(k.x - E.x) > 2.5, 'no corredor do meio: ' + k.id);
    assert.equal(k.yaw, Math.PI);
    assert.ok(Math.abs(k.y - G.stairY(k.z)) < .02, 'altura do degrau: ' + k.id);
  }
  assert.ok(G.stairY(E.z0 - 5) < G.stairY(E.z1 + 5), 'a escada sobe para a cidadela');
  assert.equal(G.LEIF.name, 'Leif'); assert.equal(G.ARNE.name, 'Arne');
  assert.ok(G.ARNE.z < G.LEIF.z, 'o Arne fica embaixo; o Leif, perto do topo');
  assert.ok(Math.hypot(E.foot.x - E.x, E.foot.z - E.z0) < 10, 'o pé da escada fica antes do primeiro degrau');
  assert.ok(Math.hypot(G.MOLDE.x - CASTLE.x, G.MOLDE.z - CASTLE.z) < 80, 'o molde da Lira fica no salão do trono');
});

test('Mod 422: falas do Ato III — a pergunta do ato, a memória, a Sunniva e nenhum nome fixo', () => {
  const lines = [...G.MIRA3_LINES, ...G.ROMEIROS_LINES, ...G.galeriaBarkLines(), ...G.corteBarkLines(), ...G.bonecosBarkLines(), ...G.mestraLines(false), ...G.mestraLines(true),
    ...G.MURALHA_LINES, ...G.moldeMemoryLines(), ...Object.values(G.SUNNIVA_LINES).flat()];
  const t = lines.map(l => l.who + ': ' + l.text).join(' \n ') + ' ' + G.LUVAS_LINE + ' ' + G.GELO_READABLES.map(r => r.text).join(' ') + ' ' + G.GELO_EVENTS.map(e => e.line).join(' ');
  for (const re of [/Quem me trouxe de volta\?/, /Fui eu\./, /Você sempre volta\./, /Leif/, /trompa/, /pão de sol|PÃO DE SOL|solbolle/i, /Sunniva/, /luva/, /GERO/, /seis furos/,
    /DEGELO DE UM DEGRAU/, /VOLTA/, /cerejeiras?/])
    assert.match(t, re);
  assert.doesNotMatch(t, /Paulo|me ajude, herói/i);
  for (const l of lines) assert.ok(l.who && l.text && l.text.length <= 200, 'fala grande ou sem quem fala: ' + l.text);
  assert.ok(G.ROMEIROS_REWARD.xp > 0 && G.LUVAS_REWARD.xp > 0 && G.GELO_FIGHT_REWARD.coins > 0);
  assert.equal(G.GELO_POIS.length, 3);
});

test('Mod 422: props do Ato III — os sólidos não fecham a estrada e o amanhecer acende o espelho e o raio', { skip: !THREE && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  const ctx = new Proxy({}, { get: (o, k) => k === 'measureText' ? () => ({ width: 40 }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }) };
  const W = G.createGeloProps(THREE, { heightAt: (x, z) => { const r = sampleRoad(x, z); return r ? r.y : 0; } });
  assert.ok(W.solids.length > 10);
  for (let i = 0; i < ROUTE.length - 1; i++) for (let t = 0; t < 1; t += .05) { const p = G.along(i, t); assert.ok(!W.solidAt(p.x, p.z, 0), 'sólido no meio da estrada: trecho ' + i + ' t ' + t.toFixed(2)); }
  for (const k of G.AJOELHADOS) assert.ok(!W.solidAt(k.x, k.z, 0), 'sólido em cima de ' + k.id);
  for (let z = G.ESCADA.z0; z < G.ESCADA.z1; z += 1) assert.ok(!W.solidAt(G.ESCADA.x, z, .4), 'o corredor da escada fecha em z ' + z);
  assert.equal(W.beam.visible, false);
  W.setDawn(.5); assert.ok(W.beam.visible, 'o primeiro raio acende no meio do amanhecer'); assert.ok(W.mirror.material.emissiveIntensity > 1.5, 'o espelho brilha');
  W.setDawn(1); assert.equal(W.beam.visible, false, 'o raio apaga no dia'); assert.ok(W.mirror.material.emissiveIntensity < 1, 'o espelho para de ofuscar');
  W.update(.016, 1, { night: 1 });
  assert.ok(W.root.getObjectByName('lanterna-da-mira') && W.root.getObjectByName('trompa-do-leif') && W.root.getObjectByName('quadro-do-degelo') && W.root.getObjectByName('molde-da-lira'));
  assert.ok(W.warm && W.warm.isPointLight, 'a lanterna da Mira tem luz');
  let inRoot = false; W.root.traverse(o => { if (o.isLight) inRoot = true; });
  assert.equal(inRoot, false, 'nenhuma luz dentro do root (o root some nas dimensões; mudar o número de luzes recompila todo shader)');
  delete globalThis.document;
});

test('Mod 422: o jogo liga o Ato III novo (sem guilhotina, sem a luta do Anjo; noite segurada; amanhecer na escada)', () => {
  const src = read('mundo-3d-prototype.js');
  assert.match(src, /from '\.\/gelo3d\.js'/);
  assert.match(src, /function updateGelo\(dt,now\)/);
  assert.match(src, /updateAct3World\(dt,now\);updateGelo\(dt,now\);/);
  assert.match(src, /NIGHT_HOUR-gameClock\.hour/, 'a noite do vigia segura o relógio');
  assert.match(src, /function startDawn\(\)/);
  assert.match(src, /dawnScene\(st\.luvas===2\)/, 'as luvas da Sunniva mudam o fim');
  assert.match(src, /'seven-sins-3d-gelo-v1'/);
  assert.doesNotMatch(src, /guillotineScene\(|angelQuestionScene|angelTruthScene|startAngelPack/);
  for (const id of ['heroi-escada', 'virar-espelho', 'degelo', 'arne-levanta', 'arne-desce', 'leif-envelhece', 'leif-parte', 'petala-cai', 'anjo-escada'])
    assert.match(src, new RegExp("case '" + id + "'"), id);
  assert.match(src, /geloWorld&&geloWorld\.solidAt\(x,z\)/, 'os props do gelo têm colisão');
  assert.match(src, /scene\.add\(geloWorld\.warm\)/, 'a luz da lanterna vai direto na cena');
  assert.match(src, /if\(voidMode\)\{geloVoidHide\(true\);return;\}/, 'nas dimensões os NPCs do gelo somem');
});
