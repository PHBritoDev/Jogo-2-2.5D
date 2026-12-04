/**
 * MOD 391 — colisão estática rápida para arenas grandes.
 * Antes, cada consulta de voo/pouso (segmento livre, teto) fazia Raycaster.intersectObject na malha INTEIRA da arena
 * (centenas de milhares de triângulos, sem BVH) várias vezes por quadro: o voo da Ganância caía para ~5 fps.
 * Aqui os triângulos são copiados UMA vez em espaço de mundo para uma grade uniforme; cada raio percorre só as células
 * que atravessa (DDA 3D) e testa só os triângulos delas (Möller–Trumbore, respeitando o lado do material como o Three).
 */
const FRONT = 0, BACK = 1, DOUBLE = 2;

export function buildTriGrid(root, { cell = 2.5, accept } = {}) {
  root.updateMatrixWorld(true);
  const chunks = []; let n = 0;
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return;
    if (accept && !accept(o)) return;
    const pos = o.geometry.attributes.position; if (!pos) return;
    const m = Array.isArray(o.material) ? o.material : [o.material];
    const side = m.some(x => x && x.side === 2) ? DOUBLE : m[0] && m[0].side === 1 ? BACK : FRONT;
    const idx = o.geometry.index, cnt = idx ? idx.count : pos.count, e = o.matrixWorld.elements;
    const tri = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      const v = idx ? idx.getX(i) : i, x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
      tri[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; tri[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; tri[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    chunks.push({ tri, side, count: Math.floor(cnt / 3) }); n += Math.floor(cnt / 3);
  });
  const T = new Float32Array(n * 9), S = new Uint8Array(n); let k = 0;
  for (const c of chunks) { T.set(c.tri.subarray(0, c.count * 9), k * 9); S.fill(c.side, k, k + c.count); k += c.count; }
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < T.length; i += 3) { const x = T[i], y = T[i + 1], z = T[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  if (!n) return { n: 0, segClear: () => true, rayFirst: () => null };
  const pad = .01; x0 -= pad; y0 -= pad; z0 -= pad; x1 += pad; y1 += pad; z1 += pad;
  const nx = Math.max(1, Math.ceil((x1 - x0) / cell)), ny = Math.max(1, Math.ceil((y1 - y0) / cell)), nz = Math.max(1, Math.ceil((z1 - z0) / cell));
  const cells = new Map(), cl = (v, lo, m) => Math.min(m - 1, Math.max(0, Math.floor((v - lo) / cell)));
  for (let t = 0; t < n; t++) {
    const b = t * 9, ax = Math.min(T[b], T[b + 3], T[b + 6]), bx = Math.max(T[b], T[b + 3], T[b + 6]), ay = Math.min(T[b + 1], T[b + 4], T[b + 7]), by = Math.max(T[b + 1], T[b + 4], T[b + 7]), az = Math.min(T[b + 2], T[b + 5], T[b + 8]), bz = Math.max(T[b + 2], T[b + 5], T[b + 8]);
    const i0 = cl(ax, x0, nx), i1 = cl(bx, x0, nx), j0 = cl(ay, y0, ny), j1 = cl(by, y0, ny), k0 = cl(az, z0, nz), k1 = cl(bz, z0, nz);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let q = k0; q <= k1; q++) { const key = i + nx * (j + ny * q); let L = cells.get(key); if (!L) cells.set(key, L = []); L.push(t); }
  }
  const stamp = new Uint32Array(n); let gen = 0, bestTri = -1;
  // Möller–Trumbore; devolve t (ou -1)
  function hitTri(t, ox, oy, oz, dx, dy, dz, tmax) {
    const b = t * 9, ax = T[b], ay = T[b + 1], az = T[b + 2];
    const e1x = T[b + 3] - ax, e1y = T[b + 4] - ay, e1z = T[b + 5] - az, e2x = T[b + 6] - ax, e2y = T[b + 7] - ay, e2z = T[b + 8] - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz, s = S[t];
    if (s === FRONT ? det < 1e-9 : s === BACK ? det > -1e-9 : Math.abs(det) < 1e-9) return -1;
    const inv = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) return -1;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) return -1;
    const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; return tt >= 0 && tt <= tmax ? tt : -1;
  }
  // percorre o raio (dir unitária) até tmax; any=true para no primeiro acerto
  function cast(ox, oy, oz, dx, dy, dz, tmax, any) {
    let tn = 0, tf = tmax; // recorte na caixa
    for (const [o, d, lo, hi] of [[ox, dx, x0, x1], [oy, dy, y0, y1], [oz, dz, z0, z1]]) {
      if (Math.abs(d) < 1e-12) { if (o < lo || o > hi) return -1; continue; }
      let a = (lo - o) / d, c = (hi - o) / d; if (a > c) { const w = a; a = c; c = w; } if (a > tn) tn = a; if (c < tf) tf = c; if (tn > tf) return -1;
    }
    gen = (gen + 1) >>> 0; if (gen === 0) { stamp.fill(0); gen = 1; }
    const sx = ox + dx * tn, sy = oy + dy * tn, sz = oz + dz * tn;
    let i = cl(sx, x0, nx), j = cl(sy, y0, ny), q = cl(sz, z0, nz);
    const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1, sq = dz > 0 ? 1 : -1;
    const nb = (v, lo, s, d, idx) => Math.abs(d) < 1e-12 ? Infinity : ((lo + (idx + (s > 0 ? 1 : 0)) * cell) - v) / d;
    let tx = tn + nb(sx, x0, si, dx, i), ty = tn + nb(sy, y0, sj, dy, j), tz = tn + nb(sz, z0, sq, dz, q);
    const ddx = Math.abs(dx) < 1e-12 ? Infinity : cell / Math.abs(dx), ddy = Math.abs(dy) < 1e-12 ? Infinity : cell / Math.abs(dy), ddz = Math.abs(dz) < 1e-12 ? Infinity : cell / Math.abs(dz);
    let best = -1; bestTri = -1;
    for (let guard = 0; guard < 4096; guard++) {
      const L = cells.get(i + nx * (j + ny * q));
      if (L) for (let m = 0; m < L.length; m++) { const t = L[m]; if (stamp[t] === gen) continue; stamp[t] = gen; const h = hitTri(t, ox, oy, oz, dx, dy, dz, best >= 0 ? best : tmax); if (h >= 0) { if (any) return h; best = h; bestTri = t; } }
      const exit = Math.min(tx, ty, tz); if (best >= 0 && best <= exit) return best; if (exit > tf) break;
      if (tx <= ty && tx <= tz) { i += si; tx += ddx; if (i < 0 || i >= nx) break; } else if (ty <= tz) { j += sj; ty += ddy; if (j < 0 || j >= ny) break; } else { q += sq; tz += ddz; if (q < 0 || q >= nz) break; }
    }
    return best;
  }
  return {
    n, cells: cells.size,
    /** distância do primeiro triângulo no raio (dir normalizada aqui), ou null */
    rayFirst(ox, oy, oz, dx, dy, dz, far = Infinity) { const L = Math.hypot(dx, dy, dz) || 1, h = cast(ox, oy, oz, dx / L, dy / L, dz / L, far, false); return h >= 0 ? h : null; },
    /** primeiro acerto com a normal geométrica do triângulo (virada contra o raio quando o lado é duplo) */
    rayHit(ox, oy, oz, dx, dy, dz, far = Infinity) {
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L; const h = cast(ox, oy, oz, dx, dy, dz, far, false); if (h < 0) return null;
      const b = bestTri * 9, e1x = T[b + 3] - T[b], e1y = T[b + 4] - T[b + 1], e1z = T[b + 5] - T[b + 2], e2x = T[b + 6] - T[b], e2y = T[b + 7] - T[b + 1], e2z = T[b + 8] - T[b + 2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      if (S[bestTri] === BACK || (S[bestTri] === DOUBLE && nx * dx + ny * dy + nz * dz > 0)) { nx = -nx; ny = -ny; nz = -nz; }
      return { t: h, x: ox + dx * h, y: oy + dy * h, z: oz + dz * h, nx, ny, nz };
    },
    /** mesmo contrato do greedSegClear antigo: raio central + 4 deslocados por r no plano perpendicular */
    segClear(ax, ay, az, bx, by, bz, r = 0) {
      let dx = bx - ax, dy = by - ay, dz = bz - az; const L = Math.hypot(dx, dy, dz); if (L < 1e-3) return true; dx /= L; dy /= L; dz /= L;
      let ux = 0, uy = 1, uz = 0; if (Math.abs(dy) > .9) { ux = 1; uy = 0; }
      let rx = dy * uz - dz * uy, ry = dz * ux - dx * uz, rz = dx * uy - dy * ux; const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
      ux = ry * dz - rz * dy; uy = rz * dx - rx * dz; uz = rx * dy - ry * dx;
      if (cast(ax, ay, az, dx, dy, dz, L, true) >= 0) return false;
      if (r > 0) for (const [u, v] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (cast(ax + rx * u + ux * v, ay + ry * u + uy * v, az + rz * u + uz * v, dx, dy, dz, L, true) >= 0) return false;
      return true;
    },
  };
}
