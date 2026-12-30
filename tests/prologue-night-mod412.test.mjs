import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NIGHT_FIGHT, NIGHT_INTRO, bishopKillScene, HOME_NIGHT, breadScene, nightObjective, dragAlong, nightPages, nightBark } from '../prologue-night3d.js';
import { heavenScene } from '../prologue-flow.js';

test('Mod 412: luta da noite com três bandidos, vida mínima e tempo-limite', () => {
  assert.equal(NIGHT_FIGHT.foes.length, 3);
  assert.equal(NIGHT_FIGHT.minHp, 1);
  assert.ok(NIGHT_FIGHT.limit > 30 && NIGHT_FIGHT.limit < 180);
  assert.ok(NIGHT_FIGHT.hour >= 21 || NIGHT_FIGHT.hour < 4, 'é noite');
  assert.ok(nightBark(0).length > 0);
});

test('Mod 498: os bandidos vêm buscar gente e VHAZRAEL mata o herói com um golpe, à vista', () => {
  assert.match(NIGHT_INTRO.map(l => l.text).join(' '), /O Bispo quer dez pessoas/);
  assert.equal(nightPages(NIGHT_INTRO, '')[1].who, 'Você');
  const s = bishopKillScene(), ids = s.flatMap(x => [x.id, ...(x.with || []).map(w => w.id)]).filter(Boolean);
  assert.ok(ids.indexOf('gaspar-chama') < ids.indexOf('bispo-desce') && ids.lastIndexOf('bispo-desce') < ids.indexOf('bispo-golpe') && ids.lastIndexOf('bispo-golpe') < ids.indexOf('heroi-cai'));
  assert.ok(s.filter(x => x.type === 'say').every(x => x.text.length < 125) && s.some(x => x.who === 'VHAZRAEL'));
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /playStory\('bispo-mata',bishopKillScene\(\)/); assert.match(src, /if\(N\.phase==='end'\)return nightBishopDo\(id\);/);
  assert.match(src, /if\(!c\)return true;/, 'se o modelo não carregar, a cena continua sem travar');
});

test('Mod 412: o Gaspar foge pelo caminho e para', () => {
  const a = dragAlong(NIGHT_FIGHT.exit, 0), b = dragAlong(NIGHT_FIGHT.exit, 999);
  assert.deepEqual([a.x, a.z], NIGHT_FIGHT.exit[0]);
  assert.deepEqual([b.x, b.z], NIGHT_FIGHT.exit.at(-1));
  assert.equal(b.moving, false);
});

test('Mod 498: depois da luta o céu abre com o herói perguntando se morreu', () => {
  const s = heavenScene({ fought: true });
  assert.equal(s[0].id, 'noite-escura'); assert.equal(s.find(x => x.type === 'say').text, 'Eu morri?');
});

test('Mod 446: a noite começa em casa — pão dividido, quem ele é, o que fugiu, e só então os bandidos', () => {
  const s = breadScene(), falas = s.filter(x => x.type === 'say'), ids = s.map(x => x.id).filter(Boolean);
  assert.ok(falas.length >= 8 && falas.every(x => x.text.length < 125), 'conversa de verdade, sem parede de texto');
  const tudo = falas.map(x => x.text).join(' ');
  for (const re of [/prisão dos sete Pecados Capitais/, /A Ganância ficou com este/, /Bispo\? Ele leva gente/, /transforma em demônio/]) assert.match(tudo, re);
  assert.ok(ids.indexOf('partir-pao') < ids.indexOf('batida'), 'primeiro o jantar, depois a batida no portão');
  const d = Math.hypot(HOME_NIGHT.start.x - HOME_NIGHT.bench.x, HOME_NIGHT.start.z - HOME_NIGHT.bench.z);
  assert.ok(d > 8 && d < 20, 'o jogador anda até ela, sem caminhada longa: ' + d.toFixed(1));
  for (const p of ['home', 'bread', 'fight']) assert.ok(nightObjective(p).objective.length > 10);
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.equal(src.split('function createLira(').length, 2); assert.ok(src.split('createLira(').length >= 5, 'a Lira é a mesma menina na noite e no reencontro');
  assert.match(src, /playStory\('pao-da-noite',breadScene\(\)/);
});

test('Mod 412: o portão de início abre a luta da noite no mundo carregado', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /clock\.getDelta\(\);startNightFight\(\);\};/);
  assert.match(src, /flow\.enter\(begin,heaven,\{needWorld:true\}\)/);
  assert.match(src, /startHeavenCine\(\{fought:true\}\)/);
  assert.match(src, /playerHP=Math\.max\(nightFight&&nightFight\.phase!=='done'\?NIGHT_FIGHT\.minHp:duelo\.on\?1:0,playerHP-scaled\)/);
  assert.match(src, /bandit1:'BANDIDO DO GASPAR'/);
});
