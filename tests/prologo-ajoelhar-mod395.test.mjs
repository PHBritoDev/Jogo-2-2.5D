// Mod 395 — prólogo: o Ajoelhar (Protagonista-cine.glb, ossos mixamorig*) não animava o herói atual (ossos Hips/LeftUpperLeg…):
// ficava em pé de braços abertos. Agora o clipe é reprojetado por direção de osso, com a descida do quadril.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('retarget por direção de osso cobre pernas, tronco e braços e leva o quadril para baixo', () => {
  const s = read('experiments/aerial-combat/world-protagonist.js');
  assert.match(s, /export function retargetWorldClips\(asset,root,test,\{hips=true,fps=30[^}]*\}=\{\}\)/);
  for (const b of ['UpperLeg', 'LowerLeg', 'Spine', 'Neck', 'UpperArm', 'LowerArm']) assert.ok(s.includes(`'${b}'`) || s.includes(`+'${b}'`), b);
  assert.match(s, /VectorKeyframeTrack\(tH\.name\+'\.position'/, 'descida do quadril');
  assert.match(s, /Math\.min\(time,clip\.duration-1e-3\)/, 'o último quadro não volta ao primeiro (ficava em pé)');
});
test('integração: o prólogo usa o clipe reprojetado no herói novo, com fallback', () => {
  const w = read('mundo-3d-prototype.js');
  assert.match(w, /cineClips=Object\.values\(retargetWorldClips\(clips,model,\/ajoelh\|olhar\/i,\{hips:true\}\)\)/);
  assert.match(w, /for\(const c of cineClips\)\{const key=\/ajoelh\/i/);
});

test('céu: Deus fala curto e sem exagero; a Figura de Luz tem forma (não é um recorte branco)', async () => {
  const { heavenScene, SPEAKERS } = await import('../prologue-flow.js');
  const god = heavenScene().filter(s => s.type === 'say' && s.who === SPEAKERS.god).map(s => s.text);
  assert.ok(god.length <= 7, `falas de Deus: ${god.length}`);
  for (const t of god) assert.ok(t.length <= 100, `fala curta: ${t}`);
  assert.ok(!god.some(t => /conquistador|Se ainda lembrares/.test(t)));
  const w = read('mundo-3d-prototype.js');
  assert.match(w, /function celestialRim\(mt,rimHex,k,o=\{\}\)/);
  assert.match(w, /o\.material=celestialRim\(o\.material\.clone\(\),0xffd58a/);
  assert.match(w, /celestialRimTime\.value=t;/);
});
