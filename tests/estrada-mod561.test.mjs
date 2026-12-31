import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELVA, voltaNoLado } from '../relva-estrada3d.js';
import { freiaMagia } from '../maestria.js';
const le = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let T = null; try { T = await import(process.env.COMBAT_THREE_DIR ? process.env.COMBAT_THREE_DIR.replace(/\/?$/, '/') + 'build/three.module.js' : 'three'); } catch {}

test('relva: a peça volta sempre para o mesmo lugar do mundo e só troca de ladrilho onde já sumiu', () => {
  for (const u of [0, 13.7, 50]) for (const p of [-900, -3, 0, 412.5]) { const x = voltaNoLado(u, p); assert.ok(Math.abs(x - p) <= RELVA.lado / 2 + 1e-9); assert.ok(Math.abs(((x - u) / RELVA.lado) % 1) < 1e-9); }
  assert.ok(RELVA.some < RELVA.lado / 2 && RELVA.cheia < RELVA.some);
});
test('pedra das estradas: do tamanho de antes, sem furo e sem número inválido', { skip: !T }, async () => {
  const { geoPedra } = await import('../pedra-estrada3d.js');
  for (const semente of [7, 11, 19, 23]) for (const leve of [true, false]) { const g = geoPedra(T, { semente, leve }), p = g.attributes.position.array, n = g.attributes.normal.array; assert.ok(p.every(Number.isFinite) && n.every(Number.isFinite)); const b = new T.Box3().setFromBufferAttribute(g.attributes.position); assert.ok(b.max.x > .6 && b.max.x < 1.25 && b.max.y > .35 && b.max.y < .85, JSON.stringify(b)); }
});
test('copa entre a câmera e o herói abre, e a fala do Bispo sai da tela mesmo durante a cena do poder', () => {
  assert.match(le('mundo-3d-prototype.js'), /uniform vec4 uFoco/); assert.match(le('boss-taunts3d.js'), /relogio = setTimeout/);
});
test('a loja não anuncia o que já foi comprado', () => { assert.match(le('unlock3d.js'), /hooks\.tem\(queue\[0\]\.id\)/); assert.match(le('mundo-3d-prototype.js'), /createUnlockHud\(\{tem:id=>ownedItems\.has\(id\)/); });
test('inimigo antigo cai com uma magia quando o herói ficou muito mais forte', () => { assert.equal(freiaMagia({}, 'magic', 4000, 1000, 0), 4000); });
