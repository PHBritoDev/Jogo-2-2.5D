// Mod 508 — as cinco armadilhas do Coliseu e o desabamento em blocos.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../arena5.js';
import { criaDesabamento } from '../desaba3d.js';
const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null, pula = { skip: !THREE };

test('jaulas: três golpes abrem; quem demora leva castigo e a luta continua', () => {
  const L = A.criaJaulas(), [x, z] = A.JAULAS[0];
  assert.equal(L.golpe(0, 0).ev, '', 'longe não conta'); assert.equal(L.golpe(x, z).ev, 'bateu'); L.golpe(x, z); assert.equal(L.golpe(x, z).ev, 'soltou'); assert.equal(L.soltas, 1); assert.ok(A.semErro5('jaulas', L));
  for (let t = 0; t < A.JAULA.desce + 1; t += .1) L.tick(.1); assert.equal(L.caiu, 2); assert.ok(!L.fim); assert.ok(!A.semErro5('jaulas', L));
  for (const [a, b] of A.JAULAS.slice(1)) for (let i = 0; i < 3; i++) L.golpe(a, b); assert.ok(L.fim);
});
test('fogo: avisa antes, pega uma vez por rodada, pega demônio também e quem pula escapa', () => {
  const roda = alto => { const L = A.criaFogo(() => .4); let avisou = 0, pegou = 0, dem = 0, t = 0, tA = 0; while (L.vez < 1 && t < 30) { const r = L.tick(.05, { x: 0, z: 0, alto }, [{ id: 'd', x: .5, z: 0 }]); t += .05; if (r.ev === 'avisa') { avisou++; tA = t; } if (r.heroi) { pegou++; assert.ok(t - tA >= A.FOGO.avisa - .1, 'sem tempo de sair'); } dem += r.demonios.length; } return [avisou, pegou, dem]; };
  assert.deepEqual(roda(false), [1, 1, 1]); assert.deepEqual(roda(true), [1, 0, 1]);
});
test('frio: perto do braseiro esquenta, longe congela, e um golpe acende de novo', () => {
  const L = A.criaFrio(); let dano = 0; for (let t = 0; t < 20; t += .1) if (L.tick(.1, 12, 0).dano) dano++; assert.ok(L.frio >= 1 && dano >= 2);
  const ap = L.fogos.find(f => f.t <= 0); assert.ok(ap); assert.equal(L.golpe(ap.x, ap.z), ap); for (let t = 0; t < 4; t += .1) L.tick(.1, ap.x + 2, ap.z); assert.ok(L.frio < .1);
});
test('escudo: um sangra de cada vez, passa adiante quando ele cai e some no último', () => {
  const L = A.criaEscudo(); L.tick(.1, ['a', 'b', 'c', 'd']); assert.equal(L.marcado, 'a'); assert.ok(!L.protegido('a') && L.protegido('b'));
  L.tick(.1, ['b', 'c', 'd']); assert.equal(L.marcado, 'b'); L.tick(A.ESCUDO.troca + 1, ['b', 'c', 'd']); assert.equal(L.marcado, 'c'); L.tick(.1, ['d']); assert.ok(!L.protegido('d'));
});
test('eco: volta no lugar do poder; quem saiu de lá não se machuca', () => {
  const L = A.criaEco(); L.lanca(0, 0); let r = []; for (let t = 0; t < 2; t += .1) r = r.concat(L.tick(.1, 5, 0)); assert.equal(r.length, 1); assert.ok(A.semErro5('eco', L)); L.lanca(5, 0); for (let t = 0; t < 2; t += .1) L.tick(.1, 5, 0); assert.ok(!A.semErro5('eco', L));
});
test('desabamento: cai em blocos, vira ruína no chão e não deixa nada voando', pula, () => {
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(10, 20, 10, 6, 10, 6), new THREE.MeshStandardMaterial())); g.children[0].position.y = 10; g.updateMatrixWorld(true);
  const D = criaDesabamento(THREE, g, { bloco: 3, chao: 0 }); assert.ok(!D.g.visible && g.children[0].visible, 'antes de cair é o prédio inteiro');
  D.cai(); assert.ok(D.g.visible && !g.children[0].visible, 'na queda só existem os blocos'); let t = 0; while (D.passo(.05) && t < 60) t += .05; assert.ok(t > 2 && t < 12, 'tempo de queda ' + t);
  const b = D.g.children[0].geometry.attributes.aBloco, n = new Set(); for (let k = 0; k < b.count; k++) n.add([b.getX(k), b.getY(k), b.getZ(k)].join()); assert.ok(n.size > 30, 'quebra em muitos blocos: ' + n.size);
  D.cai(true); assert.ok(!D.passo(0), 'save carregado: a ruína já está no chão'); D.solta(); assert.ok(g.children[0].visible);
});
