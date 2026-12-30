// Mod 507 — as provas da torre do VÉRAXION: toda prova tem solução, erro devolve perto e a lei vale para os dois lados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from '../provas-torre.js';
import { TOWER_HALL, towerWalkable } from '../tower3d.js';
const sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const jogo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('balança: três pesos dão 16 de dois jeitos, e errar devolve os pesos', () => {
  let jeitos = 0; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) if (P.PESOS[a] + P.PESOS[b] + P.PESOS[c] === P.CULPA) jeitos++;
  assert.equal(jeitos, 2);
  const L = P.criaBalanca(), poe = i => { assert.ok(L.pega(i)); return L.poe(); };
  assert.equal(poe(2), 'pos'); assert.equal(L.pega(2), false, 'não pega o mesmo peso'); poe(3); assert.equal(poe(4), 'errado'); assert.equal(L.erros, 1); L.limpa(); assert.equal(L.soma, 0);
  poe(1); poe(2); assert.equal(poe(3), 'certo'); assert.ok(L.fim && !P.semErro('balanca', L)); assert.equal(L.inclina, 0);
  for (const [x, z] of P.LUGAR_PESO) assert.ok(towerWalkable(x, z)); assert.ok(L.naBalanca(0, .5));
});

test('caminho: sempre dá para atravessar, sem encostar em si mesmo, e pisar fora condena', () => {
  for (let s = 1; s < 400; s++) {
    const L = P.criaCaminho(sorte(s)), vistos = new Set();
    L.p.forEach(([c, l], i) => { assert.ok(c >= 0 && c < P.GRADE.col && l >= 0 && l < P.GRADE.lin); assert.ok(!vistos.has(c + ',' + l)); vistos.add(c + ',' + l); if (i) assert.equal(Math.abs(c - L.p[i - 1][0]) + Math.abs(l - L.p[i - 1][1]), 1); });
    L.p.forEach(([c, l], i) => L.p.forEach(([a, b], j) => { if (j > i + 1) assert.ok(Math.abs(a - c) + Math.abs(b - l) > 1, 'atalho no sorteio ' + s); }));
    L.ensina(); while (L.mostra > 0) L.tick(.1, 0, 9); let fim = '';
    for (const [c, l] of L.p) assert.equal(L.tick(.02, ...P.centroDaLaje(c, l)), 'pisou'); fim = L.tick(.02, P.centroDaLaje(...L.p.at(-1))[0], -7); assert.equal(fim, 'chegou'); assert.ok(P.semErro('caminho', L));
  }
  const L = P.criaCaminho(sorte(5)); L.ensina(); assert.ok(L.acesas >= 1); assert.equal(L.tick(.01, 0, 0), '', 'ninguém erra durante a demonstração'); while (L.mostra > 0) L.tick(.1, 0, 9);
  const c = (L.p[0][0] + 2) % 5; assert.equal(L.tick(.02, ...P.centroDaLaje(c, 0)), 'errou'); const lento = L.passo; assert.ok(lento > .36, 'quem erra vê mais devagar');
});

test('leis: avisa antes, dá tempo de reagir, castiga os dois lados e não repete a mesma lei', () => {
  const L = P.criaLeis(sorte(9)), nada = { corre: false, anda: true, noAr: false, ataca: false, demonios: [] }; let avisos = 0, ultima = '', dem = 0, t = 0;
  for (; t < 120; t += 1 / 60) { const bate = L.lei?.id === 'atacar', r = L.tick(1 / 60, { ...nada, demonios: [{ id: 'a', ataca: bate }] }); if (r.ev === 'aviso') { avisos++; assert.notEqual(L.vem.id, ultima); ultima = L.vem.id; assert.ok(L.t > 2); } dem += r.demonios.length; }
  assert.ok(avisos >= 8 && dem > 0); assert.equal(L.erros, 0); assert.ok(P.semErro('leis', L));
  const quebra = { correr: { corre: true }, pular: { noAr: true }, parar: { anda: false }, atacar: { ataca: true } }, vistos = new Set(), M = P.criaLeis(sorte(3));
  for (let k = 0; k < 9000; k++) { const e = M.lei ? { ...nada, ...quebra[M.lei.id] } : nada, id = M.lei?.id; if (M.tick(1 / 60, e).ev === 'quebrou') vistos.add(id); } assert.equal(vistos.size, 4);
});

test('depoimento: a resposta certa é a verdade da história, e a mentira diz por quê', () => {
  const L = P.criaDepoimento(); assert.equal(L.responde(1), 'mentira'); assert.equal(L.i, 0, 'a pergunta volta'); for (const q of P.PERGUNTAS) { assert.equal(q.r.length, 2); assert.match(q.erro, /^Mentira\. /); assert.ok(q.p.length < 90 && q.erro.length < 90); }
  assert.deepEqual(P.PERGUNTAS.map(q => L.responde(q.certa)), ['verdade', 'verdade', 'verdade', 'fim']);
});

test('martelo: parado ele acerta o herói; saindo na hora, ele quebra as quatro trancas', () => {
  const A = P.criaMartelo(); for (let t = 0; t < 6; t += 1 / 60) A.tick(1 / 60, { x: 0, z: 0, chao: true }); assert.ok(A.pegou > 0 && !P.semErro('martelo', A));
  const L = P.criaMartelo(); let x = 0, z = 0, t = 0;
  for (; t < 60 && !L.fim; t += 1 / 60) { const i = P.TRANCAS.findIndex((_, k) => !L.quebradas.includes(k)), [a, b] = P.TRANCAS[i], r = Math.hypot(a, b), k = L.fase === 'segue' ? 1 - 1.75 / r : 1 - 6.4 / r, dx = a * k - x, dz = b * k - z, d = Math.hypot(dx, dz), v = Math.min(d, 7.5 / 60); if (d > .01) { x += dx / d * v; z += dz / d * v; }
    const o = L.onda, pula = o && Math.abs(Math.hypot(x - o.x, z - o.z) - o.r) < 1.2; L.tick(1 / 60, { x, z, chao: !pula }); }
  assert.ok(L.fim && t < 40, t); assert.equal(L.quebradas.length, 4); assert.equal(L.pegou, 0);
});

test('o jogo usa as provas, e nada delas prende o herói', () => {
  for (const id of Object.keys(P.PROVAS)) { assert.equal(P.provaDoPiso(P.PROVAS[id].piso), id); const L = { balanca: P.criaBalanca, caminho: P.criaCaminho, leis: P.criaLeis, depoimento: P.criaDepoimento, martelo: P.criaMartelo }[id](); assert.ok(!P.solidoDaProva(id, L, TOWER_HALL.spawn.x, TOWER_HALL.spawn.z), id); }
  assert.match(jogo, /TribunalKit\.glb/); assert.match(jogo, /&&!provaSolida\(x,z\)/); assert.doesNotMatch(jogo, /miniboss4', *hp|FLOOR_ECHOES|abreProposito\('torre/);
});
