/* A1 — Varredura do mundo (roda DENTRO da página, com ?debug3d=1).
   Instala window.__varredura.tile({x,z,r,step}) → defeitos dessa área:
   - flutuando: peça cuja base fica acima do chão real (relevo + apoios do herói) sem encostar em nada;
   - enterrado / afundado: peça inteira abaixo do chão, ou peça pequena com mais da metade enterrada;
   - parede-invisivel: ponto bloqueado para o herói sem nenhuma geometria visível entre o joelho e a cabeça;
   - sem-colisao: peça alta e larga apoiada no chão que o herói atravessa;
   - fresta: céu / fim de mapa visto por baixo do horizonte (crackScan do jogo).
   Quase todo o cenário é malha FUNDIDA (uma malha de 250 m com centenas de peças), então a "peça" aqui é a ilha de
   vértices conectados dentro da malha (cada caixa/cilindro/modelo original), e ilhas que se encostam viram um grupo. */
(() => {
  const D = window.SevenSinsDebug3D; if (!D) throw new Error('abra com ?debug3d=1');
  const { scene, THREE, player } = D.ctx();
  /** O herói em pé em y bloqueia em (x,z)? (o colisor do jogo mede degraus a partir dos pés) */
  const blockedFeet = (x, z, y) => { const y0 = player.position.y; player.position.y = y; try { return D.collisionAt(x, z); } finally { player.position.y = y0; } };
  const SKIP = /ceu|céu|sky|nuvem|cloud|neblina|nevoa|névoa|agua|água|water|lago|ocean|grama|grass|capim|flor\b|flores|flower|petal|pétala|particula|partícula|vfx|trail|rastro|glow|brilho|halo|sombra-|shadow|decal|poeira|dust|fumaça|smoke|faisca|faísca|chuva|\brain\b|ceu-estrel|moon-disc|horizonte|serras-distantes|far-ridge|backdrop|reticle|marker|marcador|indicador|anel-guia|seta-guia|hand ?mount|espada|sword|hero|herói|heroi|player|prota|davi|anjo|enemy|inimigo|demon|demônio|bispo|boss|npc|morador|vendedor|carregador|crian|animal|fauna|bird|passaro|pássaro|cavalo|horse|peixe|fish|borboleta|vagalume|firefly|fluido|lava-flu|brasas-ar|cinza-ar|ash-fx|cinzas3d/i;
  const VEG = /junco|taboa|fern|samambai|vine|cipo|cipó|impostor|bush|arbusto|moita|leaves|folha|copa|canopy|capim|reed|sapê|sape\b/i;
  const ROCK = /rocha|rochedo|rock|pedra|seixo|pebble|boulder|afloramento|calhau|cascalho|stone/i; // pedra meio enterrada é o normal
  const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _v = new THREE.Vector3(), _b = new THREE.Box3();
  const visibleUp = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const pathName = o => { const n = []; for (let q = o; q && q !== scene && n.length < 4; q = q.parent) n.push(q.name || q.type); return n.join(' < '); };
  const skip = o => { for (let q = o; q && q !== scene; q = q.parent) if (q.isBone || q.name && SKIP.test(q.name)) return true; return false; }; // preso a osso = acessório de personagem
  const ghost = m => { const a = Array.isArray(m) ? m : [m]; return a.every(x => !x || x.visible === false || x.transparent && x.opacity < .5 || x.blending === THREE.AdditiveBlending || x.colorWrite === false); };

  /** Ilhas de vértices conectados de uma geometria (por posição quantizada, cache por geometria). */
  const islandCache = new WeakMap();
  function islands(g) {
    let c = islandCache.get(g); if (c) return c;
    const P = g.attributes.position, n = P.count, parent = new Int32Array(n), key = new Map();
    const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    const join = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
    for (let i = 0; i < n; i++) { parent[i] = i; const k = Math.round(P.getX(i) * 500) + ',' + Math.round(P.getY(i) * 500) + ',' + Math.round(P.getZ(i) * 500); const j = key.get(k); if (j === undefined) key.set(k, i); else join(i, j); }
    const idx = g.index; const tri = idx ? idx.count / 3 : n / 3;
    for (let t = 0; t < tri; t++) { const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, d = idx ? idx.getX(t * 3 + 2) : t * 3 + 2; join(a, b); join(b, d); }
    const root = new Int32Array(n), ids = new Map(); for (let i = 0; i < n; i++) { const r = find(i); let id = ids.get(r); if (id === undefined) ids.set(r, id = ids.size); root[i] = id; }
    c = { root, count: ids.size }; islandCache.set(g, c); return c;
  }

  /** Peças (ilhas em coordenadas do mundo) e triângulos perto de (x,z). */
  function gather(x, z, r) {
    const pad = r + 6, parts = [], tris = []; scene.updateMatrixWorld(true);
    const inReg = b => b.max.x > x - pad && b.min.x < x + pad && b.max.z > z - pad && b.min.z < z + pad;
    scene.traverse(o => {
      if (!o.isMesh || o.isSkinnedMesh || !o.geometry?.attributes.position || !visibleUp(o) || skip(o) || ghost(o.material)) return;
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      const mats = []; if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); const w = _m.clone().premultiply(o.matrixWorld); _b.copy(g.boundingBox).applyMatrix4(w); if (_b.max.y - _b.min.y > .01 && inReg(_b)) mats.push([w, i]); } }
      else { _b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (inReg(_b)) mats.push([o.matrixWorld, -1]); }
      if (!mats.length) return;
      const P = g.attributes.position, isl = islands(g), name = pathName(o);
      for (const [w, inst] of mats) {
        const box = Array.from({ length: isl.count }, () => [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
        const wp = new Float32Array(P.count * 3);
        for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(w); wp[i * 3] = _v.x; wp[i * 3 + 1] = _v.y; wp[i * 3 + 2] = _v.z; const b = box[isl.root[i]]; if (_v.x < b[0]) b[0] = _v.x; if (_v.y < b[1]) b[1] = _v.y; if (_v.z < b[2]) b[2] = _v.z; if (_v.x > b[3]) b[3] = _v.x; if (_v.y > b[4]) b[4] = _v.y; if (_v.z > b[5]) b[5] = _v.z; }
        const big = box.map(b => b[3] - b[0] > 40 || b[5] - b[2] > 40);
        const pid = new Int32Array(isl.count).fill(-1);
        box.forEach((b, k) => { if (!big[k] && b[3] > x - pad && b[0] < x + pad && b[5] > z - pad && b[2] < z + pad) { pid[k] = parts.length; parts.push({ b, name: name + (inst >= 0 ? ' [' + inst + ']' : '') + ' #' + k, mesh: o, walls: [], seen: 0 }); } });
        const idx = g.index, nt = idx ? idx.count / 3 : P.count / 3;
        for (let t = 0; t < nt; t++) {
          const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          const x0 = Math.min(wp[a * 3], wp[b * 3], wp[c * 3]), x1 = Math.max(wp[a * 3], wp[b * 3], wp[c * 3]), z0 = Math.min(wp[a * 3 + 2], wp[b * 3 + 2], wp[c * 3 + 2]), z1 = Math.max(wp[a * 3 + 2], wp[b * 3 + 2], wp[c * 3 + 2]);
          if (x1 < x - pad || x0 > x + pad || z1 < z - pad || z0 > z + pad) continue;
          tris.push(x0, x1, z0, z1, Math.min(wp[a * 3 + 1], wp[b * 3 + 1], wp[c * 3 + 1]), Math.max(wp[a * 3 + 1], wp[b * 3 + 1], wp[c * 3 + 1]));
          const P_ = pid[isl.root[a]]; if (P_ < 0) continue; // amostra de PAREDE da ilha (face quase vertical): serve para o teste de atravessar
          const ux = wp[b * 3] - wp[a * 3], uy = wp[b * 3 + 1] - wp[a * 3 + 1], uz = wp[b * 3 + 2] - wp[a * 3 + 2], vx = wp[c * 3] - wp[a * 3], vy = wp[c * 3 + 1] - wp[a * 3 + 1], vz = wp[c * 3 + 2] - wp[a * 3 + 2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz); if (nl < 1e-6) continue; nx /= nl; ny /= nl; nz /= nl; if (Math.abs(ny) > .45) continue;
          const pp = parts[P_]; pp.seen++; const smp = [(wp[a * 3] + wp[b * 3] + wp[c * 3]) / 3, (wp[a * 3 + 1] + wp[b * 3 + 1] + wp[c * 3 + 1]) / 3, (wp[a * 3 + 2] + wp[b * 3 + 2] + wp[c * 3 + 2]) / 3, nx, nz];
          if (pp.walls.length < 16) pp.walls.push(smp); else { const j = Math.floor(Math.random() * pp.seen); if (j < 16) pp.walls[j] = smp; }
        }
      }
    });
    // grade de 1 m para os triângulos (só as caixas deles: basta para "tem geometria aqui?")
    const cell = 1, grid = new Map(), T = tris.length / 6;
    for (let t = 0; t < T; t++) { const o = t * 6; for (let gx = Math.floor(tris[o] / cell); gx <= Math.floor(tris[o + 1] / cell); gx++) for (let gz = Math.floor(tris[o + 2] / cell); gz <= Math.floor(tris[o + 3] / cell); gz++) { const k = gx + ',' + gz; let l = grid.get(k); if (!l) grid.set(k, l = []); if (l.length < 400) l.push(o); } }
    return { parts, tris, grid, cell };
  }
  /** Há geometria visível a até `rad` m de (px,pz), entre y0 e y1? */
  function geomNear(G, px, pz, y0, y1, rad = .6) {
    const { tris, grid, cell } = G;
    for (let gx = Math.floor((px - rad) / cell); gx <= Math.floor((px + rad) / cell); gx++) for (let gz = Math.floor((pz - rad) / cell); gz <= Math.floor((pz + rad) / cell); gz++) {
      const l = grid.get(gx + ',' + gz); if (!l) continue;
      for (const o of l) if (tris[o + 5] > y0 && tris[o + 4] < y1 && tris[o + 1] > px - rad && tris[o] < px + rad && tris[o + 3] > pz - rad && tris[o + 2] < pz + rad) return true;
    }
    return false;
  }
  /** Junta ilhas que se encostam (caixa + 8 cm) em grupos. */
  function clusters(parts) {
    const n = parts.length, par = new Int32Array(n).map((_, i) => i), f = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const cell = 4, grid = new Map(), e = .08;
    parts.forEach((p, i) => { const b = p.b; for (let gx = Math.floor(b[0] / cell); gx <= Math.floor(b[3] / cell); gx++) for (let gz = Math.floor(b[2] / cell); gz <= Math.floor(b[5] / cell); gz++) { const k = gx + ',' + gz; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i); } });
    for (const l of grid.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = parts[l[i]].b, b = parts[l[j]].b; if (a[0] - e < b[3] && b[0] - e < a[3] && a[1] - e < b[4] && b[1] - e < a[4] && a[2] - e < b[5] && b[2] - e < a[5]) { const ra = f(l[i]), rb = f(l[j]); if (ra !== rb) par[ra] = rb; } }
    const out = new Map(); parts.forEach((p, i) => { const r = f(i); let c = out.get(r); if (!c) out.set(r, c = { b: p.b.slice(), parts: [] }); else { const b = c.b; for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p.b[k]); b[k + 3] = Math.max(b[k + 3], p.b[k + 3]); } } c.parts.push(p); });
    return [...out.values()];
  }

  async function frames(n = 20) { for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r)); }
  const f2 = v => +v.toFixed(2), f1 = v => +v.toFixed(1);

  async function tile({ x, z, y, r = 35, step = 1.5, cracks = true, settle = 40 }) {
    D.teleport(x, z, undefined, y); await frames(settle);
    for (let i = 0; i < 400; i++) { const st = D.sakuraProbe?.(x, z)?.stream; if (!st || !st.active || !st.waiting) break; await frames(4); } // Sakura planta um ladrilho por quadro: espera acabar
    await frames(6); const heroY = player.position.y;
    const G = gather(x, z, r), C = clusters(G.parts), out = [];
    for (const c of C) {
      const b = c.b, cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, sx = b[3] - b[0], sy = b[4] - b[1], sz = b[5] - b[2];
      if (Math.hypot(cx - x, cz - z) > r || sy < .05) continue;
      const low = c.parts.reduce((a, p) => p.b[1] < a.b[1] ? p : a), lx = (low.b[0] + low.b[3]) / 2, lz = (low.b[2] + low.b[5]) / 2, lw = (low.b[3] - low.b[0]) * .35, ld = (low.b[5] - low.b[2]) * .35;
      const fl = [[lx, lz], [lx + lw, lz], [lx - lw, lz], [lx, lz + ld], [lx, lz - ld]].map(([px, pz]) => D.qaFloor(px, pz, b[1] + .3)), hi = Math.max(...fl), lo = Math.min(...fl);
      const gap = b[1] - hi, base = { x: f1(cx), y: f2(b[1]), z: f1(cz), tam: [f1(sx), f1(sy), f1(sz)], nome: low.name, ilhas: c.parts.length };
      // apoiada em outra geometria grande (deque, ponte, telhado de malha > 40 m)? confere a coluna logo abaixo
      const hung = c.parts.some(p => geomNear(G, (p.b[0] + p.b[3]) / 2, (p.b[2] + p.b[5]) / 2, b[4] + .02, b[4] + .5, .2) && !geomNear(G, (p.b[0] + p.b[3]) / 2, (p.b[2] + p.b[5]) / 2, b[1] - 2, b[1] - .02, .05)); // pendurado (sino, lanterna): preso por cima
      const my = (b[1] + b[4]) / 2, side = [[b[0] - .1, cz], [b[3] + .1, cz], [cx, b[2] - .1], [cx, b[5] + .1]].some(([px, pz]) => geomNear(G, px, pz, b[1], b[4], .09)); // preso na parede (nicho, tocha, escudo)
      if (gap > .3 && sy < 25 && !hung && !side && !geomNear(G, lx, lz, b[1] - .35, b[1] + .05, .25)) out.push({ tipo: 'flutuando', quanto: f2(gap), ...base });
      const wet = D.whyBlocked(cx, cz).water > -.05; // no leito do rio/lago pedra meio enterrada é o normal
      if (wet) {} else if (b[4] < lo - .05) out.push({ tipo: 'enterrado', quanto: f2(lo - b[4]), ...base });
      else if (sy < 3 && sy > .5 && !ROCK.test(low.name) && lo - b[1] > sy * .55) out.push({ tipo: 'afundado', quanto: f2(lo - b[1]), ...base });
      // atravessa: amostras das paredes da peça na altura do corpo; o ponto 15 cm para DENTRO da face deve bloquear o herói
      const trunkish = sy > 3 && low.b[4] - low.b[1] > 1.2 && Math.max(low.b[3] - low.b[0], low.b[5] - low.b[2]) > .35 && low.b[3] - low.b[0] < 1.6 && low.b[5] - low.b[2] < 1.6 && low.b[1] < hi + .5; // árvore: só o tronco precisa bloquear (copa e saia de galhos se atravessam)
      const soft = VEG.test(low.name) || /figueira.*bark/.test(low.name) && sx < .6 && sz < .6 /* raiz aérea fina da figueira */ || c.parts.every(p => VEG.test(p.name)); // junco, samambaia, cipó, impostor: atravessável de propósito
      const ring = low.walls.filter(w => w[1] > low.b[1] + .8 && w[1] < low.b[1] + 2.4), tx = ring.length >= 3 ? ring.reduce((q, w) => q + w[0], 0) / ring.length : lx, tz = ring.length >= 3 ? ring.reduce((q, w) => q + w[2], 0) / ring.length : lz; // eixo do tronco na altura do peito (raízes largas deslocam a caixa)
      if (soft) {} else if (trunkish) { if (!blockedFeet(tx, tz, D.qaFloor(tx, tz, low.b[1] + .3))) out.push({ tipo: 'sem-colisao', livre: 1, amostras: 1, arvore: true, ...base }); }
      else if (sy > 1.2) { let tot = 0, free = 0;
        for (const p of c.parts) { const dep = Math.max(.1, Math.min(.6, (p.b[3] - p.b[0]) / 2, (p.b[5] - p.b[2]) / 2)); for (const [wx, wy, wz, nx, nz] of p.walls) { const fl = D.qaFloor(wx, wz, wy); if (wy < fl + .35 || wy > fl + 1.8) continue; const px = wx - nx * dep, pz = wz - nz * dep; if (wy - D.qaFloor(px, pz, wy + .3) < .35) continue; /* por dentro o chão já sobe até a face: é rocha/rampa em que se pisa, não atravessa */ /* fundo: até 60 cm para dentro (o corpo do herói tem ~35 cm de raio) */ tot++; if (!blockedFeet(px, pz, D.qaFloor(px, pz, fl + .3))) free++; } }
        const tronco = () => { for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const px = cx + i * .5, pz = cz + k * .5; if (blockedFeet(px, pz, D.qaFloor(px, pz, b[1] + 1))) return true; } return false; }; // Mod 463: pinheiro com saia de galhos até o chão — o tronco bloqueia, os galhos se atravessam
        if (tot >= 4 && free / tot > .7 && !(sy > 4 && tronco())) out.push({ tipo: 'sem-colisao', livre: f2(free / tot), amostras: tot, ...base }); }
    }
    // paredes invisíveis: ponto bloqueado sem geometria entre o joelho e a cabeça a até 0,6 m
    const walls = [];
    for (let gx = x - r; gx <= x + r; gx += step) for (let gz = z - r; gz <= z + r; gz += step) {
      if (Math.hypot(gx - x, gz - z) > r) continue; const fy = D.qaFloor(gx, gz, heroY + 2.5); if (!blockedFeet(gx, gz, fy)) continue;
      const why = D.whyBlocked(gx, gz); if (why.water > 1 || why.edge > 40) continue; // água funda e borda do mundo têm aviso/regra próprios
      const g0 = Math.min(fy, D.groundAt(gx, gz)); if (geomNear(G, gx, gz, g0 + .15, fy + 2.2, .6) || geomNear(G, gx, gz, fy + .15, fy + 80, .12)) continue; // perto de algo visível, ou dentro de um sólido (torre, muro grosso: tem tampa em cima)
      walls.push([gx, gz, why.walk || (why.tree ? 'arvore' : why.market ? 'estrutura' : why.npc ? 'npc' : 'outro')]);
    }
    const used = new Set();
    for (let i = 0; i < walls.length; i++) {
      if (used.has(i)) continue; const grp = [walls[i]]; used.add(i);
      for (let k = 0; k < grp.length; k++) for (let j = 0; j < walls.length; j++) if (!used.has(j) && Math.hypot(walls[j][0] - grp[k][0], walls[j][1] - grp[k][1]) <= step * 1.5) { used.add(j); grp.push(walls[j]); }
      const mx = grp.reduce((a, w) => a + w[0], 0) / grp.length, mz = grp.reduce((a, w) => a + w[1], 0) / grp.length;
      out.push({ tipo: 'parede-invisivel', x: f1(mx), y: f2(D.qaFloor(mx, mz)), z: f1(mz), pontos: grp.length, motivo: [...new Set(grp.map(w => w[2]))].join(','), nome: 'grade ' + step + ' m' });
    }
    if (cracks && D.crackScan) {
      const pts = [{ x, z }, { x: x + r * .6, z }, { x: x - r * .6, z }, { x, z: z + r * .6 }, { x, z: z - r * .6 }].map(p => ({ ...p, y: D.qaFloor(p.x, p.z) }));
      let res = null; try { res = D.crackScan(pts, { yaws: 8 }); } catch (e) { res = null; }
      if (Array.isArray(res)) for (const q of res) if (q && q.n > 3) out.push({ tipo: 'fresta', x: q.x, z: q.z, y: f2(D.qaFloor(q.x, q.z)), quanto: q.n, yaw: q.yaw, nome: 'céu visto por baixo do horizonte' });
    }
    return { x, z, r, pecas: C.length, tris: G.tris.length / 6, defeitos: out };
  }
  /** Área em grade: n×n quadros de raio r, espaçados de 'gap' m, a partir do centro. */
  async function area(name, cx, cz, { n = 3, r = 35, gap = 60, step = 1.5 } = {}) {
    const tiles = [], h = (n - 1) / 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const t = await tile({ x: cx + (i - h) * gap, z: cz + (j - h) * gap, r, step }); t.area = name; tiles.push(t); }
    return tiles;
  }
  /** Plano: por ato, o salto de história e os quadros (rotas a cada ~70 m + grades nos lugares centrais). */
  async function plan({ every = 70 } = {}) {
    const M = async f => import('/' + f + '?v=' + Date.now());
    const [a1, j, sk, c, v, r, dd] = await Promise.all(['act1-world-layout.js', 'jornada3d.js', 'sakura-route3d.js', 'estrada-cartas3d.js', 'via-contratados3d.js', 'rio-vendido3d.js', 'desert-deep3d.js'].map(M));
    const P = p => Array.isArray(p) ? { x: p[0], z: p[1] } : p;
    const along = (pts, out) => { pts = pts.map(P); let acc = every; for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], L = Math.hypot(B.x - A.x, B.z - A.z); for (let d = 0; d < L; d += 5) { acc += 5; if (acc >= every) { acc = 0; out.push({ x: Math.round(A.x + (B.x - A.x) * d / L), z: Math.round(A.z + (B.z - A.z) * d / L), y: Number.isFinite(A.y) ? A.y + (B.y - A.y) * d / L : undefined }); } } } out.push({ ...pts.at(-1) }); return out; };
    const grid = (cx, cz, n, gap, out, y) => { const h = (n - 1) / 2; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) out.push({ x: cx + (i - h) * gap, z: cz + (k - h) * gap, y }); return out; };
    const dedupe = l => l.filter((t, i) => !l.slice(0, i).some(u => Math.hypot(u.x - t.x, u.z - t.z) < 35));
    const acts = [];
    { const t = []; for (const k of ['CART_ROUTE', 'TEREN_ROAD', 'SEWER_TRAIL', 'CAGE_TRAIL']) along(a1[k], t); for (const tr of a1.FOREST_TRAILS) along(tr.points, t); grid(a1.ELDORIA_CENTER.x, a1.ELDORIA_CENTER.z, 3, 55, t); grid(a1.PROLOGUE_MEADOW.cx, a1.PROLOGUE_MEADOW.cz, 2, 50, t);
      acts.push({ id: 'ato1', nome: 'Ato I · Eldória e arredores', jump: ['act1', 1], tiles: dedupe(t) }); }
    { const t = along(j.ROUTE, []); grid(j.CITY2.x, j.CITY2.z, 3, 50, t, j.CITY2.y); acts.push({ id: 'ato2', nome: 'Ato II · Jornada até Cinzária', jump: ['act2', 14], tiles: dedupe(t) }); }
    { const t = along(sk.ROUTE, []); along(sk.CITY_ROAD, t); for (const d of sk.DETOURS) along(d.points, t); grid(sk.CASTLE.x, sk.CASTLE.z, 3, 55, t, sk.CASTLE.y); grid(sk.DOJO.x, sk.DOJO.z, 2, 45, t, sk.DOJO.y);
      acts.push({ id: 'ato3', nome: 'Ato III · Caminho das Pétalas, Invernália e castelo', jump: ['act3', 15, 2], tiles: dedupe(t) }); }
    { const t = along(c.CARTAS_ROUTE, []); grid(c.TOWER_SITE.base.x, c.TOWER_SITE.base.z, 2, 45, t); acts.push({ id: 'ato4', nome: 'Ato IV · Estrada das Cartas e Torre', jump: ['act4', 21], tiles: dedupe(t) }); }
    { const t = along(v.VIA_ROUTE, []); acts.push({ id: 'ato5', nome: 'Ato V · Via dos Contratados e Coliseu', jump: ['act5', 0], tiles: dedupe(t) }); }
    { const t = along(r.RIO_ROUTE, []); if (dd.DEEP_PATH) along(dd.DEEP_PATH, t); acts.push({ id: 'ato6', nome: 'Ato VI · Rio Vendido e Deserto', jump: ['act6', 27], tiles: dedupe(t) }); }
    return acts;
  }
  async function jump([fn, ...args]) { try { D[fn](...args); } catch (e) { return String(e); } await new Promise(r => setTimeout(r, 4000)); try { D.skipStory(); } catch (e) {} try { D.setHour(12); } catch (e) {} D.freeCam(null); await frames(30); return 'ok'; }
  window.__varredura = { tile, area, plan, jump, gather, clusters, frames };
})();
