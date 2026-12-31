// Mod 510 — Ato VII · A Volta: a defesa de Eldória. Regras, falas e ligação com o mundo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../act7-flow.js';
import * as C from '../cerco7.js';
import { createDragonFight, DG } from '../dragao-boss3d.js';
import { ESPECIES } from '../demonios-estrada.js';
import { ELDORIA_HOUSES } from '../eldoria-city-layout.js';

const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const { ACT7N } = A, cenas = { ataqueScene: A.ataqueScene, reforcosScene: A.reforcosScene, planoScene: A.planoScene, gasparScene: A.gasparScene, gasparFallScene: A.gasparFallScene, diaScene: A.diaScene };
const falas = fn => fn().filter(s => s.type === 'say');

test('etapas 31 a 34 com objetivo claro; a 35 encerra; recompensa só uma vez', () => {
  for (let s = 31; s <= 34; s++) { assert.ok(A.isAct7Step(s)); for (const sub of s === 34 ? [2] : [0, 1, 2, 3, 4]) { const p = A.act7Presentation(s, sub); assert.ok(p.title.startsWith('ATO VII') && p.objective.length > 6, s + '/' + sub); } }
  assert.match(A.act7Presentation(31, 1, { salvas: 2 }).objective, /2 de 4/); assert.match(A.act7Presentation(31, 1, { leva: true }).objective, /ferraria/);
  assert.ok(!A.isAct7Step(30) && !A.isAct7Step(ACT7N.done)); assert.match(A.act7Presentation(35, 0).objective, /pedidos da vila/); assert.equal(A.act7Presentation(36, 0), null);
  assert.deepEqual(A.act7Reward(false), { coins: ACT7N.reward, xp: ACT7N.xp }); assert.deepEqual(A.act7Reward(true), { coins: 0, xp: 0 });
});

test('falas curtas, sem repetir, e o que o jogador precisa saber está dito', () => {
  for (const [n, fn] of Object.entries(cenas)) for (const s of falas(fn)) assert.ok(s.who && s.text.length <= 125, n + ': ' + s.text);
  const t = Object.values(cenas).flatMap(falas).map(s => s.text); assert.equal(new Set(t).size, t.length);
  const de = fn => falas(fn).map(s => s.text).join(' ');
  assert.match(de(A.ataqueScene), /GASPAR/); assert.match(de(A.ataqueScene), /ferraria/); assert.match(de(A.ataqueScene), /Saia da faixa/);
  const r = de(A.diaScene); assert.match(r, /a Mira morreu/); assert.match(r, /não teve medo/); assert.doesNotMatch(de(A.reforcosScene), /morreu/); assert.match(de(A.gasparFallScene), /última luta/); for (const q of ['Vero', 'Zaira', 'Socorro', 'Leif']) assert.ok(falas(A.reforcosScene).some(s => s.who === q), q);
  assert.match(de(A.planoScene), /guincho/); assert.match(de(A.diaScene), /É a Inveja/);
  for (const id of C.RESGATE.casas) for (const k of ['saiu', 'salvou']) assert.equal(A.FAMILIAS7[id][k].length, 2);
});

test('toda ação das cenas existe no jogo', () => {
  const corpo = src.slice(src.indexOf('function storyDo7('), src.indexOf('function jumpAct7(')), ids = new Set();
  for (const fn of Object.values(cenas)) for (const s of fn()) for (const d of [s, ...(s.with || [])]) if (d.type === 'do') ids.add(d.id);
  for (const id of ids) assert.ok(id === 'titulo' || corpo.includes("'" + id + "'"), id);
});

test('a faixa: avisa antes, passa em cima de quem ficou parado e não pega quem saiu', () => {
  for (const foge of [false, true]) {
    const c = { x: 0, z: 0 }, D = C.criaRasante(c, { ang: 1 }), h = { x: 6, z: -4, vx: 0, vz: 0 }; let pegou = 0, passes = 0, aviso = 0, tMarca = 0;
    for (let i = 0, t = 0; i < 60 * 60; i++, t += 1 / 60) {
      if (foge && D.s.linha) { const [ax, az, bx, bz] = D.s.linha, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, w = (h.x - ax) * -uz + (h.z - az) * ux; if (Math.abs(w) < 3.4) { const k = w < 0 ? -1 : 1; h.x += -uz * k * 5 / 60; h.z += ux * k * 5 / 60; } }
      for (const e of D.step(1 / 60, h)) { if (e.type === 'marca') tMarca = t; if (e.type === 'fogo') { passes++; aviso = Math.max(aviso, t - tMarca); assert.ok(t - tMarca >= C.RASANTE.marca - .02); } if (e.type === 'chama' && D.s.linha && C.naFaixa(D.s.linha, h.x, h.z, e.s0, e.s1)) pegou++; }
      assert.ok([D.s.x, D.s.z, D.s.alt, D.s.yaw].every(Number.isFinite)); assert.ok(D.s.alt > 8, 'não raspa nos telhados');
    }
    assert.ok(passes >= 4, 'passes ' + passes); assert.ok(aviso < 4); if (foge) assert.equal(pegou, 0); else assert.ok(pegou >= 4);
  }
});

test('sem poder atacar, ele só dá a volta', () => { const D = C.criaRasante({ x: 0, z: 0 }); for (let i = 0; i < 3000; i++) assert.equal(D.step(1 / 60, { x: 0, z: 0 }, false).length, 0); });

test('o resgate: uma família por vez, fogo devolve a família, quatro salvas acabam', () => {
  const casas = [0, 1, 2, 3].map(i => ({ id: 'c' + i, x: i * 20, z: 0 })), ab = { x: 0, z: 40 }, R = C.criaResgate(casas, ab);
  const abre = i => { assert.ok(R.abre(i)); const e = R.tick(2, casas[i]); assert.equal(e.type, 'saiu'); };
  assert.equal(R.perto(1, 0), 0); abre(0); assert.equal(R.perto(20, 0), -1, 'já leva uma'); assert.equal(R.abre(1), false);
  assert.equal(R.pegou().id, 'c0'); assert.equal(R.casas[0].estado, 'presa'); assert.equal(R.tropecos, 1);
  for (let i = 0; i < 4; i++) { abre(i); assert.equal(R.alvo(casas[i]), ab); assert.equal(R.tick(.1, ab).type, 'salvou'); }
  assert.ok(R.pronto); assert.equal(R.salvas, 4);
  R.abre(0); assert.equal(R.abrindo, -1);
  assert.deepEqual(C.premioResgate(0), { moedas: 6000, perfeito: true }); assert.equal(C.premioResgate(2).moedas, 4000);
  for (const id of C.RESGATE.casas) assert.ok(ELDORIA_HOUSES.some(h => h.id === id), id);
});

test('largar a porta no meio cancela a abertura', () => { const R = C.criaResgate([{ id: 'a', x: 0, z: 0 }], { x: 50, z: 0 }); R.abre(0); assert.equal(R.tick(.5, { x: 9, z: 0 }), null); assert.equal(R.abrindo, -1); assert.equal(R.casas[0].estado, 'presa'); });

test('as três ondas juntam os quatro demônios e o fogo do dragão vale contra eles', () => {
  assert.equal(C.ONDAS7.length, 3); for (const o of C.ONDAS7) for (const [k] of o.foes) assert.ok(ESPECIES[k], k);
  assert.deepEqual(new Set(C.ONDAS7[2].foes.map(f => f[0])), new Set(['common', 'e2', 'e3', 'e4']));
  assert.match(src, /RASANTE\.danoFoe/); assert.match(src, /if\(act7Luta\(\)\)return act7Alvo\(\)/); assert.match(src, /if\(act7Luta\(\)\)return act7PortaApanha\(\)/);
});

test('os guinchos: alcance, recarga e a corrente que derruba o dragão', () => {
  const G = C.criaGuinchos(A.ARENA7), g = G.lista[0]; assert.equal(G.lista.length, 3);
  for (const k of G.lista) assert.ok(Math.hypot(k.x - A.ARENA7.x, k.z - A.ARENA7.z) < A.ARENA7.r - 5);
  const perto = { x: g.x + 5, z: g.z, alt: 5, act: 'circle' };
  assert.equal(G.motivo(g, { ...perto, x: g.x + 40 }), 'longe'); assert.equal(G.motivo(g, { ...perto, alt: 13 }), 'alto'); assert.equal(G.motivo(g, { ...perto, act: 'coreCharge' }), 'agora-nao');
  assert.ok(G.puxa(g, perto)); assert.equal(G.puxa(g, perto), false); assert.equal(G.motivo(g, perto), 'enrolando');
  let volta = 0; for (let i = 0; i < 30; i++) volta += G.tick(1).length; assert.equal(volta, 1); assert.equal(G.motivo(g, perto), '');
  const F = createDragonFight({ center: A.ARENA7, radius: 30, hp: DG.hp }), h = { x: 60, y: 0, z: 140, ground: 0, alive: true, dashing: false }; for (let i = 0; i < 200; i++) F.step(1 / 60, h);
  assert.ok(F.prende(6.5)); assert.equal(F.prende(6.5), false, 'já está preso'); let no = 0; for (let i = 0; i < 60 * 6; i++) { F.step(1 / 60, h); if (F.s.alt === 0) no++; } assert.ok(no > 240, 'fica no chão ' + no);
  const p = C.pontosCorrente({ x: 0, y: 1, z: 0 }, { x: 10, y: 5, z: 0 }, 11); assert.deepEqual([p[0].x, p[10].x], [0, 10]); assert.ok(p[5].y < 3);
});

test('integração: o Ato VI abre o VII, a galáxia só se liberta no fim, e o que era da história velha saiu', () => {
  const f6 = src.slice(src.indexOf('function finishAct6('), src.indexOf('\n}', src.indexOf('function finishAct6('))); assert.ok(f6.includes('act1Advance(ACT7N.dia,2)') && !f6.includes('freeNextGalaxy')); assert.match(src, /syncAct6World\(\);startAct7\(\)/); assert.ok(src.slice(src.indexOf('function act7DragonDown(')).slice(0, 1400).includes('voltaAoPortao()')); // Mod 556
  const f7 = src.slice(src.indexOf('function finishAct7('), src.indexOf('\n}', src.indexOf('function finishAct7('))); assert.ok(f7.includes('freeNextGalaxy'));
  assert.ok(src.includes('updateAct7(dt,now)') && src.includes('updateDragonFight(dt,now)')); assert.match(src, /import \{ createDragonVFX as createGasparVFX \}/);
  for (const v of ['ACT7_TRAIL', 'act7Bia', 'NYRA7', 'O SELO ENGOLIDO', 'pao-metade']) assert.ok(!src.includes(v), v);
});
