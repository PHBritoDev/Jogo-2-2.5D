/**
 * Mod 415 — O Santo do Pau Oco (BIBLIA.md, regras 6 e 7: nenhum morro sem objetivo, pedido pequeno e concreto).
 * Os morros entre a trilha da mina e a boca do esgoto estavam vazios. No Brasil colonial, mineiros escondiam ouro dentro
 * de santos de madeira ocos para fugir do "quinto" da Coroa. Aqui, um mineiro escondeu o ouro do mês dentro do santo do
 * oratório no morro leste; os Cobradores estão revirando o morro atrás dele. O ouro não paga dívida: é pão da semana.
 * Só cenário, posições e falas: o estado do pedido fica em sidequests3d.js (id 'santo').
 */
export const HILL_MINER = Object.freeze({ x: 50.6, z: -146.2, yaw: 2.2, giver: { shortName: 'MINEIRO', name: 'Mineiro da trilha' } });
export const ORATORY = Object.freeze({ x: 84, z: -146, yaw: -1.9 });
export const ORATORY_FOES = Object.freeze([[86.5, -142.5], [80.5, -149.5]]);
export const ORATORY_TRIGGER = 11;
export const ORATORY_KEY = 'seven-sins-3d-oratorio-limpo';

export const ORATORY_BARK = Object.freeze([
  { who: 'Cobrador', text: 'Ah, não. Você de novo? Some daqui que a gente tá trabalhando.' },
  { who: 'Cobrador', text: 'A gente sabe que tem ouro escondido nesse morro. Se você veio buscar, vai ter que passar por nós.' }
]);
export const ORATORY_PICKUP = 'É madeira, mas pesa feito pedra. O ouro tá aqui dentro mesmo.';

/** Mineiro aparece depois da cobrança na trilha (a cena do massacre acontece no passo 4, etapa 0). */
export function minerVisible(questStep, act1Sub) { return questStep > 4 || (questStep === 4 && act1Sub >= 1); }

export function loadOratoryCleared(storage) { try { return storage.getItem(ORATORY_KEY) === '1'; } catch (_) { return false; } }
export function saveOratoryCleared(storage) { try { storage.setItem(ORATORY_KEY, '1'); } catch (_) {} }

/**
 * Oratório de beira de caminho: base de pedra, poste, nicho de madeira com telhadinho e um santo de madeira pintado.
 * Retorna {group, saint, item:{item,group,glow}} — o item só aparece depois que os Cobradores caem.
 */
export function buildOratory(THREE, ctx) {
  const { scene, groundHeightAt, softDot } = ctx;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
  const g = new THREE.Group(); g.name = 'oratorio-do-morro';
  const y = groundHeightAt(ORATORY.x, ORATORY.z);
  g.position.set(ORATORY.x, y, ORATORY.z); g.rotation.y = ORATORY.yaw;
  const stone = std(0x6f6a60), wood = std(0x5a3d26), dark = std(0x3a2818), lime = std(0xd8d0bd);
  // base de pedras empilhadas
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, s = new THREE.Mesh(new THREE.DodecahedronGeometry(.26 + (i % 3) * .05, 0), stone);
    const px = Math.cos(a) * .42, pz = Math.sin(a) * .42, co = Math.cos(ORATORY.yaw), se = Math.sin(ORATORY.yaw);
    // Mod 461: cada pedra assenta na encosta (em altura fixa, as do lado de baixo ficavam no ar)
    s.position.set(px, groundHeightAt(ORATORY.x + px * co + pz * se, ORATORY.z - px * se + pz * co) - y + .06, pz); s.scale.set(1.1, .7, 1); s.rotation.y = a; g.add(s);
  }
  const post = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.75, .16), wood); post.position.y = .47; g.add(post);
  // nicho caiado com fundo escuro e telhadinho de duas águas
  const box = new THREE.Mesh(new THREE.BoxGeometry(.62, .7, .44), lime); box.position.y = 1.62; g.add(box);
  const hole = new THREE.Mesh(new THREE.BoxGeometry(.48, .54, .06), dark); hole.position.set(0, 1.6, .2); g.add(hole);
  for (const s of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(.46, .04, .58), wood);
    roof.position.set(s * .19, 2.06, 0); roof.rotation.z = -s * .55; g.add(roof);
  }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(.035, .22, .035), dark); cross.position.y = 2.32; g.add(cross);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.13, .035, .035), dark); arm.position.y = 2.36; g.add(arm);
  // o santo de madeira (manto azul gasto, rosto claro); fica no nicho até o herói pegar
  const saint = new THREE.Group(); saint.name = 'santo-do-pau-oco';
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, .34, 8), std(0x2f4d77));
  robe.position.y = .17; saint.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), std(0xd9b48f)); head.position.y = .39; saint.add(head);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.07, .008, 4, 16), std(0xb8902f, { metalness: .6, roughness: .4 }));
  halo.position.set(0, .42, -.03); saint.add(halo);
  saint.position.set(0, 1.33, .1); g.add(saint);
  scene.add(g);

  // item coletável: o próprio santo brilha quando o morro fica livre
  const itemGroup = new THREE.Group(); itemGroup.name = 'item-santo';
  const wp = new THREE.Vector3(); g.updateMatrixWorld(true); saint.getWorldPosition(wp);
  itemGroup.position.set(wp.x, y, wp.z);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot || null, color: 0xffd27a, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.position.y = wp.y - y + .2; glow.scale.set(.9, .9, 1); itemGroup.add(glow);
  itemGroup.visible = false; scene.add(itemGroup);
  return { group: g, saint, item: { item: 'santo', group: itemGroup, glow } };
}
