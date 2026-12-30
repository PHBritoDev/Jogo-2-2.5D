// Mod 442 — C9: barra de chefe com emblema, rastro de dano e fúria da metade para baixo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bossBarStep, brasaoDe, BRASOES, BOSS_FURY_AT, BOSS_RAGE_AT } from '../boss-bar3d.js';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('rastro de dano: segura depois do golpe e desce até a vida; cura acompanha', () => {
  const st = {}; bossBarStep(st, 1 / 60, 100, true);
  bossBarStep(st, 1 / 60, 70, true);
  assert.equal(st.trail, 100); assert.ok(st.hit > 0, 'golpe forte dá tranco');
  for (let i = 0; i < 12; i++) bossBarStep(st, 1 / 60, 70, true);
  assert.equal(st.trail, 100, 'ainda segurando');
  for (let i = 0; i < 120; i++) bossBarStep(st, 1 / 60, 70, true);
  assert.equal(st.trail, 70, 'desceu até a vida');
  bossBarStep(st, 1 / 60, 85, true); assert.equal(st.trail, 85);
});

test('fases: calma acima da metade, fúria ≤ 50 %, ódio ≤ 25 %; inimigo comum nunca entra em fúria', () => {
  const ph = (p, boss = true) => bossBarStep({}, 0, p, boss).phase;
  assert.equal(ph(80), 'calm'); assert.equal(ph(BOSS_FURY_AT), 'fury'); assert.equal(ph(30), 'fury');
  assert.equal(ph(BOSS_RAGE_AT), 'rage'); assert.equal(ph(5), 'rage'); assert.equal(ph(0), 'calm');
  assert.equal(ph(10, false), 'calm');
});

test('no jogo: barra montada uma vez no #enemy-hud; CSS com emblema, rachaduras e movimento reduzido', () => {
  const src = read('mundo-3d-prototype.js'), css = read('hud3d.css');
  assert.match(src, /import \{mountBossBar\} from '\.\/boss-bar3d\.js';/);
  assert.equal((src.match(/mountBossBar\(/g) || []).length, 1);
  for (const k of ['#boss-skull', '.bb-racha', '@keyframes bbVeio', '#enemy-hp-trail', '#enemy-hud.boss.rage', 'prefers-reduced-motion']) assert.ok(css.includes(k), k);
});

test('Mod 518: cada chefe tem emblema e cor próprios; seguidor comum não vira a Ganância', () => {
  assert.deepEqual(['VHAZRAEL · 1º BISPO', 'VORGAZHEK · 2º BISPO', "ZAR'KHAEL · 3º BISPO", 'VÉRAXION · 4º BISPO', 'GANÂNCIA', 'GUARDIÃO DO PORTAL', 'SEGUIDOR DA GANÂNCIA'].map(brasaoDe), ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion', 'ganancia', 'mini', 'mini']);
  assert.equal(new Set(Object.values(BRASOES).map(b => b.e)).size, 6); assert.equal(new Set(Object.values(BRASOES).map(b => b.cor)).size, 6);
});
