import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { golpeNoHeroi, alivio } from '../equilibrio3d.js';
import { RASANTE } from '../cerco7.js';
import { placaDaCrosta, raioDaRocha } from '../cinza-rochas3d.js';
import { fiadas } from '../pedra-lavrada3d.js';
const jogo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), mundo = readFileSync(new URL('../jornada-world3d.js', import.meta.url), 'utf8'), brasa = readFileSync(new URL('../brasa3d.js', import.meta.url), 'utf8');

test('dano que já vem como parte da vida não leva o peso do ato por cima', () => {
  const vida = 2920, faixa = Math.round(vida * RASANTE.dano);
  assert.equal(golpeNoHeroi(faixa, { step: 31, solo: true, kind: 'medido' }), faixa);
  assert.ok(golpeNoHeroi(faixa, { step: 31, solo: true, kind: 'outro' }) > faixa * 3, 'sem a marca, o ato multiplica');
  for (const m of jogo.matchAll(/damagePlayerFromEnemyAttack\(Math\.max\(0,Math\.min\(playerHP-1,[^;]+;/g)) assert.match(m[0], /kind:'medido'/);
  assert.match(jogo, /RASANTE\.dano\)\);if\(dano>0\)damagePlayerFromEnemyAttack\(dano,\{[^}]*kind:'medido'\}/);
});
test('quem cai para o Bispo volta com alívio que se sente, sem virar passeio', () => {
  assert.equal(alivio(0), 1); assert.ok(alivio(1) <= .85); assert.ok(alivio(9) >= .5);
});
test('save aberto depois da erupção esconde as casas de Cinzária', () => {
  assert.match(jogo, /act2Abyss=questStep>=15;if\(act2Abyss\)journeyWorld\.setCityGone\(true\)/);
});
test('crosta em placas sem emenda, com rachadura quente e fria; rocha e parede com forma', () => {
  for (const v of [.1, .47, .9]) { assert.ok(Math.abs(placaDaCrosta(0, v).d - placaDaCrosta(1, v).d) < 1e-6); assert.ok(Math.abs(placaDaCrosta(v, 0).d - placaDaCrosta(v, 1).d) < 1e-6); }
  let quente = 0, fria = 0; for (let i = 0; i < 4000; i++) { const p = placaDaCrosta((i * .618) % 1, (i * .3819) % 1); if (p.d < .04) p.calor > .5 ? quente++ : p.calor < .1 && fria++; } assert.ok(quente > 10 && fria > 10);
  const r = []; for (let i = 0; i < 300; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / 300, q = Math.sqrt(1 - y * y); r.push(raioDaRocha(Math.cos(a) * q, y, Math.sin(a) * q)); } assert.ok(Math.min(...r) > .4 && Math.max(...r) < 1.4 && Math.max(...r) - Math.min(...r) > .2);
  assert.match(mundo, /new T\.InstancedMesh\(afl, om, out\.length\)/); assert.match(brasa, /tocoDeParede\(THREE, w, h, i \+ 1\)/); assert.ok(!/BoxGeometry\(w, h, \.4\)/.test(brasa));
});
test('ruína da vila é de fiadas dentro do espaço que o corpo sente, não de caixas', () => {
  const F = fiadas(2.4, 1.1, 1.6, 2); assert.ok(F.length > 10); for (const o of F) { assert.ok(Math.abs(o.x) + o.w / 2 <= 1.21); assert.ok(o.y + o.h / 2 <= 1.11); }
  assert.match(jogo, /ruinaGeo\(THREE,RUINA\)/); assert.ok(!jogo.includes('ruinStone'));
});
