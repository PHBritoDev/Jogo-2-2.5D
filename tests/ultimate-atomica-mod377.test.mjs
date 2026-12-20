// Mod 377 — ultimate do protagonista (Juízo / "I Am Atomic" como intenção): asas presas às costas pela JUNÇÃO medida,
// buraco negro com orientação estável e impacto multicamada em escala (sem tela branca).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname, '/tmp/claude-0/tools/node_modules/three']) { if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ } }

test('Mod 457 — asas do herói: as da Ganância, com 16 ossos e sem lascas de chifre, presas às costas e abrindo dos dois lados', { skip: !THREE && 'three ausente' }, async () => {
  const b = fs.readFileSync(new URL('../AsasHeroi.glb', import.meta.url)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  assert.equal(j.skins[0].joints.length, 16); assert.ok(b.length < 2e6, 'arquivo leve'); assert.ok(j.accessors[j.meshes[0].primitives[0].indices].count / 3 > 15000, 'penas inteiras');
  const T = THREE, { createAsasJuizo } = await import('../asas-juizo3d.js'), grupo = new T.Group(), asas = createAsasJuizo(T, grupo), obj = new T.Group(), ossos = [];
  for (const [n, s] of [['R', 1], ['L', -1]]) { let pai = obj; for (const p of ['Root', 'Arm', 'Fore', 'Hand', 'FrontA', 'FrontB', 'BackA', 'BackB']) { const o = new T.Bone(); o.name = 'Wing' + n + '_' + p; if (p === 'Root') { o.position.x = s * .12; o.rotation.z = s * Math.PI; } else o.position.y = .25; (p === 'BackA' ? ossos.find(x => x.name === 'Wing' + n + '_Hand') : pai).add(o); pai = o; ossos.push(o); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 1, 0, 1, 0, 0], 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(new Array(12).fill(0), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
  const m = new T.SkinnedMesh(g, new T.MeshStandardMaterial()); obj.add(m); m.bind(new T.Skeleton(ossos)); asas.poe(obj); assert.ok(asas.pronta);
  const cena = new T.Scene(), costas = new T.Group(); costas.position.set(3, 5, 1); cena.add(costas, grupo); cena.updateMatrixWorld(true); const heroi = { pos: new T.Vector3(3, 5, .9), yaw: 0, scale: .56, back: costas };
  for (let i = 0; i < 200; i++) asas.update(heroi, { open: 1, t: 4 + i / 60, dt: 1 / 60 }); cena.updateMatrixWorld(true);
  assert.ok(grupo.getWorldPosition(new T.Vector3()).distanceTo(heroi.pos) < 1e-6, 'presa no ponto das costas');
  const ponta = n => ossos.find(o => o.name === 'Wing' + n + '_FrontB').getWorldPosition(new T.Vector3()).sub(heroi.pos), R = ponta('R'), L = ponta('L'); assert.ok(R.x > .5 && L.x < -.5, 'uma asa para cada lado'); assert.ok(Math.abs(R.x + L.x) < 1e-3 && Math.abs(R.y - L.y) < 1e-3, 'espelhadas');
  asas.esconde(); assert.equal(grupo.visible, false);
});

test('Mod 389 — Olho do Abismo: buraco negro acima do herói, olho elíptico, colapso e expansão; dano no raio real', () => {
  const v = rd('prota-blackhole-vfx3d.js'), m = rd('mundo-3d-prototype.js');
  assert.match(v, /export const BLACKHOLE = Object\.freeze\(\{ above: 6\.2, collapse: WHITE_HOLE\.compression, boom: 15, damageRadius: WHITE_HOLE\.radius \}\)/, 'visual colossal separado do dano');
  assert.match(v, /C\.set\(hero\.pos\.x, hero\.pos\.y \+ BLACKHOLE\.above/, 'nasce acima do herói (não cobre a silhueta)');
  assert.match(v, /disk\.scale\.set\(1\.25, \.46, 1\)/, 'disco elíptico (olho)'); assert.match(v, /const core = add\(new T\.Mesh\(new T\.SphereGeometry/, 'núcleo com volume');
  assert.match(v, /const photon = add/); assert.match(v, /since < BLACKHOLE\.collapse/, 'colapso antes da expansão'); assert.match(v, /nova\.explode\(/, 'a explosão é a supernova em volume'); assert.doesNotMatch(v, /shellReach|pillar|shock2/, 'sem cúpula, coluna nem anéis');
  assert.match(v, /\(1 \+ \.45 \* smooth\(voo\)\)/, 'cresce no arremesso'); assert.doesNotMatch(v, /1 - \.5 \* flight/);
  assert.match(m, /braco\(\.62/, 'mão esquerda aberta para a esquerda'); assert.match(m, /braco\(-\.72/, 'mão direita aberta para a direita');
  assert.match(m, /whiteVFX=createBlackHoleVFX\(THREE,scene,\{ground:terrainHeightAt\}\)/); assert.ok(!fs.existsSync(new URL('../celestial-whitehole-vfx3d.js', import.meta.url)), 'efeito antigo removido');
  assert.match(m, /const dep=\.11\*playerReferenceHeight\/1\.75;/, 'superfície das costas, não 16 cm fixos');
  assert.match(rd('celestial-whitehole3d.js'), /duration:17/, 'mesma linha do tempo, dano e bloqueio de controles');
});
