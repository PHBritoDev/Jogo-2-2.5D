// Mod 398 — Ato I reescrito do zero ("O Nome Empenhado"); Anjo-Guia na altura do herói e sem "bater palmas" ao falar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const world = read('mundo-3d-prototype.js');
const OLD = /Deve o próprio nome|paguei com o seu nome|Teren|carro[çc]a|arcanjos mais fortes|Demônios não merecem|Se não vai comprar nada|receptáculo|sobremesa|Não comemos há dois dias|"name":"Lia|Pecado Capital/i;

test('nenhum texto da história antiga sobra nas cenas do prólogo, da estrada, do Ato I, da vila e do VHAZRAEL', async () => {
  const A = await import('../act1-flow.js'), P = await import('../prologue-flow.js'), R = await import('../prologue-road-flow.js');
  const T = await import('../eldoria-village-talk.js'), B = await import('../boss-taunts3d.js');
  const scenes = [P.heavenScene(), P.awakeningScene(), P.wingsScene(), R.titheScene(), R.titheAftermathScene(), R.titheChoiceScene(true), R.titheChoiceScene(false)];
  for (const k of Object.keys(A)) if (/Scene$/.test(k)) scenes.push(A[k]());
  for (const s of scenes) assert.doesNotMatch(JSON.stringify(s), OLD);
  assert.doesNotMatch(JSON.stringify(T.VILLAGE_TALK), OLD);
  assert.doesNotMatch(JSON.stringify(B.VHAZRAEL_TAUNTS), /céu mandou sozinho|Ajoelhe\. Ou corra/);
  const falas = JSON.stringify([scenes, T.VILLAGE_TALK, B.VHAZRAEL_TAUNTS]);
  assert.doesNotMatch(falas, /Cobrador|d[íi]zimo|penhor|garantia|juros|sua irmã|Irmão\?|Vaelthar|seu enterro|dívida do pão/i, 'Mod 498: a história das dívidas e da irmã levada saiu inteira');
  assert.equal(T.VILLAGE_TALK.teo.name, 'Téo · Comerciante'); assert.equal(T.VILLAGE_TALK.lia.name, 'Maren · Frutas');
});

test('arco (Mod 498): morte → missão → Edrik vira ouro → Téo vende e trai → gaiola-armadilha → prisão de propósito → VHAZRAEL → 1º selo', async () => {
  const A = await import('../act1-flow.js'), R = await import('../prologue-road-flow.js'), P = await import('../prologue-flow.js');
  const say = s => s.filter(x => x.type === 'say').map(x => x.text).join('\n');
  assert.match(say(P.heavenScene()), /VHAZRAEL matou você/); assert.match(say(P.heavenScene()), /Quatro selos protegem ela/);
  assert.match(say(P.awakeningScene()), /Foi Deus/);
  assert.match(say(R.titheChoiceScene(true)), /Se VHAZRAEL morrer, ele volta/); assert.match(say(R.titheChoiceScene(false)), /O Téo\./);
  assert.match(say(A.vendorScene()), /gaiola/); assert.match(say(A.massacreScene()), /Eu entreguei o anjo/);
  assert.match(say(A.clueScene()), /caverna da encosta/); assert.match(say(A.holeScene()), /eu deixo me prenderem/);
  assert.match(say(A.vhazraelIntroScene()), /só o meu celeiro estava cheio/); assert.match(say(A.vhazraelDefeatScene()), /Eu faria tudo de novo/);
  assert.match(say(A.afterVhazraelScene()), /O Edrik já está em casa/); assert.match(say(A.afterVhazraelScene()), /Faltam três/);
  assert.equal(A.sealsLabel(0), 'SELOS 0/4'); assert.equal(A.sealsLabel(1), 'SELOS 1/4'); assert.equal(A.sealsLabel(9), 'SELOS 4/4');
});

test('a cena da estrada substitui a carroça: pedra, moradores, bandidos e escolha', () => {
  assert.match(world, /function ensureTitheMarker\(\)/);
  assert.match(world, /function spawnDebtors\(\)/);
  assert.match(world, /function titheDown\(\)/);
  assert.match(world, /function finishRoad\(\)/);
  assert.match(world, /playStory\('dizimo',titheScene\(\)/);
  assert.match(world, /const need=false;/);
  assert.doesNotMatch(world, /Siga a estrada de terra: uma carroça se aproxima/);
});

test('Anjo-Guia do tamanho do herói e sem o clipe Agree (palmas) nas conversas', () => {
  assert.match(world, /guideModelRoot\.scale\.setScalar\(1\);/);
  assert.doesNotMatch(world, /guideModelRoot\.scale\.setScalar\(1\.64\)/);
  const fn = world.match(/function guideSpeaks\(who,text\)\{[^\n]*/)[0];
  assert.doesNotMatch(fn, /'Agree'/);
});

test('documento da narrativa nova e marcador do build', async () => {
  const doc = read('docs/narrativa/ato-1-o-nome-empenhado-mod398.md');
  for (const re of [/Loewenstein/, /Zeigarnik/, /pico-fim|peak-end/i, /não foi possível/]) assert.match(doc, re);
  const B = await import('../build-info.js');
  assert.ok(B.MOD >= 398);
});
