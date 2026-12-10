/**
 * Mod 413 — Posto dos Cobradores no Mirante do Planalto (BIBLIA.md, regra 6: nenhuma área sem objetivo).
 * Do alto se vê a vila inteira. Os Cobradores contam daqui as chaminés acesas: chaminé acesa é pão assando, e pão
 * assando é dívida. Achado único (luneta + tábua de riscos), com uma fala do herói e moedas.
 */
export const LOOKOUT_KEY = 'seven-sins-3d-mirante-posto';
export const LOOKOUT = Object.freeze({ x: 31.2, z: -126.2, yaw: -1.9, radius: 2.1, coins: 5 });
export const LOOKOUT_LINES = Object.freeze([
  'Uma luneta apontada para a vila. E uma tábua cheia de riscos de giz, cada fileira com o nome de uma casa.',
  'Eles contam daqui as chaminés acesas. Chaminé acesa é pão assando. Pão assando é dívida.',
  'É por isso que ninguém acende o forno na noite de cobrança.'
]);

export function loadLookout(storage) { try { return storage?.getItem(LOOKOUT_KEY) === '1'; } catch (_) { return false; } }
export function saveLookout(storage) { try { storage?.setItem(LOOKOUT_KEY, '1'); return true; } catch (_) { return false; } }
export function lookoutActive(questStep) { return questStep >= 1 && questStep <= 8; }
export function nearLookout(x, z) { return Math.hypot(x - LOOKOUT.x, z - LOOKOUT.z) < LOOKOUT.radius; }

/** Luneta num tripé, tábua de riscos de giz e um banquinho. Poucas malhas, materiais simples. */
export function buildLookout(THREE, { scene, groundHeightAt, softDot }) {
  const g = new THREE.Group(); g.name = 'posto-cobradores-mirante';
  const y = groundHeightAt(LOOKOUT.x, LOOKOUT.z); g.position.set(LOOKOUT.x, y, LOOKOUT.z); g.rotation.y = LOOKOUT.yaw;
  const wood = new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: .9 }), brass = new THREE.MeshStandardMaterial({ color: 0xb08a3e, metalness: .7, roughness: .35 });
  const board = new THREE.MeshStandardMaterial({ color: 0x2b2722, roughness: 1 }), chalk = new THREE.MeshBasicMaterial({ color: 0xe8e2d0 });
  for (let i = 0; i < 3; i++) { // tripé
    const a = i / 3 * Math.PI * 2, leg = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, 1.35, 5), wood);
    leg.position.set(Math.cos(a) * .22, .64, Math.sin(a) * .22); leg.rotation.set(Math.sin(a) * .2, 0, -Math.cos(a) * .2); g.add(leg);
  }
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, .75, 10), brass); scope.rotation.set(Math.PI / 2 - .12, 0, 0); scope.position.set(0, 1.32, .12); g.add(scope);
  const tally = new THREE.Mesh(new THREE.BoxGeometry(.9, .62, .05), board); tally.position.set(-.95, .78, -.2); tally.rotation.y = .35; g.add(tally);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .9, 5), wood); post.position.set(-.95, .38, -.23); g.add(post);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 4 + (row % 2) * 2; k++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.018, .09), chalk);
    m.position.set(-.3 + k * .07, .2 - row * .13, .03); m.rotation.z = k === 4 ? 1.1 : .08; tally.add(m);
  }
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .42, 8), wood); stool.position.set(.55, .21, -.45); g.add(stool);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xffd77a, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.scale.set(1.1, 1.1, 1); glow.position.set(0, 1.35, 0); glow.visible = !!softDot; g.add(glow);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  scene.add(g);
  return { group: g, glow, update(t, found) { glow.visible = !found && !!glow.material.map; if (!found) glow.material.opacity = .45 + Math.sin(t * 3) * .2; } };
}
