import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { miraComHeroi } from '../camera-heroi.js';

const tela = (miraY, cam, heroi, fov) => { const d = Math.hypot(heroi.x - cam.x, heroi.z - cam.z), a = Math.atan2(miraY - cam.y, d), h = Math.atan2(heroi.y + .4 - cam.y, d); return Math.tan(h - a) / Math.tan(fov * Math.PI / 360); };
test('com a câmera olhando para o céu, o herói continua na tela', () => {
  const h = { x: 0, y: 0, z: 0 };
  for (const fov of [45, 55, 70]) for (const d of [4, 6, 9, 15]) for (const sobe of [1.3, 4, 8, 14]) {
    const cam = { x: 0, y: 1, z: d }, y = miraComHeroi(sobe, cam, h, h, fov); assert.ok(y <= sobe); assert.ok(tela(y, cam, h, fov) >= -.81, [fov, d, sobe].join());
  }
});
test('quando o herói já aparece, nada muda', () => { const h = { x: 0, y: 0, z: 0 }; assert.equal(miraComHeroi(1.4, { x: 0, y: 2, z: 8 }, h, h, 55), 1.4); });
test('ligado só nos poderes do céu', () => assert.match(readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), /if\(starfallCameraWeight\+dk\+phoenixViewWeight>\.03&&cameraDistance>=1\.05\)target\.y=miraComHeroi/));
