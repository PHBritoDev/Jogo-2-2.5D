// Mod 557 (E2) — forma final: os quatro fragmentos dos Bispos se juntam no inventário, na frente do portão.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as E from '../evolucao.js'; import { migrateProgress } from '../act1-flow.js'; import { statsForLevel } from '../progression3d.js'; import { formaScene, GREED_FORMS } from '../act6-flow.js'; import { DIMENSIONS } from '../dimensions3d.js';
const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), src = ler('mundo-3d-prototype.js');
test('um fragmento por Bispo vencido e só na última luta dá para juntar', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(s => E.fragmentosDosBispos(28, s)), [0, 1, 2, 3, 4, 4]); assert.equal(E.fragmentosDosBispos(27, 9), 0); assert.equal(E.fragmentosDosBispos(31, 0), 4);
  assert.ok(E.podeFormaFinal(false, 34, 0)); assert.ok(!E.podeFormaFinal(true, 34, 0)); assert.ok(!E.podeFormaFinal(false, 33, 0)); assert.ok(!E.podeFormaFinal(false, 34, 1));
});
test('muita vida e dano, e o save guarda', () => {
  const a = statsForLevel(56, 7), b = E.comFormaFinal(a); assert.ok(b.maxHP >= a.maxHP * 1.59); assert.ok(Math.abs((1 + b.damageBonus) / (1 + a.damageBonus) - 1.5) < .001);
  const s = (questStep, act1Sub, formaFinal) => migrateProgress({ version: 6, act1Rev: 2, questStep, act1Sub, formaFinal, stats: {} }).formaFinal;
  assert.equal(s(20, 0, true), false); assert.equal(s(34, 0, false), false); assert.equal(s(34, 0, true), true); assert.equal(s(35, 0, undefined), true, 'quem já terminou recebe a forma');
  assert.match(ler('supabase/migrations/20261230130000_forja.sql'), /'formaFinal'/);
});
test('sem ela o portão não abre: o botão leva ao inventário', () => {
  assert.match(src, /formaFinal\?'ENTRAR NO PORTÃO':'JUNTAR OS FRAGMENTOS'/); assert.match(src, /if\(l==='JUNTAR OS FRAGMENTOS'\)\{abreForma\(\);return true;\}/);
});
test('a cena: fragmentos, capa rasgando, olhos e aura; e a Ganância acompanha a força nova', () => {
  const ids = formaScene().flatMap(p => [p.id, ...(p.with || []).map(w => w.id)]); for (const id of ['forma-fragmentos', 'forma-rasga', 'forma-olhos', 'forma-abre']) { assert.ok(ids.includes(id), id); assert.ok(src.includes("case '" + id + "'"), id); }
  assert.equal(DIMENSIONS.greed.hp, GREED_FORMS[0].hp); assert.ok(GREED_FORMS[0].hp >= 1050 * 1.4);
});
