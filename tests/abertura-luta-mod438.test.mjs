// Mod 438 (C6): batalha da abertura — menos NPCs por chefe, soldados com textura e equipamento, reação/queda/levantar,
// contra-ataque depois de aparar, e chefe que não fica parado batendo (dash que entra no golpe, troca de alvo, salto).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createWaveFight, WAVE_CAPS } from '../loading-waves3d.js';
import { TROOPS, loadout, gearMaterial } from '../loading-gear3d.js';

const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SEGMENTS = Function('return ' + src('loading-battle3d.js').match(/export const SEGMENTS = (\[[\s\S]*?\n\]);/)[1])();
function luta(seg, secs = seg.fight) {
  const f = createWaveFight({ boss: seg.boss, seed: seg.seed, arena: { x: seg.arena[0], z: seg.arena[1], r: seg.boss === 'ganancia' ? 10 : 9 } });
  for (let i = 0; i < 80; i++) f.step(1 / 60); secs *= 1.2; // Mod 484, como no filme — a tropa já entra perto e a luta corre 1,2×
  const ev = {}; let still = 0, px = f.B.x, pz = f.B.z;
  for (let i = 0; i < secs * 60; i++) { for (const e of f.step(1 / 60)) ev[e.type] = (ev[e.type] || 0) + 1; const v = Math.hypot(f.B.x - px, f.B.z - pz) * 60; px = f.B.x; pz = f.B.z; if (v < .3 && !f.B.air) still += 1 / 60; }
  return { f, ev, still: still / secs };
}

test('Mod 484: ainda menos NPCs por chefe (3–5 ao mesmo tempo), pedido do criador, e pool enxuto', () => {
  for (const [k, v] of Object.entries(WAVE_CAPS)) assert.ok(v >= 3 && v <= 5, k + ': ' + v);
  assert.match(src('loading-battle3d.js'), /export const NPC_BUDGET = 10;/);
});

test('chefe não fica parado batendo: menos de 30 % do tempo parado (antes 60–89 %), dash em toda luta', () => {
  for (const seg of SEGMENTS.filter(s => s.boss)) { const r = luta(seg);
    assert.ok(r.still < (seg.boss === 'bispo4' ? .35 : .3), /* o Quarto Bispo desliza e luta com as espadas de longe */ `${seg.boss}: parado ${Math.round(r.still * 100)} %`);
    assert.ok((r.ev.dash || 0) >= 2, seg.boss + ' dashes: ' + (r.ev.dash || 0));
    assert.ok(r.f.stats().whiffs <= 2, seg.boss + ' golpeando o vazio'); }
});

test('o chefe salta em combate (e cai com impacto) na maioria das lutas', () => {
  let jumps = 0; for (const seg of SEGMENTS.filter(s => s.boss)) jumps += luta(seg).ev.jump || 0;
  assert.ok(jumps >= 6, 'saltos do chefe nas 5 lutas: ' + jumps);
});

test('NPCs reagem: caem com golpe pesado e LEVANTAM, contra-atacam depois de aparar e acertam o chefe', () => {
  let down = 0, up = 0, counter = 0, hurt = 0;
  for (const seg of SEGMENTS.filter(s => s.boss)) { const r = luta(seg, 24); down += r.ev.knockdown || 0; up += r.ev.arise || 0; counter += r.ev.npcCounter || 0; hurt += r.ev.bossHurt || 0; }
  assert.ok(down >= 8 && up >= 3, `quedas ${down} · levantadas ${up}`);
  assert.ok(counter >= 3, 'contra-ataques: ' + counter);
  assert.ok(hurt >= 30, 'golpes de soldado no chefe: ' + hurt);
});

test('soldados com textura (morador Meshy derivado, 512 px), três tropas e equipamento modelado', () => {
  const glb = statSync(new URL('../assets/loading/npc-guerreiro.glb', import.meta.url)).size;
  assert.ok(glb < 1.2 * 1048576, 'GLB leve: ' + glb);
  const b = readFileSync(new URL('../assets/loading/npc-guerreiro.glb', import.meta.url)), j = JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString());
  assert.equal(j.images.length, 3); assert.deepEqual(j.animations.map(a => a.name).sort(), ['Alert', 'Arise', 'Regular_Jump', 'Running', 'Triple_Combo_Attack', 'Walking', 'falling_down']);
  assert.equal(TROOPS.length, 3);
  const L = Array.from({ length: 14 }, (_, i) => loadout(i, i % 5 === 4, n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }));
  assert.ok(L.some(l => l.weapon === 'sword') && L.some(l => l.weapon === 'spear') && L.some(l => l.shield));
  assert.ok(L.every(l => l.head !== 'bare'), 'ninguém careca: elmo, chapéu de ferro ou capuz de malha');
  const bat = src('loading-battle3d.js'), kit = src('loading-kit3d.js');
  assert.match(bat, /npc-guerreiro\.glb/);
  assert.match(bat, /file = npcFile; textured = false;/, 'silhueta antiga como reserva');
  assert.match(kit, /uniform vec3 uCloth;/); assert.match(kit, /bota de couro/);
  assert.equal(typeof gearMaterial, 'function');
});

test('reação visível no jogo: clarão, tranco, queda/levantar, faísca no chefe e giro no salto', () => {
  const bat = src('loading-battle3d.js');
  assert.match(bat, /down: 'falling_down', arise: 'Arise'/);
  assert.match(bat, /e\.type === 'bossHurt'/); assert.match(bat, /e\.type === 'knockdown'/);
  assert.match(bat, /const AIR_CLIP = \{/); assert.match(bat, /a\.mat\.userData\.hit\.value = v\.flash/);
});

test('módulos da abertura compilam como ES module (o --check comum não pega)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'abertura-'));
  for (const f of ['loading-battle3d.js', 'loading-gear3d.js', 'loading-kit3d.js', 'loading-cinematic3d.js', 'loading-waves3d.js']) {
    const p = join(dir, f.replace(/\.js$/, '.mjs')); writeFileSync(p, src(f)); execFileSync(process.execPath, ['--check', p]); }
});
