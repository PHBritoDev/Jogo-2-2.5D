// Mod 395 — VHAZRAEL: salto giratório que persegue e trava, Fúria abaixo de 50 %, Lâmina do Crepúsculo curta e falas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import { VZ, VZ_LEAP, THRONE, VZ_PHASES } from '../vhazrael3d.js';
import { createTauntDirector, VHAZRAEL_TAUNTS } from '../boss-taunts3d.js';
import '../enemy2-squad3d.js'; import '../enemy3-squad3d.js'; import '../enemy4-squad3d.js';

const hero = (o = {}) => ({ id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, iframes: false, air: 0, ...o });
function world(seed = 3) { const log = [], hits = []; const sq = new Enemy1Squad({ seed, blocked: () => false, damageTarget: (id, dmg, o) => { hits.push({ id, dmg, o }); return 'hit'; }, event: (type, d) => log.push({ type, ...d }) }); return { sq, log, hits }; }
const boss = (sq, z = 8) => { const a = sq.spawn([{ x: 0, z, yaw: Math.PI, kind: 'vhazrael' }])[0]; a.alert = 0; return a; };

function leapRun(seed, heroMove) {
  const { sq, log, hits } = world(seed), a = boss(sq, 8), h = hero(); sq.setTargets([h]);
  sq.update(1 / 120); a.act = null; a.cds.leap = 0; sq.startLeap(a, h);
  let maxFlip = 0, maxY = 0, lockAt = null;
  for (let i = 0; i < 360 && a.act && a.act.type === 'leap'; i++) {
    heroMove(h, i / 120, a.act); sq.update(1 / 120); maxFlip = Math.max(maxFlip, a.flip || 0); maxY = Math.max(maxY, a.airY || 0);
    if (a.act?.locked && lockAt == null) lockAt = { x: a.act.mark.x, z: a.act.mark.z };
  }
  return { log, hits: hits.filter(x => x.id === 'hero' && x.o?.kind === 'melee'), maxFlip, maxY, lockAt, a };
}

test('salto giratório: gira uma volta inteira, sobe alto e o ponto de queda segue quem só caminha', () => {
  let hit = 0, tracked = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const r = leapRun(seed, (h, t) => { h.vx = 4.5; h.x += 4.5 / 120; }); // anda de lado a 4,5 m/s
    assert.ok(r.maxFlip > 6, `giro ${r.maxFlip}`); assert.ok(r.maxY > 6, `altura ${r.maxY}`);
    if (r.log.some(e => e.type === 'vzMarkMove')) tracked++;
    if (r.hits.length) hit++;
  }
  assert.equal(tracked, 20, 'o selo acompanha o herói durante a subida');
  assert.ok(hit >= 17, `caminhar não escapa (${hit}/20)`);
});

test('salto giratório: o dash (invulnerável) depois da trava escapa — o jogo é justo', () => {
  let hit = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const r = leapRun(seed, (h, t, act) => { if (act.locked) { h.iframes = true; h.x += 14 / 120; h.vx = 14; } });
    if (r.hits.length) hit++;
  }
  assert.equal(hit, 0);
});

test('Fúria abaixo de 50 %: evento, mais velocidade e mais dashes encadeados', () => {
  assert.equal(VZ_PHASES[1], .5);
  const { sq, log } = world(5), a = boss(sq, 6), h = hero(); sq.setTargets([h]);
  for (let i = 0; i < 30; i++) sq.update(1 / 60);
  const run0 = a.T.speed.run; a.hp = a.maxHp * .49;
  for (let i = 0; i < 10; i++) sq.update(1 / 60);
  assert.ok(log.some(e => e.type === 'vzFury'), 'evento da fúria'); assert.ok(a.vzFury);
  assert.ok(a.T.speed.run > run0 * 1.2, 'mais rápido'); assert.ok(a.T.dash.budget >= 5, 'mais dashes');
});

test('Lâmina do Crepúsculo: carga curta (o bispo não fica 9 s parado) e kit sem a ultimate de 18 s', () => {
  assert.ok(THRONE.charge - THRONE.raise >= 4.5 && THRONE.cut <= 6.2 && THRONE.cast <= 7.4 && THRONE.cast > THRONE.cut, `${THRONE.cut} / ${THRONE.cast}`); // MOD 402: segura ~4 s a mais (pedido do criador)
  assert.deepEqual(VZ.boss.kit, ['throne', 'thorns', 'bombard']);
  const vfx = fs.readFileSync(new URL('../vhazrael-vfx3d.js', import.meta.url), 'utf8');
  assert.match(vfx, /vhazrael-crepusculo3d\.js/);
  const cre = fs.readFileSync(new URL('../vhazrael-crepusculo3d.js', import.meta.url), 'utf8');
  assert.ok(!/puff\(|kind\s*=\s*1\b|, 1, (?:rot|0)\)/.test(cre.replace(/decals\.add\([^)]*\)/g, '')), 'sem partículas de fumaça');
});

test('falas: nunca repetem a última, respeitam o intervalo e a fúria fura a fila', () => {
  let r = 0; const d = createTauntDirector(VHAZRAEL_TAUNTS, { gap: 5, perKind: 10, rand: () => (r = (r + .37) % 1) });
  const a = d.pick('dodge'); assert.ok(a); assert.equal(d.pick('block'), null, 'intervalo global');
  d.tick(6); assert.ok(d.pick('block')); d.tick(11); const b = d.pick('dodge'); assert.notEqual(a, b);
  assert.ok(d.pick('fury', true), 'forçada');
  for (const k of Object.keys(VHAZRAEL_TAUNTS)) for (const t of VHAZRAEL_TAUNTS[k]) assert.ok(t.length <= 48, `fala curta: ${t}`);
});

test('integração: falas ligadas ao evento da fúria (sem a aura pesada); arena do Bispo 1 ampliada', () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.doesNotMatch(w, /createFuryAura\(THREE,b\.model/, 'Mod 400: a aura da fúria saiu (travava o celular)'); assert.match(w, /vzTalkUpdate\(frameDelta\)/);
  const dims = fs.readFileSync(new URL('../dimensions3d.js', import.meta.url), 'utf8');
  assert.match(dims, /center: \{ x: 400, z: 0 \}, radius: 52/);
  assert.equal(VZ_LEAP.strike.up > 1.5 && VZ_LEAP.strike.down >= 1, true, 'tolerância de altura do impacto');
});

test('Lâmina do Crepúsculo: a segunda explosão não deixa cogumelo cinza nem poeira (sem fumaça)', () => {
  const src = fs.readFileSync(new URL('../vhazrael-throne-sky3d.js', import.meta.url), 'utf8');
  assert.ok(!/glow\.add\([^;]*,\s*1\);/.test(src), 'nenhuma partícula de fumaça (kind 1)');
  assert.match(src, /smoothstep\(\.04\+erode,\.2\+erode/);
  assert.match(src, /u\.heat\.value = \.85 - \.5 \* cool;[^\n]*u\.erode\.value = \.62 \* cool/);
});

test('Lâmina do Crepúsculo × vídeo de referência: mira, domo, anéis e pilar com núcleo, ligados ao golpe real', async () => {
  const ref = fs.readFileSync(new URL('../vhazrael-ruptura-ref395.js', import.meta.url), 'utf8');
  for (const beat of ['reticle', 'dome', 'rings', 'pillar']) assert.match(ref, new RegExp(`stats\\.${beat}( = |\\+\\+)`), `camada ${beat}`);
  assert.match(ref, /normalMatrix \* normal/, 'normais corretas mesmo com o pilar esticado (núcleo branco visível)');
  assert.match(ref, /float nearK = mix\(\.5, 1\., smoothstep/, 'de perto o pilar não vira parede branca');
  assert.ok(!/puff|smoke|fumaça\s*=/.test(ref.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')), 'sem fumaça');
  const cre = fs.readFileSync(new URL('../vhazrael-crepusculo3d.js', import.meta.url), 'utf8');
  assert.match(cre, /createThroneReferenceVFX\(T, root\)/, 'asas abissais/núcleo da Mod 275 continuam no golpe');
  assert.match(cre, /createRupturaRef395\(T, \{ root, ground, boltRib \}\)/);
  assert.match(cre, /referenceStats\(\) \{ return reference \? \{ \.\.\.reference\.stats\(\), video: refVideo\.stats \}/);
  const vz = fs.readFileSync(new URL('../vhazrael3d.js', import.meta.url), 'utf8');
  assert.match(vz, /s\.phase === 'raise' \|\| s\.phase === 'charge'\)\) \{ s\.aimX = t\.x; s\.aimZ = t\.z; \}/, 'a mira segue o herói só na carga');
  const { throneReferenceCue } = await import('../vhazrael-reference-sakuga3d.js');
  const at = t => throneReferenceCue({ phase: 'impact', age: THRONE.cut + t, t, T: THRONE });
  assert.ok(at(.1).whiteCore > .9, 'clarão branco no contato');
  assert.equal(at(.8).whiteCore, 0, 'a coluna vermelha cede ao pilar branco-violeta');
  const qa = fs.readFileSync(new URL('../tools/visual-lab/vhazrael-reference-qa.cjs', import.meta.url), 'utf8');
  // Mod 414: os instantes do QA acompanham a linha do tempo real (Mod 402 alongou a carga em 4 s); antes o QA
  // fotografava o "impacto" ainda na carga e o workflow da espada ficava vermelho.
  const tOf = k => +qa.match(new RegExp(`\\{key:"${k}",t:([0-9.]+),`))[1];
  assert.ok(tOf('carga') > THRONE.raise && tOf('carga') < THRONE.charge, 'carga dentro da carga');
  assert.ok(tOf('corte') > THRONE.charge && tOf('corte') < THRONE.cut + .1, 'corte no corte');
  assert.ok(tOf('impacto') > THRONE.cut && tOf('impacto') < THRONE.cut + 1, 'impacto depois do corte');
});
