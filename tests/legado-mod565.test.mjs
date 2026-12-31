// Mod 565 — o poder sorteado de cada Bispo: chances, roda honesta, save, níveis e caminhos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LEGADO, LEGADO_ID, TIPOS, doBispo, sorteia, paraEm, leLegado, devendo, feitio, recargaDoPoder, danoEscrito, GOLPE } from '../legado.js';
import { fatias, giro, fatiaNoAlto, PASSOS } from '../roleta-bispo3d.js';
import * as M from '../maestria.js';
import { progressionFields } from '../act1-flow.js';

test('cada Bispo tem os seus poderes e as chances somam 100', () => {
  for (let n = 1; n <= 4; n++) {
    const L = doBispo(n); assert.ok(L.length >= 4); assert.equal(L.reduce((a, p) => a + p.chance, 0), 100); const s = L.filter(p => p.suprema); assert.equal(s.length, 1);
    assert.ok(L.every(p => p.suprema || p.chance > s[0].chance), 'a suprema é a mais rara');
  }
});
test('todo poder tem texto curto, dano, dois caminhos conhecidos e pintura', () => {
  for (const p of LEGADO) {
    assert.ok(p.texto.length < 125 && !/—/.test(p.texto + p.final), p.id); assert.ok(GOLPE[p.id]); assert.ok(danoEscrito(p.id)); assert.ok(fs.existsSync('assets/ui/bispos/' + p.id + '.webp'), p.id);
    assert.equal(p.caminhos.length, 2); assert.notEqual(p.caminhos[0].tipo, p.caminhos[1].tipo); for (const c of p.caminhos) { assert.ok(TIPOS[c.tipo]); assert.equal(c.id, p.id + '-' + c.tipo); assert.ok(fs.existsSync('assets/ui/dons/tipo-' + c.tipo + '.webp')); }
  }
});
test('o sorteio respeita as chances e a roda para em cima do que saiu', () => {
  for (let n = 1; n <= 4; n++) {
    const conta = {}; for (let i = 0; i < 10000; i++) { const id = sorteia(n, (i + .5) / 10000); conta[id] = (conta[id] || 0) + 1; } for (const p of doBispo(n)) assert.equal(conta[p.id], p.chance * 100);
    const F = fatias(n); assert.equal(F[0].de, 0); assert.equal(F.at(-1).ate, 1);
    for (const p of doBispo(n)) for (const r of [0, .5, 1]) { const g = giro(PASSOS.gira, paraEm(p.id, r)); assert.equal(F[fatiaNoAlto(F, g)].q.id, p.id); }
  }
});
test('a roda só anda para a frente e chega parando', () => {
  let a = 0, v = 9; for (let t = 0; t <= PASSOS.gira; t += .05) { const g = giro(t, .4); assert.ok(g >= a - 1e-9); if (t > PASSOS.gira * .5) { assert.ok(g - a <= v + 1e-6); v = g - a; } a = g; } assert.ok(v < .02);
});
test('save antigo mantém o poder em uso e os outros Bispos ficam devendo', () => {
  assert.deepEqual(leLegado(undefined, 3, 'vortices'), ['', 'vortices', '', '']); assert.equal(devendo(['', 'vortices', '', ''], 3), 1); assert.equal(devendo(['espinhos', 'vortices', 'fera', ''], 3), 0);
  assert.deepEqual(leLegado(['fera', 'eclipse', 'hidra', 'ciclone'], 2), ['', 'eclipse', '', ''], 'poder de outro Bispo ou de Bispo vivo não entra');
});
test('um poder por Bispo, sem troca, guardado no save', () => {
  const ms = M.leMaestria({}, 8, [], 1); assert.equal(M.recebePoder(ms, 'vortices', 1), false); assert.ok(M.recebePoder(ms, 'bombardeio', 1)); assert.equal(M.recebePoder(ms, 'extincao', 1), false); assert.equal(ms.poder, 'bombardeio');
  const g = M.gravaMaestria(ms), v = progressionFields({ ...g, bishopsDefeated: 1 }, 8); assert.deepEqual(v.legado, ['bombardeio', '', '', '']); assert.equal(v.poderBispo, 'bombardeio');
});
test('poder de Bispo sobe de nível e o caminho muda o lançamento', () => {
  const ms = M.leMaestria({ legado: ['', '', '', 'devorador'], magias: { devorador: 300 }, caminhos: { devorador: 'devorador-cura' }, poderBispo: 'devorador' }, 35, [], 4); assert.ok(M.nivelDaMagia(ms, 'devorador') >= 3); assert.equal(M.caminhoDaMagia(ms, 'devorador'), 'devorador-cura');
  assert.equal(feitio('devorador', 'devorador-cura').cura, TIPOS.cura.parte); assert.equal(feitio('devorador', 'espinhos-mais').tipo, ''); const r = LEGADO.find(p => p.caminhos.some(c => c.tipo === 'rapido')); assert.ok(recargaDoPoder(r.id, r.id + '-rapido') < LEGADO_ID[r.id].recarga);
});
test('a ceia dos quatro não sorteia nada: quem deve é só Bispo da campanha, uma vez cada', () => {
  assert.equal(devendo(['espinhos', 'vortices', 'fera', 'sentencas'], 4), 0); const js = fs.readFileSync('mundo-3d-prototype.js', 'utf8'); assert.match(js, /if\(magiaCena\|\|maestria\.legado\[n-1\]\)return false/);
});
