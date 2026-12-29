// Mod 499 — Ato II: o comboio de prisioneiros e a fuga de Cinzária (comboio2.js, brasa3d.js e a ligação no mundo).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../comboio2.js';
import * as B from '../brasa3d.js';
import { journeyBlocked, journeyHeight, inJourney } from '../jornada3d.js';
const mundo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const livre = (x, z) => inJourney(x, z) && !journeyBlocked(x, z, 99) && journeyHeight(x, z) !== null;
/** Corre atrás da carroça n com velocidade v; devolve segundos e a etapa final. */
function persegue(n, v, { para = false } = {}) { const c = C.criaCarroca(n, C.CARROCAS[n - 1].sai - 60); let s = C.CARROCAS[n - 1].sai - 60, t = 0, alcance = 0; while (c.fase !== 'parada' && t < 400) { const d = Math.abs(c.s - s); if (d > 3) s += v * .05; const p = C.ESTRADA.em(s), q = c.em(); const dist = Math.hypot(p.x - q.x, p.z - q.z); if (dist < C.PERTO) { alcance = alcance || t || .05; if (para && c.podeParar(dist)) c.freia(); } c.tick(.05, s, dist); t += .05; } return { t, alcance, c }; }

test('as carroças andam só em chão livre e nunca entram na ponte', () => {
  for (const d of C.CARROCAS) for (let s = d.sai; s < d.para + 6; s += 4) for (const l of [-3, 0, 3]) { const p = C.ESTRADA.em(s); assert.ok(livre(p.x + Math.cos(p.yaw) * l, p.z - Math.sin(p.yaw) * l), d.n + ' ' + s); assert.ok(p.x > -800 || p.x < -935, 'ponte ' + p.x); }
});
test('a galope dá para alcançar; a pé e parado a missão também termina', () => {
  for (const n of [1, 2, 3]) { const g = persegue(n, 13.6, { para: true }); assert.ok(g.alcance > 0 && g.t < 45, n + ' galope ' + g.t); assert.equal(persegue(n, 5).c.fase, 'parada'); assert.equal(persegue(n, 0).c.fase, 'parada'); }
});
test('cada carroça pede uma coisa: a segunda para quando alguém fica ao lado', () => {
  const g = persegue(2, 13.6); assert.ok(g.c.s < C.CARROCAS[1].para - 5, 'parou antes do fim'); assert.ok(g.c.seguro >= 1); assert.equal(g.c.podeParar(1), false); assert.deepEqual(C.CARROCAS.map(c => c.tipo), ['guarda', 'solta', 'guarda']);
});
test('jogo salvo no meio da estrada cai na etapa certa e não volta etapa', () => {
  assert.equal(C.etapaNaEstrada(0, 100), 0); assert.equal(C.etapaNaEstrada(0, 300), 1); assert.equal(C.etapaNaEstrada(0, 600), 2); assert.equal(C.etapaNaEstrada(0, 1000), 3); assert.equal(C.etapaNaEstrada(0, 1220), 4); assert.equal(C.etapaNaEstrada(2, 1220), 2);
});
function foge(v, espera = 0) { const f = C.criaFuga(); let s = 0, t = 0, min = 99, r = ''; const pedras = []; while (t < 400 && r !== 'salvo' && r !== 'pego') { if (t >= espera) s += v * .05; t += .05; const p = C.FUGA.em(s, .01); r = f.tick(.05, p.x, p.z, v, () => .5); min = Math.min(min, f.folga); if (r && r.pedra) { pedras.push(Math.hypot(r.pedra.x - p.x, r.pedra.z - p.z)); r = ''; } } return { r, t, min, pedras, f }; }
test('a fuga: quem corre se salva, quem para é pego e recomeça do último ponto', () => {
  assert.equal(foge(6.5).r, 'salvo'); assert.equal(foge(13.6).r, 'salvo'); const p = foge(0); assert.equal(p.r, 'pego'); assert.ok(p.t > 6, 'dá tempo de entender'); p.f.recomeca(); assert.equal(p.f.fase, 'corre'); assert.equal(p.f.folga, C.LARGADA);
  assert.ok(foge(6.5).pedras.every(d => d > 5), 'a pedra cai à frente, com aviso'); assert.ok(foge(6.5).pedras.length > 15);
});
test('o caminho da fuga é livre do vulcão até a estrada', () => {
  for (let s = 0; s < C.FUGA_FIM; s += 2) { const p = C.FUGA.em(s); assert.ok(livre(p.x, p.z), 'fuga ' + s); } for (const k of ['socorro', 'tito', 'benta', 'dario', 'bela']) assert.ok(livre(B.REFUGIO[k].x, B.REFUGIO[k].z), k); assert.ok(livre(B.REFUGIO.x, B.REFUGIO.z));
});
test('falas claras: sem nada da história antiga', () => {
  const f = [C.FALA_BELA, C.BELA_ESPERA, C.BELA_PAI, C.BELA_AVO, ...Object.values(C.LIVRES), C.FALA_MIRA, B.SOCORRO_ESPERA].flat(), tudo = f.map(l => l.text).join(' ') + B.BRASA_READABLES.map(r => r.text).join(' ');
  for (const l of f) assert.ok(l.who && l.text.length < 125, l.text); assert.doesNotMatch(tudo, /Lira|\bvela|\bsino\b|badalo|Isaura|Arauto|Cobrador/i);
  for (const re of [/três carroças/i, /Ele joga as pessoas no fogo/, /Perdeu uma guerra/, /caverna, atrás dele/, /congelou meu irmão/]) assert.match(tudo, re);
});
test('o mundo usa as duas corridas e não guarda sobra da história antiga', () => {
  for (const x of ['tickComboio(dt,P)', 'tickFuga(dt,now,P)', 'comboioSolido(x,z)', "'PARAR A CARROÇA'", "'ABRIR A JAULA'", 'fimDoAto2()']) assert.ok(mundo.includes(x), x);
  for (const x of ['ESTATUAS', 'FORJA', 'TOCAR O SINO', 'PEGAR O SACO', 'velas-acendem', 'visao-inicio', "'badalo'"]) assert.ok(!mundo.includes(x), x);
});
