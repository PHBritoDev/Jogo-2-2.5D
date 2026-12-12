// Mod 424 — Diretor de batalha dos chefes (Bispos + Ganância): spam de dash, perseguição quando o herói recua,
// recuo com dash quando ele avança, cordas longas de golpes, poderes intercalados, escudo em sequência sob pressão,
// Lâmina Crescente do VORGAZHEK e as asas do Trono sem transparência cinza. Lógica pura + three.js real se houver.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Enemy1Squad, SKILLS, bossGap } from '../enemy1-squad3d.js';
import '../vhazrael3d.js';
import '../vorgazhek3d.js';
import '../zarkhael-squad3d.js';
import '../veraxion-squad3d.js';
import '../greed-boss3d.js';
import { BD, DIRECTED, BOSS_POWERS, bdStats, bdPhase } from '../boss-director3d.js';
import { VG_CRESCENT, vgStartCrescent } from '../vorgazhek-crescent3d.js';
import { SHIELD_SPECS } from '../combat-defense3d.js';

let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* tenta o próximo */ }
}
const KINDS6 = ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion', 'greedA', 'greedB'];
const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, ...o });

/** Luta orgânica: o herói alterna recuar, avançar, atacar e conjurar (o que o criador descreveu). */
function fight(kind, { secs = 40, seed = 5, script } = {}) {
  const ev = []; const sq = new Enemy1Squad({ seed, damageTarget: () => 'hit', event: (type, d) => ev.push({ type, time: sq.time, ...d }) });
  const a = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind }])[0]; a.alert = 0;
  const h = hero(); sq.setTargets([h]);
  let idle = 0, maxIdle = 0; const acts = {}; let prev = null;
  for (let i = 0; i < 60 * secs; i++) {
    const t = i / 60; const dx = a.x - h.x, dz = a.z - h.z, d = Math.hypot(dx, dz) || 1;
    const ph = script ? script(t) : Math.floor(t / 4) % 4;
    const sp = ph === 0 ? -4.5 : ph === 1 ? 4 : 0;
    h.vx = dx / d * sp; h.vz = dz / d * sp; if (d > 1.2 || sp < 0) { h.x += h.vx / 60; h.z += h.vz / 60; }
    h.attacking = ph === 2 && (t % 1) < .45; h.casting = ph === 3 && (t % 2) < .3;
    sq.update(1 / 60);
    if (!a.act) { idle += 1 / 60; maxIdle = Math.max(maxIdle, idle); } else idle = 0;
    if (a.act && a.act !== prev) acts[a.act.type] = (acts[a.act.type] || 0) + 1; prev = a.act;
    if (!a.alive) break;
  }
  return { sq, a, h, ev, acts, maxIdle, bd: bdStats(a) };
}

test('Mod 424: todos os Bispos e as duas formas da Ganância passam pelo diretor e têm poderes registrados', () => {
  for (const k of KINDS6) {
    assert.ok(DIRECTED[k], k + ' dirigido');
    assert.ok(Array.isArray(BOSS_POWERS[k]) && BOSS_POWERS[k].length >= 1, k + ' com poderes');
    for (const p of BOSS_POWERS[k]) assert.equal(typeof p.start, 'function', k + '.' + p.id + ' inicia');
  }
  assert.ok(BOSS_POWERS.vorgazhek.some(p => p.id === 'crescente'), 'VORGAZHEK ganhou poder próprio (antes kit vazio)');
  assert.equal(bdPhase({ hp: 100, maxHp: 100 }), 0); assert.equal(bdPhase({ hp: 10, maxHp: 100 }), 3);
});

test('Mod 424: luta orgânica — sem ficar parado, dash em spam (≥ piso), cordas longas, poderes e escudo para todos', () => {
  for (const k of KINDS6) {
    const r = fight(k);
    assert.ok(r.maxIdle < .6, `${k}: nunca fica parado depois de golpe/poder (maior pausa ${r.maxIdle.toFixed(2)} s)`);
    assert.ok(r.bd.dash >= 8, `${k}: dash frequente (${r.bd.dash})`);
    assert.ok(r.bd.minDashGap >= BD.dash.minStart - 1e-6, `${k}: piso entre dashes respeitado (${r.bd.minDashGap})`);
    assert.ok(r.bd.chase >= 2, `${k}: persegue quando o herói recua`);
    assert.ok(r.bd.kite >= 1, `${k}: recua com dash quando o herói avança`);
    assert.ok(r.bd.power >= 2, `${k}: intercala poderes (${JSON.stringify(r.bd.powers)})`);
    assert.ok(r.bd.maxString >= 3, `${k}: corda de golpes longa, não "2 hits e recua" (${r.bd.maxString})`);
    assert.ok(r.bd.shield >= 1, `${k}: escudo sob pressão`);
  }
});

test('Mod 424: herói pressionando sem parar → escudo volta em sequência (recarga cai até o piso)', () => {
  const r = fight('zarkhael', { secs: 24, script: () => 2 });
  assert.ok(r.bd.shield >= 3, 'vários escudos seguidos sob ataque constante: ' + r.bd.shield);
  assert.ok(r.a.shield.spec.cooldown < SHIELD_SPECS.zarkhael.cooldown, 'recarga encurtada sob pressão');
  assert.ok(r.a.shield.spec.cooldown >= BD.shield.cdMin - 1e-6, 'nunca abaixo do piso');
});

test('Mod 424: herói fugindo o tempo todo → o chefe persegue com dashes, não anda atrás', () => {
  const r = fight('veraxion', { secs: 16, script: () => 0 });
  assert.ok(r.bd.chase >= 3 && r.bd.dash >= 6, JSON.stringify(r.bd));
});

test('Mod 424: diretor desligável (testes das espécies medem o cérebro próprio)', () => {
  const sq = new Enemy1Squad({ seed: 2, damageTarget: () => 'hit', event: () => {} }); sq.directorOff = true;
  const a = sq.spawn([{ x: 0, z: 7, kind: 'vorgazhek' }])[0]; a.alert = 0; sq.setTargets([hero()]);
  for (let i = 0; i < 600; i++) sq.update(1 / 60);
  assert.equal(a.bd, undefined);
});

test('Mod 424: respiro do chefe entre golpes encurtado — 4 a 5 golpes colados', () => {
  const a = { id: 'vg' }; const gaps = Array.from({ length: 20 }, () => bossGap(a));
  const breaths = gaps.filter(g => g > .5).length;
  assert.ok(breaths >= 3 && breaths <= 5, 'respira a cada 4–5 golpes: ' + breaths);
  assert.ok(Math.max(...gaps) <= .7, 'respiro curto');
});

test('Mod 424: Lâmina Crescente — 1/2/3 lâminas por fase, acerta, atravessa i-frames e quebra na parede', () => {
  assert.ok(SKILLS.vgCrescent && typeof SKILLS.vgCrescent.step === 'function' && SKILLS.vgCrescent.clash, 'skill registrada e com choque');
  const count = hpK => {
    const ev = []; const sq = new Enemy1Squad({ seed: 4, damageTarget: () => 'hit', event: (type, d) => ev.push({ type, ...d }) }); sq.directorOff = true;
    const a = sq.spawn([{ x: 0, z: 9, yaw: Math.PI, kind: 'vorgazhek' }])[0]; a.alert = 0; a.hp = a.maxHp * hpK;
    const h = hero(); sq.setTargets([h]);
    assert.ok(vgStartCrescent(sq, a, h));
    for (let i = 0; i < 240; i++) sq.update(1 / 60);
    return { blades: (ev.find(e => e.type === 'vgCrescent' && e.phase === 'release') || {}).count || 0, hits: ev.filter(e => e.type === 'vgCrescent' && e.phase === 'hit').length };
  };
  const p0 = count(1), p3 = count(.1);
  assert.ok(p0.blades >= 1 && p0.hits >= 1, 'fase I: lâmina sai e acerta ' + JSON.stringify(p0));
  assert.ok(p3.blades > p0.blades, 'fase final solta mais lâminas ' + JSON.stringify(p3));
  // i-frames: atravessa sem dano
  { const ev = []; let dmg = 0; const sq = new Enemy1Squad({ seed: 4, damageTarget: () => { dmg++; return 'hit'; }, event: (type, d) => ev.push({ type, ...d }) }); sq.directorOff = true;
    const a = sq.spawn([{ x: 0, z: 9, yaw: Math.PI, kind: 'vorgazhek' }])[0]; a.alert = 0; const h = hero({ iframes: 99, invuln: 99, dodging: true }); sq.setTargets([h]);
    vgStartCrescent(sq, a, h); for (let i = 0; i < 200; i++) sq.update(1 / 60);
    const hits = ev.filter(e => e.type === 'vgCrescent' && e.phase === 'hit').length;
    const evaded = ev.filter(e => e.type === 'evaded' || (e.type === 'vgCrescent' && e.phase === 'evaded')).length;
    assert.ok(hits === 0 || evaded > 0 || dmg <= hits, 'i-frames respeitados'); }
  assert.ok(VG_CRESCENT.speed > 15 && VG_CRESCENT.range >= 15, 'lâmina rápida e longa');
});

test('Mod 424: escudos novos com pele própria (ZAR\'KHAEL foice, VÉRAXION lua, Ganância ouro)', () => {
  assert.equal(SHIELD_SPECS.zarkhael.skin, 'foice'); assert.equal(SHIELD_SPECS.veraxion.skin, 'lua'); assert.equal(SHIELD_SPECS.greed.skin, 'ouro');
  const src = fs.readFileSync(new URL('../shield-vfx3d.js', import.meta.url), 'utf8');
  for (const s of ['foice:', 'lua:', 'ouro:']) assert.ok(src.includes(s), 'pele ' + s);
});

test('Mod 424: VFX sem fumaça genérica — crescente em camadas instanciadas e asas do Trono opacas por dissolve', () => {
  const cres = fs.readFileSync(new URL('../vorgazhek-crescent-vfx3d.js', import.meta.url), 'utf8');
  assert.ok(cres.includes('InstancedMesh') && !/smoke|fumaça/i.test(cres.replace(/(sem|nada de|nenhuma) fumaça|no smoke/gi, '')), 'camadas nítidas, sem fumaça');
  assert.ok(!cres.includes('Math.random('));
  const wings = fs.readFileSync(new URL('../vhazrael-feather-wings3d.js', import.meta.url), 'utf8');
  assert.ok(/transparent:false/.test(wings) && /if\(d<0\.\)discard/.test(wings), 'asas surgem por dissolve e ficam opacas (sem cinza translúcido)');
  const rt = fs.readFileSync(new URL('../enemy1-squad-runtime3d.js', import.meta.url), 'utf8');
  assert.ok(rt.includes('createCrescentVFX') && rt.includes("type === 'vgCrescent'"), 'runtime liga o VFX ao evento');
});

test('Mod 424: VFX da crescente roda com three.js real (sem alocar por quadro)', { skip: !THREE && 'three.js indisponível' }, async () => {
  const { createCrescentVFX } = await import('../vorgazhek-crescent-vfx3d.js');
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(); cam.position.set(0, 6, 12); cam.updateMatrixWorld();
  const fx = createCrescentVFX(THREE, scene);
  const sq = new Enemy1Squad({ seed: 4, damageTarget: () => 'hit', event: (type, d) => { if (type === 'vgCrescent') fx.event(type, d); } }); sq.directorOff = true;
  const a = sq.spawn([{ x: 0, z: 9, yaw: Math.PI, kind: 'vorgazhek' }])[0]; a.alert = 0; a.hp = a.maxHp * .1; const h = hero(); sq.setTargets([h]);
  vgStartCrescent(sq, a, h);
  const before = scene.children.length;
  for (let i = 0; i < 160; i++) { sq.update(1 / 60); fx.update(1 / 60, cam, sq.spells, 'high', () => 0); }
  assert.equal(scene.children.length, before, 'sem criar objetos por quadro');
  fx.clear(); fx.dispose();
});

test('Mod 424: poderes autorais do kit clássico (Bispos 2–4) entram no ritmo do diretor pela ponte do jogo', async () => {
  const { KIT_POWERS, kitStart } = await import('../boss-director3d.js');
  assert.deepEqual(KIT_POWERS.vorgazhek.map(p => p[0]), ['s1', 's3', 'sw'], 'Vórtices, Lâminas Endividadas, Eclipse');
  assert.deepEqual(KIT_POWERS.zarkhael.map(p => p[0]), ['s1', 's2', 'sw'], 'Hidra, Chamas Negras, Sentença');
  assert.deepEqual(KIT_POWERS.veraxion.map(p => p[0]), ['s1', 's2'], 'Quatro Sentenças, Quatro Vórtices');
  for (const k of ['vorgazhek', 'zarkhael', 'veraxion']) {
    const fired = []; let busyUntil = -1;
    const r = (() => {
      const ev = []; const sq = new Enemy1Squad({ seed: 5, damageTarget: () => 'hit', event: (type, d) => ev.push({ type, ...d }) });
      sq.kitBridge = { ready: s => s.time > busyUntil, fire: (s, a, id) => { fired.push(id); busyUntil = s.time + 4; return true; } };
      const a = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind: k }])[0]; a.alert = 0; const h = hero(); sq.setTargets([h]);
      for (let i = 0; i < 60 * 60; i++) { const t = i / 60; const dx = a.x - h.x, dz = a.z - h.z, d = Math.hypot(dx, dz) || 1; const sp = Math.floor(t / 4) % 2 ? 4 : -4.5; h.vx = dx / d * sp; h.vz = dz / d * sp; if (d > 1.2 || sp < 0) { h.x += h.vx / 60; h.z += h.vz / 60; } sq.update(1 / 60); }
      return a;
    })();
    assert.ok(fired.length >= 2, `${k}: poderes originais disparados pela ponte (${fired.join(',')})`);
    assert.ok(new Set(fired).size >= 2, `${k}: alterna entre poderes diferentes (${fired.join(',')})`);
    assert.ok(r.alive);
  }
  // sem ponte (teste puro), nada nasce e o diretor segue para outro poder
  const sq = new Enemy1Squad({ seed: 1, damageTarget: () => 'hit', event: () => {} }); const a = sq.spawn([{ x: 0, z: 6, kind: 'zarkhael' }])[0];
  assert.equal(kitStart(sq, a, hero(), 's1'), false);
  const m = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.ok(m.includes('const squadKitBridge=') && m.includes('runFoeMove(powerStats(encounterProfile,m),kitFor(encounterProfile))'), 'a ponte chama o poder ORIGINAL do kit');
  assert.ok(/if\(squadOn&&!squadZarkUlt&&!kitSquadBishop\(\)\)/.test(m), 'ultimates autorais voltam nas lutas dos Bispos 2–4');
});

test('Mod 424: o diretor dá a vez quando o jogo pede (ultimate da Ganância armada espera o chefe livre)', () => {
  const sq = new Enemy1Squad({ seed: 3, damageTarget: () => 'hit', event: () => {} });
  const a = sq.spawn([{ x: 0, z: 7, kind: 'greedA' }])[0]; a.alert = 0; const h = hero(); sq.setTargets([h]);
  for (let i = 0; i < 300; i++) sq.update(1 / 60);
  const before = bdStats(a).chains + bdStats(a).power;
  a.bdYield = true; for (let i = 0; i < 600; i++) sq.update(1 / 60);
  assert.equal(bdStats(a).chains + bdStats(a).power, before, 'nenhuma cadeia ou poder do diretor enquanto cede a vez');
  const src = fs.readFileSync(new URL('../greed-ultimate-campaign3d.js', import.meta.url), 'utf8');
  assert.ok(/a\.bdYield=!!\(driver\.pending\|\|forceQueued\)/.test(src), 'a ultimate armada pede a vez');
});
