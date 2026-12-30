// Mod 559 (G5): o traje da Ganância nasce do próprio material dela e cresce a cada forma.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { vesteGanancia, OURO_DA_FORMA } from '../ganancia-visual3d.js';
import { freiaMagia, FREIO } from '../maestria.js';
import { simula } from '../tools/balanco/jornada.mjs';
const mat = () => ({ isMeshStandardMaterial: true, userData: {}, onBeforeCompile() {}, customProgramCacheKey: () => 'base' });
test('o ouro cresce a cada forma e cada corpo tem o seu', () => {
  for (let i = 2; i < 4; i++) assert.ok(OURO_DA_FORMA[i] > OURO_DA_FORMA[i - 1]);
  const a = mat(), b = mat(), u = vesteGanancia(null, a, .4), v = vesteGanancia(null, b, .7); assert.notEqual(u, v); assert.equal(vesteGanancia(null, a), u, 'vestir de novo não empilha o desenho');
  assert.equal(a.customProgramCacheKey(), 'base|ganancia559'); assert.deepEqual(a.userData, {}, 'nada no userData: a cópia do material levaria a marca sem o desenho');
});
test('o desenho entra no material sem apagar o que já havia', () => {
  let antes = 0; const m = mat(); m.onBeforeCompile = () => { antes++; }; vesteGanancia(null, m); const sh = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <emissivemap_fragment>' };
  m.onBeforeCompile(sh); assert.equal(antes, 1); assert.match(sh.vertexShader, /vGan=position/); assert.match(sh.fragmentShader, /ouroVivo\(k,R\.x\)/); assert.ok(sh.uniforms.uOuro && sh.uniforms.uGT);
  const luta = readFileSync(new URL('../greed-runtime3d.js', import.meta.url), 'utf8'), jogo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'); assert.match(luta, /OURO_DA_FORMA\[phase\]/); assert.match(jogo, /\^greed\/\.test\(rigName\)\)vesteCorpoGanancia/);
});
test('o piloto entra em cada etapa com o herói que a história dá ali', () => { const L = simula().linhas; for (const l of L) assert.ok(l.estado.xp >= 0 && Array.isArray(l.estado.owned) && l.estado.forja.nivel); assert.ok(L.at(-1).estado.xp > L[0].estado.xp); });
test('uma magia só não limpa mais o bando, e inimigo fraco ainda cai com ela', () => {
  const M = {}; let tirou = 0; for (let i = 0; i < 6; i++) tirou += freiaMagia(M, 'skill_x_rupture', 120, 1000, i * 200); assert.ok(tirou > 300 && tirou < 400, 'era 720 de 1000: ' + tirou);
  assert.equal(freiaMagia(M, 'skill_x_rupture', 120, 1000, 9000), 120, 'o lançamento seguinte volta a bater cheio'); assert.equal(freiaMagia({}, 'espada', 900, 1000, 0), 900); assert.ok(freiaMagia({}, 'magic', 4000, 1000, 0) >= 1000);
  assert.ok(freiaMagia({}, 'ultimate', 700, 1000, 0) > freiaMagia({}, 'magic', 700, 1000, 0)); assert.ok(!FREIO.quem.test('vhazrael') && !FREIO.quem.test('greedA') && FREIO.quem.test('e3'));
});
test('a primeira luta ensina; a seguinte já aperta (Mod 560)', async () => {
  const { vidaDoInimigo, pesoDoGolpe } = await import('../equilibrio3d.js');
  assert.ok(vidaDoInimigo('bandit', 70, 5, 1) < vidaDoInimigo('bandit', 70, 5, 2) * .55); assert.ok(pesoDoGolpe(1) < pesoDoGolpe(2) * .7);
});
