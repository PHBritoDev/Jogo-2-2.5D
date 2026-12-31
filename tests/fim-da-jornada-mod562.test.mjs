// Mod 562 — Atos V a VII jogados até o fim: rio seco rachado, ruína que abre, revanche mais curta e Campeão menos mortal.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { golpeNoHeroi, SUAVE, REVANCHE_GOLPE, vidaDoInimigo } from '../equilibrio3d.js';
import { REMATCH } from '../act6-flow.js'; import { BANDOS, RAIO } from '../bandos-mapa.js';
import { cartasQuery } from '../estrada-cartas3d.js'; import { viaQuery } from '../via-contratados3d.js'; import { rioQuery } from '../rio-vendido3d.js';
import { rachaBarro, GLSL_BARRO } from '../barro-rachado3d.js';
const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), main = ler('mundo-3d-prototype.js');
test('ninguém entra em luta de bando andando pelo meio da estrada', () => {
  for (const b of BANDOS) { const q = { cartas: cartasQuery, via: viaQuery, rio: rioQuery }[b.regiao]?.(b.x, b.z); if (q) assert.ok(q.d > RAIO.ataca, b.id + ' a ' + q.d.toFixed(1)); }
});
test('o Campeão de Ouro bate menos e só ele muda; o Bispo da revanche bate menos que o da história', () => {
  const o = { step: 25, solo: true }; assert.ok(golpeNoHeroi(100, { ...o, perfil: 'campeao' }) < golpeNoHeroi(100, o) * .7); assert.equal(golpeNoHeroi(100, { ...o, perfil: 'elite4' }), golpeNoHeroi(100, o)); assert.equal(Object.keys(SUAVE).length, 1);
  assert.ok(golpeNoHeroi(100, { step: REVANCHE_GOLPE.step, chefe: true }) < golpeNoHeroi(100, { step: 34, chefe: true })); assert.equal(REVANCHE_GOLPE.step, 28);
  assert.match(main, /perfil:encounterProfile\}\)/);
});
test('os quatro da revanche cabem numa vida e um quarto por luta', () => {
  const v = REMATCH.map(r => vidaDoInimigo(r.name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), r.hp, 1, 28)); for (const x of v) assert.ok(x > 25000 && x < 40000, String(v));
});
test('o capim do rio não nasce na areia do Coliseu', () => assert.match(ler('rio-vendido3d.js'), /COLOSSEUM\.wall \+ 5\) return null/));
test('o barro rachado entra no chão do rio sem perder a areia da emenda', () => {
  const mat = { onBeforeCompile(sh) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW;'); }, customProgramCacheKey: () => 'areia' }; rachaBarro(mat, { origem: { x: 1, z: 2 }, x1: 900 });
  const sh = { vertexShader: '#include <common>\n#include <beginnormal_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <lights_physical_fragment>' }; mat.onBeforeCompile(sh);
  assert.ok(sh.fragmentShader.includes(GLSL_BARRO) && sh.fragmentShader.includes('bPlaca(bp)') && sh.vertexShader.includes('vPlano=objectNormal.y')); assert.match(mat.customProgramCacheKey(), /^areia.*barro/);
});
test('ruína, barraca e casa abrem na frente do herói; voando, a bússola aponta para a frente', () => {
  assert.equal(main.split('abreRuina(W.ruina)').length - 1, 2); assert.match(main, /mountEldoriaLiveVillage\(\{abre:/); assert.match(ler('eldoria-live-village3d.js'), /abre\(m\)/);
  assert.match(main, /if\(tr6On\(\)\)\{mark\(DS\.offer\);bussola\.t=/); assert.match(ler('hud-ordem.css'), /#cine-skip\{[^}]*nowrap/);
});
