import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guiaNaRota, RIO_WALK } from '../rio-vendido3d.js';
import { bladeHalfWidth, CELESTIAL_BLADE } from '../celestial-blade3d.js';

const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const game = src('mundo-3d-prototype.js'), css = src('hud3d.css'), html = src('mundo-3d-prototype.html');

test('Mod 450 · D7: ninguém guia o herói correndo; quem ia na frente já está no destino', () => {
  for (const gone of ['stepGuideRun', 'stepRivalRun', 'stepSandra6', 'guideRun', 'rivalRun', 'act6SandraRun']) assert(!game.includes(gone), gone + ' saiu');
  assert.match(game, /npcVaiNaFrente\(anjoNaGruta\)/);
  assert.match(game, /npcVaiNaFrente\(anjoNoFundo\)/);
  assert.match(game, /act4World\.arrived=true;\}\);status\.textContent='A Mira está na beirada do mirante\.'/);
  assert.match(game, /function act6Paradas\(\)\{[^}]*ARVORE\.mira[^\n]*DS\.sandraStop/);
  for (const f of ['mundo-3d-prototype.js', 'act3-flow.js', 'act4-flow.js', 'act6-flow.js']) assert(!/Siga (o Anjo|a Mira)/.test(src(f)), f);
});

test('Mod 450 · D7: a jornada salva no meio da caminhada também encontra o Anjo no lugar', () => {
  assert.match(game, /if\(!act3World\.anjoGruta\)anjoNaGruta\(\)/);
  assert.match(game, /!act3World\.anjoFundo\)anjoNoFundo\(\)/);
});

test('Mod 450 · a bússola segue as curvas da rota e termina no último ponto', () => {
  const rota = [{ x: 0, z: 0 }, { x: 100, z: 0 }, { x: 100, z: 100 }];
  const reta = guiaNaRota(rota, 10, 4); assert(Math.abs(reta.x - 42) < 1e-9 && reta.z === 0);
  const dobra = guiaNaRota(rota, 90, 0); assert.equal(dobra.x, 100); assert(Math.abs(dobra.z - 22) < 1e-9);
  const fim = guiaNaRota(rota, 100, 95); assert.deepEqual([fim.x, fim.z], [100, 100]); assert(Math.abs(fim.falta - 5) < 1e-9);
  assert(Math.abs(guiaNaRota(rota, 10, 4).falta - 190) < 1e-9, 'a distância segue a estrada, não a linha reta');
  for (let i = 0; i < RIO_WALK.length; i++) { const g = guiaNaRota(RIO_WALK, RIO_WALK[i].x, RIO_WALK[i].z); assert(Number.isFinite(g.x + g.z)); assert(Math.hypot(g.x - RIO_WALK[i].x, g.z - RIO_WALK[i].z) < 32.01); }
});

test('Mod 450 · E4: a torre não tem mais papéis girando em volta', () => {
  const s = src('estrada-cartas3d.js');
  assert(!s.includes('torre-coluna-de-cartas')); assert(!s.includes('colIM'));
  assert.match(s, /TOWER\.radius \+ 70/);
});

test('Mod 450 · G19: moedas e corações têm fileira própria, e a missão fica abaixo dela', () => {
  assert.match(html, /<div id="hud-wallet"><div id="coin-pill">/);
  assert.match(css, /#quest-box\{top:calc\(12px \+ var\(--safe-t\) \+ max\(var\(--P\) \+ 10px,var\(--hw-top\) \+ var\(--hw-h\)\)/);
  assert.equal(css.match(/#coin-pill\{top:/g), null);
  for (const id of ['coin-count', 'heart-count', 'heart-timer', 'hero-name-tag', 'quest-title', 'quest-objective']) assert.equal(html.split(`id="${id}"`).length, 2, id);
});

test('Mod 450 · G16: a lâmina do Cerco tem desenho próprio e fecha em ponta', () => {
  assert.equal(bladeHalfWidth(CELESTIAL_BLADE.tip), 0);
  assert(bladeHalfWidth(1.2) > bladeHalfWidth(.92), 'alarga antes da ponta');
  const v = src('celestial-siege-vfx3d.js');
  assert(!v.includes('source.clone')); assert.match(v, /createCelestialBlade/);
  assert.match(v, /\+\+hits===5\)sigil\.strike/);
});

test('Mod 450 · a fera do ZAR\'KHAEL sai de cena antes da conversa da queda', () => {
  assert.match(game, /function quedaDoBispo[^\n]*\n[^\n]*kind==='zarkhael'&&squadRT\)squadRT\.zarkhaelBeastVFX\.clear\(\)/);
});
