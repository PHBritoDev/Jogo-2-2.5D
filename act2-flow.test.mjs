import test from 'node:test';
import assert from 'node:assert/strict';
import { createTerrain } from './world3d-terrain.js';
import * as A from './act2-flow.js';
const { ACT2, DISTRICT, DISTRICT_PASS, PASS_RADIUS, DISTRICT_SPOTS, act2Presentation, afterVorgazhek, bossPhase } = A;
const SCENES = ['cityArrivalScene', 'gateScene', 'gateDefeatScene', 'cellsScene', 'labScene', 'keyScene', 'goldScene', 'hallScene', 'hallDefeatScene', 'throneScene', 'minibossDefeatScene', 'vorgazhekIntroScene', 'vorgazhekDefeatScene', 'afterVorgazhekScene'];
const all = (o = { socorro: true, familia: true }) => SCENES.flatMap(n => A[n](o));
const text = o => all(o).filter(s => s.type === 'say').map(s => s.text).join(' \n ');
const ids = s => s.flatMap(x => [x.id, ...(x.with || []).map(w => w.id)]).filter(Boolean);

test('cada passo e sub-etapa do Ato II tem objetivo', () => {
  for (let s = ACT2.start; s <= ACT2.done; s++) assert.ok(act2Presentation(s), 'passo ' + s);
  for (let k = 0; k <= 4; k++) assert.ok(act2Presentation(ACT2.volcano, k).objective.length > 8);
  assert.match(act2Presentation(ACT2.boss).title, /VORGAZHEK, O ARAUTO/);
  assert.match(act2Presentation(ACT2.done).objective, /toque o sino da torre/);
});

test('Mod 421 — falas pela BIBLIA: o Arauto, os de cinza, a pergunta, a perda e o gancho', () => {
  const t = text();
  for (const re of [/ninguém está fugindo/, /Ela é de cinza\. E piscou/, /trinta anos que o sino daquela torre não toca/, /olhando pra minha mão/,
    /Vela acesa ou vela paga/, /cheiro de cova/, /de costas pro fogo/, /grilhão pequeno, de criança/, /Vivos não\. Acesos/, /Damião\. Da rua dos oleiros/,
    /Os que não foram chamados/, /Isaura, esposa do Arauto/, /Joana, da casa da estalagem/, /Não está\./, /O dela ele mandou calar/, /Eu também tinha mãe/,
    /Quem te tirou de lá sem eu chamar/, /O vulcão também está esperando o sino/, /Ela não\./, /Ela nunca me pediu isso/, /Viva\. Eu ouvi o coração dela/,
    /fala o nome dela direito: Isaura/, /quem chamou foi o sino/, /Benta\. Vó Benta/, /Eu te alcanço no frio/, /Repassada ao norte, a ZAR'KHAEL\. Invernália/, /Meu irmão está lá/])
    assert.match(t, re);
  assert.doesNotMatch(JSON.stringify(all()), /Paulo/);
  // o roteiro antigo saiu: nada de enviado de Deus, Arcanjo, buraco negro de VÉRAXION, saco de moedas
  for (const re of [/enviado de Deus/, /Arcanjo/, /VÉRAXION/, /Fogo do abismo/, /saco de moedas/, /Purificação/, /Anjo-Guia/, /Te aguardo no inferno/]) assert.doesNotMatch(t, re);
  assert.equal(A.SPEAKERS2.guide, 'Aethraziel');
});

test('Mod 421 — falas que dependem do que o jogador fez (Socorro, família)', () => {
  assert.doesNotMatch(A.goldScene({}).map(s => s.text || '').join(' '), /Joana/);
  assert.doesNotMatch(A.afterVorgazhekScene({}).map(s => s.text || '').join(' '), /Benta|Vai, mãe/);
  assert.match(A.afterVorgazhekScene({ familia: true, socorro: true }).map(s => s.text || '').join(' '), /Benta[\s\S]*|Vai, mãe/);
});

test('ordem das cenas', () => {
  const l = ids(A.labScene()); assert.ok(l.indexOf('velas-acendem') < l.indexOf('apagar-velas') && l.indexOf('apagar-velas') < l.indexOf('surgir-tres'));
  const v = ids(A.afterVorgazhekScene({ familia: true }));
  for (const [a, b] of [['badalo-posto', 'sino'], ['sino', 'cinza-descansa'], ['cinza-descansa', 'vulcao-acorda'], ['vulcao-acorda', 'engolir'], ['engolir', 'anjo-cura'], ['anjo-cura', 'anjo-vai-na-frente'], ['anjo-vai-na-frente', 'mira-chega'], ['mira-chega', 'bilhete'], ['bilhete', 'mira-parte']]) assert.ok(v.indexOf(a) >= 0 && v.indexOf(a) < v.indexOf(b), a + ' < ' + b);
  const i = ids(A.vorgazhekIntroScene()); assert.ok(i.indexOf('visao-inicio') < i.indexOf('visao-fim'));
  assert.ok(ids(A.minibossDefeatScene()).indexOf('badalo') < ids(A.minibossDefeatScene()).indexOf('portal-surge'));
  assert.ok(ids(A.goldScene()).includes('livro'));
});

test('ações de cena do Ato II existem no mundo e não colidem com as de outros atos', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8');
  const all2 = new Set(SCENES.flatMap(n => ids(A[n]({ familia: true, socorro: true }))).filter(id => !/^(titulo|som-descoberta|anjo-aparece|anjo-parte)$/.test(id)));
  const shots = new Set(SCENES.flatMap(n => A[n]({ familia: true, socorro: true }).filter(s => s.type === 'shot').map(s => s.id)));
  for (const id of all2) { if (shots.has(id) && !src.includes("case '" + id + "'")) continue; assert.ok(src.includes("case '" + id + "'"), 'falta a ação ' + id); }
  for (const id of ['cinza-descansa', 'anjo-vai-na-frente', 'sino', 'livro', 'engolir', 'mira-chega']) assert.equal(src.split("case '" + id + "'").length - 1, 1, 'ação repetida: ' + id);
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
  for (const p of [DISTRICT_SPOTS.gate, DISTRICT_SPOTS.plaza, DISTRICT_SPOTS.volcanoGate, ...DISTRICT_SPOTS.volcanoGuards, DISTRICT_SPOTS.note]) assert.ok(J.inJourney(p.x, p.z) && !J.journeyBlocked(p.x, p.z, 99), 'inalcançável: ' + p.x + ',' + p.z);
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
  assert.match(act2Presentation(ACT2.volcano, 4).objective, /Fundidor/);
});
