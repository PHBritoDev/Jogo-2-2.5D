/**
 * Mod 499 — Ato II: lugares, placas e gente da estrada de Eldória a Cinzária (história nova, BIBLIA.md, Ato II), e o que
 * sobra da cidade depois da erupção. As carroças e a fuga ficam em comboio2.js (regras) e comboio3d.js (o que se vê).
 *
 * Pesquisa ainda em uso: Heimaey, 1973 (a cidade inteira saiu de noite pela estrada quando a terra abriu) e Pompeia/
 * Saint-Pierre (a nuvem que desce do vulcão corre mais do que a lava) para a fuga e a cidade enterrada.
 */
import { CITY2, CITY_PROPS } from './jornada3d.js';
import { BELA } from './comboio2.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fz = o => Object.freeze(o);
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const C = { x: CITY2.x, z: CITY2.z };

/* ===================== LUGARES ===================== */
/** A Mira espera no alto da serra, antes da ponte. */
export const MIRANTE = fz({ x: -750, z: -46, mira: fz({ x: -754, z: -43 }) });
/** O marco na entrada da cidade: depois da erupção, o povo se junta aqui. */
export const MARCO = fz({ x: -1154, z: -53 });
export const REFUGIO = fz({ x: -1118, z: -73, socorro: fz({ x: -1121, z: -78.4 }), tito: fz({ x: -1122.3, z: -77.6 }), benta: fz({ x: -1118.4, z: -79 }), dario: fz({ x: -1116.8, z: -79.4 }), bela: fz({ x: -1115.8, z: -78.6 }) });
/** O quadro de ordens do Bispo, ao pé da torre da praça. */
export const TORRE = fz({ x: CITY_PROPS.tower.x, z: CITY_PROPS.tower.z, board: fz({ x: CITY_PROPS.tower.x + 3.1, z: CITY_PROPS.tower.z - 1.6 }) });
export const SOCORRO = fz({ x: -1249, z: -61.6, yaw: Math.PI / 2 });
/** Eventos únicos (chegar perto). */
export const BRASA_EVENTS = Object.freeze([
  { id: 'marco', x: MARCO.x, z: MARCO.z, r: 18, title: 'O MARCO DE CINZÁRIA', line: 'A entrada de Cinzária. A cinza do vulcão cobre tudo.' }
].map(fz));
/** Textos curtos para ler de perto (botão LER). */
export const BRASA_READABLES = Object.freeze([
  { id: 'marco', x: MARCO.x, z: MARCO.z + 1.4, r: 4, who: 'Marco de pedra', text: '"CINZÁRIA. Terra de ferreiros e de soldados." Embaixo, riscado a faca: "VORGAZHEK perdeu."' },
  { id: 'quadro', x: TORRE.board.x, z: TORRE.board.z, r: 3.6, who: 'Ordem de VORGAZHEK', text: '"Cada casa entrega uma pessoa. Quem esconder alguém vai junto."' }
].map(fz));
/** Checkpoints de queda/retorno nos lugares novos (a jornada já tem os dela). */
export const BRASA_POIS = Object.freeze([{ id: 'brasa-marco', name: 'Marco de Cinzária', x: MARCO.x, z: MARCO.z, kind: 'clearing', revealRadius: 22 }].map(fz));
/** Quem o herói já soltou conversa de novo se ele voltar. */
export const SOCORRO_ESPERA = Object.freeze([{ who: 'Socorro', text: 'A caverna fica atrás do vulcão. Traz o meu Tito, por favor.' }]);
export { BELA };

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g; gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function paintTexture(THREE, lines, { w = 512, h = 256, bg = '#cdb48a', fg = '#3b2414', font = 'bold 40px serif', grime = .25, strike = -1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const R = rng(lines.join('').length * 31 + w); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(40,25,10,${R() * grime})`; g.fillRect(R() * w, R() * h, 2 + R() * 18, 1 + R() * 6); }
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const lh = h / (lines.length + 1);
  lines.forEach((l, i) => { g.fillText(l, w / 2, lh * (i + 1)); if (i === strike) { const m = g.measureText(l).width; g.fillRect(w / 2 - m / 2 - 6, lh * (i + 1) - 4, m + 12, 9); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Perfil de sino (raio, altura) para LatheGeometry: ombro redondo, cintura, boca aberta. */
const BELL = [[0, 1.62], [.3, 1.6], [.46, 1.48], [.52, 1.2], [.56, .8], [.66, .42], [.86, .12], [.98, 0]];

/**
 * Props do Ato II. heightAt(x, z) = altura do chão da jornada. Devolve root (estrada), city (some quando a cidade é
 * engolida), buried (aparece quando ela é engolida), solids e solidAt.
 */
export function createBrasaProps(THREE, { heightAt, low = false } = {}) {
  const root = new THREE.Group(); root.name = 'ato2-brasa';
  const city = new THREE.Group(); city.name = 'ato2-brasa-cidade'; root.add(city);
  const buried = new THREE.Group(); buried.name = 'cinzaria-engolida'; buried.visible = false; root.add(buried);
  const solids = [], R = rng(421);
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
  const wood = std(0x5a4030), woodDark = std(0x3a2a20), stone = std(0x6a625a, { flatShading: true }), soot = std(0x2c2724, { flatShading: true });
  const bronze = std(0x8a6a34, { metalness: .7, roughness: .42 });
  const panel = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }));
  const place = (o, x, z, yaw = 0, dy = 0, parent = root) => { o.position.set(x, heightAt(x, z) + dy, z); o.rotation.y = yaw; parent.add(o); return o; };
  const flameTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.35, 'rgba(255,170,60,.85)'); gr.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const flames = [];
  const flame = (parent, x, y, z, s = .32) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.scale.setScalar(s); sp.position.set(x, y, z); parent.add(sp); flames.push(sp); return sp; };
  /* O marco de pedra na entrada de Cinzária (o nome da cidade). */
  { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.6, .38), stone); s.position.y = .8; s.castShadow = true; g.add(s);
    const p = panel(paintTexture(THREE, ['CINZÁRIA', 'FERREIROS', 'E SOLDADOS'], { w: 256, h: 256, bg: '#6a625a', fg: '#1e1a16', font: 'bold 36px serif', grime: .4 }), .7, .7); p.position.set(0, 1.05, .2); g.add(p);
    g.name = 'marco-de-cinzaria'; place(g, MARCO.x, MARCO.z, yawTo(MARCO, { x: MARCO.x + 10, z: MARCO.z - 6 })); solids.push({ x: MARCO.x, z: MARCO.z, r: .55 });
 }

  /* Na cidade: o quadro de ordens ao pé da torre. */
  { const g = new THREE.Group(); g.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.14, 2, .14), m: M(-.7, 1, 0) }, { g: new THREE.BoxGeometry(.14, 2, .14), m: M(.7, 1, 0) }]), woodDark));
    const p = panel(paintTexture(THREE, ['CADA CASA ENTREGA', 'UMA PESSOA', '— VORGAZHEK'], { w: 512, h: 320, bg: '#d0bf98', fg: '#3a1a0c', font: 'bold 34px serif' }), 1.5, .95); p.position.set(0, 1.45, .08); g.add(p);
    g.name = 'quadro-de-ordens'; place(g, TORRE.board.x, TORRE.board.z, yawTo(TORRE.board, C), 0, city); solids.push({ x: TORRE.board.x, z: TORRE.board.z, r: .5, tag: 'city' }); }
  /* Cinzária engolida (depois do Ato II): crosta de cinza com rachaduras de lava esfriando, tocos de parede e chaminés
     saindo do chão, e só o alto da torre de fora. */
  { const crackTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); const r = rng(77);
      for (let k = 0; k < 70; k++) { let x = r() * 512, y = r() * 512; g.strokeStyle = `rgba(255,${90 + r() * 80 | 0},20,${.5 + r() * .5})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - .5) * 60; y += (r() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
    /* Mod 427: CircleGeometry só tem centro e borda: o miolo virava um cone liso e o chão furava a crosta (o herói parecia afundar no magma). Anéis radiais seguem o relevo. */ const crustGeo = new THREE.RingGeometry(.05, CITY2.r + 4, low ? 32 : 64, low ? 16 : 32); crustGeo.rotateX(-Math.PI / 2);
    { const p = crustGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + C.x, z = p.getZ(i) + C.z, d = Math.hypot(x - C.x, z - C.z); p.setY(i, heightAt(x, z) + .14 + .5 * clamp(1 - d / (CITY2.r + 4), 0, 1) * .3); } crustGeo.computeVertexNormals(); }
    const crust = new THREE.Mesh(crustGeo, new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 1, emissive: 0xff5a10, emissiveMap: crackTex, emissiveIntensity: .9 })); crust.position.set(C.x, 0, C.z); crust.receiveShadow = true; crust.name = 'crosta-de-cinza'; buried.add(crust);
    const stubs = []; const rr = rng(9); for (let i = 0; i < (low ? 18 : 30); i++) { const a = rr() * 6.28, d = 14 + rr() * (CITY2.r - 18), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d; if (Math.abs(z - C.z) < 5 && Math.abs(x - C.x) > 8) continue; const h = .4 + rr() * 1.4, w = 1 + rr() * 2.4;
      stubs.push({ g: new THREE.BoxGeometry(w, h, .4), m: M(x, heightAt(x, z) + h / 2, z, 0, a, (rr() - .5) * .2) }); solids.push({ x, z, r: w * .45, tag: 'buried' }); }
    const sm = new THREE.Mesh(mergeGeos(THREE, stubs), soot); sm.castShadow = true; sm.name = 'tocos-de-parede'; buried.add(sm);
    const tw = CITY_PROPS.tower, tg = new THREE.Group(), th = 4.2; tg.add(new THREE.Mesh(new THREE.BoxGeometry(tw.w, th, tw.w), soot).translateY(th / 2));
    const arch = []; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) arch.push({ g: new THREE.BoxGeometry(.5, 2.4, .5), m: M(x * (tw.w / 2 - .25), th + 1.2, z * (tw.w / 2 - .25)) }); arch.push({ g: new THREE.BoxGeometry(tw.w + .3, .4, tw.w + .3), m: M(0, th + 2.6, 0) });
    tg.add(new THREE.Mesh(mergeGeos(THREE, arch), soot)); const bell = new THREE.Mesh(new THREE.LatheGeometry(BELL.map(([r, y]) => new THREE.Vector2(r * .8, y * .8)), 14), bronze); bell.position.y = th + .9; tg.add(bell);
    tg.name = 'torre-do-sino-enterrada'; place(tg, tw.x, tw.z, 0, -.4, buried); solids.push({ x: tw.x, z: tw.z, r: tw.w * .72, tag: 'buried' });
    for (let i = 0; i < (low ? 4 : 8); i++) { const a = i / 8 * 6.28 + .3, d = 18 + (i % 3) * 14, x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d; flame(buried, x, heightAt(x, z) + .6, z, 1.4 + (i % 2)); } }

  let cityGone = false;
  const active = o => o.tag === 'buried' ? cityGone : o.tag === 'city' ? !cityGone && city.visible : true;
  function solidAt(x, z, pad = .3) { for (const o of solids) { if (!active(o)) continue; const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; } return false; }
  return {
    root, city, buried, solids, solidAt,
    setCityGone(v) { cityGone = !!v; city.visible = !cityGone; buried.visible = cityGone; },
    get cityGone() { return cityGone; },
    update(dt, t) { for (let i = 0; i < flames.length; i++) { const f = flames[i]; if (!f.parent || !f.parent.visible) continue; f.material.opacity = .75 + Math.sin(t * 9 + i * 1.7) * .2; } }
  };
}
