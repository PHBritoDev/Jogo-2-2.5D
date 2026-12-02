import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { grassSunSpread, journeyGrassLift, journeyGrassNormals } from '../jornada-grass-light.js';

const unit = (x, y, z) => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

test('sol baixo acende a lâmina de frente e deixa a de perfil mais escura', () => {
  const zenith = grassSunSpread(unit(0, 1, 0));
  assert.ok(zenith.spread < 0.08, 'sol a pino não deve inventar contraste entre lâminas verticais');
  const low = grassSunSpread(unit(0.96, 0.12, 0.26));
  assert.ok(low.max > 0.55, 'a lâmina virada para o sol baixo fica acesa');
  assert.ok(low.spread > 0.35, 'há claro e sombra entre as lâminas, não um véu uniforme');
  const flat = journeyGrassNormals();
  for (let i = 0; i < flat.length; i += 3) {
    assert.ok(Math.hypot(flat[i], flat[i + 2]) > 0.85, 'normal da face é horizontal, não achatada em +Y');
    assert.ok(Math.abs(flat[i + 1]) < 0.2);
  }
});

test('o brilho falso não substitui o sol: dia baixo, noite ainda legível', () => {
  assert.ok(journeyGrassLift(0) < 0.1);
  assert.ok(journeyGrassLift(1) > journeyGrassLift(0));
  assert.ok(journeyGrassLift(1) < 0.2);
});

test('a jornada usa as normais de face e não achata o capim para cima', () => {
  const src = fs.readFileSync(new URL('../jornada-world3d.js', import.meta.url), 'utf8');
  assert.match(src, /journeyGrassNormals/);
  assert.match(src, /journeyGrassLift/);
  assert.doesNotMatch(src, /setXYZ\(i, 0, 1, 0\)/);
  assert.match(src, /liftU\.value = journeyGrassLift\(night\)/);
});
