// Mod 501 (E2) — fragmentos da luz, Despertar, dons, níveis com limite e a força fixa de cada ato.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as E from '../evolucao.js'; import { existsSync } from 'node:fs'; const temIcone = id => existsSync(new URL('../assets/ui/dons/' + id + '.webp', import.meta.url)); import { cartas } from '../inventario3d.js';
import { LEVELS, levelFromXp, levelProgress, statsForLevel } from '../progression3d.js'; import { FORCA_VIDA, FORCA_GOLPE, forcaDoAto, vidaDoInimigo, pesoDoGolpe } from '../equilibrio3d.js';
import { migrateProgress } from '../act1-flow.js'; import { levelGains } from '../unlock3d.js'; import { EXTRA_RE } from '../conta-nuvem.js'; import { ONDAS } from '../cerco3.js'; import { CARROCAS } from '../comboio2.js'; import { FLOORS } from '../act4-flow.js'; import { ROUNDS } from '../act5-flow.js';
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), novo = () => E.leEvolucao({ despertar: 0 }, 0, 0);

test('sete atos, três fragmentos e três dons em cada um, tudo com nome próprio e desenho', () => {
  assert.equal(E.ATOS.length, 7); assert.equal(E.FRAGMENTOS.length, 21); const dons = E.ATOS.flatMap(a => a.dons);
  assert.equal(new Set(dons.map(d => d.id)).size, 21); assert.equal(new Set(dons.map(d => d.nome)).size, 21); assert.equal(new Set(E.FRAGMENTOS.map(f => f.id)).size, 21);
  for (const d of dons) { assert.ok(temIcone(d.id), d.id); assert.ok(d.texto.length < 95, d.nome); }
  for (let i = 1; i < 21; i++) { const a = E.FRAGMENTOS[i - 1], b = E.FRAGMENTOS[i]; assert.ok(b.etapa > a.etapa || b.etapa === a.etapa && b.sub > a.sub, b.id); }
});
test('a história entrega tudo: ninguém perde fragmento e um Despertar por ato', () => {
  const ev = novo(); let vezes = 0;
  for (let e = 0; e <= 35; e++) for (let s = 0; s < 10; s++) { E.colhe(ev, e, s); const a = E.despertarLiberado(ev, e, s); if (a) { vezes++; assert.equal(a.ato, vezes); assert.ok(E.desperta(ev, a.dons[1].id)); } }
  assert.equal(vezes, 7); assert.equal(ev.fragmentos.length, 21); assert.deepEqual(E.donsPorEscolher(ev), []); assert.equal(E.colhe(ev, 35, 9).length, 0);
});
test('fragmento ganho na queda do dono vale na hora, mas o Despertar espera a história passar', () => {
  const ev = novo(); E.colhe(ev, 5, 0); assert.equal(ev.fragmentos.length, 2); assert.ok(E.ganha(ev, 'guardiao')); assert.ok(!E.ganha(ev, 'guardiao')); assert.ok(!E.ganha(ev, 'inventado'));
  assert.ok(E.despertarPronto(ev)); assert.equal(E.despertarLiberado(ev, 5, 0), null); assert.equal(E.despertarLiberado(ev, 6, 0).ato, 1); assert.equal(E.colhe(ev, 6, 0).length, 0);
});
test('o dono está mesmo na luta que o texto promete', () => {
  const ev = novo(), acha = (e, s, n) => E.donoNaLuta(ev, e, s, n)?.id;
  assert.equal(acha(2, 0, 2), 'mata'); assert.equal(acha(2, 0, 1), undefined); assert.equal(acha(9, 3, CARROCAS[2].foes.length), 'comboio'); assert.equal(acha(17, 1, ONDAS[1].foes.length), 'porta'); assert.equal(acha(17, 3, ONDAS[3].foes.length), 'capataz'); assert.equal(acha(22, 3, FLOORS[3].foes), 'piso3');
  const lider = E.FRAGMENTOS.find(f => f.id === 'lider'), cap = E.FRAGMENTOS.find(f => f.id === 'capataz'), mata = E.FRAGMENTOS.find(f => f.id === 'mata');
  assert.equal(E.escolheDono(lider, ['e4', 'e4']), -1, 'os guardas do 7º piso não são o líder'); assert.equal(E.escolheDono(lider, ['e4boss']), 0); assert.equal(E.escolheDono(cap, ONDAS[3].foes.map(f => f[0])), 0); assert.equal(E.escolheDono(mata, ['common', 'common']), 1);
  for (const [id, n, kind] of [['arena1', 1, 'common'], ['arena2', 2, 'e2'], ['arena3', 4, 'e4']]) { const f = E.FRAGMENTOS.find(x => x.id === id), R = ROUNDS[n - 1]; assert.equal(f.sub, n + 2); assert.equal(acha(25, n + 2, R.especies.length), id); assert.ok(R.especies.includes(kind), id); }
});
test('save antigo recebe o que mereceu, sem escolher dom por ninguém; save falso é cortado', () => {
  const v = E.leEvolucao({}, 20, 0); assert.equal(v.despertar, 3); assert.equal(E.donsPorEscolher(v).length, 3);
  const f = E.leEvolucao({ despertar: 7, fragmentos: ['x', 'volta3'], dons: ['raio', 5, null] }, 3, 0); assert.equal(f.despertar, 0); assert.ok(f.dons.every(d => d === ''));
  const m = migrateProgress({ version: 6, act1Rev: 2, questStep: 25, xp: 10, stats: {} }); assert.equal(m.despertar, 4); assert.equal(m.xp, E.pisoDeXp(25)); assert.deepEqual(migrateProgress(m), m);
  assert.equal(migrateProgress({ version: 6, act1Rev: 2, questStep: 25, xp: 10, despertar: 4, stats: {} }).xp, 10, 'só o save de antes do Mod 501 ganha o mínimo');
});
test('nível: limite por Despertar, XP guardado e 60 no fim', () => {
  assert.deepEqual([...E.TETOS], [11, 21, 31, 40, 48, 55, 60, 60]); assert.equal(LEVELS.length, 60);
  assert.equal(levelFromXp(9e9, 0), 11); const p = levelProgress(9e9, 0); assert.ok(p.preso && p.max); assert.equal(levelFromXp(9e9, 1), 21); assert.equal(levelFromXp(9e9, 7), 60); assert.ok(!levelProgress(9e9, 7).preso);
  const g = levelGains(5, 9, 1, 0); assert.ok(g.hp > 200 && g.damage > 15); for (let d = 1; d <= 7; d++) assert.ok(statsForLevel(5, d).maxHP > statsForLevel(5, d - 1).maxHP);
});
test('a força do inimigo é do lugar, nunca do nível do jogador', () => {
  assert.equal(FORCA_VIDA.length, 36); assert.equal(FORCA_GOLPE.length, 36); for (let i = 1; i < 36; i++) assert.ok(FORCA_VIDA[i] >= FORCA_VIDA[i - 1] && FORCA_GOLPE[i] >= FORCA_GOLPE[i - 1], 'etapa ' + i);
  assert.equal(forcaDoAto(NaN).vida, 1); assert.equal(vidaDoInimigo('common', 100, 1, 1), vidaDoInimigo('common', 100, 1)); assert.ok(pesoDoGolpe(22) > pesoDoGolpe(16));
  assert.match(src, /s\.forca=forcaDoAto\(etapaLuta\(\)\)\.vida/); assert.doesNotMatch(src, /statsForLevel\(playerLevel\(\)\)/, 'toda conta passa por heroStats');
});
test('dons: cada um só age na hora dele', () => {
  const com = id => { const ev = novo(); ev.dons[0] = id; return ev; }, f = (id, c) => E.forcaDosDons(com(id), c);
  assert.equal(f('furia', { vida: .2 }), 1.35); assert.equal(f('furia', { vida: .5 }), 1); assert.equal(f('execucao', { alvo: .1 }), 1.5); assert.equal(f('execucao', {}), 1); assert.equal(f('ceu', { ar: true }), 1.4);
  assert.equal(f('critico', { espada: true, sorte: .1 }), 1.8); assert.equal(f('critico', { espada: true, sorte: .9 }), 1); assert.equal(f('estilhaco', { espada: true, carregado: true }), 1.8); assert.equal(f('estilhaco', { carregado: true }), 1); assert.equal(f('inteiro', { vida: .9 }), 1.3);
  for (const id of E.ATOS.flatMap(a => a.dons.map(d => d.id))) assert.ok(src.includes("temDom(evolucao,'" + id + "')") || readFileSync(new URL('../evolucao.js', import.meta.url), 'utf8').includes("temDom(ev, '" + id + "')"), id + ' não faz nada no jogo');
});
test('troca de dom só entre os três do ato já desperto, e fora de luta', () => {
  const ev = E.leEvolucao({}, 20, 0); assert.ok(E.trocaDom(ev, 2, 'furia')); assert.ok(!E.trocaDom(ev, 2, 'raio')); assert.ok(!E.trocaDom(ev, 4, 'raio')); assert.equal(ev.dons[1], 'furia');
  const d = { evolucao: { ...ev, atos: E.ATOS }, travado: true }, C = cartas(d, 'dons'); assert.equal(C.length, 12); assert.ok(C.every(c => !c.acao)); assert.equal(cartas({ ...d, travado: false }, 'dons').filter(c => c.acao).length, 8); assert.ok(C.slice(9).every(c => c.sombra && !/raio/i.test(c.texto)));
});
test('os quatro erros antigos', () => {
  assert.match(src, /coins\+=ACT1\.rescueReward;bumpStat\('rescues'\);gainXp\(XP_REWARDS\.rescue\)/);
  const m = migrateProgress({ version: 6, act1Rev: 2, questStep: 9, stats: {}, loadout: ['magic3', 'magic', 'skill_storm_eye'] }); assert.equal(m.stats.rescues, 1); assert.equal(m.loadout[0], 'magic3');
  assert.ok(EXTRA_RE.test('seven-sins-3d-pelagem'));
});
