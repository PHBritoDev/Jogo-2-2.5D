import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PORTAO, tetoDoVao, giroDaFolha } from '../portao-ganancia3d.js';
import { GUARDADOR, devedoresSpots } from '../guardador3d.js';
import { DEEP_SITES, inDeep } from '../desert-deep3d.js';
import { portaoScene, returnStatueScene, act6Presentation } from '../act6-flow.js';
const main = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('Mod 555: a porta fecha o vão, abre sem voltar e para antes de atravessar o batente', () => {
  assert(tetoDoVao(0) > tetoDoVao(PORTAO.vao)); assert(Math.abs(tetoDoVao(PORTAO.vao) - PORTAO.reto) < .01);
  let a = -1; for (let k = 0; k <= 1.0001; k += .05) { const g = giroDaFolha(k); assert(g >= a); a = g; } assert(a > 1.4 && a < 1.9);
});
test('Mod 555: as quatro trancas quebram em ordem, uma vez cada, antes de a porta abrir', () => {
  const ids = portaoScene().flatMap(s => [s, ...(s.with || [])]).filter(s => s.type === 'do').map(s => [s.id, s.args?.i ?? s.i]);
  assert.deepEqual(ids.filter(x => x[0] === 'tranca').map(x => x[1]), [0, 1, 2, 3]); assert.equal(PORTAO.cores.length, 4);
  const o = ids.map(x => x[0]); assert(o.indexOf('portao-sobe') < o.indexOf('tranca') && o.lastIndexOf('tranca') < o.indexOf('portao-abre'));
  assert(returnStatueScene().some(s => s.id === 'puxar-heroi'));
});
test('Mod 555: o portão fica no deserto, com o caminho livre, e a missão manda para ele', () => {
  const p = { x: DEEP_SITES.offer.x, z: DEEP_SITES.offer.z - PORTAO.recuo }; assert(inDeep(p.x, p.z)); assert(PORTAO.recuo > GUARDADOR.escala);
  for (const low of [false, true]) for (const s of devedoresSpots(DEEP_SITES, low)) if (s.z > p.z - 4 && s.z < DEEP_SITES.offer.z) assert(Math.abs(s.x - p.x) > 8, 'devedor na frente do portão');
  assert.match(act6Presentation(34, 0).objective, /portão/); assert(main.includes("setTimeout(portaoCena,900)")); assert(!main.includes("'ENTRAR NO SALÃO'"));
});
