// Mod 456 — Ganância: voo e pouso de pé (G6), estrela da boca mais rápida e supernova (G7), fim da transformação sem formas geométricas (G10).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { supernovaEm, SUPERNOVA, PALETAS, createSupernova } from '../supernova3d.js';
import * as G from '../greed-boss3d.js';

const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}

test('supernova: encolhe, clareia, abre freando e mantém o núcleo aceso até quase o fim', () => {
  const S = SUPERNOVA, antes = supernovaEm(S.implosao * .5), logo = supernovaEm(S.implosao + .02), meio = supernovaEm(1), fim = supernovaEm(S.dura);
  assert.equal(antes.densidade, 0); assert.ok(antes.brasa < 0, 'brasas ainda entram'); assert.ok(logo.clarao > 1, 'clarão'); assert.ok(meio.clarao < .05, 'clarão curto');
  let c = 0, passo = 9; for (let t = S.implosao; t < S.dura; t += .1) { const e = supernovaEm(t); assert.ok(e.casca >= c, 'a casca nunca volta'); if (t > S.implosao + .05) { assert.ok(e.casca - c <= passo + 1e-9, 'freia'); passo = e.casca - c; } c = e.casca; }
  assert.ok(supernovaEm(S.dura * .6).miolo > .6, 'explosão nunca fica sem núcleo'); assert.ok(fim.densidade < .01 && fim.miolo < .01, 'apaga sem corte');
  for (const p of Object.values(PALETAS)) { assert.equal(p.length, 4); const luz = c => c[0] + c[1] + c[2]; for (let i = 1; i < 4; i++) assert.ok(luz(p[i]) < luz(p[i - 1]), 'do miolo quente para a poeira fria'); }
});

test('supernova no jogo: reaproveita as vagas, desliga sozinha e limpa a cena', { skip: !THREE && 'three ausente' }, () => {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1.6, .1, 500), n = createSupernova(THREE, scene, { vagas: 3 }), antes = n.root.children.length;
  for (let i = 0; i < 7; i++) n.explode({ x: i, y: 2, z: 0, gy: 0, raio: 5 }); assert.equal(n.root.children.length, antes, 'não cria nada por explosão'); assert.equal(n.stats().ativas, 3);
  n.casulo.poe(0, 1, 0, 0, 4); n.casulo.nivel(.5, 1); n.estrela.poe(0, 5, 0, 2); n.estrela.cauda(0, 0, 20, 6); assert.deepEqual(n.stats(), { ativas: 3, casulo: true, estrela: true });
  for (let t = 0; t < SUPERNOVA.dura + .1; t += 1 / 30) n.update(1 / 30, cam, 720); assert.equal(n.stats().ativas, 0); n.clear(); assert.deepEqual(n.stats(), { ativas: 0, casulo: false, estrela: false });
  let luzes = 0; scene.traverse(o => { if (o.isLight) luzes++; }); assert.equal(luzes, 0, 'luz nova recompila todos os materiais'); n.dispose(); assert.equal(scene.children.length, 0);
});

test('nada de cilindro, cone, anel ou cristal nas explosões e no fim da transformação', () => {
  const nova = rd('supernova3d.js'), vfx = rd('greed-vfx3d.js'), rito = rd('greed-eye-rite3d.js');
  assert.doesNotMatch(nova, /new T\.(Cylinder|Cone|Torus|Ring|Icosa|Octa|Sphere)\w*Geometry/); assert.doesNotMatch(vfx, /ABY_F|SHELL_F|raysGlow|CORONA_F|TorusGeometry/);
  assert.doesNotMatch(rito, /PILLAR_|tongues|shards|ribbons|tori\b/); assert.match(rito, /nova\.casulo\.poe\(/); assert.match(rito, /nova\.explode\(/);
});

test('estrela da boca: mais rápida e ainda dá para desviar', () => {
  const A = G.GK.abyss; assert.ok(A.speed >= 40 && A.speed <= 50, 'velocidade ' + A.speed); assert.ok(A.charge >= 4, 'a carga continua avisando');
});

test('voo: inclinação não se acumula de um quadro para o outro e o pouso usa o clipe de pé', () => {
  const rt = rd('greed-runtime3d.js'), lg = rd('greed-boss3d.js');
  assert.doesNotMatch(rt, /model\.rotation\.x \+=/, 'somar a inclinação virava o corpo sozinho'); assert.match(rt, /b\.model\.rotation\.x = G\.tilt \+ p/);
  assert.match(lg, /\['GK_land', 'Weapon_Combo_1', 76, 102, 'shift'\]/); assert.match(lg, /act\.td == null && a\.airY <= \.12/, 'só agacha quando o pé toca o chão');
});

test('sóis: encostada na parede eles nascem na reta livre até o herói (antes eram anunciados e não vinham)', async () => {
  const { Enemy1Squad } = await import('../enemy1-squad3d.js'), eventos = [];
  const sq = new Enemy1Squad({ seed: 5, damageTarget: () => 'hit', event: (type, d) => { if (type === 'gkSuns' && d.phase === 'summon') eventos.push(d.suns.length); }, meleeTrace: () => false, blocked: () => false });
  /* só um corredor estreito entre ela e o herói está livre; para os lados e para baixo é pedra */
  sq.ceilingAt = () => 60; sq.hangSpot = () => ({ x: 0, y: 14, z: 12 }); let h = null;
  sq.segClear = (x0, y0, z0, x1, y1, z1) => { if (!h) return true; const b = sq.actors.find(a => a.alive); if (!b || !b.act || b.act.stage !== 'hang') return true; const dx = h.x - x0, dy = .9 - y0, dz = h.z - z0, L = dx * dx + dy * dy + dz * dz, k = ((x1 - x0) * dx + (y1 - y0) * dy + (z1 - z0) * dz) / L; return Math.hypot(x1 - x0 - dx * k, y1 - y0 - dy * k, z1 - z0 - dz * k) < .5; };
  const a = sq.spawn([{ x: 0, z: 7, yaw: Math.PI, kind: 'greedB', hp: 1000 }])[0]; a.alert = 0; h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, yaw: 0 }; sq.setTargets([h]);
  let ok = false; for (let i = 0; i < 900 && !ok; i++) { const b = sq.actors.find(x => x.alive); ok = G.gkForceTech(sq, b, h, 'sois'); sq.update(1 / 60); } assert.ok(ok);
  for (let i = 0; i < 1200 && !eventos.length; i++) sq.update(1 / 60); assert.equal(eventos[0], 4, 'os quatro sóis nascem');
});
