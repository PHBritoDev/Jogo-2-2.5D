// Mod 386 — passos e ambiente refeitos: passos no ritmo real do pé (nunca "metralhando"), muitas variações por superfície,
// camadas longas sem costura + eventos pontuais aleatórios, sem ambiente sintético genérico, trilha de exploração esparsa.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stepStride, stepEvent, spotGap, STEP_GAIN } from '../audio3d.js';
import { indexManifest } from '../audio-banco3d.js';
import { TRILHA, RITMO } from '../trilha3d.js';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const au = rd('audio3d.js'), world = rd('mundo-3d-prototype.js'), man = JSON.parse(rd('audio/audio-manifest.json')), idx = indexManifest(man);
const tr = fs.readFileSync(new URL('../trilha3d.js', import.meta.url), 'utf8');

test('cadência dos passos: andar e correr em ritmo humano (antes: 0,66 m fixo → 10 passos/s correndo)', () => {
  assert.equal(stepStride(2.8).toFixed(2), '0.70'); const run = 6.8 / stepStride(6.8), walk = 2.8 / stepStride(2.8);
  assert.ok(run <= 4.2 && run >= 3.5, 'correndo ≈ 4 passos/s: ' + run.toFixed(2)); assert.ok(walk <= 4.1 && walk >= 3.5, 'andando: ' + walk.toFixed(2));
  assert.ok(STEP_GAIN.walk < STEP_GAIN.run && STEP_GAIN.run <= .55, 'passos discretos na mixagem');
});
test('superfície → passo certo (interiores de madeira, ruas/escadas de pedra, trilhas de terra, neve, cinza, água)', () => {
  assert.equal(stepEvent({ surface: 'wood' }), 'step:wood'); assert.equal(stepEvent({ surface: 'stone', biome: 'floresta' }), 'step:path');
  assert.equal(stepEvent({ surface: 'path', biome: 'cidade' }), 'step:path'); assert.equal(stepEvent({ surface: 'path', biome: 'floresta' }), 'step:dirt');
  assert.equal(stepEvent({ surface: 'grass', biome: 'serra' }), 'step:snow'); assert.equal(stepEvent({ surface: 'grass', biome: 'cinzas' }), 'step:ash');
  assert.equal(stepEvent({ surface: 'water', biome: 'cinzas' }), 'step:water'); assert.equal(stepEvent({ surface: 'grass', biome: 'prado' }), 'step:grass');
  assert.match(world, /const surface=voidMode\?\(typeof act3Void!=='undefined'&&act3Void==='estalagem'\?'wood':'stone'\)/);
});
test('passos pela pisada real da animação; nada no dash; sem amostra → silêncio (nada de ruído sintético)', () => {
  assert.match(world, /function footPlantNow\(dt\)\{/); assert.match(world, /if\(footArm\[i\]&&y<footLow\[i\]\+\.05\)\{hit=true;footArm\[i\]=false;\}if\(y>footLow\[i\]\+\.1\)footArm\[i\]=true;/, 'limiar com histerese: robusto a FPS baixo'); assert.match(world, /worldAudio\.update\(dt,\{footPlant:stepMoving&&footPlantNow\(dt\),dash:dashRemaining>0,/);
  assert.match(world, /speed:Math\.hypot\(moveVX,moveVZ\),/, 'o dash não acelera os passos');
  const f = au.slice(au.indexOf('function stepsOnly('), au.indexOf('function spot('));
  assert.match(f, /s\.dash/); assert.match(f, /if \(s\.footPlant\)/); assert.match(f, /now - lastStepAt < 170/); assert.doesNotMatch(f, /burst\(/);
});
test('variações por superfície (≥ 7 cada), pico nivelado, um resultado por chamada', () => {
  for (const ev of ['step:grass', 'step:dirt', 'step:path', 'step:wood', 'step:water', 'step:ash', 'step:snow']) assert.ok((idx.get(ev) || []).length >= 7, ev);
  for (const a of man.assets.filter(x => x.mod === 386 && !x.loop)) assert.ok(a.pico_dbfs <= 0 && a.pico_dbfs >= -3 && /1 resultado por chamada/.test(a.origem), a.assetId);
});
test('ambiente: camadas longas sem costura, eventos pontuais aleatórios, grilos suaves', () => {
  for (const ev of ['amb:forestDay', 'amb:forestNight', 'amb:meadow', 'amb:wind', 'amb:village', 'amb:villageNight', 'amb:cave', 'amb:river', 'amb:falls', 'amb:volcano', 'amb:ash', 'amb:abyss', 'amb:rain']) {
    const a = idx.get(ev)[0]; assert.ok(a.loop && a.duracao_s >= 25, ev + ' longa'); if (ev !== 'amb:cave') assert.ok(a.duracao_s >= 45, ev); }
  for (const ev of ['spot:bird', 'spot:leaves', 'spot:owl', 'spot:creak', 'spot:drip']) assert.ok(idx.has(ev), ev);
  const g = []; let r = 7; for (let i = 0; i < 50; i++) g.push(spotGap('bird', 1, () => (r = (r * 16807) % 2147483647) / 2147483647));
  assert.ok(Math.min(...g) >= 6 && Math.max(...g) <= 16 && new Set(g.map(x => x.toFixed(1))).size > 20, 'intervalos aleatórios, nunca pulso regular');
  assert.doesNotMatch(au, /function cricket\(|function bird\(|layers\.(wind|leaves|water|river|riffle|falls|rain|cave) = loopNoise/);
  assert.match(au, /duckK \+= \(\(combat \? \.55 : 1\) - duckK\)/, 'ambiente abaixa sob combate');
});
test('trilha de exploração: nunca pré-carregada, toca inteira e depois longos silêncios; combate preservado', () => {
  assert.match(au, /a\.categoria !== 'trilha_exploracao'/); assert.match(au, /a\.categoria !== 'trilha471'/);
  // Mod 471: o silêncio e a soltura da memória moram no diretor da trilha
  assert.equal(TRILHA.lugar.laco, false); assert.ok(RITMO.silencio[0] >= 60 && RITMO.silencio[1] > RITMO.silencio[0]); assert.match(tr, /bank\.release\(ev\)/);
  assert.match(au, /music\.set\(realMusic \? 'silent' : \(!s\.music \|\| s\.music === 'explore'\) && !s\.perigo \? 'silent' : s\.music === 'silent' \? 'silent' : 'combat', night\)/, 'pads sintéticos fora; percussão de combate mantida');
  for (const ev of ['mus:exploreDay', 'mus:exploreNight']) { const a = idx.get(ev)[0]; assert.equal(a.categoria, 'trilha_exploracao'); assert.ok(/no vocals/i.test(a.prompt)); }
  for (const k of ['swing', 'heavy', 'hit', 'dash']) assert.ok(idx.has('cb:' + k + ':prota'), 'combate Mod 378 intacto: ' + k);
});
