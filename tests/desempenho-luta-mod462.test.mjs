import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const THREE_DIR = process.env.COMBAT_THREE_DIR;

test('A3 (Mod 462): o motor do bando nasce no carregamento, antes do aquecimento de shaders', () => {
  const m = ler('mundo-3d-prototype.js');
  const a = m.indexOf('try{squadRuntime();if(squadRT.prewarm)squadRT.prewarm();}'), b = m.indexOf('Promise.resolve(warmJourneyPrograms())');
  assert.ok(a > 0 && b > a, 'squadRuntime() precisa vir antes do aquecimento do carregamento');
});

test('o modelo de cada inimigo compila os shaders assim que carrega', () => {
  const m = ler('mundo-3d-prototype.js');
  assert.match(m, /function aqueceModelo\(model\)\{try\{if\(renderer\.compileAsync\)renderer\.compileAsync\(model,camera,scene\)/);
  assert.match(m, /model\.visible=false;enemyModelRoot\.add\(model\);aqueceModelo\(model\);/);
  assert.match(m, /enemyModelRoot\.add\(imported\);enemyModel=imported;aqueceModelo\(imported\);/);
  assert.match(m, /compile:\(\)=>renderer\.compileAsync\?renderer\.compileAsync\(scene,camera\):null/);
});

test('os corpos do mesmo tipo ficam ocultos só até a compilação terminar (no máximo 0,7 s)', () => {
  const r = ler('enemy1-squad-runtime3d.js');
  assert.match(r, /const warmedKinds = new Map\(\);/);
  assert.match(r, /setTimeout\(res, 700\)/);
  assert.match(r, /if \(!w\.done\) \{ holder\.visible = false; w\.then\(/);
});

test('o impacto mede o chão uma vez por golpe, não a cada quadro', { skip: !THREE_DIR && 'sem COMBAT_THREE_DIR' }, async () => {
  const T = await import(THREE_DIR + '/build/three.module.js');
  const { createSakugaImpacts } = await import('../sakuga-impact3d.js');
  let n = 0; const ground = (x, z) => { n++; return Math.sin(x) * .3 + z * .01; };
  const fx = createSakugaImpacts(T, new T.Scene(), { ground });
  fx.emit({ id: 'a', time: 0, point: { x: 1, y: 0, z: 2 }, dir: { x: 1, z: 0 }, size: 2, rocks: 8, furrow: 3 });
  const naEmissao = n; n = 0;
  for (let i = 1; i <= 30; i++) fx.update(i / 60, null, 1);
  assert.ok(naEmissao > 40, 'as alturas são guardadas no golpe: ' + naEmissao);
  assert.ok(n <= 8 * 30, 'por quadro só as pedras que voam consultam o chão (' + n + ' em 30 quadros)');
});
