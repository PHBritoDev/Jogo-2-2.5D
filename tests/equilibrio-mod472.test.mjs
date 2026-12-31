import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { simula, documento, COBRADOR } from '../tools/balanco/jornada.mjs';
import { vidaDoInimigo, golpeNoHeroi, pesoDoGolpe, alivio, PESO, lutaSolo } from '../equilibrio3d.js';
import { LEVELS, SHOP_ITEMS, statsForLevel, killReward } from '../progression3d.js';
import { DIMENSIONS } from '../dimensions3d.js';
import { ACT2 } from '../act2-flow.js';
import { ACT3N } from '../act3-flow.js';
import { ACT4N } from '../act4-flow.js';
import { GREED_FORMS } from '../act6-flow.js';

const main = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const { linhas, fim } = simula(), de = n => linhas.find(l => l.nome.startsWith(n));
const BISPOS = ['VHAZRAEL', 'VORGAZHEK', "ZAR'KHAEL", 'VÉRAXION'].map(de);

test('a tabela do documento é a mesma do código', () => {
  assert.equal(fs.readFileSync(new URL('../docs/galaxia1/BALANCEAMENTO.md', import.meta.url), 'utf8').replace(/\r/g, ''), documento(), 'rode: node tools/balanco/jornada.mjs --grava');
});
test('Bispo tem vida muito grande, cresce a cada ato e fica bem acima do mini-chefe do mesmo ato', () => {
  const v = BISPOS.map(b => b.vida); assert.ok(v[0] >= 4000); for (let i = 1; i < 4; i++) assert.ok(v[i] > v[i - 1], BISPOS[i].nome);
  for (const b of BISPOS) { const maior = Math.max(...linhas.filter(l => l.ato === b.ato && !l.chefe).map(l => l.vida)); assert.ok(b.vida > maior * 2, b.nome); }
  assert.ok(de('GANÂNCIA').vida > v[3] * 1.3);
});
test('nada curto demais nem comprido demais: tempo de cada luta dentro da faixa', () => {
  for (const l of linhas) {
    if (l.chefe) { if (l.nome.startsWith('Revanche')) assert.ok(l.segundos > 15 && l.segundos < 60, l.nome); else assert.ok(l.segundos > 80 && l.segundos < 200, l.nome + ' ' + l.segundos); }
    else if (l.kind === 'dragao') assert.ok(l.segundos > 80 && l.segundos < 130, l.nome + ' ' + l.segundos); // Mod 556: o penúltimo chefe
    else assert.ok(l.segundos < 80, l.nome + ' ' + l.segundos);
  }
  // Mod 508: no Coliseu a luta inteira (todas as espécies somadas) passa de 6 s só de golpe; a armadilha soma o resto (medido jogando: 21 a 45 s)
  for (const n of [1, 2, 3, 4]) assert.ok(linhas.filter(l => l.nome.startsWith('Coliseu ' + n)).reduce((s, l) => s + l.segundos, 0) > 6, 'luta ' + n);
  assert.ok(de('Campeão de ouro').segundos > 20);
});
test('o golpe do inimigo acompanha a vida do herói: o fim do jogo não é a parte mais fácil', () => {
  const parte = l => pesoDoGolpe(l.step, !!l.chefe) / l.heroi, ini = parte(BISPOS[0]);
  for (const b of BISPOS.slice(1)) assert.ok(parte(b) > ini * .75, b.nome);
  for (let i = 1; i < PESO.length; i++) assert.ok(PESO[i].tropa >= PESO[i - 1].tropa);
  for (const p of PESO) assert.ok(p.tropa >= p.solo && p.solo >= p.chefe && p.chefe >= 1 && p.tropa <= 5.5, p.ato); // Mod 561: medido no jogo, o bando do Ato IV tirava só 7 a 16%
});
test('golpe: lava, queimadura e a noite da abertura não mudam; queda repetida alivia só o chefe', () => {
  assert.equal(golpeNoHeroi(10, { step: 29, kind: 'burn', chefe: true }), 10); assert.equal(golpeNoHeroi(10, { step: 0, noite: true }), 10);
  assert.ok(golpeNoHeroi(20, { step: 23, chefe: true, quedas: 3 }) < golpeNoHeroi(20, { step: 23, chefe: true }));
  assert.equal(golpeNoHeroi(20, { step: 22, quedas: 3 }), golpeNoHeroi(20, { step: 22 }));
  assert.equal(alivio(99), alivio(3)); assert.equal(alivio(NaN), 1); assert.ok(golpeNoHeroi(1, { step: 1 }) >= 1); assert.equal(pesoDoGolpe(NaN), 1);
});
test('o nível sobe até o fim e a história sozinha paga a espada da vez', () => {
  assert.ok(de('GANÂNCIA').nivel < LEVELS.length); assert.ok(fim.nivel >= LEVELS.length - 5);
  assert.equal(BISPOS[0].espada, 'prota'); assert.equal(BISPOS[1].espada, 'aurora'); assert.equal(BISPOS[2].espada, 'vigilia'); assert.ok(fim.tem.has('celeste'), 'a Espada do Sol cabe no bolso');
  assert.ok(fim.ouro < 34000 && fim.tem.size >= SHOP_ITEMS.length - 1, 'a loja não pode ficar sem sentido');
  assert.ok(statsForLevel(LEVELS.length).damageBonus < 13 && statsForLevel(LEVELS.length, 7).damageBonus < 36); for (let i = 1; i < LEVELS.length; i++) assert.ok(LEVELS[i] > LEVELS[i - 1]);
  for (const p of ['evo1', 'elite4', 'campeao']) assert.ok(killReward(p).gold > 4);
  assert.ok(SHOP_ITEMS.every(i => i.level <= LEVELS.length));
});
test('o jogo usa esta régua, e o teste das dimensões luta com a vida da campanha', () => {
  assert.match(main, /function squadHp\(P,kind,n\)\{return vidaDoInimigo\(kind,P\.hp,n,etapaLuta\(\)\);\}/); assert.match(main, /raw=golpeNoHeroi\(raw,\{step:etapaLuta\(\)/);
  assert.equal(DIMENSIONS.bishop2.hp, ACT2.bossHp); assert.equal(DIMENSIONS.bishop3.hp, ACT3N.bossHp); assert.equal(DIMENSIONS.bishop4.hp, ACT4N.bossHp); assert.equal(DIMENSIONS.greed.hp, GREED_FORMS[0].hp);
  const c = main.match(/COBRADOR_VIDA=Object\.freeze\(\{([^}]+)\}/)[1]; assert.deepEqual(Object.fromEntries(c.split(',').map(p => p.split(':').map(Number))), Object.fromEntries(Object.entries(COBRADOR).map(([k, v]) => [k, v])));
  assert.equal(vidaDoInimigo('common', 100, 1), 504); assert.equal(vidaDoInimigo('nada-disso', undefined, 1), 504);
});
test('Mod 495: só o bando ficou mais pesado; mini-chefe, arena e dragão ficam como estavam, e o Bispo recupera vida na queda', () => {
  for (const p of ['warden', 'miniboss2', 'miniboss3', 'miniboss4', 'leader4', 'evo1', 'elite4', 'campeao', 'verme']) assert.ok(lutaSolo(p), p);
  for (const p of ['captor', 'bandit1', 'bandit4', 'demon2', 'demon3', 'demon4', undefined]) assert.ok(!lutaSolo(p), String(p));
  for (const s of [5, 12, 22, 29, 33]) assert.ok(golpeNoHeroi(10, { step: s }) > golpeNoHeroi(10, { step: s, solo: true }), 'etapa ' + s);
  assert.match(main, /b\.key!=='greed'\)\{[^\n]*\n  quedasDoBispo\[b\.key\]=b\.quedas/, 'Mod 513: o Bispo expulsa o herói e volta com a vida cheia');
  for (const k of ['bishop2', 'bishop3', 'bishop4']) assert.ok(vidaDoInimigo(DIMENSIONS[k].profile, 100) > 0 && DIMENSIONS[k].profile !== undefined);
  assert.match(main, /function updateObjectiveArrow\(\)\{\n marcaInimigoLonge\(\);/);
  assert.match(main, /solo:dragonActive\(\)\|\|lutaSolo\(encounterProfile\)/);
});
