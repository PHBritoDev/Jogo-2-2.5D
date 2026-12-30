import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { quedaNoDesfiladeiro, DOJO_BRIDGE, GLACIER_BRIDGE, bridgeSection, roadBlocked } from '../sakura-route3d.js';
import { perspectivaAerea, NEVOA } from '../fog-tone3d.js';
import { LABAREDAS } from '../fogo-corpo3d.js';
const mundo = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('Mod 529: cair da ponte do dojo mata e volta na beira mais próxima', () => {
  const D = DOJO_BRIDGE, perto = quedaNoDesfiladeiro(D.x + 8, 90, D.end - 10), longe = quedaNoDesfiladeiro(D.x - 8, 90, D.start + 10);
  assert.equal(perto.ponte, 'dojo'); assert.ok(perto.z > D.end && longe.z < D.start);
  for (const q of [perto, longe]) { assert.equal(bridgeSection(q.z), null); assert.equal(roadBlocked(q.x, q.z), false); }
  const meio = (D.start + D.end) / 2; assert.equal(quedaNoDesfiladeiro(D.x, bridgeSection(meio).height, meio), null, 'em cima da ponte ninguém morre');
});
test('Mod 529: o desfiladeiro da Vigia também mata, e a estrada em volta não', () => {
  const B = GLACIER_BRIDGE, em = (t, y) => quedaNoDesfiladeiro(B.x + B.dx * B.len * t + B.dz * 8, y, B.z + B.dz * B.len * t - B.dx * 8);
  assert.equal(em(.4, B.y - 40).ponte, 'vigia'); assert.equal(em(.4, B.y), null); assert.equal(em(-.3, B.y - 1), null); assert.equal(quedaNoDesfiladeiro(0, 0, 0), null);
});
test('Mod 529: a névoa segue o céu, não cobre tudo e só entra uma vez', () => {
  const S = { fog_pars_vertex: 'varying float vFogDepth;', fog_vertex: 'vFogDepth = - mvPosition.z;', fog_pars_fragment: 'varying float vFogDepth;', fog_fragment: 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );' };
  perspectivaAerea({ ShaderChunk: S }); const uma = JSON.stringify(S); perspectivaAerea({ ShaderChunk: S });
  assert.equal(JSON.stringify(S), uma); assert.ok(S.fog_fragment.includes('min( fogFactor, ' + NEVOA.teto)); assert.ok(NEVOA.teto < 1);
});
test('Mod 529: fogo no corpo, cavalo que contorna a lanterna e capim fora do paredão', () => {
  assert.ok(LABAREDAS.length >= 6); assert.ok(mundo.includes('criaFogoNoCorpo(THREE,scene)'));
  assert.ok(mundo.includes('for(const d of [.4,.85,CAVALO.focinho,ve])'));
  assert.ok(fs.readFileSync(new URL('../jornada-world3d.js', import.meta.url), 'utf8').includes('if (ing > .5'));
});
test('Mod 530: divisa entre grama e pedra não vira linha clara na serra', () => {
  const s = fs.readFileSync(new URL('../montanha-viva3d.js', import.meta.url), 'utf8');
  assert.ok(s.includes('mix(dFdx(mvAlt), dFdx(mvAltPedra), mvK)'), 'mistura a inclinação, não a altura');
  assert.equal((s.match(/n0 \* \.21/g) || []).length, 2); assert.equal((s.match(/\(n0 \+ 1\.\) \* \.21/g) || []).length, 2);
});
