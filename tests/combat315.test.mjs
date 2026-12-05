import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EnergyShield, SHIELD_SPECS, resolveHit } from '../combat-defense3d.js';
import { Mobility2, MOBILITY } from '../combat-mobility3d.js';
import { PROTA_DASH, PROTA_MOVES, protaMoveDef } from '../prota-combat3d.js';
import { makeEnergy, energyStep, energyTouches } from '../combat-energy3d.js';
import { SwordRites } from '../sword-rites3d.js';
import { Enemy1Squad, E1 } from '../enemy1-squad3d.js';
import { DEMON1_MOVES, DEMON1_LEAP, clawReaches } from '../demon1-combat3d.js';
import { createSlashVFX } from '../slash-vfx3d.js';
import { createShieldVFX } from '../shield-vfx3d.js';
import { createSwordRitesVFX } from '../sword-rites-vfx3d.js';
const src = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
// three.js real para os pools de VFX: o CI (combat315.yml) instala three@0.160.0 e aponta COMBAT_THREE_DIR
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* tenta o próximo */ }
}

test('Mod 315: dash com recarga ÚNICA de 0,50 s contada desde a ativação (herói e jogo real)', () => {
  assert.equal(MOBILITY.dashCooldown, .5); assert.equal(PROTA_DASH.cooldown, .5);
  const m = new Mobility2();
  assert.equal(m.dash(10), true); assert.equal(m.dash(10.25), false); assert.equal(m.dash(10.499), false);
  assert.equal(m.dash(10.5), true, 'libera exatamente 0,50 s depois da ativação');
  assert.ok(Math.abs(m.dashReadiness(10.75) - .5) < 1e-9 && Math.abs(m.dashLeft(10.75) - .25) < 1e-9, 'HUD lê o progresso');
  assert.match(src, /if\(kind==='dash'\)\{if\(!heroMob\.canDash\(combatClock\)/);
  assert.doesNotMatch(src, /PROTA_DASH\.cooldown\*1000/, 'nenhum caminho paralelo de recarga');
  assert.match(src, /bindInstantAction\('dash','dash'\)/);
});

test('Mod 315: dois saltos por sequência aérea, nunca um terceiro; o dash não gasta salto; reset só no pouso', () => {
  const m = new Mobility2();
  assert.equal(m.jump(true, 0), 1); assert.equal(m.dash(.1), true, 'dash entre os saltos');
  assert.equal(m.jump(false, .3), 2, 'segundo salto no ar'); assert.equal(m.dash(.65), true, 'dash depois do segundo');
  assert.equal(m.jump(false, .8), 0, 'sem terceiro salto'); assert.equal(m.jump(false, 1.5), 0);
  m.land(); assert.equal(m.jump(true, 2), 1, 'pouso real devolve os saltos');
  // borda/declive: caiu sem pular → só o aéreo depois da tolerância; dentro da tolerância ainda vale o do chão
  const e = new Mobility2(); e.leaveGround(5); assert.equal(e.jump(false, 5.05), 1); assert.equal(e.jump(false, 5.3), 2); assert.equal(e.jump(false, 5.4), 0);
  const f = new Mobility2(); f.leaveGround(5); assert.equal(f.jump(false, 5.5), 2, 'queda longa: resta só um salto'); assert.equal(f.jump(false, 5.6), 0);
  assert.match(src, /if\(grounded&&heroMob\.airborne\)heroMob\.land\(\);else if\(!grounded&&!heroMob\.airborne\)heroMob\.leaveGround\(combatClock\)/);
});

test('Mod 315: escudo dura no máximo 2,7 s e a recarga de 8 s começa quando ele SOME', () => {
  const s = new EnergyShield(SHIELD_SPECS.hero);
  assert.equal(s.activate(0), true); assert.equal(s.activate(1), false);
  s.update(2.69); assert.equal(s.state, 'active'); s.update(2.7); assert.equal(s.state, 'cooldown'); assert.equal(s.endedAt, 2.7);
  assert.equal(s.canActivate(10.69), false, 'recarga não começou na ativação'); assert.equal(s.canActivate(10.7), true);
  const b = new EnergyShield(SHIELD_SPECS.hero); b.activate(0); b.absorb({ dmg: 60, kind: 'melee' }, 1);
  assert.equal(b.state, 'cooldown'); assert.equal(b.endReason, 'broken'); assert.equal(b.canActivate(8.99), false); assert.equal(b.canActivate(9), true, 'quebra em 1 s → pronto em 9 s');
});

test('Mod 315: golpe extremo rompe na hora e passa o dano INTEGRAL; golpes normais drenam e são mitigados', () => {
  const s = new EnergyShield(SHIELD_SPECS.hero); s.activate(0);
  const n = s.absorb({ dmg: 20, kind: 'melee' }, .2); assert.equal(n.broke, false); assert.equal(n.passed, Math.round(20 * (1 - SHIELD_SPECS.hero.mitigation))); assert.ok(s.hp < SHIELD_SPECS.hero.durability && s.damage > 0);
  const x = s.absorb({ dmg: 80, kind: 'melee' }, .4); assert.equal(x.broke, true); assert.equal(x.passed, 80, 'dano integral'); assert.equal(s.active, false);
  let hp = 100; const body = { invulnerable: () => false, apply: d => { hp -= d; } };
  const t = new EnergyShield(SHIELD_SPECS.hero); t.activate(0); const r = resolveHit({ dmg: 90, kind: 'spiral' }, .1, { shield: t, body }); assert.equal(r.result, 'broke'); assert.equal(hp, 10);
  // i-frames têm prioridade: o escudo não é drenado por quem não acertaria; desativado não absorve nada (sem invulnerabilidade fantasma)
  const u = new EnergyShield(SHIELD_SPECS.hero); u.activate(0); resolveHit({ dmg: 30 }, .1, { shield: u, body: { invulnerable: () => true, apply() {} } }); assert.equal(u.hp, SHIELD_SPECS.hero.durability);
  const v = new EnergyShield(SHIELD_SPECS.hero); assert.equal(v.absorb({ dmg: 30 }, 0).passed, 30);
  assert.match(src, /if\(heroShield\.active\)\{const sh=heroShieldAbsorb\(raw,info\);/);
});

test('Mod 315: magia em área drena por tiques deduplicados — o mesmo total a 30 e a 144 FPS', () => {
  const run = fps => { const s = new EnergyShield(SHIELD_SPECS.hero); s.activate(0); let passed = 0; for (let t = 0; t < 2.6; t += 1 / fps) passed += s.absorb({ dmg: 6, kind: 'area', source: 'juizo-1' }, t).passed; return { hp: s.hp, passed, state: s.state }; };
  const a = run(30), b = run(144); assert.equal(a.hp, b.hp); assert.equal(a.passed, b.passed);
  assert.ok(a.hp > 0, 'tiques limitados não quebram o escudo em um quadro');
  const s = new EnergyShield(SHIELD_SPECS.hero); s.activate(0); s.absorb({ dmg: 6, kind: 'area', source: 'A' }, 0); const k = s.absorb({ dmg: 6, kind: 'area', source: 'B' }, .01); assert.equal(k.ignored, false, 'fontes diferentes contam separado');
});

test('Mod 315 + P4: só lâmina e rastro colado acertam, uma vez por golpe; a onda (sistema dos poderes) segue testada à parte', () => {
  const target = { id: 'e1', x: 0, y: .9, z: 4.2, radius: .45, height: 1.8, alive: true };
  // briefing combate/câmera (P4): o golpe básico não solta mais onda — só a lâmina e o rastro colado dão dano
  const def = protaMoveDef('ground', 0); assert.ok(def.energy === null && def.hit === 'physical', 'Fenda diagonal sem onda projetada');
  for (const [blade, want] of [[{ base: { x: 0, y: 1.1, z: 3.5 }, tip: { x: 0, y: 1.2, z: 4.4 } }, 1], [{ base: { x: 0, y: 1.1, z: .4 }, tip: { x: 0, y: 1.2, z: 1.1 } }, 0]]) {
    const hits = [];
    const r = new SwordRites({ choreography: true, moveset: (s, m, st) => protaMoveDef(m, st), drive: () => {}, pose: () => blade, hit: (d, id, k) => hits.push([id, k]), blocked: () => false });
    r.attack('prota', { damage: 20, yaw: 0, target, mode: 'ground' });
    for (let i = 0; i < 120; i++) r.update(1 / 60, { valid: true, grounded: true, from: { x: 0, y: 0, z: 0 }, target, sword: 'prota' });
    assert.equal(hits.filter(h => h[0] === 'e1').length, want, 'um só dano por golpe; lâmina longe não acerta');
  }
  // alturas: a onda passa a 1,0 m; alvo voando a 4 m não é atingido; alvo no chão à frente sim; atrás nunca
  const e = makeEnergy({ kind: 'wave', roll: .2, radius: 1.2, speed: 20, range: 6, band: .7, life: .4 }, { x: 0, y: 1, z: 0 }, 0, 0);
  for (let i = 0; i < 12; i++) energyStep(e, 1 / 60, null);
  assert.equal(e.radius, 1.2, 'a onda guarda o próprio raio (largura do crescente = largura do dano)');
  assert.equal(energyTouches(e, { x: 0, y: .9, z: e.travel, radius: .45, height: 1.8 }), true);
  assert.equal(energyTouches(e, { x: 1.3, y: .9, z: e.travel, radius: .45, height: 1.8 }), true, 'pega quem está na ponta do crescente');
  assert.equal(energyTouches(e, { x: 2.4, y: .9, z: e.travel, radius: .45, height: 1.8 }), false, 'fora da largura do crescente');
  assert.equal(energyTouches(e, { x: 0, y: 4.2, z: e.travel, radius: .45, height: 1.8 }), false);
  assert.equal(energyTouches(e, { x: 0, y: .9, z: -e.travel, radius: .45, height: 1.8 }), false);
  assert.equal(energyTouches(e, { x: 0, y: .9, z: e.travel, radius: .45, height: 1.8 }, () => true), false, 'parede bloqueia');
  for (const m of [...PROTA_MOVES.ground, PROTA_MOVES.run, PROTA_MOVES.dash, PROTA_MOVES.air, PROTA_MOVES.plunge]) assert.ok(m.energy, m.name + ' tem onda');
});

test('Mod 315: VFX com pools fixos — sem crescer, sem vazar, limpos ao cancelar', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSlashVFX(THREE, scene), cam = new THREE.PerspectiveCamera();
  const count = () => { let n = 0; scene.traverse(() => n++); return n; }, before = count();
  for (let k = 0; k < 200; k++) { for (let i = 0; i < 30; i++) v.sample(k, { x: 0, y: 1, z: 0 }, { x: Math.sin(i * .1), y: 1.2, z: Math.cos(i * .1) }); v.impact({ x: 0, y: 1, z: 0 }, undefined, { power: 1 }); v.update(1 / 60, cam); }
  const st = v.stats(); assert.ok(st.slashes <= st.capacity.slashes && st.sparks <= st.capacity.sparks && st.stars <= st.capacity.stars);
  assert.equal(count(), before, 'nenhum objeto novo na cena durante o combate');
  v.clear(); const c = v.stats(); assert.equal(c.slashes + c.waves + c.sparks + c.stars, 0);
  const sh = createShieldVFX(THREE, scene), s = new EnergyShield(SHIELD_SPECS.demon1); s.activate(0); sh.sync('a', s, { x: 0, y: 0, z: 0 }, 1.85, .1, 'abismo', .1);
  assert.ok(sh.stats().tris < 6000 && sh.stats().visible === 1); sh.release('a'); assert.equal(sh.stats().pool, 0);
});

const wallAt = x => x > 3 && x < 3.6;
function squad(opts = {}) {
  const hits = []; const sq = new Enemy1Squad({ seed: opts.seed || 7, blocked: (x, z) => (opts.wall ? wallAt(x) : false) || Math.abs(x) > 40 || Math.abs(z) > 40, los: (ax, az, bx, bz) => !opts.wall || !((ax < 3.3) !== (bx < 3.3)), damageTarget: (id, d, i) => { hits.push({ id, d, i }); return 'hit'; }, event: opts.event || (() => {}) });
  sq.spawn(opts.spots || [{ x: 0, z: -6, kind: 'common' }]); return { sq, hits };
}
test('Mod 315: Demônio1 luta com garras (clipes reais), sem espada, alcança o alvo e não é invencível', () => {
  assert.ok(E1.demon1.native && !E1.common.native, 'só o Demônio1 ganha o repertório (as outras espécies herdam o tuning base)');
  for (const m of Object.values(DEMON1_MOVES)) assert.ok(['attack', 'attack2', 'combo', 'sweep'].includes(m.role), 'papel de clipe real do Demonio1.glb');
  const ev = [], { sq, hits } = squad({ event: (t, d) => ev.push([t, d && d.kind || d && d.move]) });
  const hero = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .45, height: 1.85, alive: true };
  sq.setTargets([hero]);
  for (let i = 0; i < 60 * 25; i++) { sq.update(1 / 60); }
  assert.ok(hits.some(h => h.i.kind === 'melee'), 'as garras acertam');
  assert.ok(ev.some(([t, k]) => t === 'windup' && DEMON1_MOVES[k]), 'golpes nativos de garra');
  const a = sq.actors[0]; for (let i = 0; i < 40 && a.alive; i++) sq.damageActor(a, 30, { x: hero.x, z: hero.z, kind: 'melee' }); assert.equal(a.alive, false, 'morre');
  assert.equal(clawReaches({ x: 0, z: 0, y: 0, yaw: 0 }, { x: 0, z: 2, y: 0, radius: .45 }, { arc: .3 }, 2.3), true);
  assert.equal(clawReaches({ x: 0, z: 0, y: 0, yaw: 0 }, { x: 0, z: -2, y: 0, radius: .45 }, { arc: .3 }, 2.3), false, 'não acerta atrás');
  assert.equal(clawReaches({ x: 0, z: 0, y: 0, yaw: 0 }, { x: 0, z: 2, y: 2.5, radius: .45 }, { arc: .3 }, 2.3), false, 'não acerta alvo no alto');
});
test('Mod 315: IA do Demônio1 — salto duplo + dash aéreo, escudo e dash sem spam, nunca atravessa parede', () => {
  const ev = [], { sq } = squad({ wall: true, spots: [{ x: 0, z: -6, kind: 'common' }, { x: -4, z: -5, kind: 'common' }], event: (t, d) => ev.push(t) });
  const hero = { id: 'hero', team: 'hero', x: 6, y: 0, z: 0, vx: 0, vz: 0, radius: .45, height: 1.85, alive: true, attacking: false, casting: false };
  sq.setTargets([hero]); let maxJ = 0, inWall = 0, t = 0;
  for (let i = 0; i < 60 * 60; i++) {
    t += 1 / 60; hero.x = 6 * Math.cos(t * .4); hero.z = 6 * Math.sin(t * .4); hero.attacking = (i % 150) < 20; hero.casting = (i % 400) > 380;
    sq.update(1 / 60); for (const a of sq.actors) { maxJ = Math.max(maxJ, a.jumps || 0); if (wallAt(a.x)) inWall++; }
  }
  const n = k => ev.filter(e => e === k).length;
  assert.equal(inWall, 0, 'nunca dentro da parede'); assert.ok(maxJ <= 2, 'no máximo 2 saltos');
  assert.ok(n('leap') >= 1 && n('jump') >= 2 && n('airDash') >= 1, 'salto predatório com 2º salto e dash aéreo aconteceu');
  assert.ok(n('leap') <= 60 / DEMON1_LEAP.cd * 2 + 2, 'salto com recarga');
  assert.ok(n('shield') >= 1 && n('shield') <= 2 * (60 / (2.7 + SHIELD_SPECS.demon1.cooldown) + 1), 'escudo sem spam');
  assert.ok(n('dodge') <= 2 * (60 / E1.demon1.dodge.cd + 6), 'dash/esquiva sem spam');
  for (const a of sq.actors) assert.equal(a.airY, 0, 'não flutua eternamente');
});
test('A2: projéteis inimigos varrem paredes finas antes de aplicar dano no alvo', () => {
  const hero = { id: 'hero', team: 'hero', x: 3.4, y: 1, z: 0, radius: .45, height: 1.8, alive: true };
  const bolt = () => ({
    id: 'thin-wall-bolt', type: 'spiral', phase: 'fly', t: 0, x: 2.95, y: 1, z: 0,
    dx: 1, dz: 0, speed: 16, r: .2, power: 14, traveled: 0, spin: 0,
    T: { steerT: 0, steer: 0, knock: .8, range: 20, burst: .8 }
  });
  const wallHits = [];
  const wallSquad = new Enemy1Squad({
    blocked: (x, z) => x > 3 && x < 3.01,
    damageTarget: (id, damage, info) => { wallHits.push({ id, damage, info }); return 'hit'; }
  });
  wallSquad.setTargets([hero]);
  const blockedBolt = bolt();
  wallSquad.stepBolt(blockedBolt, 1 / 120);
  assert.deepEqual(wallHits, [], 'um alvo atrás de uma parede de 1 cm não pode receber dano');
  assert.equal(blockedBolt.phase, 'burst');
  assert.equal(blockedBolt.why, 'wall');
  assert.ok(blockedBolt.x < 3 && blockedBolt.x > 2.9, 'o impacto visual fica no último ponto livre antes da parede');

  const beforeWallHits = [];
  const beforeWallSquad = new Enemy1Squad({
    blocked: (x, z) => x > 3 && x < 3.01,
    damageTarget: (id, damage, info) => { beforeWallHits.push({ id, damage, info }); return 'hit'; }
  });
  beforeWallSquad.setTargets([{ ...hero, x: 2.98 }]);
  const beforeWallBolt = bolt();
  beforeWallSquad.stepBolt(beforeWallBolt, 1 / 120);
  assert.equal(beforeWallHits.length, 1, 'o alvo antes da parede continua recebendo o impacto');

  const clearHits = [];
  const clearSquad = new Enemy1Squad({
    blocked: () => false,
    damageTarget: (id, damage, info) => { clearHits.push({ id, damage, info }); return 'hit'; }
  });
  clearSquad.setTargets([hero]);
  const clearBolt = bolt();
  clearSquad.stepBolt(clearBolt, 1 / 120);
  assert.equal(clearHits.length, 1, 'o caminho livre continua acertando normalmente');
  assert.equal(clearBolt.why, 'hit');
});

test('Mod 315: escudo do Demônio1 usa a mesma resolução (mitiga, rompe com golpe extremo)', () => {
  const { sq } = squad(); const a = sq.actors[0]; a.shield.activate(sq.time);
  const hp0 = a.hp, d = sq.damageActor(a, 10, { x: 0, z: 0, kind: 'melee' }); assert.ok(d < 10 && a.shield.active);
  const big = sq.damageActor(a, 60, { x: 0, z: 0, kind: 'melee' }); assert.ok(!a.shield.active && a.shield.endReason === 'broken'); assert.ok(hp0 - a.hp >= 60 + d - 1, 'dano integral ao romper');
});
test('Mod 315: integração real (HUD, teclado, mundo e esquadra)', () => {
  const html = fs.readFileSync(new URL('../mundo-3d-prototype.html', import.meta.url), 'utf8');
  assert.match(html, /<button id="shield" type="button" data-key="G"/);
  assert.match(src, /if\(e\.code==='KeyG'\)\{action\('shield'\);return;\}/);
  assert.match(src, /bindInstantAction\('shield','shield'\)/);
  assert.match(src, /slash:slashVFX,shields:shieldVFX,/);
  assert.match(src, /updateCombat314\(dt\);/);
  const rt = fs.readFileSync(new URL('../enemy1-squad-runtime3d.js', import.meta.url), 'utf8');
  assert.match(rt, /attachDemonClaws\(b\)/); assert.match(rt, /demonSlashes\(b, a\)/);
});
test('Mod 315: legado do Enemy1 fora do jogo em execução (sem asset morto, sem carga do sprite antigo na partida comum)', () => {
  assert.equal(fs.existsSync(new URL('../Enemy1.png', import.meta.url)), false, 'imagem antiga sem uso removida');
  assert.equal(fs.existsSync(new URL('../Enemy1-sprite.png', import.meta.url)), true, 'reserva continua existindo (sem inimigo invisível se o GLB falhar)');
  assert.doesNotMatch(src, /const enemyTexture=new THREE\.TextureLoader\(\)\.load\('\.\/Enemy1-sprite\.png'\)/, 'não baixa o sprite antigo no início');
  assert.match(src, /function ensureEnemySprite\(\)/); assert.match(src, /ensureEnemySprite\(\);enemyLoadState='idle';/);
  assert.doesNotMatch(src, /retargetEnemyMovementClipToPlayer/, 'retarget morto do Enemy1 → herói removido');
  assert.match(src, /new GLTFLoader\(\)\.load\(ENEMY1_MODEL_URL,/, 'Demonio1.glb continua sendo o modelo');
});


test('SwordRites VFX updates active shards and queues partial GPU matrix ranges', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  const root = scene.getObjectByName('SwordRites231'), shards = root.children.find(o => o.isInstancedMesh);
  assert.ok(shards, 'InstancedMesh de estilhaços existe na raiz do VFX');
  const ranges = () => shards.instanceMatrix.updateRanges.map(({ start, count }) => ({ start, count }));
  try {
    v.update(1 / 60, 'high', false);
    let st = v.stats();
    assert.equal(st.particleMatrixWrites, 0, 'idle frames do not rewrite inactive shard matrices');
    assert.equal(st.particleMatrixUploads, 0, 'idle frames do not mark the matrix attribute dirty');
    assert.equal(st.particleMatrixUploadBytes, 0);
    assert.deepEqual(ranges(), []);

    v.event('impact', { p: { x: 0, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    st = v.stats();
    assert.equal(st.particles, 15);
    assert.equal(st.particleMatrixWrites, 15, 'only the 15 live impact shards are updated');
    assert.equal(st.particleMatrixUploads, 1, 'one matrix update mark per active frame');
    assert.equal(st.particleMatrixUploadComponents, 240, '15 matrices × 16 float components');
    assert.equal(st.particleMatrixUploadBytes, 960, '15 matrices × 64 bytes');
    assert.deepEqual(ranges(), [{ start: 0, count: 240 }], 'only the first 15 instance matrices are queued');
    shards.instanceMatrix.clearUpdateRanges(); // simula o renderer consumindo o range no frame

    v.update(.6, 'high', false);
    st = v.stats();
    assert.equal(st.particles, 0, 'expired shards leave the active set');
    assert.equal(st.particleMatrixWrites, 30, 'expiration clears only the 15 slots that were active');
    assert.equal(st.particleMatrixUploads, 2, 'expiration publishes one clearing update');
    assert.equal(st.particleMatrixUploadComponents, 480);
    assert.equal(st.particleMatrixUploadBytes, 1920);
    assert.deepEqual(ranges(), [{ start: 0, count: 240 }], 'expiration uploads only the cleared slots');
    shards.instanceMatrix.clearUpdateRanges();

    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particleMatrixWrites, 30, 'idle after expiry stays quiet');
    assert.equal(v.stats().particleMatrixUploads, 2);

    v.event('impact', { p: { x: 1, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    st = v.stats();
    assert.equal(st.particles, 15);
    assert.deepEqual(ranges(), [{ start: 240, count: 240 }], 'the ring cursor updates only slots 15–29');
    shards.instanceMatrix.clearUpdateRanges();

    const beforeClearWrites = st.particleMatrixWrites, beforeClearUploads = st.particleMatrixUploads;
    const beforeClearBytes = st.particleMatrixUploadBytes;
    v.clear();
    st = v.stats();
    assert.equal(st.particles, 0);
    assert.equal(st.particleMatrixWrites - beforeClearWrites, 15, 'cancel clears only active shard slots');
    assert.equal(st.particleMatrixUploads - beforeClearUploads, 1, 'cancel publishes the cleared slots once');
    assert.equal(st.particleMatrixUploadBytes - beforeClearBytes, 960);
    assert.deepEqual(ranges(), [{ start: 240, count: 240 }]);
    shards.instanceMatrix.clearUpdateRanges();

    const afterClearWrites = st.particleMatrixWrites, afterClearUploads = st.particleMatrixUploads;
    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particleMatrixWrites, afterClearWrites);
    assert.equal(v.stats().particleMatrixUploads, afterClearUploads);
  } finally {
    v.dispose();
  }
});

test('SwordRites VFX retains pending matrix ranges until the renderer consumes them', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  const shards = scene.getObjectByName('SwordRites231').children.find(o => o.isInstancedMesh);
  try {
    v.event('impact', { p: { x: 0, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    v.event('impact', { p: { x: 1, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particles, 30);
    assert.deepEqual(shards.instanceMatrix.updateRanges.map(({ start, count }) => ({ start, count })), [{ start: 0, count: 480 }], 'pending and new ranges coalesce without dropping an earlier update');
  } finally {
    v.dispose();
  }
});


test('SwordRites VFX queues partial instance-color ranges and preserves pending color changes', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  const shards = scene.getObjectByName('SwordRites231').children.find(o => o.isInstancedMesh);
  const ranges = () => shards.instanceColor?.updateRanges.map(({ start, count }) => ({ start, count })) || [];
  try {
    assert.equal(shards.instanceColor, null, 'instance colors are allocated lazily');
    v.event('impact', { p: { x: 0, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    let st = v.stats();
    assert.ok(shards.instanceColor);
    assert.equal(st.particleColorUpdates, 1);
    assert.equal(st.particleColorUpdateComponents, 45, '15 colors × 3 components');
    assert.equal(st.particleColorUpdateBytes, 180, '15 RGB colors × 3 float32 components');
    assert.deepEqual(ranges(), [{ start: 0, count: 45 }]);

    v.event('impact', { p: { x: 1, y: 1, z: 0 }, sword: 'aurora' });
    v.update(1 / 60, 'high', false);
    st = v.stats();
    assert.equal(st.particles, 30);
    assert.equal(st.particleColorUpdates, 2);
    assert.equal(st.particleColorUpdateComponents, 135, 'the pending first range is retained and coalesced');
    assert.equal(st.particleColorUpdateBytes, 540);
    assert.deepEqual(ranges(), [{ start: 0, count: 90 }], 'pending and new color slots coalesce without losing the first burst');

    shards.instanceColor.clearUpdateRanges(); // simula o renderer consumindo os ranges
    v.event('impact', { p: { x: 2, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    st = v.stats();
    assert.equal(st.particleColorUpdates, 3);
    assert.equal(st.particleColorUpdateComponents, 180);
    assert.equal(st.particleColorUpdateBytes, 720);
    assert.deepEqual(ranges(), [{ start: 90, count: 45 }], 'the next burst updates only slots 30–44');
  } finally {
    v.dispose();
  }
});

test('SwordRites VFX falls back to a full matrix update when sparse ranges become too costly', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  const shards = scene.getObjectByName('SwordRites231').children.find(o => o.isInstancedMesh);
  try {
    for (let i = 0; i < 8; i++) v.event('impact', { p: { x: i, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    const st = v.stats();
    assert.equal(st.particles, 120);
    assert.equal(st.particleMatrixWrites, 120);
    assert.equal(st.particleMatrixUploadComponents, shards.instanceMatrix.array.length, 'dense activity chooses one full upload');
    assert.equal(st.particleMatrixUploadBytes, shards.instanceMatrix.array.byteLength);
    assert.deepEqual(shards.instanceMatrix.updateRanges, [{ start: 0, count: shards.instanceMatrix.array.length }], 'full update remains explicit until the renderer consumes it');
  } finally {
    v.dispose();
  }
});


test('SwordRites VFX keeps pending full uploads when later sparse writes happen before render', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  const shards = scene.getObjectByName('SwordRites231').children.find(o => o.isInstancedMesh);
  const fullRange = attribute => [{ start: 0, count: attribute.array.length }];
  const matrixRanges = () => shards.instanceMatrix.updateRanges.map(({ start, count }) => ({ start, count }));
  const colorRanges = () => shards.instanceColor?.updateRanges.map(({ start, count }) => ({ start, count })) || [];
  try {
    for (let i = 0; i < 8; i++) v.event('impact', { p: { x: i, y: 1, z: 0 }, sword: 'prota' });
    assert.deepEqual(colorRanges(), fullRange(shards.instanceColor), 'dense color writes leave an explicit full range pending');

    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particles, 120);
    assert.deepEqual(matrixRanges(), fullRange(shards.instanceMatrix), 'dense matrix writes leave an explicit full range pending');

    v.update(.6, 'high', false);
    assert.equal(v.stats().particles, 0, 'the dense burst expires before the renderer consumes its pending upload');
    assert.deepEqual(matrixRanges(), fullRange(shards.instanceMatrix), 'expiration cannot erase the pending full matrix upload');

    v.event('impact', { p: { x: 9, y: 1, z: 0 }, sword: 'aurora' });
    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particles, 15);
    assert.deepEqual(matrixRanges(), fullRange(shards.instanceMatrix), 'a later sparse matrix write cannot replace the pending full upload');
    assert.deepEqual(colorRanges(), fullRange(shards.instanceColor), 'a later sparse color write cannot replace the pending full upload');
  } finally {
    v.dispose();
  }
});

test('SwordRites VFX disposes the InstancedMesh GPU buffers on teardown', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const originalDispose = THREE.InstancedMesh.prototype.dispose;
  let disposeCalls = 0;
  THREE.InstancedMesh.prototype.dispose = function () {
    disposeCalls++;
    return originalDispose.call(this);
  };
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  try {
    v.event('impact', { p: { x: 0, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    v.dispose();
    assert.equal(disposeCalls, 1, 'teardown must dispatch InstancedMesh disposal exactly once');
    assert.equal(scene.children.length, 0, 'teardown removes the VFX root from its scene');
  } finally {
    if (disposeCalls === 0) v.dispose();
    THREE.InstancedMesh.prototype.dispose = originalDispose;
  }
});

test('SwordRites VFX reuses fixed scratch buffers in the particle hot path', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  const NativeSet = globalThis.Set, nativeMap = Array.prototype.map, nativeSort = Array.prototype.sort, nativeAssign = Object.assign;
  let st;
  try {
    globalThis.Set = class extends NativeSet {
      constructor(values) {
        if (values !== undefined) throw new Error('particle hot path must not allocate a transient Set');
        super();
      }
    };
    Array.prototype.map = function () { throw new Error('particle hot path must not allocate a mapped array'); };
    Array.prototype.sort = function () { throw new Error('particle hot path must not sort a transient array'); };
    Object.assign = function () { throw new Error('particle burst must not allocate a temporary state object'); };
    v.event('impact', { p: { x: 0, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
  } finally {
    globalThis.Set = NativeSet;
    Array.prototype.map = nativeMap;
    Array.prototype.sort = nativeSort;
    Object.assign = nativeAssign;
  }
  try {
    st = v.stats();
    assert.equal(st.particles, 15);
    assert.equal(st.particleMatrixWrites, 15);
    assert.equal(st.particleMatrixUploads, 1);
    assert.equal(st.particleColorUpdates, 1);
  } finally {
    v.dispose();
  }
});

test('SwordRites VFX keeps active slots unique across ring wrap and swap-removal', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSwordRitesVFX(THREE, scene);
  try {
    for (let i = 0; i < 13; i++) v.event('impact', { p: { x: i, y: 1, z: 0 }, sword: 'prota' });
    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particles, 192, 'ring overwrite keeps exactly one active entry per slot');
    assert.equal(v.stats().particleMatrixWrites, 192, 'all live slots update once despite three overwritten indices');

    v.update(.6, 'high', false);
    assert.equal(v.stats().particles, 0, 'swap-removal expires every active slot without skipping the swapped entry');
    assert.equal(v.stats().particleMatrixWrites, 384, 'each of the 192 slots is cleared exactly once');

    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particleMatrixWrites, 384, 'empty frames stay idle after dense expiration');
    v.event('impact', { p: { x: 14, y: 1, z: 0 }, sword: 'aurora' });
    v.update(1 / 60, 'high', false);
    assert.equal(v.stats().particles, 15, 'the fixed active list can be reused after a full drain');
    assert.equal(v.stats().particleMatrixWrites, 399);
  } finally {
    v.dispose();
  }
});


test('A2: production sword ribbons keep static UVs and upload only changed segments', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), v = createSlashVFX(THREE, scene, { segments: 40, slashes: 1, waves: 1, sparks: 8, stars: 1 });
  const ribbon = v.root.children.find(o => o.isMesh && o.geometry?.attributes?.aBirth);
  assert.ok(ribbon, 'a trilha de espada real existe no SlashVFX de produção');
  const position = ribbon.geometry.attributes.position, uv = ribbon.geometry.attributes.uv, birth = ribbon.geometry.attributes.aBirth;
  const ranges = attribute => attribute.updateRanges.map(({ start, count }) => ({ start, count }));
  const sample = x => v.sample('a2-production-ribbon', { x, y: 0, z: 0 }, { x, y: 1, z: 0 });
  try {
    const uvVersion = uv.version;
    assert.equal(uv.usage, THREE.StaticDrawUsage, 'UV é estático e não precisa de upload por amostra');
    assert.equal(uv.array[0], 0); assert.equal(uv.array[1], 0); assert.equal(uv.array[3], 1);
    assert.equal(uv.array[156], 1); assert.equal(uv.array[158], 1, 'último segmento mantém U=1');

    sample(0);
    assert.deepEqual(ranges(position), [{ start: 0, count: 6 }]);
    assert.deepEqual(ranges(birth), [{ start: 0, count: 2 }]);
    assert.equal(uv.version, uvVersion, 'UV não é marcado dirty durante a amostragem');
    const positionRange = position.updateRanges[0], birthRange = birth.updateRanges[0];
    assert.ok(positionRange && birthRange);
    assert.ok(Math.abs(ribbon.material.uniforms.uLength.value - 1 / 39) < 1e-8);
    assert.ok(Math.abs(ribbon.children[0].material.uniforms.uLength.value - 1 / 39) < 1e-8, 'a esteira escura acompanha a mesma extensão');

    sample(1);
    assert.deepEqual(ranges(position), [{ start: 0, count: 12 }], 'amostras adjacentes coalescem');
    assert.deepEqual(ranges(birth), [{ start: 0, count: 4 }]);
    assert.strictEqual(position.updateRanges[0], positionRange, 'o range de posição é reutilizado');
    assert.strictEqual(birth.updateRanges[0], birthRange, 'o range de nascimento é reutilizado');

    position.clearUpdateRanges(); birth.clearUpdateRanges();
    sample(2);
    assert.deepEqual(ranges(position), [{ start: 12, count: 6 }], 'após consumo do renderer só o segmento novo fica dirty');
    assert.deepEqual(ranges(birth), [{ start: 4, count: 2 }]);
    assert.strictEqual(position.updateRanges[0], positionRange);
    assert.strictEqual(birth.updateRanges[0], birthRange);

    position.clearUpdateRanges(); birth.clearUpdateRanges();
    position.addUpdateRange(6, 6); position.addUpdateRange(12, 6);
    birth.addUpdateRange(2, 2); birth.addUpdateRange(4, 2);
    sample(3);
    assert.deepEqual(ranges(position), [{ start: 6, count: 18 }], 'range pendente externo é preservado e coalescido');
    assert.deepEqual(ranges(birth), [{ start: 2, count: 6 }]);

    for (let i = 4; i < 40; i++) sample(i);
    assert.equal(ribbon.geometry.drawRange.count, 39 * 6);
    assert.ok(Math.abs(ribbon.material.uniforms.uLength.value - 1) < 1e-8, 'a trilha completa ocupa todo o U');

    position.clearUpdateRanges(); birth.clearUpdateRanges();
    sample(40);
    assert.deepEqual(ranges(position), [{ start: 0, count: position.array.length }], 'rollover desloca o buffer inteiro');
    assert.deepEqual(ranges(birth), [{ start: 0, count: birth.array.length }]);
    assert.strictEqual(position.updateRanges[0], positionRange);
    assert.strictEqual(birth.updateRanges[0], birthRange);
    const first = Array.from(position.array.slice(0, 6)), last = Array.from(position.array.slice(-6));
    assert.ok(Math.abs(first[0] - 1) < 1e-5 && Math.abs(first[1] - .06) < 1e-5);
    assert.ok(Math.abs(first[3] - 1) < 1e-5 && Math.abs(first[4] - 3.21) < 1e-5);
    assert.ok(Math.abs(last[0] - 40) < 1e-5 && Math.abs(last[1] - .06) < 1e-5);
    assert.ok(Math.abs(last[3] - 40) < 1e-5 && Math.abs(last[4] - 3.21) < 1e-5);
  } finally {
    v.clear(); scene.remove(v.root);
  }
});

test('A2: SlashVFX uploads only changed compact color slots and skips stable frames', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const v = createSlashVFX(THREE, scene, { segments: 4, slashes: 1, waves: 1, sparks: 8, stars: 1 });
  const sparkMesh = v.root.children.find(o => o.isMesh && o.geometry?.attributes?.aPos);
  assert.ok(sparkMesh, 'o pool instanciado de faíscas pertence ao SlashVFX de produção');
  const attrs = sparkMesh.geometry.attributes;
  const ranges = attribute => attribute.updateRanges.map(({ start, count }) => ({ start, count }));
  const originalRandom = Math.random;
  const randomValues = [0.5, 0.5, 0.1, 0.5, 0.5, 0.1, 0.5, 0.5, 0.9, 0.5, 0.5, 0.1];
  Math.random = () => randomValues.shift() ?? 0.5;
  try {
    v.spark({ x: 1, y: 2, z: 3 }, { x: 4, y: 5, z: 6 }, 'prota', .2, 1);
    v.spark({ x: 7, y: 8, z: 9 }, { x: 1, y: 2, z: 3 }, 'prota', 1, 1);
    v.spark({ x: 10, y: 11, z: 12 }, { x: 2, y: 3, z: 4 }, 'prota', 1, 1);
    const versions = Object.fromEntries(['aPos', 'aVel', 'aK', 'aCol'].map(name => [name, attrs[name].version]));
    const updateWithoutViews = dt => {
      const originalSubarray = Float32Array.prototype.subarray;
      try {
        Float32Array.prototype.subarray = function () { throw new Error('SlashVFX não deve criar views temporárias no hot path de faíscas'); };
        v.update(dt, camera, 'high');
      } finally {
        Float32Array.prototype.subarray = originalSubarray;
      }
    };
    updateWithoutViews(1 / 60);

    assert.equal(sparkMesh.geometry.instanceCount, 3, 'três faíscas ativas são compactadas no prefixo');
    assert.deepEqual(ranges(attrs.aPos), [{ start: 0, count: 9 }]);
    assert.deepEqual(ranges(attrs.aVel), [{ start: 0, count: 9 }]);
    assert.deepEqual(ranges(attrs.aK), [{ start: 0, count: 6 }]);
    assert.deepEqual(ranges(attrs.aCol), [{ start: 0, count: 9 }]);
    const rangeRefs = Object.fromEntries(['aPos', 'aVel', 'aK', 'aCol'].map(name => [name, attrs[name].updateRanges[0]]));
    for (const name of ['aPos', 'aVel', 'aK']) assert.equal(attrs[name].version, versions[name] + 1);
    assert.equal(attrs.aCol.version, versions.aCol + 1, 'a cor recebe upload inicial após o spawn');
    const firstColor = Array.from(attrs.aCol.array.slice(0, 3));
    const secondColor = Array.from(attrs.aCol.array.slice(3, 6));
    const thirdColor = Array.from(attrs.aCol.array.slice(6, 9));
    assert.notDeepEqual(firstColor, thirdColor, 'a cor movida pelo swap é diferente da cor que ocupava o slot');
    assert.notDeepEqual(secondColor, thirdColor, 'a segunda cor preservada é diferente da partícula movida');

    const dt = 1 / 60, pos = attrs.aPos.array, vel = attrs.aVel.array;
    for (const [offset, initial] of [[0, [1, 2, 3]], [3, [7, 8, 9]], [6, [10, 11, 12]]]) {
      for (let axis = 0; axis < 3; axis++) {
        assert.ok(Math.abs(pos[offset + axis] - (initial[axis] + vel[offset + axis] * dt)) < 1e-5,
          'a posição compactada acompanha a velocidade pós-gravidade/arrasto');
      }
    }
    assert.ok(Array.from(vel.slice(0, 9)).every(Number.isFinite), 'as velocidades compactadas continuam válidas');
    assert.ok(Array.from(attrs.aK.array.slice(0, 6)).every(Number.isFinite));
    assert.ok(Array.from(attrs.aCol.array.slice(0, 9)).every(Number.isFinite), 'as cores compactadas continuam válidas');

    updateWithoutViews(1 / 60);
    for (const name of ['aPos', 'aVel', 'aK']) {
      assert.strictEqual(attrs[name].updateRanges[0], rangeRefs[name], name + ' reutiliza o range antes do renderer consumir');
      assert.equal(attrs[name].version, versions[name] + 2);
    }
    assert.strictEqual(attrs.aCol.updateRanges[0], rangeRefs.aCol, 'a faixa de cor pendente é preservada sem novo upload');
    assert.equal(attrs.aCol.version, versions.aCol + 1, 'cor estática não é reenviada em frame sem mudança');

    for (const name of ['aPos', 'aVel', 'aK', 'aCol']) attrs[name].clearUpdateRanges();
    updateWithoutViews(1 / 60);
    for (const name of ['aPos', 'aVel', 'aK']) {
      assert.deepEqual(ranges(attrs[name]), [{ start: 0, count: name === 'aK' ? 6 : 9 }]);
      assert.strictEqual(attrs[name].updateRanges[0], rangeRefs[name], name + ' reutiliza o range após consumo pelo renderer');
      assert.equal(attrs[name].version, versions[name] + 3);
    }
    assert.deepEqual(ranges(attrs.aCol), [], 'cor não gera upload depois que o renderer consome a faixa inicial');
    assert.equal(attrs.aCol.version, versions.aCol + 1);

    updateWithoutViews(.5);
    assert.equal(sparkMesh.geometry.instanceCount, 2, 'expiração parcial mantém as duas faíscas restantes');
    assert.equal(attrs.aCol.version, versions.aCol + 2, 'swap-removal atualiza a ordem compactada de cores');
    assert.deepEqual(ranges(attrs.aCol), [{ start: 0, count: 3 }], 'swap-removal só envia o RGB do slot que recebeu a última partícula');
    assert.strictEqual(attrs.aCol.updateRanges[0], rangeRefs.aCol, 'a cor reutiliza o mesmo objeto de range');
    assert.deepEqual(Array.from(attrs.aCol.array.slice(0, 3)), thirdColor, 'a última faísca ocupa o slot removido');
    assert.deepEqual(Array.from(attrs.aCol.array.slice(3, 6)), secondColor, 'a segunda faísca preserva sua cor');

    v.spark({ x: 13, y: 14, z: 15 }, { x: 1, y: 2, z: 3 }, 'prota', 1, 1);
    updateWithoutViews(1 / 60);
    assert.equal(sparkMesh.geometry.instanceCount, 3, 'o pool aceita uma nova faísca após swap-removal');
    assert.equal(attrs.aCol.version, versions.aCol + 3, 'novo spawn publica as cores compactadas uma única vez');
    assert.deepEqual(ranges(attrs.aCol), [{ start: 0, count: 9 }]);

    v.update(10, camera, 'high');
    assert.equal(sparkMesh.geometry.instanceCount, 0, 'a expiração remove instâncias sem depender de limpar o buffer inteiro');
  } finally {
    Math.random = originalRandom;
    v.clear(); scene.remove(v.root);
  }
});

test('A2: SlashVFX updates only one RGB triple when the circular pool overwrites an active slot', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const v = createSlashVFX(THREE, scene, { segments: 4, slashes: 1, waves: 1, sparks: 3, stars: 1 });
  const sparkMesh = v.root.children.find(o => o.isMesh && o.geometry?.attributes?.aPos);
  assert.ok(sparkMesh);
  const attrs = sparkMesh.geometry.attributes;
  const ranges = attribute => attribute.updateRanges.map(({ start, count }) => ({ start, count }));
  const originalRandom = Math.random;
  const randomValues = [0.5, 0.5, 0.1, 0.5, 0.5, 0.9, 0.5, 0.5, 0.1, 0.5, 0.5, 0.9];
  Math.random = () => randomValues.shift() ?? 0.5;
  try {
    for (let i = 0; i < 3; i++) v.spark({ x: i, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    assert.equal(sparkMesh.geometry.instanceCount, 3);
    const first = Array.from(attrs.aCol.array.slice(0, 3));
    const second = Array.from(attrs.aCol.array.slice(3, 6));
    const third = Array.from(attrs.aCol.array.slice(6, 9));
    attrs.aCol.clearUpdateRanges();
    const colorVersion = attrs.aCol.version;

    v.spark({ x: 9, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    assert.equal(sparkMesh.geometry.instanceCount, 3, 'overwrite circular mantém uma entrada por slot');
    assert.equal(attrs.aCol.version, colorVersion + 1);
    assert.deepEqual(ranges(attrs.aCol), [{ start: 0, count: 3 }], 'só o slot ativo sobrescrito é enviado');
    assert.notDeepEqual(Array.from(attrs.aCol.array.slice(0, 3)), first, 'o slot sobrescrito recebe uma cor realmente diferente');
    assert.deepEqual(Array.from(attrs.aCol.array.slice(3, 6)), second, 'a cor do segundo slot não muda');
    assert.deepEqual(Array.from(attrs.aCol.array.slice(6, 9)), third, 'a cor do terceiro slot não muda');

    attrs.aCol.clearUpdateRanges();
    const stableVersion = attrs.aCol.version;
    v.update(1 / 60, camera, 'high');
    assert.equal(attrs.aCol.version, stableVersion, 'frame estável não publica cor');
    assert.deepEqual(ranges(attrs.aCol), []);
  } finally {
    Math.random = originalRandom;
    v.clear(); scene.remove(v.root);
  }
});

test('A2: SlashVFX merges unconsumed color ranges with the next changed slot', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const v = createSlashVFX(THREE, scene, { segments: 4, slashes: 1, waves: 1, sparks: 4, stars: 1 });
  const sparkMesh = v.root.children.find(o => o.isMesh && o.geometry?.attributes?.aPos);
  assert.ok(sparkMesh);
  const color = sparkMesh.geometry.attributes.aCol;
  const ranges = () => color.updateRanges.map(({ start, count }) => ({ start, count }));
  const originalRandom = Math.random;
  const randomValues = [0.5, 0.5, 0.1, 0.5, 0.5, 0.9, 0.5, 0.5, 0.1];
  Math.random = () => randomValues.shift() ?? 0.5;
  try {
    v.spark({ x: 0, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    const reusable = color.updateRanges[0];
    assert.deepEqual(ranges(), [{ start: 0, count: 3 }]);

    v.spark({ x: 1, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    assert.deepEqual(ranges(), [{ start: 0, count: 6 }], 'o range pendente anterior é unido ao novo RGB');
    assert.strictEqual(color.updateRanges[0], reusable, 'o mesmo objeto de range é reutilizado');

    color.clearUpdateRanges();
    v.spark({ x: 2, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    assert.deepEqual(ranges(), [{ start: 6, count: 3 }], 'após consumo, o próximo slot usa apenas seu próprio intervalo');
    assert.strictEqual(color.updateRanges[0], reusable, 'o range continua reutilizável após consumo');
  } finally {
    Math.random = originalRandom;
    v.clear(); scene.remove(v.root);
  }
});

test('A2: SlashVFX percorre slots vivos e mantém o pool correto após expiração e sobrescrita circular', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const source = fs.readFileSync(new URL('../slash-vfx3d.js', import.meta.url), 'utf8');
  assert.match(source, /for \(let active = 0; active < activeSparkCount;/, 'update percorre somente a lista densa de faíscas vivas');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const v = createSlashVFX(THREE, scene, { segments: 4, slashes: 1, waves: 1, sparks: 4, stars: 1 });
  try {
    v.spark({ x: 0, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', .01, 1);
    v.spark({ x: 1, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.spark({ x: 2, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(.02, camera, 'high');
    assert.equal(v.stats().sparks, 2, 'expiração remove um slot sem deixar buraco no prefixo renderizado');

    v.spark({ x: 3, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.spark({ x: 4, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.spark({ x: 5, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    assert.equal(v.stats().sparks, 4, 'sobrescrever um slot ainda vivo não duplica a entrada ativa');

    v.update(2, camera, 'high');
    assert.equal(v.stats().sparks, 0, 'todos os slots expirados saem da lista ativa');
    v.clear();
    v.spark({ x: 6, y: 1, z: 0 }, { x: 1, y: 2, z: 0 }, 'prota', 1, 1);
    v.update(1 / 60, camera, 'high');
    assert.equal(v.stats().sparks, 1, 'clear permite reutilizar o pool sem índices residuais');
  } finally {
    v.clear(); scene.remove(v.root);
  }
});

test('A2: SlashVFX calculates frame-constant spark drag once, regardless of active pool size', { skip: !THREE && !process.env.CI && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  assert.ok(THREE, 'CI precisa de three.js (COMBAT_THREE_DIR)');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const v = createSlashVFX(THREE, scene, { segments: 4, slashes: 1, waves: 1, sparks: 220, stars: 1 });
  const sparkMesh = v.root.children.find(o => o.isMesh && o.geometry?.attributes?.aPos);
  assert.ok(sparkMesh, 'o pool de 220 faíscas pertence ao SlashVFX de produção');
  const velocity = sparkMesh.geometry.attributes.aVel.array;
  const dt = 1 / 60, originalExp = Math.exp, expectedDrag = originalExp(-3.5 * dt);
  let expCalls = 0;
  try {
    for (let i = 0; i < 220; i++) {
      v.spark({ x: i, y: 1, z: 0 }, { x: 4, y: 5, z: 6 }, 'prota', 1, 1);
    }
    Math.exp = value => { expCalls++; return originalExp(value); };
    v.update(dt, camera, 'high');
    assert.equal(sparkMesh.geometry.instanceCount, 220, 'o teste mantém a capacidade padrão inteira ativa');
    assert.equal(expCalls, 1, 'o arrasto usa uma exponencial por frame, não uma por faísca');
    assert.ok(Math.abs(velocity[0] - 4 * expectedDrag) < 1e-6, 'velocidade X mantém o arrasto original');
    assert.ok(Math.abs(velocity[1] - (5 - 9 * dt)) < 1e-6, 'velocidade Y mantém a gravidade original');
    assert.ok(Math.abs(velocity[2] - 6 * expectedDrag) < 1e-6, 'velocidade Z mantém o arrasto original');
    assert.ok(Math.abs(velocity[(219 * 3)] - 4 * expectedDrag) < 1e-6, 'a última instância recebe a mesma integração física');

    v.update(dt, camera, 'high');
    assert.equal(expCalls, 2, 'cada frame ativo calcula o arrasto exatamente uma vez');
    v.clear();
    v.update(dt, camera, 'high');
    assert.equal(expCalls, 2, 'pool vazio não calcula arrasto desnecessariamente');
  } finally {
    Math.exp = originalExp;
    v.clear();
    scene.remove(v.root);
  }
});
