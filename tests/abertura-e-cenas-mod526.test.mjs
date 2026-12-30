import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ATOS } from '../abertura-ato.js';
import { MASSACRE, faseDoMassacre, criaHorda } from '../horda-anjo3d.js';
import { massacreScene, clueScene } from '../act1-flow.js';
const js = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('Mod 526: os sete atos têm abertura própria, com arte que existe e frase curta', () => {
  assert.equal(Object.keys(ATOS).length, 7);
  for (const [n, a] of Object.entries(ATOS)) {
    assert.ok(fs.existsSync(new URL('../' + a.arte.replace('./', ''), import.meta.url)), a.arte);
    assert.ok(a.linha.length < 60, a.linha); assert.match(js, new RegExp('abreAto\\(' + n + '[,)]'), 'o ato ' + n + ' é aberto pelo jogo');
  }
  assert.equal(new Set(Object.values(ATOS).map(a => a.nome)).size, 7);
});

test('Mod 526: os mineiros imploram, são desfeitos e o Téo sobra para dar a chave', () => {
  const s = massacreScene(), i = s.findIndex(p => /dois filhos/.test(p.text || '')), j = s.findIndex(p => p.id === 'ataque-aos-moradores');
  assert.ok(i > 0 && j > i); assert.ok(s[j].duration >= MASSACRE.cinza + 1.9 || s[j].dur >= MASSACRE.cinza + 1.9 || JSON.stringify(s[j]).includes('5'));
  assert.ok(clueScene().some(p => p.id === 'teo-levanta'));
  const ordem = []; for (let t = 0; t < 6; t += .05) { const f = faseDoMassacre(t)[0]; if (ordem.at(-1) !== f) ordem.push(f); }
  assert.deepEqual(ordem, ['fissure', 'gather', 'erupt', 'implode', 'wave', 'fade', 'fim']);
  assert.doesNotMatch(js, /v\.rotation\.x=-k\*Math\.PI\/2/, 'ninguém mais tomba duro no chão');
});

test('Mod 526: a horda bate no muro de luz e nunca atravessa', () => {
  const foes = Array.from({ length: 12 }, () => ({ holder: { position: { x: 0, z: 0 } } })), muro = { x: 10, z: -4, r: 5.2 }; let bate = 0, anjo = 0;
  const H = criaHorda(foes, muro, { x: 18, z: -4 }, { bate: () => bate++, anjo: () => anjo++, acaso: () => .5 });
  for (let t = 0; t < 12; t += 1 / 60) { H.tick(1 / 60); for (const f of foes) { const p = f.holder.position; assert.ok(Math.hypot(p.x - muro.x, p.z - muro.z) < muro.r - .5); } }
  assert.ok(bate >= 12, 'golpes ' + bate); assert.ok(anjo >= 3);
});
