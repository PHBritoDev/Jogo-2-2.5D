// Mod 433: B4 (sequência de golpes trava os dois lados) e B8 (câmera presa no alto na queda; morte genérica).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroPoiseHit } from '../veraxion-combo-damage3d.js';
import { followFocusY, followCameraY } from '../hero-traversal3d.js';

const fresh = () => ({ v: 100, t: -1e9, streak: 0, streakT: -1e9, breathUntil: 0 });

test('golpe leve não interrompe o herói; a postura quebra no 3º golpe seguido', () => {
  const P = fresh(); let t = 1000; const r = [];
  for (let i = 0; i < 3; i++) { r.push(heroPoiseHit(P, t, 20, 500).broke); t += 900; }
  assert.deepEqual(r, [false, false, true]);
});

test('golpe pesado (≥12 % da vida) quebra a postura na hora', () => {
  assert.equal(heroPoiseHit(fresh(), 0, 70, 500).broke, true);
});

test('3 acertos em 2 s abrem o respiro: nada fura a graça por 1,1 s', () => {
  const P = fresh();
  assert.equal(heroPoiseHit(P, 0, 10, 500).breath, false);
  assert.equal(heroPoiseHit(P, 400, 10, 500).breath, false);
  const third = heroPoiseHit(P, 800, 10, 500);
  assert.equal(third.breath, true); assert.equal(P.breathUntil, 1900);
  assert.equal(heroPoiseHit(P, 5000, 10, 500).breath, false, 'contagem recomeça depois de uma pausa');
});

test('postura volta inteira depois de 1,4 s sem apanhar', () => {
  const P = fresh(); heroPoiseHit(P, 0, 20, 500); heroPoiseHit(P, 500, 20, 500);
  assert.equal(heroPoiseHit(P, 3000, 20, 500).broke, false);
});

test('inimigo comum sai da cadeia de cambaleios: 4 seguidos dão armadura curta', async () => {
  const src = readFileSync(new URL('../enemy1-squad3d.js', import.meta.url), 'utf8');
  assert.match(src, /a\.stgN >= 4[^\n]*staggerArmorUntil/);
  assert.match(src, /if \(!broken && this\.time < \(a\.staggerArmorUntil \|\| 0\)\)/, 'vale para todo inimigo, não só quem tem T.staggerArmor');
});

test('queda: foco e câmera descem junto com o herói em queda longa', () => {
  let fy = 60, cy = 62, y = 60, vy = 0; const dt = 1 / 60;
  for (let i = 0; i < 240; i++) { vy = Math.max(-40, vy - 25 * dt); y += vy * dt; fy = followFocusY(fy, y + 1.15, vy, false, dt); cy = followCameraY(cy, fy + 2, vy, false, dt); }
  assert.ok(Math.abs(fy - (y + 1.15)) < 4, `foco ${fy} herói ${y}`);
  assert.ok(Math.abs(cy - (fy + 2)) <= 2.2 + 1e-6, `câmera ${cy}`);
});

test('B8: o piso virtual das dimensões não prende a câmera no alto com o herói caindo; tela de morte própria', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /player\.position\.y<groundHeightAt\(player\.position\.x,player\.position\.z\)-1\.2/);
  assert.match(src, /dimKey==='greed'&&voidMode&&player\.position\.y>voidSpec\.y-\.6/);
  assert.match(src, /'VOCÊ CAIU':'DERROTADO'/);
  assert.match(src, /if\(playerHP<=0&&playerRespawnAt&&!heroDeathUI\.on\)heroDeathShow\(now\)/);
});

test('Mod 434 (C1): combo aéreo com 3 cortes diferentes e herói que se move no ar; alvo reage a todo golpe', async () => {
  const { PROTA_MOVES, protaMoveDef, protaSegments } = await import('../prota-combat3d.js');
  assert.equal(PROTA_MOVES.air.length, 3);
  const segs = PROTA_MOVES.air.map(m => m.clip + '@' + m.start);
  assert.equal(new Set(segs).size, 3, 'recortes diferentes');
  assert.deepEqual([0, 1, 2].map(i => protaMoveDef('air', i).id), ['Prota302_air_0', 'Prota302_air_1', 'Prota302_air_2']);
  assert.ok(PROTA_MOVES.air.every(m => m.glide > 0));
  assert.ok(protaSegments().some(s => s.id === 'Prota302_air_2'));
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /const i=mode==='air'\?prota302\.airAttacks:step;if\(mode==='air'&&prota302\.especial\)return especialDef\(.*?\);return sword==='prota'\?protaMoveDef\(mode,i\)/);
  assert.match(src, /if\(!grounded&&a\.mode==='air'\)\{const st=protaStick\(\)/);
  const rt = readFileSync(new URL('../enemy1-squad-runtime3d.js', import.meta.url), 'utf8');
  assert.match(rt, /b\.flash = \.16; b\.jolt = \.16;/);
});
