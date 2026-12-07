// Mod 395 — prólogo: o Ajoelhar (Protagonista-cine.glb, ossos mixamorig*) não animava o herói atual (ossos Hips/LeftUpperLeg…):
// ficava em pé de braços abertos. Agora o clipe é reprojetado por direção de osso, com a descida do quadril.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('retarget por direção de osso cobre pernas, tronco e braços e leva o quadril para baixo', () => {
  const s = read('experiments/aerial-combat/world-protagonist.js');
  assert.match(s, /export function retargetWorldClips\(asset,root,test,\{hips=true,fps=30\}=\{\}\)/);
  for (const b of ['UpperLeg', 'LowerLeg', 'Spine', 'Neck', 'UpperArm', 'LowerArm']) assert.ok(s.includes(`'${b}'`) || s.includes(`+'${b}'`), b);
  assert.match(s, /VectorKeyframeTrack\(tH\.name\+'\.position'/, 'descida do quadril');
  assert.match(s, /Math\.min\(time,clip\.duration-1e-3\)/, 'o último quadro não volta ao primeiro (ficava em pé)');
});
test('integração: o prólogo usa o clipe reprojetado no herói novo, com fallback', () => {
  const w = read('mundo-3d-prototype.js');
  assert.match(w, /cineClips=Object\.values\(retargetWorldClips\(clips,model,\/ajoelh\|olhar\/i,\{hips:true\}\)\)/);
  assert.match(w, /for\(const c of cineClips\)\{const key=\/ajoelh\/i/);
});
