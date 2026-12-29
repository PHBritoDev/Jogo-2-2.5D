/* Mod 497 — pedido do criador em 29/12: nada de corpo antigo no jogo, e as regras de combate que ele corrigiu. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { COBRADORES } from '../cobradores3d.js';
import { SwordRites } from '../sword-rites3d.js';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), mundo = le('mundo-3d-prototype.js'), existe = f => fs.existsSync(new URL('../' + f, import.meta.url));

test('o herói antigo e o Bispo 3 antigo não existem e ninguém os pede', () => {
  for (const f of ['Protagonista.glb', 'Bispo3-lod.glb']) assert.ok(!existe(f), f);
  const js = fs.readdirSync(new URL('..', import.meta.url)).filter(f => /\.(js|html)$/.test(f)), velho = /(^|[^\w-])(Protagonista|Bispo[34]-lod|Ganancia[123]-lod)\.glb/;
  for (const f of js) assert.ok(!velho.test(le(f)), f); assert.ok(!velho.test(le('experiments/aerial-combat/world-protagonist.js')));
});
test('nenhum bandido usa o corpo do herói', () => { for (const C of Object.values(COBRADORES)) assert.ok(!/prota/i.test(C.corpo), C.nome); assert.match(le('tela-inicial-cena3d.js'), /Prota_otimizado_2K\.glb/); });
test('todo nome antigo de Bispo e da Ganância abre o corpo atual', () => {
  const m = mundo.match(/const RIG_ATUAL=Object\.freeze\((\{[^}]*\})\)/), mapa = Function('return ' + m[1])();
  for (const k of ['bishop2', 'bishop3', 'bishop4', 'greed1', 'greed2', 'greed3']) { assert.ok(mundo.includes('RIG_DEFS.' + mapa[k] + '='), k); assert.ok(!mundo.includes('RIG_DEFS.' + k + '={')); }
});
test('Guardião vira cinza, e o Demônio I não aparece em cima do Bispo I', () => {
  assert.match(mundo, /case 'desfazer-guardiao':[^\n]*ashFx\.start\(c\.holder,'boss'/); assert.match(mundo, /function vhazraelSquadDone\(\)[^\n]*quedaDoBispo\('vhazrael'/); assert.doesNotMatch(mundo, /b\.outro=true;enemy\.visible=true/);
});
test('montado: o golpe é do cavalo (Mod 504) e escudo sem descer; a espada solta a habilidade no meio do golpe', () => {
  assert.match(mundo, /if\(kind==='attack'\)\{cavGolpe\(\);return true;\}if\(kind==='shield'\)return false;desmonta\(\)/);
  const r = new SwordRites(), de = { x: 0, y: 0, z: 0 }, alvo = { id: 'a', alive: true, x: 0, y: 1, z: 3, height: 1.75 };
  r.attack('vigilia'); assert.equal(r.active.kind, 'basic'); assert.equal(r.cast('vigilia', { mana: 0, from: de, target: alvo }).ok, false); assert.equal(r.active.kind, 'basic', 'recusada: o golpe segue');
  assert.equal(r.cast('vigilia', { mana: 999, from: de, target: alvo }).ok, true); assert.equal(r.active.kind, 'vigilia'); assert.equal(r.cast('celeste', { mana: 999, from: de, target: alvo }).ok, false, 'uma habilidade não corta outra');
});
test('o poder das estrelas não puxa a câmera; a tela não seleciona texto', () => { assert.doesNotMatch(mundo, /starfallCameraWeight\+=\(\(starfall\.active/); assert.match(le('mundo-3d-prototype.html'), /html\{-webkit-user-select:none;user-select:none/); });
