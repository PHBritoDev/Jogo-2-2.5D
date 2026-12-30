import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paradoVivo } from '../parado-vivo.js';

const dir = process.env.COMBAT_THREE_DIR;
test('Mod 523: o parado fecha a volta sem salto e mexe pouco', { skip: !dir }, async () => {
  const T = await import(dir + '/build/three.module.js');
  const de = new T.AnimationClip('Attack', 1, [new T.QuaternionKeyframeTrack('Chest.quaternion', [0, 1], [0, 0, 0, 1, 0, .7071, 0, .7071]), new T.QuaternionKeyframeTrack('LeftFoot.quaternion', [0, 1], [0, 0, 0, 1, 1, 0, 0, 0])]);
  const c = paradoVivo(T, de, 'P', 0), v = c.tracks[0].values, n = v.length;
  assert.ok(c.duration > 5);
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(v[i] - v[n - 4 + i]) < 1e-6);
  for (let i = 3; i < n; i += 4) assert.ok(2 * Math.acos(Math.min(1, v[i])) < .06);
  assert.deepEqual([...c.tracks[1].values], [0, 0, 0, 1, 0, 0, 0, 1]);
});
test('Mod 523: nenhum chefe usa começo de golpe como parado', () => {
  for (const f of ['vorgazhek3d.js', 'zarkhael-squad3d.js', 'greed-boss3d.js', 'mundo-3d-prototype.js']) assert.match(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /paradoVivo\(T/);
});
