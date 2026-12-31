import test from 'node:test';
import assert from 'node:assert/strict';
import { createTerrain } from './world3d-terrain.js';
import * as A from './act2-flow.js';
const { ACT2, DISTRICT, DISTRICT_PASS, PASS_RADIUS, DISTRICT_SPOTS, act2Presentation, afterVorgazhek, bossPhase } = A;
const SCENES = ['cityArrivalScene', 'gateScene', 'labScene', 'keyScene', 'goldScene', 'hallScene', 'hallDefeatScene', 'throneScene', 'minibossDefeatScene', 'vorgazhekIntroScene', 'vorgazhekDefeatScene', 'eruptionScene', 'afterVorgazhekScene'];
const all = () => SCENES.flatMap(n => A[n]()), ditas = () => all().filter(s => s.type === 'say');
const ids = s => s.flatMap(x => [x.id, ...(x.with || []).map(w => w.id)]).filter(Boolean);

test('cada passo e sub-etapa do Ato II tem objetivo', () => {
  for (let s = ACT2.start; s <= ACT2.done; s++) assert.ok(act2Presentation(s), 'passo ' + s);
  for (let k = 0; k <= 4; k++) { assert.ok(act2Presentation(ACT2.volcano, k).objective.length > 8); assert.ok(act2Presentation(ACT2.travel, k).objective.length > 8); }
  for (let k = 1; k <= 3; k++) assert.match(act2Presentation(ACT2.travel, k).title, new RegExp('CARROÇA ' + k + ' DE 3'));
  assert.match(act2Presentation(ACT2.boss).objective, /segundo selo/); assert.match(act2Presentation(ACT2.done).objective, /Corra/);
});

test('Mod 499 — a história nova: quem levou, por quê, e o que muda', () => {
  const t = ditas().map(s => s.text).join('\n');
  for (const re of [/levam um de cada casa/, /Tito tem nove anos/, /Joga o próximo/, /porta de ferro/, /É o selo/, /Eu já perdi uma guerra/, /Eu queimaria todos outra vez/, /O segundo selo acabou/, /só obedece a mim/, /Mãe! O moço me achou/, /Dois selos quebrados/, /ZAR'KHAEL, em Invernália/, /onde está o seu irmão/]) assert.match(t, re);
  for (const re of [/Lira/, /\bvela/i, /\bsino\b/, /badalo/, /Isaura/, /Arauto/, /Cobrador/, /livro/, /Anselmo/, /Paulo/, /trinta anos/, /enviado de Deus/]) assert.doesNotMatch(t, re);
});

test('falas curtas; demônio comum quase não fala', () => {
  for (const s of ditas()) { assert.ok(s.text.length < 125, s.text); assert.ok(s.text.split(/[.!?…]+\s/).length <= 5, s.text); if (s.who === 'Soldado') assert.ok(s.text.length <= 40, s.text); }
});

test('ordem das cenas', () => {
  const l = ids(A.labScene()), e = ids(A.eruptionScene()), f = ids(A.afterVorgazhekScene()), d = ids(A.vorgazhekDefeatScene());
  assert.ok(l.includes('surgir-tres')); assert.ok(e.indexOf('vulcao-acorda') >= 0); assert.ok(f.indexOf('mira-chega') < f.indexOf('mira-parte')); assert.ok(d.indexOf('memoria') < d.indexOf('bispo-cinza'));
});

test('ações de cena do Ato II existem no mundo e não colidem com as de outros atos', async () => {
  const fs = await import('node:fs'), src = fs.readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8');
  const shots = new Set(SCENES.flatMap(n => A[n]().filter(s => s.type === 'shot').map(s => s.id)));
  for (const id of new Set(ids(all()))) { if (shots.has(id) || /^(titulo|som-descoberta|anjo-aparece|anjo-parte)$/.test(id)) continue; assert.ok(src.includes("case '" + id + "'"), 'falta a ação ' + id); }
  for (const id of ['presos-saem', 'tito-sai', 'bispo-cinza', 'vulcao-acorda', 'mira-chega']) assert.equal(src.split("case '" + id + "'").length - 1, 1, 'ação repetida: ' + id);
});

test('contagens de inimigos do roteiro', () => {
  assert.equal(ACT2.gateEnemies, 2); assert.equal(ACT2.labEnemies, 3); assert.equal(ACT2.deepEnemies, 5);
  assert.equal(DISTRICT_SPOTS.volcanoGuards.length, 2);
});

test('vitória paga uma vez; fúria na metade da vida', () => {
  assert.equal(afterVorgazhek({}).coinsGained, ACT2.reward);
  assert.equal(afterVorgazhek({ vorgazhekRewardClaimed: true }).coinsGained, 0);
  assert.equal(afterVorgazhek({ bishopsDefeated: 1 }).bishopsDefeated, 2);
  assert.equal(bossPhase(ACT2.bossHp * .4, ACT2.bossHp), 2);
});

test('Mod 321 — a nova Cinzária, a garganta e a entrada do vulcão são alcançáveis a pé pela jornada', async () => {
  const J = await import('./jornada3d.js');
  for (const p of [DISTRICT_SPOTS.gate, DISTRICT_SPOTS.plaza, DISTRICT_SPOTS.volcanoGate, ...DISTRICT_SPOTS.volcanoGuards]) assert.ok(J.inJourney(p.x, p.z) && !J.journeyBlocked(p.x, p.z, 99), 'inalcançável: ' + p.x + ',' + p.z);
  const t = createTerrain({ passes: [{ points: DISTRICT_PASS, r: PASS_RADIUS }] });
  for (const [x, z] of DISTRICT_PASS) assert.ok(t.walkable(x, z), 'garganta bloqueada em ' + x + ',' + z);
  assert.equal(DISTRICT_SPOTS.volcanoGuards.length, 2, 'exatamente dois guardas');
});


test('save de Vorgazhek: contagem não finita não corrompe progresso e recompensa não duplica', () => {
  for (const bad of [NaN, Infinity, -Infinity, -100, 'não numérico', null, undefined, 1e100]) {
    const result = afterVorgazhek({ bishopsDefeated: bad });
    assert.equal(result.bishopsDefeated, 2);
    assert.equal(result.questStep, ACT2.done);
  }
  assert.equal(afterVorgazhek({ bishopsDefeated: 3 }).bishopsDefeated, 3);
  assert.equal(afterVorgazhek({ bishopsDefeated: 99 }).bishopsDefeated, 4);
  assert.equal(afterVorgazhek({ vorgazhekRewardClaimed: true }).coinsGained, 0);
});

test('objetivos do vulcão permanecem legíveis com subetapa de save inválida', () => {
  const baseline = act2Presentation(ACT2.volcano, 0);
  for (const bad of [NaN, Infinity, -Infinity, undefined, 'inválido', {}]) {
    assert.deepEqual(act2Presentation(ACT2.volcano, bad), baseline);
  }
  assert.match(act2Presentation(ACT2.volcano, 4).objective, /Carcereiro/);
});
