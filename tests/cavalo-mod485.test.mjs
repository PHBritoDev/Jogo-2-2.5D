import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAVALO, PASSADAS, novoCavalo, passoCavalo, passada, casco, porQueNaoMonta, temCavalo, PELAGENS, pelagem } from '../montaria.js';
import { existsSync } from 'node:fs';
import { cartas } from '../inventario3d.js';
import { PROTA_LOCO } from '../prota-combat3d.js';

const mundo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const anda = (s, fps, e, c = novoCavalo()) => { let x = 0, z = 0; for (let i = 0; i < s * fps; i++) { const r = passoCavalo(c, { dt: 1 / fps, dx: 0, dz: 1, corre: false, ...e }); x += r.x / fps; z += r.z / fps; } return { c, x, z }; };

test('o cavalo é bem mais rápido que correr, mas não passa das asas', () => {
  assert.ok(CAVALO.galope > PROTA_LOCO.run * 1.8); assert.ok(CAVALO.galope < 16.5); assert.ok(CAVALO.trote > PROTA_LOCO.run);
  const a = anda(12, 60, { corre: true }).z; assert.ok(a > PROTA_LOCO.run * 12 * 1.6, 'andou ' + a);
});

test('vem da vila em diante, do começo do Ato I ao fim', () => {
  assert.equal(temCavalo(0, 0), false); assert.equal(temCavalo(1, 0), false); assert.equal(temCavalo(1, 1), true); assert.equal(temCavalo(30, 0), true);
});

test('meia-volta sai em até um segundo e meio, mesmo no galope, e nada depende dos quadros por segundo', () => {
  const { c } = anda(4, 60, { corre: true }); let t = 0; while (Math.cos(c.yaw) > -.95 && t < 4) { passoCavalo(c, { dt: 1 / 60, dx: 0, dz: -1, corre: true }); t += 1 / 60; }
  assert.ok(t < 1.5, 'levou ' + t);
  const a = anda(5, 60, { corre: true, dx: .6, dz: .8 }), b = anda(5, 24, { corre: true, dx: .6, dz: .8 }); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 2.5);
  const p = anda(3, 60, { dx: 0, dz: 0 }, anda(4, 60, { corre: true }).c); assert.equal(p.c.vel, 0);
});

test('casco apoiado não patina: no chão ele recua na mesma velocidade em que o corpo avança', () => {
  for (const v of [1.5, 4, 7.6, 13.6]) { const p = passada(v), h = .001; for (let n = 0; n < 4; n++) { const f = p.toque[n] + p.apoio * .5, a = casco(p, n, f, v), b = casco(p, n, f + h, v); assert.ok(a.apoio && a.y === 0); assert.ok(Math.abs((a.z - b.z) / (h / p.ciclo) - v) < .01, 'v ' + v); } }
});

test('trote junta as diagonais e o galope tem um instante com as quatro no ar', () => {
  const t = PASSADAS[2].toque; assert.equal(t[0] % 1, t[3] % 1); assert.equal(t[1], t[2]);
  const noAr = v => { const p = passada(v); for (let f = 0; f < 1; f += .01) if ([0, 1, 2, 3].every(n => !casco(p, n, f, v).apoio)) return true; return false; };
  assert.equal(noAr(13.6), true); assert.equal(noAr(1.5), false);
});

test('lugar fechado, água, ar, inimigo e aperto recusam com aviso curto', () => {
  assert.equal(porQueNaoMonta({ tem: true }), ''); assert.equal(porQueNaoMonta({ tem: false }), 'nada'); assert.equal(porQueNaoMonta({ tem: true, ocupado: true, fechado: true }), 'nada');
  for (const k of ['fechado', 'agua', 'ar', 'perigo', 'apertado']) { const m = porQueNaoMonta({ tem: true, [k]: true }); assert.ok(m.length > 10 && m.length < 60, k); }
});

test('conversa e cena tiram o herói do cavalo, e lutar desce já golpeando', () => {
  assert.match(mundo, /function vooPousaJa\(\)\{[^\n]*desmonta\(true\);if\(!voo\.on\)return;/); assert.match(mundo, /function cineBegin\(\)\{[^\n]*montaSome\(\)/);
  assert.match(mundo, /if\(monta\.on&&montaAcao\(kind\)\)return;/);
});

test('Mod 486: cinco pelagens; cada Bispo vencido traz uma e a trancada não pode ser usada', () => {
  assert.equal(PELAGENS.length, 5); assert.deepEqual(PELAGENS.map(p => p.bispos), [0, 1, 2, 3, 4]);
  for (const p of PELAGENS) { assert.ok(existsSync(new URL('../assets/ui/cavalos/' + p.id + '.webp', import.meta.url)), p.id); assert.equal(pelagem(p.id, p.bispos).id, p.id); if (p.bispos) assert.equal(pelagem(p.id, p.bispos - 1).id, 'baio'); }
  assert.equal(pelagem('qualquer coisa', 4).id, 'baio');
  const c = cartas({ cavalos: PELAGENS.map(p => ({ ...p, tem: p.bispos <= 1, usa: p.id === 'baio' })) }, 'cavalos');
  assert.equal(c[0].acao, null); assert.equal(c[1].acao.tipo, 'cavalo'); assert.equal(c[2].acao, null); assert.ok(c[2].sombra);
});
