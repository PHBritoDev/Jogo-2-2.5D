/**
 * Mod 411 — Pedidos dos moradores de Eldória (BIBLIA.md, regras 6 e 7).
 * Cada pedido sai de uma pessoa da vila e leva o herói a um canto da mata que estava vazio:
 *  - Moradora com balde → Recanto do Remanso (água pura que segura a maldição do ouro);
 *  - Carregador → Reserva Oeste e Trilha das Samambaias (o trigo do Edrik, comida da Nyra);
 *  - Morador da praça → Círculo de Pedras (escrever o nome do Edrik, que virou ouro).
 * Só cenário e coleta: as regras de estado ficam em sidequests3d.js.
 */
export const REQUEST_GIVERS = Object.freeze({
  moradora: { shortName: 'MORADORA', name: 'Moradora com balde' },
  carregador: { shortName: 'CARREGADOR', name: 'Carregador' },
  morador: { shortName: 'MORADOR', name: 'Morador da praça' }
});

export const REMANSO_SPRING = Object.freeze({ x: 7.4, z: -122.6 });
export const EDRIK_SACKS = Object.freeze({ x: -64.5, z: -104.5 });
export const GRAIN_SPOTS = Object.freeze([[-60, -106.5], [-50.5, -108.5], [-41, -102.5], [-29, -104]]);
export const NAME_STONE = Object.freeze({ x: -64, z: -143, yaw: .4 }); // laje do meio do Círculo (eldoria-forest-places3d.js)

/** Mod 446 — as flores da Mara não são só um pedido de chá: cada uma tem um laço com o nome de uma criança levada. */
export const FLOWER_NOTES = Object.freeze([
  'Tem um laço de pano amarrado no caule. Alguém plantou essa flor aqui de propósito.',
  'Essa também tem um laço. E um nome bordado, bem pequeno: Caio.',
  'Rosa. É nome de criança. Os laços são todos nomes de criança.',
  'Nyra. Essa é nova. Acabaram de amarrar.'
]);
/** Fala do herói ao pegar cada item (o nome aparece na pedra do Círculo). */
export function requestPickupLine(item, heroName, progress = 0, passo = 0) {
  if (item === 'flor') return FLOWER_NOTES[progress - 1] || null;
  if (item === 'agua') return 'Água limpa, sem nenhum brilho de ouro. É esta.';
  if (item === 'nome' && passo >= 8) return 'Pronto. O meu nome fica do lado do nome do Edrik.';
  if (item === 'nome') return 'Pronto: EDRIK. Eu volto pra apagar esse nome.';
  return null;
}

function glowSprite(THREE, map, color, size) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.set(size, size, 1); return s;
}

/**
 * Monta os itens e os cenários fixos. Retorna {items:[{item,group,glow}], sacks, carved, update(t)}.
 * ctx: {scene, groundHeightAt(x,z), softDot, freeSpot(x,z) → [x,z]}
 */
export function buildVillageRequests(THREE, ctx) {
  const { scene, groundHeightAt, softDot } = ctx, free = ctx.freeSpot || ((x, z) => [x, z]);
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
  const items = [];

  // Remanso: um olho-d'água entre pedras, a única água da região sem dono.
  {
    const [x, z] = free(REMANSO_SPRING.x, REMANSO_SPRING.z), g = new THREE.Group(); g.name = 'pedido-olho-dagua';
    g.position.set(x, groundHeightAt(x, z), z);
    const stone = std(0x77736a), wet = std(0x4f5a52);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2, r = .62 + (i % 3) * .05;
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.17 + (i % 2) * .05, 0), i % 2 ? wet : stone);
      s.position.set(Math.cos(a) * r, .05, Math.sin(a) * r); s.scale.set(1.2, .6, 1); s.rotation.y = a; g.add(s);
    }
    const water = new THREE.Mesh(new THREE.CircleGeometry(.56, 20), new THREE.MeshStandardMaterial({ color: 0x3f6f86, roughness: .12, metalness: .1, emissive: 0x0d2633, emissiveIntensity: .6 }));
    water.rotation.x = -Math.PI / 2; water.position.y = .06; g.add(water);
    const glow = glowSprite(THREE, softDot, 0x9fd8ff, 1.3); glow.position.y = .4; g.add(glow);
    g.scale.setScalar(1.6); g.visible = false; scene.add(g); items.push({ item: 'agua', group: g, glow, taken: false, water });
  }

  // Reserva Oeste: os sacos do Edrik, rasgados (ficam no mundo); os punhados de trigo pela trilha só aparecem no pedido.
  const sacks = new THREE.Group(); sacks.name = 'pedido-sacos-edrik';
  {
    const [x, z] = free(EDRIK_SACKS.x, EDRIK_SACKS.z); sacks.position.set(x, groundHeightAt(x, z), z);
    const cloth = std(0x8a7150, { roughness: 1 }), rope = std(0x5a4632), wheat = std(0xd2a948, { emissive: 0x2a1c04, emissiveIntensity: .3 });
    const sack = (px, pz, ry, lean, torn) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 8), cloth); m.scale.set(.85, lean ? .55 : 1.15, .7);
      m.position.set(px, lean ? .25 : .45, pz); m.rotation.set(lean ? 1.2 : 0, ry, 0); sacks.add(m);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(.12, .025, 4, 10), rope); tie.rotation.x = Math.PI / 2;
      tie.position.set(px + (lean ? Math.sin(ry) * .45 : 0), lean ? .28 : .93, pz + (lean ? Math.cos(ry) * .45 : 0)); sacks.add(tie);
      if (torn) { const spill = new THREE.Mesh(new THREE.CircleGeometry(.5, 12), wheat); spill.rotation.x = -Math.PI / 2; spill.scale.set(1.4, .8, 1); spill.position.set(px + .55, .03, pz + .2); sacks.add(spill); }
    };
    sack(0, 0, 0, false, false); sack(.75, .35, .6, true, true); sack(-.6, .5, -1.1, true, false);
    const board = new THREE.Mesh(new THREE.BoxGeometry(.9, .5, .05), std(0x6b5236)); board.position.set(-.2, .55, -.65); board.rotation.set(-.25, .3, 0); sacks.add(board);
    const mark = new THREE.Mesh(new THREE.CircleGeometry(.12, 12), new THREE.MeshStandardMaterial({ color: 0xc89b3c, metalness: .5, roughness: .4, emissive: 0x3a2608, emissiveIntensity: .7 }));
    mark.position.set(-.2, .56, -.62); mark.rotation.copy(board.rotation); sacks.add(mark); // selo do Bispo: "dívida de Edrik"
    sacks.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    sacks.scale.setScalar(1.3); sacks.visible = false; scene.add(sacks);
  }
  {
    const wheat = std(0xd8b04e, { emissive: 0x3a2806, emissiveIntensity: .45 });
    for (const [x0, z0] of GRAIN_SPOTS) {
      const [x, z] = free(x0, z0), g = new THREE.Group(); g.name = 'pedido-punhado-trigo'; g.position.set(x, groundHeightAt(x, z), z);
      for (let i = 0; i < 7; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), wheat); const a = i * 2.4, r = i ? .1 + (i % 3) * .05 : 0;
        p.position.set(Math.cos(a) * r, .05, Math.sin(a) * r); p.scale.set(1.3, .5, 1.3); g.add(p);
      }
      const glow = glowSprite(THREE, softDot, 0xffd77a, .9); glow.position.y = .3; g.add(glow);
      g.visible = false; scene.add(g); items.push({ item: 'grao', group: g, glow, taken: false });
    }
  }

  // Círculo de Pedras: a laje do meio recebe o nome do Edrik (os riscos ficam para sempre depois de escritos).
  const carved = new THREE.Group(); carved.name = 'pedido-nomes-riscados';
  {
    const { x, z } = NAME_STONE, top = groundHeightAt(x, z) - .05 + .32, g = new THREE.Group(); g.name = 'pedido-pedra-nomes'; g.position.set(x, top, z);
    const glow = glowSprite(THREE, softDot, 0xf2e2b0, 1.2); glow.position.y = .3; g.add(glow);
    g.visible = false; scene.add(g); items.push({ item: 'nome', group: g, glow, taken: false });
    carved.position.set(x, top + .012, z); carved.rotation.y = NAME_STONE.yaw;
    const ink = new THREE.MeshBasicMaterial({ color: 0x1b1a17, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { // duas linhas de riscos: EDRIK em cima, o nome do herói embaixo
      const s = new THREE.Mesh(new THREE.PlaneGeometry(.03, .13), ink); s.rotation.set(-Math.PI / 2, 0, (i % 2 ? .25 : -.25) + (i === 2 ? Math.PI / 2 : 0));
      s.position.set(-.26 + i * .13, 0, -.1 + row * .2); carved.add(s);
    }
    carved.visible = false; scene.add(carved);
  }

  return {
    items, sacks, carved,
    update(t) { for (const it of items) if (it.group.visible) { it.glow.material.opacity = .5 + Math.sin(t * 4 + it.group.position.x) * .25; if (it.water) it.water.material.emissiveIntensity = .5 + Math.sin(t * 2.2) * .15; } }
  };
}
