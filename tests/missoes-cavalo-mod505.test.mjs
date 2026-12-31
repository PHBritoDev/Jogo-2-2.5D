import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSOES, ganhou, cavalosGanhos, bonusDosCavalos, freioDoChao, criaCarga, criaSolto, criaRastro, criaCorreio, criaGuarda, GUARDA, CORREIO, RASTRO } from '../missoes-cavalo.js';
import { PELAGENS } from '../montaria.js';
const D = 1 / 60;

test('cada cavalo tem a sua missão, no ato certo, e nenhum se ganha antes da hora', () => {
  assert.deepEqual(MISSOES.map(m => m.id), PELAGENS.filter(p => !p.raro).map(p => p.id)); assert.deepEqual(MISSOES.map(m => m.ato), [1, 2, 3, 4, 5]);
  assert.deepEqual(cavalosGanhos(1, 0, []), []); assert.deepEqual(cavalosGanhos(1, 1, []), ['baio']); assert.equal(cavalosGanhos(35, 0, []).length, 5);
  assert.equal(ganhou('alazao', 9, 2, []), false); assert.equal(ganhou('alazao', 9, 2, ['cavalo-alazao']), true);
  assert.equal(ganhou('preto', 9, 0, ['cavalo-preto']), false, 'marca forjada em outra etapa não vale'); assert.equal(ganhou('unicornio', 35), false);
});
test('bônus existem, são pequenos e não passam de 20%', () => {
  const b = bonusDosCavalos(cavalosGanhos(35, 0, [])); for (const k of ['moedas', 'galope', 'investida']) assert.ok(b[k] > 1 && b[k] <= 1.1, k); assert.equal(b.vida, .2);
  assert.deepEqual(bonusDosCavalos([]), { vida: 0, moedas: 1, terreno: 0, galope: 1, investida: 1, espada: 1 }); assert.equal(freioDoChao(.6, .5), .8); assert.equal(freioDoChao(.6, 0), .6);
});
test('levar a Nyra: reta acalma, curva fechada no galope derruba, e parado o bandido alcança', () => {
  const L = criaCarga(); for (let i = 0; i < 600; i++) assert.equal(L.tick(D, { vel: 13, giro: .4 }), ''); assert.equal(L.calma, 1);
  let ev = ''; for (let i = 0; i < 600 && ev !== 'caiu'; i++) ev = L.tick(D, { vel: 13, giro: 1.9 }); assert.equal(ev, 'caiu');
  L.comeca(); L.persegue = true; for (let i = 0; i < 1200; i++) assert.equal(L.tick(D, { vel: 12, giro: .2 }), ''); ev = ''; for (let i = 0; i < 1200 && !ev; i++) ev = L.tick(D, { vel: 0, giro: 0 }); assert.equal(ev, 'pego');
});
test('cavalo solto: correndo ele foge e diz por quê; com calma e três toques ele fica manso', () => {
  const L = criaSolto(() => .5); let ev = '', n = 0; while (ev !== 'fugiu' && n++ < 400) ev = L.tick(D, { dist: 6, vel: 6, atras: 0 }); assert.equal(ev, 'fugiu'); assert.match(L.porque, /correu/); L.volta();
  let d = 12, t = 0; while (L.fase !== 'toque' && t++ < 4000) { const v = L.fase === 'pasta' ? 1.6 : 0; d = Math.max(1.5, d - v * D); L.tick(D, { dist: d, vel: v, atras: 0 }); } assert.equal(L.fase, 'toque', 'medo ' + L.medo);
  let r = ''; for (let i = 0; i < 2000 && r !== 'manso'; i++) { L.tick(D, { dist: 1.5, vel: 0, atras: 0 }); if (L.respira() > .8) r = L.toca(); } assert.equal(r, 'manso');
});
test('nevasca: quem segue as pegadas chega; quem sai delas congela e volta ao último ponto certo', () => {
  const P = Array.from({ length: 80 }, (_, i) => ({ x: Math.sin(i / 8) * 9, z: i * 4 })), L = criaRastro(P); let ev = ''; for (let i = 0; i < 80 && ev !== 'achou'; i++) for (let k = 0; k < 30 && ev !== 'achou'; k++) ev = L.tick(D, P[i].x, P[i].z); assert.equal(ev, 'achou');
  const M = criaRastro(P); ev = ''; let t = 0; while (ev !== 'perdeu' && t < 20) { ev = M.tick(D, 60, 0); t += D; } assert.ok(t > 3 && t < 9, 'congelou em ' + t); assert.ok(RASTRO.apaga < 4);
});
test('páginas: no galope dá tempo, andando não, e errar volta à mesma página', () => {
  const P = Array.from({ length: CORREIO.paginas }, (_, i) => ({ x: i % 2 ? 2.4 : -2.4, z: 40 + i * 33, s: 40 + i * 33 })), corre = v => { const L = criaCorreio(P); L.volta(); let z = 0, ev = ''; for (let i = 0; i < 9000 && ev !== 'acabou' && ev !== 'perdeu'; i++) { z += v * D; ev = L.tick(D, P[Math.min(L.n, 7)].x, z, z); } return [ev, L]; };
  assert.equal(corre(12)[0], 'acabou'); const [ev, L] = corre(5); assert.equal(ev, 'perdeu'); const n = L.n; L.volta(); assert.equal(L.n, n); assert.ok(L.corre);
});
test('cavalo de guerra: avisa pelo menos 0,8 s, acerta quem fica na linha e cansa depois de três desvios', () => {
  assert.ok(GUARDA.avisa >= .8); const L = criaGuarda(); let ev = '', n = 0; while (ev !== 'bateu' && n++ < 2000) ev = L.tick(D, { yaw: 0, lado: 0, frente: 0 }); assert.equal(ev, 'bateu'); assert.equal(L.livres, 0);
  n = 0; while (ev !== 'manso' && n++ < 4000) ev = L.tick(D, { yaw: 0, lado: 3, frente: 0 }); assert.equal(ev, 'manso'); assert.equal(L.livres, 3);
});
