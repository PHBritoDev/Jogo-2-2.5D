/** Mod 469 — asas de penas no céu, no Anjo e no herói; voo com as asas e as regras que protegem a luta e a história. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { VOO, porQueNaoVoa, novoVoo, abreVoo, passoVoo, zonaSemVoo } from '../voo3d.js';
import { TINTAS } from '../asas-juizo3d.js';
import { asasVoltamScene } from '../act5-flow.js';
import { veraxionDefeatScene } from '../act4-flow.js';

const mundo = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const pode = { tem: true, fechado: false, perigo: false, zona: '', ocupado: false, mana: 100 };
/** Voa por `seg` segundos num chão plano; devolve altura, mana e distância. */
function voa(seg, fps, e = {}, ini = {}) {
  const v = abreVoo(novoVoo()); let y = ini.y ?? 2, mana = ini.mana ?? 100, d = 0, max = 0, min = 1e9;
  for (let i = 0; i < seg * fps; i++) { const r = passoVoo(v, { dt: 1 / fps, mana, anda: 1, corre: false, sobe: false, bate: false, mergulha: false, altura: y, forca: false, ...(typeof e === 'function' ? e(i / fps, y) : e) }); mana -= r.gasto; y = Math.max(0, y + r.vy / fps); d += r.vel / fps; max = Math.max(max, y); min = Math.min(min, y); }
  return { v, y, mana, d, max, min };
}

test('as asas não abrem em luta, lugar fechado, sem mana ou sem tê-las', () => {
  assert.equal(porQueNaoVoa(pode), '');
  assert.equal(porQueNaoVoa({ ...pode, tem: false }), 'nada');
  for (const c of [{ perigo: true }, { fechado: true }, { mana: 2 }, { zona: 'Aqui não.' }]) assert.ok(porQueNaoVoa({ ...pode, ...c }).length > 4);
  assert.equal(porQueNaoVoa({ ...pode, ocupado: true }), 'nada');
});

test('Coliseu e deserto fundo seguram o voo só enquanto a história precisa', () => {
  const passos = { ato5: 25, ato7: 31 }, coliseu = { x: 0, z: 0 };
  assert.ok(zonaSemVoo(40, 0, { passo: 25, coliseu, passos }));
  assert.equal(zonaSemVoo(140, 0, { passo: 25, coliseu, passos }), '');
  assert.equal(zonaSemVoo(40, 0, { passo: 27, coliseu, passos }), '');
  assert.ok(zonaSemVoo(500, 0, { passo: 28, coliseu, deserto: true, passos }));
  assert.equal(zonaSemVoo(500, 0, { passo: 31, coliseu, deserto: true, passos }), '');
});

test('voo longo gasta mana, voo curto não; sem mana ele desce e não sobe mais', () => {
  assert.equal(voa(4, 60).mana, 100);
  const longo = voa(40, 60, { corre: false }, { y: 30 });
  assert.ok(longo.mana < 70 && longo.mana > 30, 'mana ' + longo.mana);
  assert.ok(voa(40, 60, { corre: true }, { y: 30 }).mana < longo.mana);
  const seco = voa(6, 60, { sobe: true }, { y: 20, mana: 0 }); assert.ok(seco.v.cansado); assert.ok(seco.y < 12, 'altura ' + seco.y);
});

test('a altura tem teto e o resultado não depende dos quadros por segundo', () => {
  const a = voa(25, 60, { sobe: true }, { mana: 1e6 }), b = voa(25, 30, { sobe: true }, { mana: 1e6 });
  assert.ok(a.max > VOO.teto * .8 && a.max < VOO.teto + 5, 'teto ' + a.max);
  assert.ok(Math.abs(a.max - b.max) < 2.5, a.max + ' × ' + b.max);
  const p = voa(10, 60, {}, { y: 25 }), q = voa(10, 30, {}, { y: 25 }); assert.ok(Math.abs(p.y - q.y) < 1); assert.ok(p.y < 25, 'planar perde altura');
});

test('mergulho acelera; inimigo perto faz descer rápido e devagar para os lados', () => {
  const m = voa(1, 60, t => ({ mergulha: t < .02, seguraMergulho: true }), { y: 30 }); assert.equal(m.v.vel, VOO.velMergulho); assert.ok(m.y < 24);
  const f = voa(5, 60, { forca: true, sobe: true }, { y: 30 }); assert.ok(f.y < 6, 'altura ' + f.y); assert.ok(f.v.vel <= 5);
});

test('três tintas de asa e nenhuma asa chapada em uso', () => {
  for (const k of ['voo', 'heroi', 'alma', 'anjo']) for (const c of ['claro', 'escuro', 'luz']) assert.equal(TINTAS[k][c].length, 6, k + '.' + c);
  assert.doesNotMatch(mundo, /load\('\.\/Asas\.glb/, 'a chapa Asas.glb não é mais carregada');
  assert.match(mundo, /createAsasJuizo\(THREE,g,TINTAS\.anjo\)/); assert.match(mundo, /createAsasJuizo\(THREE,wingHolder,TINTAS\.alma\)/);
});

test('as asas voltam: a ordem que VÉRAXION guardava tem uma pena no lacre, e a cena do Ato V a solta', () => {
  assert.match(JSON.stringify(veraxionDefeatScene()), /pena presa no lacre é sua/);
  const c = asasVoltamScene(), feitos = c.flatMap(s => (s.with || []).map(w => w.id));
  assert.deepEqual(feitos, ['envelope', 'pena-sai', 'asas-voltam']);
  for (const id of feitos) assert.ok(mundo.includes("case '" + id + "'"), id);
  const falas = c.filter(s => s.type === 'say'); assert.ok(falas.length >= 4); for (const f of falas) { assert.equal(f.who, 'heroi'); assert.ok(f.text.length < 90); }
});

test('conversa ou cena no meio do voo põe o herói no chão, e lutar fecha as asas', () => {
  assert.match(mundo, /function cineBegin\(\)\{[^\n]*vooPousaJa\(\)/); assert.match(mundo, /function showDialogue\([^\n]*vooPousaJa\(\)/);
  assert.match(mundo, /if\(kind==='attack'\)\{fechaVoo\(\);return true;\}/);
});
