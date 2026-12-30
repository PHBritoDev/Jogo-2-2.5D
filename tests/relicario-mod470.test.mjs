// Mod 470 (R4 / N6) — a loja num lugar próprio (o Relicário), com a Mira no balcão e a Socorro quando a Mira não está.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as L from '../loja-mira3d.js';
import { SHOP_ITEMS } from '../progression3d.js';
import { MAP_POIS } from '../map3d.js';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const quem = (step, sub = 0, nomeDito = false) => L.quemAtende({ step, sub, nomeDito });

test('quem atende acompanha a história e ninguém fala antes da hora', () => {
  for (const s of [0, 1, 2, 3]) assert.equal(quem(s).id, 'bilhete', 'antes da gaiola ninguém conhece a mulher de vermelho');
  assert.equal(quem(5).nome, 'Mulher de Vermelho', 'o nome só vem depois do Guardião');
  assert.equal(quem(5, 0, true).nome, 'Mira'); assert.equal(quem(12).nome, 'Mira');
  for (let s = 21; s < 27; s++) assert.equal(quem(s).id, 'socorro', 'luto e traição: passo ' + s);
  assert.equal(quem(27, 0).id, 'mira'); assert.equal(quem(27, 1).id, 'socorro', 'a Ganância já levou a Mira');
  for (let s = 28; s < 40; s++) assert.equal(quem(s).id, 'socorro'); assert.equal(quem(33).fase, 'levada', 'Mod 556: a Mira só morre na última luta'); assert.equal(quem(34, 0).fase, 'levada'); assert.equal(quem(34, 2).fase, 'depois'); assert.equal(quem(35).fase, 'depois');
});
test('toda fase tem cumprimento e conversa, e toda arma e poder tem comentário das duas', () => {
  for (let s = 0; s < 36; s++) for (const sub of [0, 1]) { const q = quem(s, sub); assert.ok(L.CUMPRIMENTO[q.fase]?.length, q.fase); assert.ok(L.CONVERSA[q.fase]?.length, q.fase); }
  for (const i of SHOP_ITEMS.filter(i => !i.disabled)) for (const s of [12, 22]) assert.ok(L.sobre(quem(s), i.id).length > 10, i.id);
  assert.equal(L.sobre(quem(0), 'magic'), '');
  for (const k of ['mira', 'socorro', 'bilhete']) for (const t of ['compra', 'moedas', 'nivel', 'teste', 'saida']) assert.ok(L.REACAO[k][t].length, k + t);
});
test('falas cabem na tela, sem travessão e sem apresentação repetida', () => {
  const todas = []; const anda = v => typeof v === 'string' ? todas.push(v) : Object.values(v).forEach(anda);
  [L.APRESENTA, L.CUMPRIMENTO, L.CONVERSA, L.SOBRE, L.REACAO].forEach(anda);
  assert.ok(todas.length > 110); for (const t of todas) { assert.ok(t.length <= 175, t.length + ' ' + t); assert.ok(!t.includes('—'), t); }
  const m = L.novaMemoria(null), q = quem(12); assert.equal(L.chegada(q, m).length, 3); assert.equal(L.chegada(q, m).length, 1);
  assert.notEqual(L.chegada(q, m)[0], L.CUMPRIMENTO.ato2[0], 'o cumprimento gira');
});
test('cada compra solta uma página com nome; o varal diminui, mas nunca fica vazio', () => {
  const m = L.novaMemoria({}), a = L.reage(quem(12), 'compra', m), b = L.reage(quem(12), 'compra', m);
  assert.ok(a.includes(L.PAGINAS[0]) && b.includes(L.PAGINAS[1])); assert.ok(!a.includes('{')); assert.equal(m.compras, 2);
  assert.equal(L.paginasNoVaral(40, 0), 40); assert.ok(L.paginasNoVaral(40, 3) < 40); assert.ok(L.paginasNoVaral(40, 999) >= 18);
});
test('registro estragado não quebra a loja', () => {
  for (const v of ['x', 5, [], { visitas: { ato1: 'a', hack: 9 }, conversas: null, vistos: ['mira', 'zz', 3], compras: Infinity, reacoes: -4 }]) {
    const m = L.novaMemoria(v); assert.ok(Number.isInteger(m.compras) && m.compras >= 0); assert.ok(m.vistos.every(x => ['bilhete', 'mira', 'socorro'].includes(x))); assert.ok(!('hack' in m.visitas));
    for (const s of [0, 5, 12, 22, 27, 33]) { assert.ok(L.chegada(quem(s), m)[0]); assert.ok(L.conversa(quem(s), m)[0]); }
  }
});
test('o lugar é próprio, fora das casas de Eldória, com trilha até a porta e no mapa', () => {
  const R = L.RELICARIO; assert.ok(Math.hypot(R.x + 12.2, R.z + 44.5) > 40, 'longe da praça');
  const fim = L.RELICARIO_TRILHA.at(-1); assert.ok(Math.hypot(fim[0] - R.door.x, fim[1] - R.door.z) < 1.5);
  const p = MAP_POIS.find(p => p.id === 'loja'); assert.ok(Math.hypot(p.x - R.x, p.z - R.z) < 6); assert.equal(p.kind, 'shop');
});
test('integração: porta nova, prédio antigo vira casa, nenhuma luz nova e o que é temporário volta', () => {
  const w = read('mundo-3d-prototype.js'), c = read('loja-cena3d.js');
  assert.ok(!w.includes('LOJA CENTRAL')); assert.match(w, /RELICARIO\.door\.x-player\.position\.x/);
  assert.match(w, /if\(relicCamera\(\)\)return;/); assert.match(w, /function relicLeave\(\)\{\n relicSome\(\);/);
  assert.ok(!/new T\.(Point|Spot|Directional)Light/.test(c), 'luz nova recompila todos os materiais');
  assert.ok(!/GLTFLoader|\.glb/.test(c)); assert.match(w, /m\.clone\(true\)/, 'a espada da mão não pode ir para a vitrine');
  assert.match(read('mundo-3d-prototype.html'), /id="shop-voz"/);
});
