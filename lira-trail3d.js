/**
 * Mod 410 — rastros da Lira (Ato I, Bíblia: ela foi levada como "garantia" e repassada ao oeste).
 * Cinco coisas dela deixadas no caminho da mata e da trilha do esgoto. Cada uma conta um pedaço de quem ela é
 * (divide o pão, guarda a casca, nunca larga a boneca) e a última aponta para o oeste — o mesmo rumo da página rasgada.
 * Só aparecem depois que o herói sabe que levaram a Lira (questStep ≥ 1) e somem quando o Ato I termina.
 */
export const LIRA_TRAIL_KEY = 'seven-sins-3d-lira-trail';
export const LIRA_CLUES = Object.freeze([
  { id: 'fita', x: 57.6, z: -44.2, kind: 'ribbon', line: 'A fita do cabelo da Lira. Amarrada no galho com nó duplo… do jeito que eu ensinei. Ela deixou de propósito.' },
  { id: 'casca', x: 63.4, z: -57.6, kind: 'crust', line: 'Casca de pão. Ela sempre comia o miolo primeiro e guardava a casca pra depois. Passou por aqui com fome.' },
  { id: 'boneca', x: 29.2, z: -117.4, kind: 'doll', line: 'A boneca que a mãe costurou. Ela não larga essa boneca nem pra dormir. Largou aqui pra eu achar.' },
  { id: 'sapato', x: 57.4, z: -148.6, kind: 'shoe', line: 'Um sapato só… e o chão riscado. Arrastaram ela daqui.' },
  { id: 'desenho', x: 66.2, z: -159.4, kind: 'drawing', line: 'Carvão na pedra: dois bonecos de mão dada e uma seta pro oeste. Sou eu e ela.' },
]);
export const LIRA_TRAIL_DONE = 'Cinco coisas dela. Ela está deixando um caminho pra mim. Oeste.';

export function loadLiraTrail(storage) {
  try { const v = JSON.parse(storage.getItem(LIRA_TRAIL_KEY) || '[]'); return new Set(Array.isArray(v) ? v.filter(id => LIRA_CLUES.some(c => c.id === id)) : []); }
  catch (_) { return new Set(); }
}
export function saveLiraTrail(storage, found) { try { storage.setItem(LIRA_TRAIL_KEY, JSON.stringify([...found])); } catch (_) {} }
/** Visível do momento em que o herói pergunta pela Lira até o fim do Ato I. */
export function liraTrailActive(questStep) { return questStep >= 1 && questStep <= 8; }
/** Pista ainda não achada a até `r` metros. */
export function nearestLiraClue(x, z, found, r = 2.4) {
  let best = null, bd = r;
  for (const c of LIRA_CLUES) { if (found.has(c.id)) continue; const d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = c; } }
  return best;
}

export function buildLiraTrail(THREE, { scene, groundHeightAt }) {
  const group = new THREE.Group(); group.name = 'rastros-lira'; group.visible = false; scene.add(group); // só o laço do mundo liga (nunca entra num compile de arena)
  const cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: .92, metalness: 0 });
  const props = new Map();
  const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,236,190,.95)'); gr.addColorStop(.35, 'rgba(255,210,140,.35)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  for (const c of LIRA_CLUES) {
    const o = new THREE.Group(), y = Math.max(...[[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6]].map(([dx, dz]) => groundHeightAt(c.x + dx, c.z + dz))) - .05; /* assenta no lado alto da encosta */ o.position.set(c.x, y, c.z); o.rotation.y = c.x * .37;
    if (c.kind === 'ribbon') { // galho baixo com a fita vermelha pendurada
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .09, 1.7, 6), cloth(0x3e2d20)); post.position.set(0, .85, 0); post.rotation.z = .08; o.add(post); // arvoreta seca
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(.02, .04, .8, 5), cloth(0x4a3524)); branch.position.set(.28, 1.42, 0); branch.rotation.z = -1.05; o.add(branch);
      for (const s of [-1, 1]) { const tail = new THREE.Mesh(new THREE.PlaneGeometry(.06, .42), new THREE.MeshStandardMaterial({ color: 0xb3202a, roughness: .8, side: THREE.DoubleSide })); tail.position.set(.5 + s * .04, 1.36, 0); tail.rotation.z = s * .18; o.add(tail); }
      const knot = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), cloth(0xb3202a)); knot.position.set(.5, 1.58, 0); o.add(knot);
    } else if (c.kind === 'crust') { // casca de pão meio comida sobre uma pedra chata
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, .22, 9), cloth(0x6b665c)); stone.position.y = .08; o.add(stone);
      const crust = new THREE.Mesh(new THREE.TorusGeometry(.13, .05, 6, 12, Math.PI * 1.3), cloth(0x9a6a33)); crust.rotation.x = -Math.PI / 2; crust.position.y = .24; o.add(crust);
    } else if (c.kind === 'doll') { // boneca de pano caída de lado
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .2, 4, 8), cloth(0x8c6f9a)); body.rotation.z = Math.PI / 2; body.position.y = .09; o.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), cloth(0xe0c7a4)); head.position.set(.22, .1, 0); o.add(head);
      const hair = new THREE.Mesh(new THREE.SphereGeometry(.085, 10, 8, 0, Math.PI * 2, 0, Math.PI * .5), cloth(0x5a3a22)); hair.position.set(.24, .11, 0); hair.rotation.z = -1.2; o.add(hair);
      for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.025, .12, 3, 6), cloth(0x8c6f9a)); arm.position.set(.08, .06, s * .1); arm.rotation.x = s * 1.1; o.add(arm); }
    } else if (c.kind === 'shoe') { // sapatinho e sulcos de arrasto no chão
      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .12, 4, 8), cloth(0x5b3b26)); shoe.rotation.set(Math.PI / 2, 0, .6); shoe.scale.set(1, 1, .7); shoe.position.y = .05; o.add(shoe);
      const groove = new THREE.MeshBasicMaterial({ color: 0x2a1f15, transparent: true, opacity: .55, depthWrite: false });
      for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(.07, 2.6), groove); g.rotation.x = -Math.PI / 2; g.position.set(s * .18, .03, -1.5); o.add(g); }
    } else { // pedra com desenho a carvão
      const geo = new THREE.SphereGeometry(1, 28, 20), P = geo.attributes.position; // Mod 460: laje gasta com a face lisa do desenho (antes era uma caixa reta)
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = 1 + .07 * Math.sin(x * 4.1 + y * 2.3) + .05 * Math.sin(y * 6.7 - z * 3.1) + .03 * Math.sin(x * 11 + z * 9); const q = v => Math.sign(v) * Math.pow(Math.abs(v), .62); P.setXYZ(i, q(x) * .78 * n, q(y) * .58 * n - .08, Math.min(.25, q(z) * .36 * n)); }
      geo.computeVertexNormals(); const rock = new THREE.Mesh(geo, cloth(0x6d675d)); rock.position.y = .42; rock.rotation.set(-.12, .1, .04); rock.castShadow = rock.receiveShadow = true; o.add(rock);
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const g = cv.getContext('2d'); g.strokeStyle = '#141210'; g.lineWidth = 4; g.lineCap = 'round';
      const fig = (x, s) => { g.beginPath(); g.arc(x, 30 - s * 4, 7 * s, 0, 6.3); g.moveTo(x, 37); g.lineTo(x, 62); g.moveTo(x, 62); g.lineTo(x - 8, 80); g.moveTo(x, 62); g.lineTo(x + 8, 80); g.stroke(); };
      fig(30, 1.15); fig(58, .85); g.beginPath(); g.moveTo(30, 46); g.lineTo(58, 48); g.stroke();
      g.beginPath(); g.moveTo(118, 50); g.lineTo(78, 50); g.moveTo(88, 40); g.lineTo(78, 50); g.lineTo(88, 60); g.stroke();
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const art = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .8), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, depthWrite: false }));
      art.position.set(0, .45, .26); rock.add(art); art.position.y = .03;
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }));
    glow.scale.setScalar(.9); glow.position.y = c.kind === 'ribbon' ? 1.25 : c.kind === 'drawing' ? .9 : .35; o.add(glow);
    o.userData.glow = glow; group.add(o); props.set(c.id, o);
  }
  function sync(questStep, found) { const on = liraTrailActive(questStep); group.visible = on; for (const [id, o] of props) o.userData.glow.visible = on && !found.has(id); }
  function update(t) { for (const o of props.values()) { const g = o.userData.glow; if (g.visible) g.material.opacity = .35 + .25 * Math.sin(t * 2.2 + o.position.x); } }
  return { group, props, sync, update };
}
