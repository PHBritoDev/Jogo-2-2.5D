// Mod 458 — Fênix (G14), Chuva de Estrelas (G15), Dragão do Julgamento (G17) e repouso calmo do Anjo-guia e da Mira (D5).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JudgmentDragon, DRAGON } from '../skill-judgment-dragon3d.js';
import { CelestialStarfall, STARFALL } from '../celestial-starfall3d.js';
import { createStarfallVFX, tamanhoEstrela } from '../celestial-starfall-vfx3d.js';
import { createDragonVFX } from '../skill-judgment-dragon-vfx3d.js';
import { createChamas, createFaixas, FOGOS } from '../chamas3d.js';
import { PALETAS } from '../supernova3d.js';
import { acalmaParado, comRepousoCalmo } from '../parado-calmo3d.js';

const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
const pula = { skip: !THREE && 'three ausente' };

test('paletas de fogo e de estrela vão do miolo claro para a borda escura', () => {
  const luz = c => c[0] + c[1] + c[2]; for (const p of [...Object.values(FOGOS), PALETAS.astro]) { assert.equal(p.length, 4); for (let i = 1; i < 4; i++) assert.ok(luz(p[i]) < luz(p[i - 1])); }
  for (let i = 1; i < STARFALL.count; i++) assert.ok(tamanhoEstrela(i) > tamanhoEstrela(i - 1), 'a chuva engrossa até o fim');
});

test('chamas e faixas: número fixo de vagas, sem objeto novo por quadro', pula, () => {
  const g = new THREE.Group(), c = createChamas(THREE, g, { max: 16 }), f = createFaixas(THREE, g, { faixas: 2, segs: 4 }), cam = new THREE.PerspectiveCamera(), n = g.children.length;
  for (let i = 0; i < 90; i++) { c.solta(i, 0, 0, { vida: .4 }); c.update(1 / 60); f.comeca(cam, i / 60); for (let k = 0; k < 5; k++) f.poe(new Float32Array([0, 0, 0, 0, 1, 0, 0, 2, 0]), 3, .3); f.termina(); }
  assert.equal(g.children.length, n); c.clear(); f.clear(); c.dispose(); f.dispose(); assert.equal(g.children.length, 0);
});

test('estrelas: o poder inteiro roda, não cria luz e limpa a cena', pula, () => {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1.6, .1, 500), v = createStarfallVFX(THREE, scene), s = new CelestialStarfall(), alvo = { id: 1, alive: true, x: 0, y: 0, z: 8, height: 2, radius: .6 }; cam.position.set(0, 3, -10);
  assert.ok(s.start({ x: 0, y: 1.7, z: 0 }, alvo)); let n = 0; scene.traverse(() => n++); let viu = false;
  for (let i = 0; i < 60 * 13; i++) { s.update(1 / 60, alvo); v.update(s, cam); viu ||= v.group.visible; } let m = 0, luz = 0; scene.traverse(o => { m++; if (o.isLight) luz++; });
  assert.ok(viu); assert.equal(m, n, 'nada é criado durante a chuva'); assert.equal(luz, 0); assert.equal(v.group.visible, false, 'apaga sozinha'); v.clear(); v.dispose(); assert.equal(scene.children.length, 0);
});

test('dragão: sobe à frente do herói, nunca volta para cima da câmera, e o efeito roda mesmo antes do modelo baixar', pula, () => {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1.6, .1, 500), golpes = [], d = new JudgmentDragon({ hit: (q, id, tipo) => golpes.push(tipo) }), v = createDragonVFX(THREE, scene), alvo = { id: 1, alive: true, x: 0, y: 0, z: 10, height: 2, radius: .6 };
  assert.ok(d.start({ x: 0, y: 0, z: 0 }, alvo)); let alto = 0, atras = 0;
  for (let i = 0; i < 60 * 15; i++) { d.update(1 / 60, alvo); v.update(d, cam, 1); if (d.active) { alto = Math.max(alto, d.head.y); atras = Math.min(atras, d.head.z); } }
  assert.deepEqual(golpes, ['ball', 'bite', 'blast']); assert.ok(alto < DRAGON.cruise + 6, 'cabe no quadro: ' + alto); assert.ok(atras > -3.5, 'não passa pela câmera: ' + atras); assert.equal(v.root.visible, false);
  let luz = 0; scene.traverse(o => { if (o.isLight) luz++; }); assert.equal(luz, 0); v.dispose(); assert.equal(scene.children.length, 0);
});

test('dragão e fênix usam os modelos do jogo, não formas geométricas', () => {
  const dr = rd('skill-judgment-dragon-vfx3d.js'), fe = rd('celestial-phoenix-vfx3d.js'), es = rd('celestial-starfall-vfx3d.js'), m = rd('mundo-3d-prototype.js');
  assert.match(dr, /vesteFogo\(T, rig\.mesh/); assert.match(dr, /dragonPose\(rig\.bones/); assert.match(m, /dragonVFX\.setDragao\(buildDragonRig\(THREE,g\.scene\)\)/);
  for (const [n, f] of [['dragão', dr], ['fênix', fe], ['estrelas', es]]) assert.doesNotMatch(f, /ConeGeometry|TorusGeometry|RingGeometry|PointLight/, n);
  /* o funil da fênix é a única malha de revolução: aberta, e o shader rasga a borda em labaredas */
  assert.equal((fe.match(/CylinderGeometry/g) || []).length, 1); assert.doesNotMatch(dr + es, /CylinderGeometry/); assert.match(fe, /setCorpo/);
  assert.match(es, /rasgo/); assert.doesNotMatch(es, /runa\(/);
});

test('repouso calmo: a cabeça para de ir de um ombro ao outro e os outros clipes não mudam', pula, () => {
  const T = THREE, e = g => new T.Quaternion().setFromEuler(new T.Euler(0, g * Math.PI / 180, 0)).toArray(), k = (nome, gs) => new T.AnimationClip(nome, gs.length - 1, [new T.QuaternionKeyframeTrack('Head.quaternion', gs.map((_, i) => i), gs.flatMap(e)), new T.VectorKeyframeTrack('Hips.position', [0, 1], [0, 1, 0, .4, 1, 0])]);
  const solto = k('Idle', [-5, 70, 100, -20, -140, -5]), calmo = acalmaParado(T, solto, .1), q0 = new T.Quaternion().fromArray(calmo.tracks[0].values, 0), q = new T.Quaternion(); let maior = 0;
  for (let i = 4; i < calmo.tracks[0].values.length; i += 4) maior = Math.max(maior, q0.angleTo(q.fromArray(calmo.tracks[0].values, i)) * 180 / Math.PI);
  assert.ok(maior < 16, 'vira no máximo ' + maior); assert.ok(maior > 1, 'ainda respira'); assert.ok(Math.abs(calmo.tracks[1].values[3] - .04) < 1e-6);
  assert.ok(Math.abs(solto.tracks[1].values[3] - .4) < 1e-6, 'o clipe original fica intacto'); const anda = k('Walking', [0, 90]); assert.equal(comRepousoCalmo(T, [solto, anda], .1)[1], anda);
  const m = rd('mundo-3d-prototype.js'); assert.match(m, /comRepousoCalmo\(THREE,guideModel/); assert.match(m, /canonicalName==='rival'\|\|canonicalName==='sandra'\?comRepousoCalmo/);
});
