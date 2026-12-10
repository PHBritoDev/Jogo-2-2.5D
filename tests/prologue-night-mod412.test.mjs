import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NIGHT_FIGHT, NIGHT_INTRO, NIGHT_LAST, dragAlong, nightPages, nightBark } from '../prologue-night3d.js';
import { heavenScene } from '../prologue-flow.js';

test('Mod 412: luta da noite com três Cobradores, vida mínima e tempo-limite', () => {
  assert.equal(NIGHT_FIGHT.foes.length, 3);
  assert.equal(NIGHT_FIGHT.minHp, 1);
  assert.ok(NIGHT_FIGHT.limit > 30 && NIGHT_FIGHT.limit < 180);
  assert.ok(NIGHT_FIGHT.hour >= 21 || NIGHT_FIGHT.hour < 4, 'é noite');
  assert.ok(nightBark(0).length > 0);
});

test('Mod 412: falas da noite seguem a BIBLIA e o herói ainda não tem nome', () => {
  assert.match(NIGHT_INTRO.map(l => l.text).join(' '), /garantia/);
  assert.equal(NIGHT_LAST.at(-1).text, 'Corre, Lira! Corre!');
  assert.equal(nightPages(NIGHT_LAST, '')[1].who, 'Você');
});

test('Mod 412: o chefe arrasta a Lira até a saída e para', () => {
  const a = dragAlong(NIGHT_FIGHT.exit, 0), b = dragAlong(NIGHT_FIGHT.exit, 999);
  assert.deepEqual([a.x, a.z], NIGHT_FIGHT.exit[0]);
  assert.deepEqual([b.x, b.z], NIGHT_FIGHT.exit.at(-1));
  assert.equal(b.moving, false);
});

test('Mod 412: depois da luta o céu começa no escuro com a Lira, sem repetir as vozes', () => {
  const s = heavenScene({ fought: true });
  assert.equal(s[0].id, 'noite-escura');
  assert.equal(s.filter(x => x.type === 'say' && x.who === 'Cobrador').length, 0);
  assert.equal(s.find(x => x.type === 'say').text, '…Irmão?');
  assert.ok(s.some(x => x.text === 'Ainda não.'));
  assert.equal(heavenScene().filter(x => x.who === 'Cobrador').length, 2, 'sem a luta, o roteiro antigo fica igual');
});

test('Mod 412: o portão de início abre a luta da noite no mundo carregado', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /clock\.getDelta\(\);startNightFight\(\);\};/);
  assert.match(src, /flow\.enter\(begin,heaven,\{needWorld:true\}\)/);
  assert.match(src, /startHeavenCine\(\{fought:true\}\)/);
  assert.match(src, /playerHP=Math\.max\(nightFight&&nightFight\.phase!=='done'\?NIGHT_FIGHT\.minHp:0,playerHP-scaled\)/);
  assert.match(src, /bandit1:'COBRADOR DO BISPO'/);
});
