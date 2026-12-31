import { softParticles, ribbons, hash } from './celestial-fxkit3d.js';
/**
 * Mod 389 — NOVO DASH (ref. 20261129_225356_1): arrancada rápida que deixa no ar uma LINHA fina e muito brilhante, levemente
 * ondulada, na altura da cintura, que fica um instante para trás e some da cauda para a ponta, com poucas faíscas subindo.
 * Usado pelo protagonista, pelos quatro Bispos e pela Ganância (os Demônios mantêm o dash antigo).
 * Também desenha as PENAS das investidas aéreas dos Bispos (malha de pena instanciada, cor da asa, gira, cai e freia).
 * Buffers fixos: 1 fita + 1 partícula + 1 malha instanciada.
 */
export const DASH_COLORS = Object.freeze({ hero: [1, .9, .55], vhazrael: [.85, .3, 1], vorgazhek: [.55, .7, 1], zarkhael: [1, .35, .25], veraxion: [.45, .75, 1], greedA: [1, .78, .3], greedB: [1, .35, .75], bandit: [.8, .16, .1], banditR: [.45, .7, 1], banditP: [.9, .3, .1], mestra: [1, .55, .8], campeao: [1, .74, .22] }); // Mod 481: Cobradores
export const FEATHER_COLORS = Object.freeze({ vhazrael: 0x120a18, vorgazhek: 0x1b2238, zarkhael: 0x2a0c0c, veraxion: 0xd8dce8 });
export function createDashStreaks(T, scene) {
  const root = new T.Group(); root.name = 'DashStreaks'; scene.add(root);
  const rib = ribbons(T, 700, { flow: 22 }), glow = softParticles(T, 240); root.add(rib.mesh, glow.mesh);
  const trails = new Map(), LIFE = .7, MAXP = 40; let time = 0, low = false;
  // pena: haste + vexilo assimétrico, levemente curvada
  const fs = new T.Shape(); fs.moveTo(0, 0); fs.quadraticCurveTo(.07, .16, .015, .42); fs.quadraticCurveTo(-.05, .18, 0, 0); const fGeo = new T.ShapeGeometry(fs, 5); fGeo.translate(0, -.2, 0);
  { const p = fGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 5) * .02); fGeo.computeVertexNormals(); }
  const FN = 72, fMat = new T.MeshStandardMaterial({ roughness: .55, metalness: .15, side: T.DoubleSide }), feathers = new T.InstancedMesh(fGeo, fMat, FN);
  feathers.instanceColor = new T.InstancedBufferAttribute(new Float32Array(FN * 3), 3); feathers.instanceMatrix.setUsage(T.DynamicDrawUsage); feathers.frustumCulled = false; feathers.count = 0; root.add(feathers);
  const F = Array.from({ length: FN }, () => ({ on: false, p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3(), age: 0, life: 3 })); let fc = 0;
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), C = new T.Color();
  return {
    /** chamado a cada quadro enquanto o ator está no dash (on=true); ao parar, o rastro fica e desbota */
    sample(id, x, y, z, color, on) { let tr = trails.get(id); if (!on) { if (tr) tr.live = false; return; }
      if (!tr || !tr.live) { tr = { pts: [], live: true, col: color, seed: hash(time * 7.3 + trails.size) * 50 }; trails.set(id + ':' + time, tr); trails.set(id, tr); }
      const last = tr.pts[tr.pts.length - 1]; if (last && Math.hypot(x - last[0], z - last[2]) < .12) return; if (tr.pts.length < MAXP) tr.pts.push([x, y, z, time]);
      if (!low && Math.random() < .5) glow.add(x, y - .3, z, .03, .03, ...color, .9, 2, 0, Math.random()); },
    feather(x, y, z, hex, vx = 0, vy = 0, vz = 0) { const f = F[fc]; C.setHex(hex); f.c = [C.r, C.g, C.b]; fc = (fc + 1) % FN; f.on = true; f.age = 0; f.life = 2.4 + Math.random() * 1.2;
      f.p.set(x, y, z); f.v.set(vx + (Math.random() - .5) * 1.6, vy + Math.random() * .8, vz + (Math.random() - .5) * 1.6); f.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); f.w.set((Math.random() - .5) * 9, (Math.random() - .5) * 5, (Math.random() - .5) * 9); },
    update(dt, camera, quality = 1, ground) { time += dt; low = quality === 0; rib.begin(camera, time); glow.begin();
      for (const [k, tr] of trails) { if (k.includes(':')) { if (!tr.pts.length || time - tr.pts[tr.pts.length - 1][3] > LIFE + .1) trails.delete(k); continue; }
        if (!tr.live && (!tr.pts.length || time - tr.pts[tr.pts.length - 1][3] > LIFE)) trails.delete(k); }
      const seen = new Set(); for (const [k, tr] of trails) { if (seen.has(tr)) continue; seen.add(tr); const P = tr.pts, n = P.length; if (n < 2) continue; const c = tr.col;
        for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], fa = 1 - (time - a[3]) / LIFE, fb = 1 - (time - b[3]) / LIFE; if (fb <= 0) continue;
          const wa = Math.sin(i * 1.7 + tr.seed) * .06, wb = Math.sin((i + 1) * 1.7 + tr.seed) * .06; // ondulação fina (como a linha da referência)
          rib.seg(a[0], a[1] + wa, a[2], b[0], b[1] + wb, b[2], .028 * Math.max(0, fa), .034 * fb, [c[0], c[1], c[2], .95 * Math.max(0, fa)], [1, 1, 1, fb]);
          if (!low) rib.seg(a[0], a[1] + wa, a[2], b[0], b[1] + wb, b[2], .09 * Math.max(0, fa), .1 * fb, [c[0], c[1], c[2], .22 * Math.max(0, fa)], [c[0], c[1], c[2], .28 * fb]); } }
      let fn = 0; for (let i = 0; i < FN; i++) { const f = F[i]; if (!f.on) continue; f.age += dt; if (f.age > f.life) { f.on = false; continue; }
        f.v.y -= 2.2 * dt; f.v.multiplyScalar(Math.exp(-dt * 2.4)); f.v.x += Math.sin(time * 3 + i) * .6 * dt; f.p.addScaledVector(f.v, dt); const gy = ground ? ground(f.p.x, f.p.z) + .02 : -1e9;
        if (f.p.y <= gy) { f.p.y = gy; f.v.set(0, 0, 0); f.w.multiplyScalar(.9); } f.r.x += f.w.x * dt; f.r.y += f.w.y * dt; f.r.z += f.w.z * dt;
        const s = f.age > f.life - .5 ? (f.life - f.age) / .5 : Math.min(1, f.age * 8); Q.setFromEuler(f.r); M.compose(f.p, Q, S.set(s, s, s)); feathers.setMatrixAt(fn, M); feathers.instanceColor.setXYZ(fn, f.c[0], f.c[1], f.c[2]); fn++; }
      feathers.count = fn; feathers.instanceMatrix.needsUpdate = true; if (fn) feathers.instanceColor.needsUpdate = true; rib.end(); glow.end(); },
    clear() { trails.clear(); for (const f of F) f.on = false; feathers.count = 0; },
    stats() { return { trails: trails.size, feathers: F.filter(f => f.on).length, rib: rib.used }; },
    dispose() { scene.remove(root); rib.dispose(); glow.dispose(); fGeo.dispose(); fMat.dispose(); }
  };
}
