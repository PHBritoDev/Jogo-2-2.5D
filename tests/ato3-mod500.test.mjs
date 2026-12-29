// Mod 500 — Ato III · A Noite Longa: a estrada (gelo3d.js), o cerco da estalagem (cerco3.js) e a ligação no jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../gelo3d.js';
import { CERCO, ONDAS, BRASEIROS, leCerco, criaCerco, escolheBatedores, objetivoCerco } from '../cerco3.js';
import { ESPECIES } from '../demonios-estrada.js';
import { ROUTE, sampleRoad, roadBlocked } from '../sakura-route3d.js';
import { townAt } from '../invernalia-town3d.js';
import { SNOW_CITY } from '../snow3d.js';

let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('estrada: tudo perto do caminho, em chão livre, em ordem e sem trecho longo vazio', () => {
  for (const p of [G.MIRA3, G.RAGNA.ragna, G.RAGNA.bo, ...G.CEREJEIRAS.foes, ...G.OLEOS, ...G.TRENO.foes, G.TRENO.sled, G.POSTO, ...G.FUGITIVOS]) {
    const r = sampleRoad(p.x, p.z); assert.ok(r && r.d < 9, 'longe: ' + JSON.stringify(p).slice(0, 70)); assert.ok(!roadBlocked(p.x, p.z, r), 'bloqueado: ' + JSON.stringify(p).slice(0, 70));
  }
  const i = [G.MIRA3, G.RAGNA, G.CEREJEIRAS, G.OLEOS[0], G.OLEOS[1], G.TRENO, G.POSTO, G.FUGITIVOS[0]].map(p => sampleRoad(p.x, p.z).i).concat(57);
  // entre o primeiro e o segundo óleo ficam o dojo (nó 22) e o Eskil (nó 30)
  const paradas = [...i, 22, 30].sort((a, b) => a - b);
  for (let k = 1; k < i.length; k++) assert.ok(i[k] > i[k - 1], 'fora de ordem ' + k);
  for (let k = 1; k < paradas.length; k++) assert.ok(paradas[k] - paradas[k - 1] <= 20, 'trecho vazio depois do nó ' + paradas[k - 1]);
});

test('escadaria: vinte pessoas nos degraus, corredor livre no meio, Elin e Arne embaixo e o Leif em cima', () => {
  const E = G.ESCADA, ids = new Set(G.AJOELHADOS.map(k => k.id)); assert.ok(ids.size === G.AJOELHADOS.length && ids.size >= 20);
  for (const k of G.AJOELHADOS) { assert.ok(k.z > E.z0 && k.z < E.z1 && Math.abs(k.x - E.x) < E.half - 1 && Math.abs(k.x - E.x) > 2.5, k.id); assert.ok(Math.abs(k.y - G.stairY(k.z)) < .02, k.id); }
  assert.ok(G.ARNE.z < G.LEIF.z && G.ELIN.z < G.LEIF.z);
});

test('falas da estrada: curtas e sem a história antiga', () => {
  const l = [...G.MIRA3_LINES, ...G.RAGNA_LINES, ...G.cerejeirasBarkLines(), ...G.trenoBarkLines(), ...G.HALDOR_LINES, ...G.mestraLines(false), ...G.mestraLines(true), ...Object.values(G.ESKIL_LINES).flat(), ...Object.values(G.SUNNIVA_LINES).flat()];
  for (const x of l) assert.ok(x.who && x.text && x.text.length <= 170, x.text);
  assert.doesNotMatch(l.map(x => x.text).join(' '), /Halvard|trompa|peste|pão de sol|cento e|espelho|romeiro/i);
});

test('cerco: quatro ondas, cada uma com pergunta própria, hora que avança e gente em lugar livre da vila', () => {
  assert.equal(ONDAS.length, 4); assert.equal(new Set(ONDAS.map(o => o.pergunta)).size, 4);
  const h = ONDAS.map(o => o.hora < 12 ? o.hora + 24 : o.hora); for (let i = 1; i < 4; i++) assert.ok(h[i] > h[i - 1]);
  for (const o of ONDAS) for (const [k] of o.foes) assert.ok(ESPECIES[k], k);
  assert.equal(ONDAS.filter(o => o.presos).length, 1, 'uma onda pede para salvar gente, não só lutar'); assert.equal(ONDAS[3].foes[0][0], 'e3boss');
  for (const b of BRASEIROS) { const p = townAt(b.u, b.v); assert.ok(Math.hypot(p.x - SNOW_CITY.plaza.x, p.z - SNOW_CITY.plaza.z) < 14); }
});

test('cerco: óleo, fogo, tábuas, porta e recomeço', () => {
  const c = criaCerco({ oleo: 4, bjorn: 1 });
  assert.ok(c.acende(0) && c.acende(1)); assert.equal(c.acesos, 2, 'conta de verdade, não o valor do começo'); assert.ok(!c.acende(1)); assert.equal(c.oleo, 2);
  c.comeca(0); assert.ok(!c.prega(), 'não se prega no meio da luta'); for (let i = 0; i < 10; i++) c.bate(); assert.equal(c.porta, 100 - 10 * CERCO.golpe);
  c.recomeca(); assert.equal(c.porta, 100); assert.equal(c.acesos, 2, 'perder devolve o fogo e o óleo'); assert.equal(c.oleo, 2);
  c.comeca(0); for (let i = 0; i < 20; i++) c.bate(); assert.equal(c.vence(), 'folga'); assert.equal(c.acesos, 0); assert.match(objetivoCerco(c), /tábuas/); assert.ok(c.prega()); assert.equal(c.onda, 1);
  assert.ok(!c.tick(10)); assert.ok(c.tick(60), 'a folga acaba sozinha'); c.comeca(3); assert.equal(c.vence(), 'fim');
  assert.deepEqual(leCerco({ oleo: 999, porta: -5, fogo: 'x' }), { oleo: 12, porta: 20, bjorn: 0, eskil: 0, cama: 0, fogo: [0, 0, 0] });
  assert.deepEqual(leCerco(criaCerco({ oleo: 5, eskil: 1 }).salva()), leCerco({ oleo: 5, eskil: 1 }), 'salvar e ler dá o mesmo');
});

test('cerco: na porta vai quem está longe do herói; o chefe nunca; quem apanha larga a porta', () => {
  const porta = { x: 0, z: 0 }, heroi = { x: 20, z: 0 }, f = [{ id: 'a', x: 3, z: 0, alive: true }, { id: 'b', x: 6, z: 0, alive: true }, { id: 'c', x: 19, z: 0, alive: true }, { id: 'k', x: 1, z: 0, alive: true, boss: true }];
  assert.deepEqual(escolheBatedores(f, porta, heroi, 1), ['a']); assert.deepEqual(escolheBatedores(f, porta, heroi, 3), ['a', 'b']);
  assert.deepEqual(escolheBatedores(f, porta, heroi, 1, ['b']), ['b'], 'quem já bate continua'); f[1].apanhou = true; assert.deepEqual(escolheBatedores(f, porta, heroi, 1, ['b']), ['a']);
});

test('o jogo liga a noite: porta como alvo, fogo, recomeço e hora marcada', () => {
  for (const re of [/id:'porta',team:'ally',so:true/, /if\(id==='porta'\)return cercoPortaApanha/, /a\.alvo=cercoBate\.includes/, /c\.queima\(dt\)/, /function cercoRecomeca/, /horaPresa=q===ACT3N\.road/, /q===ACT3N\.trap\?ONDAS\[/, /cerco3\.solidAt\(x,z\)/, /'seven-sins-3d-gelo-v2'/, /'TRANCAR A PORTA'/]) assert.match(src, re);
  for (const f of ['act3-flow.js', 'cerco3.js', 'cerco3d.js', 'gelo3d.js']) assert.doesNotMatch(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /\bsino\b/i, 'o sino saiu da história: ' + f);
  assert.match(readFileSync(new URL('../enemy1-squad3d.js', import.meta.url), 'utf8'), /if \(a\.alvo\)/);
});

test('props: sólidos fora da estrada, porta de gelo fecha e derrete, nenhuma luz dentro do grupo', { skip: !THREE && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  const W = G.createGeloProps(THREE, { heightAt: (x, z) => sampleRoad(x, z)?.y || 0 });
  assert.ok(W.solidAt(G.PORTA_GELO.x, G.PORTA_GELO.z)); W.setPorta(false); assert.ok(!W.solidAt(G.PORTA_GELO.x, G.PORTA_GELO.z));
  // os dois troncos fecham metade da estrada de propósito; sobra passagem de três metros do outro lado
  for (let i = 0; i < ROUTE.length - 1; i++) for (let t = 0; t < 1; t += .05) assert.ok([-1.6, 0, 1.6].some(d => { const p = G.along(i, t, 1, d); return !W.solidAt(p.x, p.z, .3); }), 'estrada fechada: ' + i + ' ' + t.toFixed(2));
  let luz = false; W.root.traverse(o => { if (o.isLight) luz = true; }); assert.equal(luz, false);
});
