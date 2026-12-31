/** Mod 494 — abertura: os módulos são pedidos juntos, a partir de uma lista pronta. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { warmModuleGraph, WARM_LIMITS } from '../module-warm.js';
import { modulos, MARCA } from '../tools/carregamento/lista.mjs';
import * as L from '../abertura-lista.js';
const res = (t, s = 200) => ({ ok: s < 400, status: s, text: async () => t });

test('a lista está em dia com os imports do jogo', async () => {
  const { lista, falhas } = await modulos();
  assert.deepEqual(falhas, []); assert.equal(L.MARCA, MARCA); assert.ok(lista.length > 300);
  assert.deepEqual(L.MODULOS, lista, 'rode: node tools/carregamento/lista.mjs');
});
test('com a lista, a cadeia a → b → c sai na primeira leva; cada arquivo uma vez só', async () => {
  const f = { a: "import './b.js'", b: "import './c.js'", c: '' }, abre = async sementes => {
    let vivos = 0, pico = 0; const pedidos = [];
    const w = await warmModuleGraph("import './a.js'", 'https://h/g/mundo.js?v=1', { sementes, fetchFn: async u => { pedidos.push(u); pico = Math.max(pico, ++vivos); await new Promise(r => setTimeout(r, 2)); vivos--; return res(f[u.match(/(\w)\.js/)[1]]); } });
    return { pico, pedidos: pedidos.sort(), n: w.modules, falhas: w.failures };
  };
  const sem = await abre([]), com = await abre(['a.js', 'b.js', 'c.js', 'a.js']);
  assert.equal(sem.pico, 1); assert.equal(com.pico, 3);
  assert.deepEqual(com.pedidos, sem.pedidos); assert.equal(com.n, 3); assert.deepEqual(com.falhas, []);
  assert.equal((await abre(['c.js'])).n, 3, 'lista incompleta: o resto ainda é descoberto');
});
test('sem a lista o jogo abre igual, e a versão entra no endereço', () => {
  const l = fs.readFileSync(new URL('../mod181-loader.js', import.meta.url), 'utf8');
  assert.match(l, /let sementes = \[\];\s*try \{[^\n]*abertura-lista\.js[^\n]*replace\(L\.MARCA, BUILD\)[^\n]*\} catch/);
  assert.equal(WARM_LIMITS.concurrency, 24);
});
