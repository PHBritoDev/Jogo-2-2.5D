/**
 * MOD 464 (C7) — O MONSTRO DE AREIA do deserto profundo (Ato VI): agora é uma luta.
 * Corpo e boca: verme-rig3d.js (o corpo segue uma curva e a boca redonda fecha por igual, sem rasgar).
 *
 * Referências: Setekh Wenut (Genshin), Balahara (Monster Hunter Wilds) e o verme de Duna. O que ficou delas: aviso claro na
 * areia antes de todo golpe, ataque que atravessa a duna de um lado ao outro, cova que puxa para a boca, e — ao contrário do
 * Wenut, que passa a luta escondido — uma janela longa para bater toda vez que ele erra.
 *
 * Golpes:
 *  SALTO     corre por baixo da areia, rompe de boca aberta, atravessa por cima do herói e mergulha do outro lado.
 *            Quem fica na faixa vai junto e é jogado para o alto.
 *  EMBOSCADA sai por baixo (ou na frente de quem corre), se ergue e ruge.
 *  MORDIDA   mira um círculo no chão e crava a boca. Se errar, fica preso na areia: hora de bater.
 *  CUSPE     três blocos de areia compacta, cada um com o seu círculo.
 *  COVA      a areia gira e puxa para a boca aberta; correr para fora ou usar o dash salva. Depois ele cansa.
 * Bando: na primeira vez vem um; depois de vencer, vêm dois; depois, três. Só um ataca por vez.
 */
import { createWormRig } from './verme-rig3d.js?v=mod464';

export const WORM = Object.freeze({
  scale: 54, scales: Object.freeze([54, 34, 29]), hp: Object.freeze([1200, 560, 480]), // o grande e os dois mais novos
  stalkSpeed: 17, stalkFrom: 130, warnAt: 30, warnTime: 2, riseTime: .95, roarTime: 1.3,
  firstDelay: 9, cooldown: Object.freeze([18, 32]), afterWin: 80,
  aimTime: 1.15, aimLock: .3, strikeTime: .24, stuckTime: 4.4, tiredTime: 4, stunTime: 4.2, stunAt: .24, weak: 1.5,
  biteR: 9, catchR: 4.2, underR: 7.2, underDmg: 32, biteDmg: 70, leapDmg: 80, spitDmg: 26, spitR: 3.8, pitDmg: 60, brushDmg: 20,
  leapRun: 1.65, leapSpeed: .8, leapTop: .46, leapHalf: .5, leapHero: .075, leapLane: .1,
  pitR: .38, pitTime: 3.8, pitPull: Object.freeze([3, 6.4])
});
export const WEAK_MODES = Object.freeze(['stuck', 'tired', 'stun']);
/** Quantos vêm: 1 na primeira vez, 2 depois da primeira vitória, 3 daí em diante (2 no máximo em aparelho fraco). */
export const wormPackSize = (wins, low = false) => Math.min(low ? 2 : 3, 1 + Math.max(0, wins | 0));
/** Prêmio por luta vencida: cresce com o tamanho do bando. A primeira vitória paga em dobro. */
export function wormReward(count, first) { const n = Math.max(1, count | 0), k = first ? 2 : 1; return { coins: (1200 + (n - 1) * 700) * k, xp: (160 + (n - 1) * 80) * k }; }
/** Altura da boca no SALTO, em escalas do verme. q = avanço na faixa (0 = onde está o herói). */
export function leapHeight(q) { const k = (WORM.leapTop - WORM.leapHero) / (WORM.leapHalf * WORM.leapHalf); return WORM.leapTop - k * (q - WORM.leapHalf) ** 2; }
const leapSlope = q => (leapHeight(q + .01) - leapHeight(q - .01)) / .02;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);

/** Decide onde emergir: debaixo do herói (padrão) ou à frente dele quando está correndo. Puro (testado). */
export function chooseEmergence(hero, vel, rnd = Math.random()) {
  const sp = Math.hypot(vel.x, vel.z);
  if (sp > 3 && rnd < .55) { const k = 28 / sp; return { mode: 'front', x: hero.x + vel.x * k, z: hero.z + vel.z * k }; }
  return { mode: 'under', x: hero.x, z: hero.z };
}
/** Onde o verme pode caçar: dentro do deserto, longe da estátua (palco das cenas) e da chegada. */
export function wormAllowed(x, z, { inDeep, sites, arrival }) {
  if (!inDeep(x, z)) return false;
  if (Math.hypot(x - sites.statue.x, z - sites.statue.z) < 180) return false;
  if (Math.hypot(x - arrival.x, z - arrival.z) < 120) return false;
  return true;
}

const DARK = 0x5a3418;
/** Malha em grade (anéis × lados) que é assentada no relevo das dunas: serve para os círculos, a faixa e o redemoinho. */
function drape(THREE, rings, segs) {
  const g = new THREE.BufferGeometry(), n = (rings + 1) * (segs + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = [];
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= segs; s++) { const i = r * (segs + 1) + s; uv[i * 2] = s / segs; uv[i * 2 + 1] = r / rings; if (r < rings && s < segs) ix.push(i, i + 1, i + segs + 1, i + 1, i + segs + 2, i + segs + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  return { g, put(fn) { for (let r = 0; r <= rings; r++) for (let s = 0; s <= segs; s++) fn(r / rings, s / segs, pos, (r * (segs + 1) + s) * 3); g.attributes.position.needsUpdate = true; } };
}
function paintTex(THREE, w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function createSandworm(THREE, gltf, { heightAt, scale = WORM.scale, hp = WORM.hp[0], young = false } = {}) {
  const S = scale, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rig = createWormRig(THREE, gltf.scene, { scale: S });
  const holder = rig.root; holder.name = 'monstro-de-areia'; holder.visible = false;
  const LEN = rig.length, k54 = S / 54, rk = Math.sqrt(k54), hash = Math.random() * 10, gy = heightAt;

  /* --- rastro sob a areia (morro que anda + poeira) --- */
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9b184, roughness: 1 }));
  mound.scale.set(6 * k54, 2 * k54, 10 * k54); mound.visible = false; mound.receiveShadow = true;
  /* --- avisos pintados na areia --- */
  const flat = (map, color, order) => new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -order, polygonOffsetUnits: -order });
  const sheet = (d, mat, order) => { const m = new THREE.Mesh(d.g, mat); m.visible = false; m.frustumCulled = false; m.renderOrder = order; return m; };
  const ringTex = paintTex(THREE, 4, 64, g => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(.16, 'rgba(255,255,255,.75)'); l.addColorStop(.3, 'rgba(255,255,255,.28)'); l.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = l; g.fillRect(0, 0, 4, 64); });
  const mkRing = () => { const d = drape(THREE, 6, 40), m = sheet(d, flat(ringTex, DARK, 4), 2);
    return { m, put(x, z, r) { m.visible = true; d.put((v, u, p, i) => { const a = u * Math.PI * 2, R = r * v, px = x + Math.cos(a) * R, pz = z + Math.sin(a) * R; p[i] = px; p[i + 1] = gy(px, pz) + .12; p[i + 2] = pz; }); } }; };
  const ring = mkRing(), spitRings = [mkRing(), mkRing(), mkRing()];
  const laneTex = paintTex(THREE, 64, 4, g => { const l = g.createLinearGradient(0, 0, 64, 0); for (const [o, a] of [[0, 0], [.06, .95], [.16, .4], [.5, .3], [.84, .4], [.94, .95], [1, 0]]) l.addColorStop(o, 'rgba(255,255,255,' + a + ')'); g.fillStyle = l; g.fillRect(0, 0, 64, 4); });
  const laneD = drape(THREE, 26, 6), lane = sheet(laneD, flat(laneTex, DARK, 4), 2);
  /* --- redemoinho da cova --- */
  const swirlTex = paintTex(THREE, 256, 128, g => { g.fillStyle = 'rgba(90,50,24,.34)'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 90; i++) { const x = (i * 97) % 256, y = (i * 53) % 128, l = 30 + (i * 31) % 60; g.strokeStyle = i % 3 ? 'rgba(60,30,14,.5)' : 'rgba(240,196,136,.6)'; g.lineWidth = 1 + i % 3; for (const o of [0, -256]) { g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + l, y + 16); g.stroke(); } } });
  swirlTex.wrapS = swirlTex.wrapT = THREE.RepeatWrapping; swirlTex.repeat.set(3, 1);
  const swirlD = drape(THREE, 10, 48), swirl = sheet(swirlD, flat(swirlTex, 0xffffff, 3), 1);
  /* --- partículas com gravidade (areia) e blocos que quicam --- */
  const NP = 340, pp = new Float32Array(NP * 3).fill(-1e4), pv = new Float32Array(NP * 3), plife = new Float32Array(NP);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dot = paintTex(THREE, 32, 32, g => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xd9ac74, map: dot, size: 1.9, transparent: true, opacity: .8, depthWrite: false })); pts.frustumCulled = false;
  const NC = 18, chunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6a42, roughness: 1, flatShading: true });
  const chunks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), chunkMat, NC); chunks.castShadow = true; chunks.frustumCulled = false;
  const ch = Array.from({ length: NC }, () => ({ p: V(), v: V(), s: 1, life: 0, r: new THREE.Euler() })), dummy = new THREE.Object3D();
  for (let i = 0; i < NC; i++) { dummy.position.set(0, -1e4, 0); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix); }
  let pi = 0;
  function emit(x, y, z, n, up, spread) { for (let k = 0; k < n; k++) { const i = pi++ % NP, a = Math.random() * 6.283, s = spread * Math.random();
    pp[i * 3] = x + Math.cos(a) * s * .5; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z + Math.sin(a) * s * .5;
    pv[i * 3] = Math.cos(a) * s; pv[i * 3 + 1] = up * (.5 + Math.random()); pv[i * 3 + 2] = Math.sin(a) * s; plife[i] = 2.5 + Math.random() * 1.5; } }
  function burstChunks(x, y, z, power) { for (const c of ch) { const a = Math.random() * 6.283, s = power * (.4 + Math.random() * .8);
    c.p.set(x + Math.cos(a) * 4 * k54, y + 1, z + Math.sin(a) * 4 * k54); c.v.set(Math.cos(a) * s * .6, power * (1 + Math.random()), Math.sin(a) * s * .6); c.s = (.5 + Math.random() * 1.3) * Math.max(.6, k54); c.life = 5; } }
  function physics(dt) {
    const g = 22, a = pg.attributes.position;
    for (let i = 0; i < NP; i++) { if (plife[i] <= 0) continue; plife[i] -= dt;
      pv[i * 3 + 1] -= g * dt; pp[i * 3] += pv[i * 3] * dt; pp[i * 3 + 1] += pv[i * 3 + 1] * dt; pp[i * 3 + 2] += pv[i * 3 + 2] * dt;
      const y = gy(pp[i * 3], pp[i * 3 + 2]); if (pp[i * 3 + 1] < y) { pp[i * 3 + 1] = y; pv[i * 3] *= .3; pv[i * 3 + 2] *= .3; pv[i * 3 + 1] = 0; }
      if (plife[i] <= 0) pp[i * 3 + 1] = -1e4; }
    a.needsUpdate = true;
    let any = false;
    ch.forEach((c, i) => { if (c.life <= 0) return; any = true; c.life -= dt; c.v.y -= g * dt; c.p.addScaledVector(c.v, dt);
      const y = gy(c.p.x, c.p.z) + c.s * .5; if (c.p.y < y) { c.p.y = y; c.v.y = -c.v.y * .32; c.v.x *= .6; c.v.z *= .6; if (Math.abs(c.v.y) < 1) c.v.y = 0; }
      c.r.x += c.v.z * dt * .4; c.r.z -= c.v.x * dt * .4;
      dummy.position.copy(c.p); if (c.life < 1) dummy.position.y -= (1 - c.life) * c.s * 1.2; dummy.rotation.copy(c.r); dummy.scale.setScalar(c.s); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix);
      if (c.life <= 0) { dummy.position.set(0, -1e4, 0); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix); } });
    if (any) chunks.instanceMatrix.needsUpdate = true;
  }
  /* --- cuspe: blocos de areia compacta --- */
  const globs = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 * Math.max(.7, k54), 1), chunkMat); m.castShadow = true; m.visible = false; return { m, t: 0, dur: 1.05, a: V(), b: V(), on: false }; });

  const fx = new THREE.Group(); fx.add(mound, ring.m, lane, swirl, pts, chunks, ...spitRings.map(r => r.m), ...globs.map(g => g.m));

  /* --- estado --- */
  const st = { mode: 'off', t: 0, x: 0, z: 0, hp, maxHp: hp, stagger: 0, acts: 0, orbit: Math.random() * 6.28, clock: 0, close: 0, closeTo: 0, caught: false, emerge: null, L: null, G: null, from: null, dead: false, force: null, next: null, last: null };
  const base = V(), head = V(), face = V(0, 0, 1), wantH = V(), wantF = V(0, 0, 1), aim = V(), t1 = V(), t2 = V(), cu = Array.from({ length: 40 }, () => V()), use = [];
  const set = mode => { st.mode = mode; st.t = 0; };
  const mark = () => { st.from = { a: head.clone(), f: face.clone() }; };
  const hideMarks = () => { ring.m.visible = lane.visible = swirl.visible = false; globs.forEach((g, i) => { if (!g.on) spitRings[i].m.visible = false; }); };
  const dirTo = (H, x, z) => { const dx = H.x - x, dz = H.z - z, d = Math.hypot(dx, dz); return d > 1e-3 ? { x: dx / d, z: dz / d, d } : { x: 1, z: 0, d: 0 }; };

  /** Costas do verme no plano em que ele se dobra (sem isso a pele torce quando a boca passa pela vertical). */
  const yaw = V(0, 0, 1), dorsal = V();
  function heading(d, k) { yaw.x += (d.x - yaw.x) * k; yaw.z += (d.z - yaw.z) * k; const l = Math.hypot(yaw.x, yaw.z); if (l < .05) { yaw.x = d.x + d.z * .3; yaw.z = d.z - d.x * .3; } else { yaw.x /= l; yaw.z /= l; } }
  function back() { const fd = face.x * yaw.x + face.z * yaw.z; return dorsal.set(-yaw.x * face.y, fd, -yaw.z * face.y); }
  /** Curva de pé: da boca até a base na areia e dali reto para o fundo. */
  function poseStand() {
    use.length = 0; const L = head.distanceTo(base), b1 = t1.copy(face).multiplyScalar(-L * .38).add(head), b2 = t2.copy(base); b2.y += L * .5;
    for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      use.push(cu[i].set(head.x * a + b1.x * b + b2.x * c + base.x * d, head.y * a + b1.y * b + b2.y * c + base.y * d, head.z * a + b1.z * b + b2.z * c + base.z * d)); }
    use.push(cu[17].set(base.x, base.y - LEN - S, base.z)); rig.pose(use, { face, dorsal: back(), close: st.close });
  }
  const turnFace = (k) => { face.lerp(wantF, clamp(k, 0, 1)); if (face.lengthSq() < 1e-4) face.set(0, 1, 0); face.normalize(); };
  function approach(dt, k, kf = k) { head.lerp(wantH, 1 - Math.exp(-dt * k)); turnFace(1 - Math.exp(-dt * kf)); }
  /** Boca erguida, olhando para o herói, com o corpo ondulando. `pull` = recuo antes do bote. */
  function idleTarget(H, pull = 0) { const d = dirTo(H, base.x, base.z); heading(d, .06); const sway = Math.sin(st.orbit + st.clock * 1.1) * .05 * S;
    wantH.set(base.x + d.x * (.2 - pull) * S - d.z * sway, base.y + (.62 + pull * .3 + Math.sin(st.clock * 1.7 + hash) * .015) * S, base.z + d.z * (.2 - pull) * S + d.x * sway);
    wantF.set(H.x - wantH.x, (H.y + 2 - wantH.y) * .8, H.z - wantH.z).normalize(); return d; }

  /** Curva do salto a partir do ponto `q` da faixa (em metros), com passos iguais de comprimento. */
  function poseLeap(q) {
    const L = st.L, ds = LEN / 34; yaw.set(L.dx, 0, L.dz); { const s = leapSlope(q / S), n = Math.sqrt(1 + s * s); face.set(L.dx / n, s / n, L.dz / n); } let c = q; use.length = 0;
    for (let i = 0; i < 38; i++) { use.push(cu[i].set(L.x + L.dx * c, L.y + leapHeight(c / S) * S, L.z + L.dz * c)); const s = leapSlope(c / S); c -= ds / Math.sqrt(1 + s * s); }
    rig.pose(use, { dorsal: back(), close: st.close }); head.copy(rig.mouth); face.copy(rig.dir);
  }
  function startLeap(H, ctx) {
    const d = dirTo(H, st.x, st.z), lead = Math.hypot(ctx.vel.x, ctx.vel.z) > 2 ? .55 : 0; // mira um pouco à frente de quem corre
    const L = st.L = { x: H.x + ctx.vel.x * lead, z: H.z + ctx.vel.z * lead, y: 0, dx: d.x, dz: d.z, q: 0, s: 0, hit: false, held: false, out: false, landed: 0, sg: 1 }, w = WORM.leapLane * S;
    L.y = gy(L.x, L.z);
    laneD.put((v, u, p, i) => { const q = (-.42 + v * 1.12) * S, o = (u - .5) * 2 * w * (1 - Math.max(0, v - .85) * 4), px = L.x + L.dx * q - L.dz * o, pz = L.z + L.dz * q + L.dx * o; p[i] = px; p[i + 1] = gy(px, pz) + .14; p[i + 2] = pz; });
    lane.visible = true; set('leapRun'); ctx.audio?.wormRumble?.(1); }
  function breach(x, z, big = 1) { const y = gy(x, z); emit(x, y, z, Math.round(150 * big), 20 * rk, 13 * k54); burstChunks(x, y, z, 13 * rk * big); }
  function goWeak(ctx, mode) { set(mode); ctx.event?.('weak', mode); }
  function toDive() { hideMarks(); mark(); st.closeTo = .5; set('dive'); }
  function release(ctx, up, push, x, z, dmg) { if (!st.caught) return; st.caught = false; ctx.hold?.(null); ctx.hurt?.(dmg, { x, z, up, push, thrown: true }); ctx.audio?.wormRoar?.(.7); }
  function grab(ctx, dmg) { st.caught = ctx.hurt?.(dmg, { hold: true }) !== false; if (st.caught) { ctx.event?.('grab'); ctx.shake?.(.32); ctx.audio?.wormBurst?.(.7); } return st.caught; }
  function holdHero(ctx, drop = 1.4) { const k = .1 * S; ctx.hold?.({ x: rig.mouth.x - rig.dir.x * k, y: rig.mouth.y - rig.dir.y * k - drop, z: rig.mouth.z - rig.dir.z * k }); }
  function backUnder(ctx, x, z) { holder.visible = false; st.x = x; st.z = z; if (ctx.busy || !ctx.allowed) set('off'); else { ctx.done?.(); set('stalk'); } }

  /** ctx: { hero, vel, allowed, busy, token (é a vez dele), pick, done, hurt, push, pull, hold, shake, audio, event } */
  function update(dt, ctx) {
    physics(dt); spitUpdate(dt, ctx); const H = ctx.hero;
    st.close += (st.closeTo - st.close) * Math.min(1, dt * (st.closeTo > st.close ? 26 : 9));
    if (st.mode === 'off' || st.mode === 'dead') { holder.visible = mound.visible = false; return; }
    if ((ctx.busy || !ctx.allowed) && !['dive', 'die', 'leap'].includes(st.mode)) { if (st.caught) release(ctx, 4, 2, 0, 1, 1); if (holder.visible) toDive(); else { set('off'); hideMarks(); mound.visible = false; return; } }
    st.t += dt; st.clock += dt; const fast = st.hp < st.maxHp * .5 ? .82 : 1;
    switch (st.mode) {
      case 'stalk': { // nada por baixo: rastro na areia; sem a vez de atacar, dá voltas em torno do herói
        st.orbit += dt * .28; let tx = H.x, tz = H.z; if (!ctx.token) { tx += Math.cos(st.orbit) * 46; tz += Math.sin(st.orbit) * 46; }
        const d = dirTo({ x: tx, z: tz }, st.x, st.z), hd = Math.hypot(H.x - st.x, H.z - st.z), s = Math.min(d.d, WORM.stalkSpeed * (hd > 60 ? 1.5 : 1) * dt); st.x += d.x * s; st.z += d.z * s; const y = gy(st.x, st.z);
        mound.visible = true; mound.position.set(st.x, y - .3 + .25 * Math.sin(st.t * 9), st.z); mound.rotation.y = Math.atan2(d.x, d.z);
        if (Math.random() < dt * 40) emit(st.x, y + .2, st.z, 3, 4, 3);
        if (st.t % 1.2 < dt) ctx.audio?.wormRumble?.(clamp(1 - hd / WORM.stalkFrom, .25, 1)); if (hd < 60) ctx.shake?.(.004 * (1 - hd / 60));
        if (!ctx.token || st.t < .6) break;
        const plan = st.force || st.next || (st.next = ctx.pick?.() || 'stand');
        if (hd < (plan === 'leap' ? 62 : plan === 'pit' ? 34 : WORM.warnAt)) { st.next = null; mound.visible = false;
          if (plan === 'leap') { st.force = null; startLeap(H, ctx); }
          else if (plan === 'pit') { st.force = null; const e = dirTo(H, st.x, st.z); st.x = H.x - e.x * 15 * k54; st.z = H.z - e.z * 15 * k54; set('pitWarn'); ctx.audio?.wormRumble?.(1); }
          else { st.emerge = pickEmerge(H, ctx.vel); set('warn'); ctx.audio?.wormRumble?.(1); } }
        break; }
      case 'warn': {
        const k = st.t / WORM.warnTime, E = st.emerge, R = WORM.underR * k54; ring.put(E.x, E.z, R * (.5 + .5 * ease(Math.min(1, k * 1.3)))); ring.m.material.opacity = .35 + .5 * k;
        if (Math.random() < dt * 60) emit(E.x + (Math.random() - .5) * R * 1.6, gy(E.x, E.z), E.z + (Math.random() - .5) * R * 1.6, 2, 3 + k * 5, 2);
        ctx.shake?.(.012 + .03 * k);
        if (k >= 1) { ring.m.visible = false; base.set(E.x, gy(E.x, E.z), E.z); head.copy(base); head.y -= .3 * S; face.set(0, 1, 0); st.closeTo = st.close = 0; st.acts = 0; holder.visible = true; set('rise');
          breach(E.x, E.z, 1.2); ctx.audio?.wormBurst?.(1); ctx.shake?.(.35);
          const d = dirTo(H, E.x, E.z); if (d.d < R) ctx.hurt?.(WORM.underDmg, { x: d.x, z: d.z, up: 17, push: 27 }); heading(d, 1); poseStand(); }
        break; }
      case 'rise': { // sobe reto, de boca aberta para o céu, e só no alto dobra o pescoço para o herói
        const k = Math.min(1, st.t / WORM.riseTime), d = dirTo(H, base.x, base.z); head.set(base.x + d.x * .06 * S * k, base.y + (-.3 + ease(k) * 1.0) * S, base.z + d.z * .06 * S * k); heading(d, .1); wantF.set(d.x * k * k, 1.1 - k * .7, d.z * k * k).normalize(); turnFace(dt * 7);
        if (Math.random() < dt * 40) emit(base.x, base.y, base.z, 6, 10, 9 * k54); poseStand();
        if (k >= 1) { set('roar'); ctx.audio?.wormRoar?.(1); ctx.event?.('roar'); }
        break; }
      case 'roar': {
        idleTarget(H); wantH.y += .04 * S * Math.sin(st.t * 30); st.closeTo = -.16; approach(dt, 5, 6); poseStand(); ctx.shake?.(.02);
        if (st.t > WORM.roarTime) nextAct(ctx);
        break; }
      case 'idle': {
        idleTarget(H); st.closeTo = .12 + .1 * Math.sin(st.t * 3); approach(dt, 4, 5); poseStand();
        if (st.t > (st.wait || .7) * fast) { st.wait = 0; nextAct(ctx); }
        break; }
      case 'aim': { // recua, abre a boca e trava a mira no chão: depois da trava, quem anda escapa
        const k = st.t / (WORM.aimTime * fast); if (k < WORM.aimLock) aim.set(H.x, gy(H.x, H.z), H.z);
        idleTarget(aim, .16 * ease(Math.min(1, k * 1.6))); st.closeTo = -.18; approach(dt, 7, 9); poseStand();
        ring.put(aim.x, aim.z, WORM.catchR * k54 * 1.25); ring.m.material.opacity = .4 + .5 * Math.min(1, k * 1.5);
        if (k >= 1) { mark(); set('strike'); ctx.audio?.wormBurst?.(.5); }
        break; }
      case 'strike': {
        const k = Math.min(1, st.t / WORM.strikeTime), d = dirTo(aim, base.x, base.z); t1.set(aim.x, aim.y + .05 * S, aim.z); head.lerpVectors(st.from.a, t1, k * k * (1.6 - .6 * k));
        wantF.set(d.x * .5, -.9, d.z * .5).normalize(); face.copy(st.from.f); turnFace(k * 1.5); poseStand();
        if (k >= 1) { ring.m.visible = false; emit(aim.x, aim.y, aim.z, 130, 14 * rk, 11 * k54); burstChunks(aim.x, aim.y, aim.z, 9); ctx.shake?.(.3); ctx.audio?.wormBurst?.(.9);
          const h = dirTo(H, aim.x, aim.z), high = H.y - aim.y > .16 * S;
          if (h.d < WORM.catchR * k54 && !high && grab(ctx, Math.round(WORM.biteDmg * .5))) { st.closeTo = .62; set('chew'); }
          else { st.closeTo = .45; if (h.d < WORM.biteR * k54 && !high) ctx.push?.({ x: h.x, z: h.z, up: 7, push: 11 }); goWeak(ctx, 'stuck'); } }
        break; }
      case 'chew': { // ergue o herói na boca, sacode e joga para o alto
        const k = ease(Math.min(1, st.t / .55)), d = dirTo(aim, base.x, base.z), sh = st.t > .5 ? Math.sin(st.t * 21) * .07 * S : 0;
        wantH.set(base.x + d.x * .34 * S - d.z * sh, base.y + (.1 + .5 * k) * S, base.z + d.z * .34 * S + d.x * sh); wantF.set(d.x, -.5 + 1.1 * k + (st.t > 1.35 ? 1.6 : 0), d.z).normalize(); approach(dt, 9, 8); poseStand();
        holdHero(ctx); ctx.shake?.(.025); if (st.t > 1.3) st.closeTo = -.1;
        if (st.t > 1.62) { release(ctx, 17, 24, d.x, d.z, Math.round(WORM.biteDmg * .5)); st.acts++; st.wait = 2; set('idle'); }
        break; }
      case 'stuck': { // errou: a cabeça fica cravada e ele faz força para sair
        head.set(aim.x + Math.sin(st.t * 23) * .006 * S, aim.y + (.04 + Math.max(0, Math.sin(st.t * 5)) * .035) * S, aim.z); st.closeTo = .45; poseStand();
        if (Math.random() < dt * 12) emit(aim.x, aim.y, aim.z, 4, 6, 9 * k54);
        if (st.t > WORM.stuckTime) { st.acts++; ctx.audio?.wormRoar?.(.6); emit(aim.x, aim.y, aim.z, 60, 10, 9 * k54); set('idle'); }
        break; }
      case 'spit': {
        idleTarget(H, .08); const n = Math.floor((st.t - .55) / .32); st.closeTo = st.t < .5 ? .5 : -.12; approach(dt, 6, 9); poseStand();
        if (n >= 0 && n < 3 && !st.G[n]) { st.G[n] = true; const g = globs[n], lead = n * .28; g.on = true; g.t = 0; g.a.copy(rig.mouth); g.b.set(H.x + ctx.vel.x * lead + (Math.random() - .5) * 2, 0, H.z + ctx.vel.z * lead + (Math.random() - .5) * 2); g.b.y = gy(g.b.x, g.b.z); g.m.visible = true; spitRings[n].put(g.b.x, g.b.z, WORM.spitR); emit(g.a.x, g.a.y, g.a.z, 14, 3, 5); ctx.audio?.wormBurst?.(.35); }
        if (st.t > 1.9) { st.acts++; set('idle'); }
        break; }
      case 'leapRun': { // o morro corre pela faixa pintada e rompe logo antes do herói
        const L = st.L, k = Math.min(1, st.t / (WORM.leapRun * fast)), q = (-1.5 + 1.2 * k * k) * S, x = L.x + L.dx * q, z = L.z + L.dz * q, y = gy(x, z); mound.visible = true; mound.position.set(x, y, z); mound.rotation.y = Math.atan2(L.dx, L.dz);
        if (Math.random() < dt * 90) emit(x, y, z, 5, 8, 5); lane.material.opacity = .3 + .6 * k; ctx.shake?.(.01 + .03 * k);
        if (k >= 1) { mound.visible = false; L.q = -.34 * S; st.close = 0; st.closeTo = -.16; holder.visible = true; set('leap'); poseLeap(L.q); ctx.audio?.wormRoar?.(.8); }
        break; }
      case 'leap': {
        const L = st.L, sl = leapSlope(L.q / S), step = WORM.leapSpeed * S * dt; L.q += step / Math.sqrt(1 + sl * sl); L.s += step; poseLeap(L.q);
        const y = gy(head.x, head.z);
        if (!L.out && head.y > y - .06 * S) { L.out = true; lane.visible = false; breach(head.x, head.z, 1.1); ctx.audio?.wormBurst?.(1); ctx.shake?.(.34); }
        if (L.out && !L.landed && Math.random() < dt * 50) emit(head.x, head.y - .1 * S, head.z, 4, 1, 6 * k54); // areia que cai do corpo
        if (!L.hit) { const lx = H.x - L.x, lz = H.z - L.z, side = -lx * L.dz + lz * L.dx, along = lx * L.dx + lz * L.dz;
          if (L.q >= along - .05 * S) { L.hit = true; L.sg = Math.sign(side) || 1; const near = Math.abs(along) < .3 * S && H.y - L.y < .2 * S;
            if (near && Math.abs(side) < WORM.leapLane * S && grab(ctx, Math.round(WORM.leapDmg * .5))) L.held = true;
            else if (near && Math.abs(side) < .2 * S) ctx.hurt?.(WORM.brushDmg, { x: -L.dz * L.sg, z: L.dx * L.sg, up: 7, push: 13 }); } }
        if (L.held) { holdHero(ctx); if (L.q > .42 * S) { L.held = false; release(ctx, 15, 17, -L.dz * L.sg, L.dx * L.sg, Math.round(WORM.leapDmg * .5)); } }
        if (L.out && !L.landed && L.q > .6 * S && head.y < y + .06 * S) { L.landed = L.s; st.closeTo = .5; L.px = head.x; L.pz = head.z; breach(head.x, head.z, 1); ctx.audio?.wormBurst?.(1); ctx.shake?.(.3); }
        if (L.landed) { if (Math.random() < dt * 30) emit(L.px, gy(L.px, L.pz), L.pz, 5, 7, 8 * k54); if (L.s - L.landed > LEN) backUnder(ctx, L.px, L.pz); }
        else if (st.t > 8) backUnder(ctx, head.x, head.z);
        break; }
      case 'pitWarn': {
        const k = Math.min(1, st.t / 1.25), R = WORM.pitR * S; putSwirl(R * (.4 + .6 * ease(k))); swirl.material.opacity = k * .9; swirlTex.offset.x -= dt * .25; swirlTex.offset.y += dt * .4;
        if (Math.random() < dt * 50) spiral(R); ctx.shake?.(.01 + .02 * k);
        if (k >= 1) { const y = gy(st.x, st.z); base.set(st.x, y - .5 * S, st.z); head.copy(base); face.set(0, 1, 0); st.close = .3; st.closeTo = -.2; holder.visible = true; set('pit'); ctx.audio?.wormRoar?.(.9); }
        break; }
      case 'pit': {
        const R = WORM.pitR * S, y = gy(st.x, st.z), k = Math.min(1, st.t / .5), d = dirTo(H, st.x, st.z); head.set(st.x, y + (-.5 + ease(k) * .53) * S, st.z); face.set(Math.sin(st.t * 2) * .12, 1, Math.cos(st.t * 2) * .12).normalize(); poseStand();
        swirlTex.offset.x -= dt * .5; swirlTex.offset.y += dt * .9; if (Math.random() < dt * 80) spiral(R); ctx.shake?.(.02);
        if (d.d < R && H.y - gy(H.x, H.z) < 2.5) { const p = WORM.pitPull, f = (p[0] + (p[1] - p[0]) * (1 - d.d / R)) * k; ctx.pull?.(-d.x * f, -d.z * f, dt); }
        if (d.d < .12 * S && k >= 1 && H.y - y < .1 * S && grab(ctx, Math.round(WORM.pitDmg * .5))) { swirl.visible = false; st.closeTo = .7; st.G = d; set('swallow'); }
        else if (st.t > WORM.pitTime) { st.closeTo = .5; swirl.visible = false; emit(st.x, y, st.z, 80, 10, 10 * k54); ctx.audio?.wormBurst?.(.8); ctx.shake?.(.2); aim.set(st.x, y, st.z); goWeak(ctx, 'tired'); }
        break; }
      case 'swallow': { // engoliu na cova: fecha, incha e cospe para cima como um gêiser
        const k = Math.min(1, st.t / .9); head.set(st.x, gy(st.x, st.z) + (.03 - .1 * Math.sin(k * 3.14)) * S, st.z); poseStand(); holdHero(ctx, .5); ctx.shake?.(.03);
        if (st.t > .95) { const d = st.G; breach(st.x, st.z, 1); ctx.audio?.wormBurst?.(1); release(ctx, 22, 24, d.x, d.z, Math.round(WORM.pitDmg * .5)); toDive(); }
        break; }
      case 'tired': {
        head.set(aim.x, aim.y + (.05 + .015 * Math.sin(st.t * 4)) * S, aim.z); face.set(Math.sin(st.t * 1.4) * .3, 1, Math.cos(st.t * 1.1) * .3).normalize(); st.closeTo = .3 + .15 * Math.sin(st.t * 4); poseStand();
        if (st.t > WORM.tiredTime) toDive();
        break; }
      case 'stun': { // levou golpe demais: tomba de lado na areia
        const k = Math.min(1, st.t / .6), d = st.G; aim.set(base.x + d.x * .62 * S, 0, base.z + d.z * .62 * S); aim.y = gy(aim.x, aim.z) + (.11 + .01 * Math.sin(st.t * 3)) * S; head.lerpVectors(st.from.a, aim, k * k); heading(d, .12); wantF.set(d.x, -.12, d.z).normalize(); turnFace(dt * 8); st.closeTo = .25 + .12 * Math.sin(st.t * 3); poseStand();
        if (k >= 1 && !d.hit) { d.hit = true; emit(aim.x, aim.y - .1 * S, aim.z, 120, 10, 13 * k54); ctx.shake?.(.34); ctx.audio?.wormBurst?.(1); }
        if (st.t > WORM.stunTime) toDive();
        break; }
      case 'dive': { // endireita e recolhe o corpo pelo mesmo buraco
        const k = Math.min(1, st.t / 1.5), y = gy(base.x, base.z), F = st.from; aim.set(base.x, y + Math.max(.18 * S, (F.a.y - y) * .7), base.z);
        if (k < .5) head.lerpVectors(F.a, aim, ease(k * 2)); else { wantH.set(base.x, y - .5 * S, base.z); head.lerpVectors(aim, wantH, (k - .5) ** 2 * 4); }
        wantF.set(0, 1, 0); face.copy(F.f); if (F.f.y < -.95) face.x += .1; turnFace(ease(Math.min(1, k * 1.8))); poseStand(); if (Math.random() < dt * 30) emit(base.x, y, base.z, 5, 8, 8 * k54);
        if (k >= 1) backUnder(ctx, base.x, base.z);
        break; }
      case 'die': { // último urro para o céu, desaba e a areia o engole
        const d = st.G, y0 = gy(base.x, base.z), F = st.from; aim.set(base.x, y0 + .66 * S, base.z);
        if (st.t < 1.1) { head.lerpVectors(F.a, aim, ease(st.t / 1.1)); wantF.set(d.x * .2, 1, d.z * .2).normalize(); turnFace(dt * 6); st.closeTo = -.2; ctx.shake?.(.03); }
        else if (st.t < 1.75) { const k = (st.t - 1.1) / .65; wantH.set(base.x + d.x * .66 * S, 0, base.z + d.z * .66 * S); wantH.y = gy(wantH.x, wantH.z) + .1 * S; head.lerpVectors(aim, wantH, k * k); heading(d, .12); wantF.set(d.x, -.1, d.z).normalize(); turnFace(dt * 8); }
        else { if (!d.hit) { d.hit = true; const y = gy(head.x, head.z); emit(head.x, y, head.z, 200, 13, 15 * k54); burstChunks(head.x, y, head.z, 9); ctx.shake?.(.45); ctx.audio?.wormBurst?.(1); st.closeTo = .3; }
          if (st.t > 3) { const s = dt * S * .13 * Math.min(1, st.t - 3); head.y -= s; base.y -= s; if (Math.random() < dt * 40) emit(head.x, gy(head.x, head.z), head.z, 4, 4, 12 * k54); } }
        poseStand(); if (st.t > 5.4) { holder.visible = false; set('dead'); }
        break; }
    }
  }
  function nextAct(ctx) {
    const f = st.force; if (f === 'spit' || f === 'bite') { st.force = null; if (f === 'spit') { st.G = []; set('spit'); } else set('aim'); return; }
    if (st.acts >= (young ? 1 : 2) + (st.hp < st.maxHp * .5 ? 1 : 0)) { toDive(); return; }
    const e = dirTo(ctx.hero, base.x, base.z), d = e.d;
    if (d < .3 * S && ctx.hero.y - base.y < .15 * S) { // colado no corpo: o urro levanta a areia e empurra para longe, onde a boca alcança
      emit(base.x, base.y, base.z, 160, 7, 24 * k54); ctx.audio?.wormRoar?.(.9); ctx.shake?.(.2); ctx.push?.({ x: e.x, z: e.z, up: 6, push: 26 }); st.wait = 1; st.closeTo = -.2; set('idle'); return; }
    if (d > 1.1 * S) { if (d < 1.9 * S && st.last !== 'spit') { st.last = 'spit'; st.G = []; set('spit'); } else toDive(); return; } // longe demais: cospe, ou volta a caçar por baixo
    st.last = st.last === 'bite' && Math.random() < .55 ? 'spit' : 'bite'; if (st.last === 'spit') { st.G = []; set('spit'); } else set('aim');
  }
  const putSwirl = R => { swirl.visible = true; swirlD.put((v, u, p, i) => { const a = u * Math.PI * 2, r = R * v, x = st.x + Math.cos(a) * r, z = st.z + Math.sin(a) * r; p[i] = x; p[i + 1] = gy(x, z) + .1; p[i + 2] = z; }); };
  function spiral(R) { const i = pi++ % NP, a = Math.random() * 6.283, c = Math.cos(a), s = Math.sin(a), r = R * (.5 + Math.random() * .5), x = st.x + c * r, z = st.z + s * r; pp[i * 3] = x; pp[i * 3 + 1] = gy(x, z) + .3; pp[i * 3 + 2] = z; pv[i * 3] = -(c + s) * 9; pv[i * 3 + 1] = 5; pv[i * 3 + 2] = (c - s) * 9; plife[i] = 1.1; }
  function spitUpdate(dt, ctx) { globs.forEach((g, i) => { if (!g.on) return; g.t += dt; const k = Math.min(1, g.t / g.dur); g.m.position.lerpVectors(g.a, g.b, k); g.m.position.y += Math.sin(k * Math.PI) * 9; g.m.rotation.x += dt * 7; g.m.rotation.z += dt * 5; spitRings[i].m.material.opacity = .35 + .55 * k; if (Math.random() < dt * 30) emit(g.m.position.x, g.m.position.y, g.m.position.z, 1, 0, 1);
    if (k >= 1) { g.on = false; g.m.visible = false; spitRings[i].m.visible = false; emit(g.b.x, g.b.y, g.b.z, 45, 9, 7); ctx.shake?.(.1); ctx.audio?.wormBurst?.(.3); const H = ctx.hero, d = dirTo(H, g.b.x, g.b.z); if (d.d < WORM.spitR && H.y - g.b.y < 3) ctx.hurt?.(WORM.spitDmg, { x: d.x, z: d.z, up: 5, push: 6 }); } }); }

  /** Ponto da pele mais perto do herói, na altura dele. d < 0 = o herói está dentro do corpo. null = fora de alcance ou enterrado. */
  const near = { x: 0, z: 0, d: 1e9, nx: 0, nz: 1 };
  function nearest(H) {
    near.d = 1e9; if (!holder.visible || st.mode === 'dead') return null;
    const test = (x, y, z, r) => { const dy = Math.abs(H.y + .9 - y); if (dy >= r + .9) return; const rr = dy < r ? Math.sqrt(r * r - dy * dy) : 0, dx = H.x - x, dz = H.z - z, L = Math.hypot(dx, dz) || 1e-3, d = L - rr; if (d < near.d) { near.d = d; near.nx = dx / L; near.nz = dz / L; near.x = x + dx / L * rr; near.z = z + dz / L * rr; } };
    for (let i = 0; i < 4; i++) test(rig.mouth.x - rig.dir.x * i * .09 * S, rig.mouth.y - rig.dir.y * i * .09 * S, rig.mouth.z - rig.dir.z * i * .09 * S, rig.radius * (i ? 1 - Math.max(0, st.close) * .4 / i : .85 - Math.max(0, st.close) * .5));
    const B = rig.spine; for (let i = 0; i < B.length - 1; i++) { const a = B[i], b = B[i + 1], r = rig.body * (i < 6 ? 1 : 1 - (i - 5) * .14); for (let k = 0; k < 4; k++) { const t = k / 4; test(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t, r); } }
    return near.d < 1e8 ? near : null;
  }
  const weak = () => WEAK_MODES.includes(st.mode);
  /** Tira vida. Devolve o dano real (cabeça presa, cansado ou tombado sofre mais). */
  function hurt(dmg, ctx) {
    if (st.dead || st.mode === 'off' || !(dmg > 0)) return 0; const w = weak(), real = Math.min(st.hp, Math.round(dmg * (w ? WORM.weak : 1))), cap = st.maxHp * WORM.stunAt; st.hp -= real; st.stagger += real;
    const d = dirTo(ctx.hero, base.x, base.z);
    if (st.hp <= 0) { st.dead = true; if (st.caught) release(ctx, 8, 6, d.x, d.z, 1); hideMarks(); if (st.mode === 'leap') { const L = st.L; base.set(L.x + L.dx * .3 * S, 0, L.z + L.dz * .3 * S); base.y = gy(base.x, base.z); } mark(); st.G = { x: -d.z, z: d.x }; set('die'); ctx.audio?.wormRoar?.(1); ctx.event?.('dead'); }
    else if (w) st.stagger = Math.min(st.stagger, cap * .5);
    else if (st.stagger >= cap && ['idle', 'roar', 'aim', 'spit'].includes(st.mode)) { st.stagger = 0; hideMarks(); mark(); st.G = { x: -d.z, z: d.x }; ctx.audio?.wormRoar?.(.8); goWeak(ctx, 'stun'); }
    return real;
  }
  function pickEmerge(H, v) { const m = st.force; if (m === 'under' || m === 'front') st.force = null; if (m === 'under' || m === 'spit' || m === 'bite') return { mode: 'under', x: H.x, z: H.z }; if (m !== 'front') return chooseEmergence(H, v);
    const sp = Math.hypot(v.x, v.z), d = dirTo(H, st.x, st.z), dx = sp > .5 ? v.x / sp : d.x, dz = sp > .5 ? v.z / sp : d.z; return { mode: 'front', x: H.x + dx * 26, z: H.z + dz * 26 }; }
  return { holder, fx, rig, st, update, nearest, hurt, weak,
    spawn(H, from = WORM.stalkFrom) { const a = Math.random() * 6.283; st.x = H.x + Math.cos(a) * from; st.z = H.z + Math.sin(a) * from; st.hp = st.maxHp; st.dead = false; st.stagger = 0; st.next = st.last = st.force = null; holder.visible = false; set('stalk'); },
    reset() { set('off'); hideMarks(); st.caught = false; holder.visible = mound.visible = false; st.hp = st.maxHp; st.dead = false; } };
}

const REST = () => WORM.cooldown[0] + Math.random() * (WORM.cooldown[1] - WORM.cooldown[0]);
/** O bando: quem existe, de quem é a vez, foco da barra de vida e vitória. */
export function createWormPack(THREE, gltf, { heightAt, wins = 0, low = false, forca = 1 } = {}) {
  const holder = new THREE.Group(), fx = new THREE.Group(), worms = []; let cd = WORM.firstDelay, on = false, turn = null, focus = null, bag = [], gap = 0, n = 0;
  const grow = q => { while (worms.length < q) { const i = worms.length, w = createSandworm(THREE, gltf, { heightAt, scale: WORM.scales[i], hp: Math.round(WORM.hp[i] * forca), young: i > 0 }); worms.push(w); holder.add(w.holder); fx.add(w.fx); } };
  grow(1); let team = [worms[0]];
  const alive = () => team.filter(w => !w.st.dead);
  function start(H, q, from) { grow(q); team = worms.slice(0, q); on = true; turn = null; gap = 0; bag = []; team.forEach((w, i) => w.spawn(H, from + i * 25)); focus = team[0]; }
  function stop() { on = false; for (const w of worms) w.reset(); focus = turn = null; cd = REST(); }
  // o salto vem primeiro: é o golpe que apresenta o monstro
  const pick = w => { if (w !== worms[0]) return Math.random() < .55 ? 'leap' : 'stand'; if (!bag.length) bag = ['leap', 'stand', 'pit', 'stand']; return bag.shift(); };
  const score = (w, H) => { const q = w.nearest(H); return q ? q.d - (w.weak() ? 8 : 0) : 1e6; };
  function update(dt, ctx) {
    if (!on) { for (const w of worms) w.update(dt, ctx); if (ctx.busy || !ctx.allowed || (cd -= dt) > 0) return; start(ctx.hero, wormPackSize(wins, low), WORM.stalkFrom); ctx.event?.('start', team.length); }
    // a vez passa quando o golpe acaba; no bando, o próximo já vem enquanto o outro está preso na areia
    gap -= dt; if (turn && (turn.st.dead || turn.passed || (team.length > 1 && turn.weak()))) { turn.passed = false; turn = null; gap = alive().length > 1 ? .5 : 1.2; }
    if (!turn && gap <= 0) { turn = alive().filter(w => w.st.mode === 'stalk').sort((a, b) => (a.lastTurn || 0) - (b.lastTurn || 0))[0] || null; if (turn) { turn.lastTurn = ++n; turn.passed = false; } }
    for (const w of team) w.update(dt, { ...ctx, token: w === turn, pick: () => pick(w), done: () => { if (w === turn) w.passed = true; }, event: (t, a) => ctx.event?.(t, a, w) });
    const live = alive();
    if (!live.length) { if (team.every(w => w.st.mode === 'dead')) { on = false; focus = turn = null; wins++; cd = WORM.afterWin; ctx.event?.('win', team.length); } return; }
    if (live.every(w => w.st.mode === 'off')) { stop(); ctx.event?.('lost'); return; }
    let best = focus && !focus.st.dead ? focus : live[0], bd = score(best, ctx.hero) - 4; for (const w of live) { const d = score(w, ctx.hero); if (d < bd) { bd = d; best = w; } } focus = best;
  }
  return { holder, fx, update, stop,
    get on() { return on; }, get focus() { return focus; }, get team() { return team; }, get wins() { return wins; }, alive: () => alive().length,
    /** Alvo na altura do herói (null = todos debaixo da areia). */
    target: H => focus && !focus.st.dead ? focus.nearest(H) : null,
    hurt: (dmg, ctx) => focus ? focus.hurt(dmg, { ...ctx, event: (t, a) => ctx.event?.(t, a, focus) }) : 0,
    /** QA/ADM: força um golpe já ('leap', 'pit', 'bite', 'spit', 'under', 'front'), com `q` vermes. */
    force(H, mode = 'under', q = 0) { if (!on || (q && q !== team.length)) { for (const w of worms) w.reset(); start(H, q || 1, 40); } const w = team.find(v => !v.st.dead) || team[0]; if (w.st.mode !== 'stalk') { const hp = w.st.hp; w.reset(); w.spawn(H, 34); if (hp > 0) w.st.hp = hp; } w.st.force = mode; w.st.t = 1; w.st.x = H.x + 26; w.st.z = H.z - 18; turn = w; w.lastTurn = ++n; w.passed = false; gap = 0; },
    state: () => ({ on, wins, cd: +cd.toFixed(1), n: team.length, alive: on ? alive().length : 0, turn: turn ? team.indexOf(turn) : -1, focus: focus ? team.indexOf(focus) : -1, mode: (focus || worms[0]).st.mode, visible: (focus || worms[0]).holder.visible,
      worms: team.map(w => ({ mode: w.st.mode, hp: w.st.hp, max: w.st.maxHp, close: +w.st.close.toFixed(2), caught: w.st.caught, lane: w.st.mode === 'leapRun' ? [w.st.L.dx, w.st.L.dz] : null, mouth: w.rig.mouth.toArray().map(v => +v.toFixed(1)) })) }) };
}
