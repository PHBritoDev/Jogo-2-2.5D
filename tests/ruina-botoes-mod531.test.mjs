import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { criaDesabamento } from '../desaba3d.js';
const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null, pula = { skip: !THREE };
const le = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Mod 531: o prédio caído vira pedra grossa, com mais lasca do que pedra grande', pula, () => {
  const g = new THREE.Group(), luz = new THREE.MeshStandardMaterial({ emissive: 0xffffff, emissiveIntensity: 1 }); g.add(new THREE.Mesh(new THREE.BoxGeometry(10, 20, 10, 6, 10, 6), new THREE.MeshStandardMaterial()), new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), luz)); g.updateMatrixWorld(true);
  const D = criaDesabamento(THREE, g, { bloco: 3, chao: 0, morro: 3 }); assert.equal(D.pedras.length, 1, 'vidro aceso não vira pedra');
  const L = D.pedras[0].geometry.getAttribute('aLasca'); let finas = 0; for (let i = 0; i < L.count; i++) finas += L.getX(i); assert.equal(finas, L.count / 3 * 2);
  for (const m of [D.pedras[0].material, D.g.children[0].material]) { const s = { uniforms: {}, vertexShader: '#define STANDARD\n#include <uv_vertex>\n#include <color_vertex>\n#include <beginnormal_vertex>\n#include <begin_vertex>', fragmentShader: '#define STANDARD\n#include <clipping_planes_fragment>' }; m.onBeforeCompile(s); for (const c of [s.vertexShader, s.fragmentShader]) for (const l of c.split('\n')) assert.ok(l.indexOf('#') <= 0, 'diretiva precisa começar a linha: ' + l.slice(0, 60)); }
  D.solta();
});
test('Mod 531: botões do combate usam foto que existe', () => {
  const css = le('hud3d.css'); for (const [b, f] of Object.entries({ attack: 'golpe', shield: 'escudo', jump: 'pulo', dash: 'dash', run: 'correr', horse: 'cavalo' })) { assert.ok(css.includes('#actions #' + b + '{--foto:url("./assets/ui/botoes/' + f + '.webp")}')); assert.ok(fs.statSync(new URL('../assets/ui/botoes/' + f + '.webp', import.meta.url)).size < 20000); }
  assert.ok(css.includes('botoes/moeda.webp')); assert.match(le('mundo-3d-prototype.js'), /setProperty\("--foto","url\("\+JSON\.stringify\(fotoDaEspada\(equippedSword\)\)/);
});
