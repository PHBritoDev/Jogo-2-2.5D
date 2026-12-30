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
  const stone = new THREE.MeshStandardMaterial({ color: 0x7c7a80, roughness: .96, flatShading: true });
  const wax = new THREE.MeshStandardMaterial({ color: 0xeee2c8, roughness: .7 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  const rock = new THREE.DodecahedronGeometry(.42, 0), cand = new THREE.CylinderGeometry(.05, .06, .26, 6), fl = new THREE.ConeGeometry(.045, .14, 5);
  const flames = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = 1.6 + (i % 2) * .4;
    let hy = 0; for (let k = 0; k < 2 + (i % 3); k++) { const s = new THREE.Mesh(rock, stone); const sc = .9 - k * .22; s.scale.set(sc, sc * .75, sc); s.position.set(Math.cos(a) * rr, hy + .26 * sc, Math.sin(a) * rr); s.rotation.set(i, k * 2.1, i * .4); s.castShadow = true; root.add(s); hy += .56 * sc; }
    const c = new THREE.Mesh(cand, wax); c.position.set(Math.cos(a) * (rr - .55), .13, Math.sin(a) * (rr - .55)); root.add(c);
    const f = new THREE.Mesh(fl, flameMat); f.position.set(c.position.x, .33, c.position.z); root.add(f); flames.push(f); }
  const big = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.6, .3), stone); big.position.set(0, .8, 0); big.rotation.y = .3; big.castShadow = true; root.add(big);
  const light = new THREE.PointLight(0xffb060, 0, 9, 2); light.position.y = .8; root.add(light);
  function update(t, d) {
    root.visible = d < 200; if (!root.visible) return;
    flames.forEach((f, i) => { const s = .85 + .25 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.3 + i); f.scale.set(1, s, 1); });
    light.intensity = d < 45 ? 1.5 + .4 * Math.sin(t * 7.3) * Math.sin(t * 2.1) : 0;
  }
  return { root, update };
}
