/**
 * MOD 394 — Ato IV mais fundo, sem mudar o roteiro (docs/roteiro/M5-ATO4.md):
 *  - CICLONE sobre a torre (Mod 468: `ciclone3d.js`): a torre é vista de longe
 *    e a luz da região escurece conforme o herói se aproxima (grade 'torre' em eldoria-nostalgic-light.js);
 *  - MEMORIAL na estrada da serra: pedras com velas de quem subiu antes (evento de descoberta único);
 *  - Mod 507: os pisos agora são provas (provas-torre.js); os ecos antigos saíram.
 * Tudo procedural e leve (materiais compartilhados, nenhuma textura baixada).
 */
import { TOWER } from './tower3d.js';

/** Memorial ao lado da estrada da serra, entre o reencontro e o mirante da torre (fora da linha de caminhada). */
export const MEMORIAL = Object.freeze({ x: -806.5, z: 847.9, r: 3.2, hintR: 18, // Mod 417: na Estrada do Tribunal, antes da praça da torre
  line: 'Pedras empilhadas, uma para cada pessoa que subiu a torre. Algumas têm um nome riscado, outras só um desenho de criança. As velas estão acesas: alguém ainda vem aqui.' });

/** Quanto do clima da torre pesa no ponto (0–1): longe = nada, ao pé da torre = tudo. */
export function towerProximity(x, z, near = 40, far = 260) {
  const d = Math.hypot(x - TOWER.base.x, z - TOWER.base.z);
  const t = Math.max(0, Math.min(1, (far - d) / (far - near)));
  return t * t * (3 - 2 * t);
}

/** Memorial de pedras com velas. Devolve { root, update(t, heroDist) }. */
export function createMemorial(THREE, heightAt) {
  const M = MEMORIAL, root = new THREE.Group(); root.name = 'memorial-torre'; root.position.set(M.x, heightAt(M.x, M.z), M.z);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  const fl = new THREE.LatheGeometry([[0, 0], [.02, .015], [.028, .045], [.018, .09], [0, .15]].map(([x, y]) => new THREE.Vector2(x, y)), 7), flames = [];
  // Mod 538: montes de pedra, laje com nomes, velas e flores vêm de TorreFora.glb (tools/blender/m538_torre.py); aqui ficam as chamas.
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 1.05 + (i % 2) * .4, f = new THREE.Mesh(fl, flameMat); f.position.set(Math.cos(a) * r, .2 + .06 * (i % 3), Math.sin(a) * r); root.add(f); flames.push(f); }
  const light = new THREE.PointLight(0xffb060, 0, 9, 2); light.position.y = .8; root.add(light);
  function update(t, d) {
    root.visible = d < 200; if (!root.visible) return;
    flames.forEach((f, i) => { const s = .85 + .25 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.3 + i); f.scale.set(1, s, 1); });
    light.intensity = d < 45 ? 1.5 + .4 * Math.sin(t * 7.3) * Math.sin(t * 2.1) : 0;
  }
  return { root, update };
}
