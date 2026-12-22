// Mod 459 — poderes dos Bispos 1 e 2 (G1, G2) e onda do giro do Bispo 3 (nota do G3), redesenhados com poder-abissal3d.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createPoderAbissal, COMETA } from '../poder-abissal3d.js';
import { createRuptureVFX, quedaDaLuz, laminaDeLuz } from '../vhazrael-crepusculo3d.js';
import { createEclipseSword, createEclipseVFX } from '../vorgazhek-eclipse-sword3d.js';
import { createCosmicUlt, createCosmicUltVFX, COSMIC_ULT } from '../vorgazhek-ultimate3d.js';
import { createZarkhaelCircularSword, createZarkhaelCircularSwordVFX, ZS } from '../zarkhael-circular-sword3d.js';
import { ORDEM, FOGOS } from '../chamas3d.js';

const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
const pula = { skip: !THREE && 'three ausente' };
const cena = () => { const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(); c.position.set(0, 3, 14); c.updateMatrixWorld(); return [s, c]; };
const finitos = raiz => raiz.traverse(o => { for (const k in o.geometry?.attributes || {}) { const a = o.geometry.attributes[k].array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) assert.fail(o.name + '.' + k + ' com número inválido'); } });

test('nenhum poder refeito volta a usar bola, tubo, anel ou cone como luz', () => {
  for (const [f, de] of [['vhazrael-crepusculo3d.js', 'export function createRuptureVFX'], ['vorgazhek-eclipse-sword3d.js', 'export function createEclipseVFX'], ['vorgazhek-ultimate3d.js', 'export function createCosmicUltVFX'], ['zarkhael-circular-sword3d.js', 'export function createZarkhaelCircularSwordVFX'], ['vorgazhek-tornado3d.js', 'export function createTornadoVFX'], ['vorgazhek-portal-swords3d.js', 'export function createPortalSwordsVFX']]) {
    const t = rd(f), i = t.indexOf(de); assert.ok(i > 0, f); const s = t.slice(i, f.startsWith('zark') ? t.indexOf('/** Preserva a malha') : undefined);
    assert.doesNotMatch(s, /TorusGeometry|SphereGeometry|IcosahedronGeometry|TubeGeometry|PointLight/, f); assert.match(s, /createPoderAbissal\(/, f);
  }
});

test('a paleta é lida pelo índice arredondado (labareda carmim não sai dourada)', () => {
  assert.match(rd('chamas3d.js'), /int\(vD\.w\+\.5\)\*4/); for (const c of ['carmim', 'vazio', 'ouro']) { assert.ok(ORDEM.includes(c)); assert.equal(FOGOS[c].length, 4); }
});

test('cometa: cabeça fina, corpo cheio e cauda que some', () => { assert.ok(COMETA(0) < .2); assert.ok(COMETA(.12) > .8); assert.equal(COMETA(1), 0); });

test('Bispo 1: a coluna sai de pé, abre para o lado e termina deitada na mira', () => {
  const a = quedaDaLuz(0, 0, 1), m = quedaDaLuz(.5, 0, 1), f = quedaDaLuz(1, 0, 1);
  assert.ok(a[1] > .99); assert.ok(Math.abs(m[0]) > .4, 'a queda é vista por quem está de frente'); assert.ok(f[2] > .99 && f[1] < .1 && Math.abs(f[0]) < .01);
  for (const v of [a, m, f]) assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-9); assert.ok(laminaDeLuz); assert.ok(createRuptureVFX);
});

test('peças: número fixo de desenhos e limpeza completa', pula, () => {
  const [s, c] = cena(), K = createPoderAbissal(THREE, s, { feixes: 2, cortes: 4, trincas: 1, novas: 1 }), n = s.children.length;
  for (let i = 0; i < 40; i++) { K.comeca(c, 1 / 60); for (let q = 0; q < 9; q++) { K.feixe(0, 0, 0, 0, 5, 0, 1, 1); K.cortes.poe((w, o) => { for (let k = 0; k < 6; k++) o[k] = w + k; }, { anel: q % 4 }); } K.estouro(0, 1, 0, 4, 3); K.faiscas(0, 1, 0, 4, 3); K.termina(); }
  assert.equal(s.children.length, n); assert.equal(K.cortes.n, 4); finitos(s); K.clear(); K.dispose(); assert.equal(s.children.length, 0);
});

test('Eclipse, ultimate e giro: do começo ao fim, sem número inválido e sem sobrar nada', pula, () => {
  const [s, c] = cena(), B = { x: 0, y: 0, z: 0, yaw: 0 }, H = { x: 0, y: 0, z: 9, alive: true }, dt = 1 / 30;
  const z = createZarkhaelCircularSwordVFX(THREE, s), zs = createZarkhaelCircularSword().start(B); let onda = 0;
  for (let i = 0; i < 400 && !zs.done; i++) { zs.step(dt, { ...H, z: 99, iframes: false }); z.update(zs, { boss: B, camera: c, ground: () => 0 }, dt); if (zs.st.phase === 'wave') onda = Math.max(onda, zs.st.radius); }
  assert.ok(zs.done); assert.ok(onda > ZS.range * .8); z.update(null, {}, dt); finitos(s); s.traverse(o => { if (o.name === 'Cortes' || o.name === 'Feixes') assert.equal(o.visible, false); }); z.dispose();
  const u = createCosmicUltVFX(THREE, s, {}), us = createCosmicUlt({ dmg: 1, ground: () => 0 }).start({ x: 0, z: 9 }, { x: 0, z: 0 }); let acabou = false;
  for (let i = 0; i < 900 && !acabou; i++) { us.step(dt, H); u.update(us, { camera: c, boss: B }, dt); if (us.st.phase === 'impact' && us.st.pt > COSMIC_ULT.whiteAt + COSMIC_ULT.whiteIn) s.traverse(o => { if (o.name === 'Feixes' || o.name === 'Claroes') assert.equal(o.visible, false, 'sob o branco não sobra explosão'); }); acabou = us.st.done; }
  assert.ok(acabou); u.update(us, { camera: c, boss: B }, dt); assert.equal(u.root.visible, false); finitos(s); u.dispose();
  const e = createEclipseVFX(THREE, s); assert.ok(createEclipseSword); e.clear(); e.dispose(); assert.equal(s.children.length, 0);
});

test('os poderes dos Bispos 2 e 3 são montados no aquecimento da dimensão, não no golpe', () => {
  const m = rd('mundo-3d-prototype.js'); assert.match(m, /const escondidos=preparaPoderesDoBispo\(\);warmScenePrograms\(false\)/); assert.match(m, /cosmicVfx\.prepara\(\)/);
});
