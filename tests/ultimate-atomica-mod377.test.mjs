// Mod 377 — ultimate do protagonista (Juízo / "I Am Atomic" como intenção): asas presas às costas pela JUNÇÃO medida,
// buraco negro com orientação estável e impacto multicamada em escala (sem tela branca).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname, '/tmp/claude-0/tools/node_modules/three']) { if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ } }

test('asas: a junção das duas asas (medida na geometria) fica no ponto de ancoragem das costas — sem vão em qualquer abertura', { skip: !THREE && 'three ausente' }, async () => {
  const T = THREE, { createWhiteHoleVFX } = await import('../celestial-whitehole-vfx3d.js'), scene = new T.Scene(), fx = createWhiteHoleVFX(T, scene);
  // asa sintética com a mesma forma do arquivo real: base em y≈0, junção em y≈0,33, envergadura ±0,5
  const g = new T.BufferGeometry(), pts = []; for (let i = 0; i <= 40; i++) { const x = -.5 + i / 40; pts.push(x, .33 + Math.abs(x) * .2, .01, x, -.02 + Math.abs(x) * .1, .012, x, .58 - Math.abs(x) * .4, .014); }
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex([...Array(40 * 3).keys()].slice(0, 117)); const obj = new T.Group(); obj.add(new T.Mesh(g, new T.MeshStandardMaterial())); fx.setWings(obj);
  const J = fx.audit().junction; assert.ok(J && J[1] > .2 && J[1] < .4, 'junção medida no miolo, acima da base: ' + J);
  // origem do grupo de asas = junção: com qualquer escala de abertura, a junção não sai do ponto de ancoragem
  for (const s of [.28, .6, 1]) { obj.parent.scale.setScalar(4.3 * s); obj.parent.updateMatrixWorld(true); const j = new T.Vector3(...J).applyMatrix4(obj.matrixWorld); assert.ok(j.length() < 1e-6, 'vão de ' + j.length().toFixed(3) + ' m na abertura ' + s); }
});

test('buraco negro estável, impacto com volume e escala; ancoragem na superfície das costas', () => {
  const v = rd('celestial-whitehole-vfx3d.js'), m = rd('mundo-3d-prototype.js');
  assert.match(v, /disc\.rotation\.x=1\.25-\.22\*flight;/, 'sem oscilação senoidal do disco'); assert.doesNotMatch(v, /disc\.rotation\.x=1\.27-\.20\*Math\.sin/);
  assert.match(v, /const horizon=new T\.Mesh\(new T\.SphereGeometry\(\.78/, 'núcleo (horizonte) definido'); assert.match(v, /const photon=/); assert.match(v, /const lens=/, 'lente/curvatura');
  assert.match(v, /pole\.scale\.set\(3\.1\*bloom\*fade,22\*bloom/); assert.match(v, /dome\.scale\.set\(9\.5\*bloom,6\.5\*bloom,9\.5\*bloom\)/, 'cúpula volumétrica'); assert.match(v, /const r=\.12\+\(14\+j\*4\)\*easeOut\(k\)/, 'anéis de ruptura largos');
  assert.match(m, /const dep=\.11\*playerReferenceHeight\/1\.75;/, 'superfície das costas, não 16 cm fixos');
  assert.match(rd('celestial-whitehole3d.js'), /duration:17/, 'duração preservada (preparação, liberação, viagem, impacto, consequência)');
});
