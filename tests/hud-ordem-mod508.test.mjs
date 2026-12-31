// Mod 508 — a ordem do HUD: nada em cima de nada, e um aviso de cada vez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { criaFila, ehTeclado } from '../hud-ordem3d.js';
const le = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), css = le('hud-ordem.css'), cel = le('hud-celular.css'), main = le('mundo-3d-prototype.js');

test('fila de avisos: um de cada vez, sem repetir, e o velho sai', () => {
  const f = criaFila({ dura: 1, max: 2 }); assert.ok(f.poe('a')); assert.ok(!f.poe('a')); f.poe('b'); f.poe('c'); assert.equal(f.espera, 2);
  assert.equal(f.tick(.1, false), '', 'na cena espera'); assert.equal(f.tick(.1), 'entra'); assert.equal(f.atual, 'b'); assert.ok(!f.poe('b'));
  assert.equal(f.tick(1.1), 'sai'); assert.equal(f.tick(.1), ''); f.tick(.2); assert.equal(f.tick(.1), 'entra'); assert.equal(f.atual, 'c');
});
test('PC com mouse usa a fileira; dedo na tela volta para os arcos', () => { assert.ok(ehTeclado(true, false)); assert.ok(!ehTeclado(true, true)); assert.ok(!ehTeclado(false, false)); });
test('celular: os botões não se cobrem e não chegam no joystick, nem na tela mais estreita', () => {
  const B = [...cel.matchAll(/body:not\(\.hud-teclado\) #actions #([a-z0-9-]+)\{width:calc\(var\(--u\)\*([\d.]+)\)!important;height:[^;]+;right:calc\(var\(--u\)\*([\d.]+)\)!important;bottom:calc\(var\(--u\)\*(-?[\d.]+)\)/g)].map(m => ({ id: m[1], t: +m[2], x: +m[3] + m[2] / 2, y: +m[4] + m[2] / 2 }));
  assert.equal(B.length, 10); const mesmo = ['sword-skill', 'bispo', 'ultimate']; // a habilidade é um botão só: a escolhida aparece no lugar
  for (const b of B) assert.ok(b.x - b.t / 2 >= 0 && b.y - b.t / 2 >= 0, b.id + ' saiu da tela');
  for (const a of B) for (const b of B) if (a.id < b.id && !(mesmo.includes(a.id) && mesmo.includes(b.id))) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (a.t + b.t) / 2 - .02, a.id + ' em cima de ' + b.id);
  for (const w of [360, 390, 430]) { const u = Math.max(42, Math.min(56, w * .124)) /* a mesma conta de hud-celular.css */, esq = Math.max(...B.map(b => b.x + b.t / 2)) * u + 8, dir = 16 + 2.35 * u; assert.ok(w - esq > dir, w + ': botões a ' + (w - esq - dir) + ' px do joystick'); }
});
test('todo aviso passa pela fila e o quadro da luta não mora mais na missão', () => {
  assert.doesNotMatch(main, /getElementById\('quest-toast'\)/); assert.match(main, /createAtividadeHud\(document\.body\)/); assert.match(main, /ordemHud\(\)\.quadro\(/); assert.doesNotMatch(main, /O golpe do inimigo atingiu você\. '/);
  assert.match(css, /body\.em-luta #objective-arrow\{display:none!important\}/); assert.match(css, /body\.hud-teclado #stick/);
});
