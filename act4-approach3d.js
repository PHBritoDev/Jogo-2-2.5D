/**
 * MOD 394 — Ato IV mais fundo, sem mudar o roteiro (docs/roteiro/M5-ATO4.md):
 *  - CICLONE sobre a torre (Mod 468: `ciclone3d.js`): a torre é vista de longe
 *    e a luz da região escurece conforme o herói se aproxima (grade 'torre' em eldoria-nostalgic-light.js);
 *  - MEMORIAL na estrada da serra: pedras com velas de quem subiu antes (evento de descoberta único);
 *  - ECOS dos pisos: cada piso guarda restos de quem os inimigos eram antes (correntes, brinquedo, riscos na parede,
 *    jaulas, máscaras). Prepara, sem revelar, a verdade do 7º piso ("eram humanos").
 * Tudo procedural e leve (materiais compartilhados, nenhuma textura baixada).
 */
import { TOWER } from './tower3d.js';

/** Memorial ao lado da estrada da serra, entre o reencontro e o mirante da torre (fora da linha de caminhada). */
export const MEMORIAL = Object.freeze({ x: -806.5, z: 847.9, r: 3.2, hintR: 18, // Mod 417: na Estrada das Cartas, antes da praça da torre
  line: 'Pedras empilhadas, uma para cada pessoa que subiu a torre. Algumas têm nomes riscados; outras, só um desenho de criança. As velas ainda queimam — alguém continua voltando aqui.' });

/** Um eco por piso (1–7): cor da luz de destaque, o que sobrou ali e o que está escrito na parede. */
export const FLOOR_ECHOES = Object.freeze({
  1: { accent: 0x8fb4ff, props: 'chains', text: 'Riscado na pedra: "Dia 3. Disseram que era só uma noite de trabalho na torre."' },
  2: { accent: 0x9fd0ff, props: 'toy', text: 'Um cavalinho de madeira no chão. Na base, entalhado com cuidado: "para o Tomé, que faz 6 anos".' },
  3: { accent: 0xb6a4ff, props: 'tally', text: 'Centenas de risquinhos na parede, em grupos de cinco. Depois de um tempo, os riscos param.' },
  4: { accent: 0xc98aff, props: 'cages', text: 'Jaulas abertas por dentro. Ninguém fugiu — o que estava nelas simplesmente deixou de caber.' },
  5: { accent: 0xffc48a, props: null, text: 'Água morna, uma cama arrumada. Cuidado demais para um inimigo… ou para um brinquedo que ainda vai ser usado.' },
  6: { accent: 0xff7a6a, props: 'candles', text: 'Velas derretidas em círculo e um nome repetido até a pedra gastar: "Salve-nos. Salve-nos."' },
  7: { accent: 0xf0f2ff, props: 'masks', text: 'Máscaras penduradas como troféus. Por trás de cada uma, a pedra guarda o contorno de um rosto.' }
});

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

/** Restos do piso n (coordenadas do salão, centro na origem). */
export function buildFloorEcho(THREE, n, R = 13) {
  const e = FLOOR_ECHOES[n], g = new THREE.Group(); g.name = 'eco-piso-' + n; if (!e) return g;
  const iron = new THREE.MeshStandardMaterial({ color: 0x3c3a3e, roughness: .55, metalness: .7 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: .9 });
  const rune = new THREE.MeshBasicMaterial({ color: e.accent, transparent: true, opacity: .55, toneMapped: false });
  const wallAt = (a, r = R - .45) => [Math.sin(a) * r, Math.cos(a) * r, a];
  const put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  // 6 runas na parede, na cor do piso (luz fria que esquenta só no descanso)
  for (let i = 0; i < 6; i++) { const [x, z, a] = wallAt(i / 6 * Math.PI * 2 + .5); put(new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.1), rune), x, 2.6, z, a + Math.PI); }
  if (e.props === 'chains') for (let i = 0; i < 4; i++) { const [x, z, a] = wallAt(-1.1 + i * .7);
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.09, .025, 4, 8), iron); put(l, x, 3.2 - k * .17, z, a + (k % 2) * Math.PI / 2); }
    put(new THREE.Mesh(new THREE.TorusGeometry(.18, .04, 5, 12), iron), x, 1.95, z, a); }
  if (e.props === 'toy') { const h = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(.5, .22, .18), wood); body.position.y = .42; h.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.16, .26, .14), wood); head.position.set(.26, .58, 0); head.rotation.z = -.4; h.add(head);
    const rock = new THREE.Mesh(new THREE.TorusGeometry(.38, .03, 4, 14, Math.PI), wood); rock.rotation.x = Math.PI; rock.position.y = .38; h.add(rock);
    for (const [x, zz] of [[-.18, .06], [-.18, -.06], [.16, .06], [.16, -.06]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .24, .05), wood); l.position.set(x, .22, zz); h.add(l); }
    put(h, -7.5, 0, 6.5, .8); }
  if (e.props === 'tally') { const m = new THREE.MeshBasicMaterial({ color: 0xd8d4cc, transparent: true, opacity: .5 });
    for (let w = 0; w < 3; w++) { const [x, z, a] = wallAt(Math.PI * .75 + w * .32), grp = new THREE.Group();
      for (let i = 0; i < 40; i++) { const c = i % 5, row = (i / 5 | 0) % 8, col = (i / 40 * 0) + ((i / 5 | 0) / 8 | 0);
        const s = new THREE.Mesh(new THREE.PlaneGeometry(.025, c === 4 ? .34 : .26), m); s.position.set(-.5 + (i / 5 | 0) % 4 * .32 + (c === 4 ? .06 : c * .045), 2.7 - (row / 4 | 0) * .45 - col, .01); if (c === 4) s.rotation.z = 1.1; grp.add(s); }
      put(grp, x, 0, z, a + Math.PI); } }
  if (e.props === 'cages') for (let i = 0; i < 3; i++) { const [x, z, a] = wallAt(Math.PI * .6 + i * .55, R - 2.2), c = new THREE.Group();
    for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.2, 4), iron), ang = k / 10 * Math.PI * 2; b.position.set(Math.cos(ang) * .75, 1.1, Math.sin(ang) * .75); if (k === 2) { b.rotation.z = .5; b.position.x += .3; } c.add(b); }
    for (const yy of [.05, 2.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.75, .04, 4, 16), iron); r.rotation.x = Math.PI / 2; r.position.y = yy; c.add(r); }
    put(c, x, 0, z, a); }
  if (e.props === 'candles') { const wax = new THREE.MeshStandardMaterial({ color: 0xd9ccb0, roughness: .7 }), fl = new THREE.MeshBasicMaterial({ color: 0xff9a5a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = Math.sin(a) * 3.4, z = Math.cos(a) * 3.4 + 4, hh = .12 + (i % 3) * .07;
      put(new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, hh, 6), wax), x, hh / 2, z); put(new THREE.Mesh(new THREE.ConeGeometry(.045, .13, 5), fl), x, hh + .07, z); } }
  if (e.props === 'masks') { const bone = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: .6 });
    for (let i = 0; i < 9; i++) { const [x, z, a] = wallAt(Math.PI * .55 + i * .2), m = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8, 0, Math.PI), bone);
      m.scale.set(1, 1.3, .55); put(m, x, 2.2 + (i % 2) * .5, z, a + Math.PI); } }
  return g;
}
