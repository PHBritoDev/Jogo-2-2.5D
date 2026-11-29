import test from 'node:test';
import assert from 'node:assert/strict';
import { markInstanceUpload } from '../instance-upload3d.js';
import fs from 'node:fs';

test('celestial-fxkit importa e usa markInstanceUpload nos end()', () => {
  const src = fs.readFileSync(new URL('../celestial-fxkit3d.js', import.meta.url), 'utf8');
  assert.match(src, /import\s*\{\s*markInstanceUpload\s*\}\s*from\s*['\"]\.\/instance-upload3d\.js['\"]/);
  assert.ok(src.includes('markInstanceUpload(mesh.instanceMatrix'), 'soft/decal end usam markInstanceUpload');
  assert.ok(src.includes('markInstanceUpload(slabs.instanceMatrix'), 'slabs end usa markInstanceUpload');
  assert.ok(src.includes('markInstanceUpload(spikes.instanceMatrix'), 'spikes end usa markInstanceUpload');
});

test('eldoria-birds importa e usa markInstanceUpload', () => {
  const src = fs.readFileSync(new URL('../eldoria-birds3d.js', import.meta.url), 'utf8');
  assert.match(src, /import\s*\{\s*markInstanceUpload\s*\}\s*from\s*['\"]\.\/instance-upload3d\.js['\"]/);
  assert.ok(src.includes('markInstanceUpload(mesh.instanceMatrix'));
});

test('soft particles: end() marca só n*16 floats, não o buffer reservado inteiro', () => {
  const attr = {
    array: new Float32Array(512 * 16),
    needsUpdate: false,
    updateRanges: [],
    _updateRange: { offset: 0, count: -1 },
    addUpdateRange(s, c) { this.updateRanges.push({ start: s, count: c }); },
    clearUpdateRanges() { this.updateRanges.length = 0; },
  };
  const used = 37;
  assert.equal(markInstanceUpload(attr, 0, used * 16), true);
  assert.equal(attr.updateRanges.length, 1);
  assert.equal(attr.updateRanges[0].count, used * 16);
  assert.ok(attr.updateRanges[0].count < attr.array.length / 4);
});

test('count zero não força needsUpdate no contrato A7', () => {
  const attr = {
    array: new Float32Array(64),
    needsUpdate: false,
    updateRanges: [],
    _updateRange: { offset: 0, count: -1 },
    addUpdateRange(s, c) { this.updateRanges.push({ start: s, count: c }); },
    clearUpdateRanges() { this.updateRanges.length = 0; },
  };
  assert.equal(markInstanceUpload(attr, 0, 0), false);
  assert.equal(attr.needsUpdate, false);
});
