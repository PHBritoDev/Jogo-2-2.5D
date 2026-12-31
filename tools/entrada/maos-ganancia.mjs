/**
 * Mod 569 — dá ossos de verdade aos dedos da Ganância (NewGanancia2.glb) e grava assets/entrada/ganancia.glb.
 * O modelo veio com três dos cinco dedos sem osso e a mão com 100 pontos: dobrar a malha à mão amassava tudo. Aqui:
 *  1) os triângulos das duas mãos são divididos em 16 (os dedos passam a ter pontos para dobrar);
 *  2) cada ponto é entregue ao dedo certo pela distância andada sobre a pele até a ponta;
 *  3) cada dedo ganha três juntas e peso macio entre elas.
 * Uso: node tools/entrada/maos-ganancia.mjs [saida.glb]     (ferramentas em Projetos/_ferramentas-jogo)
 */
import path from 'node:path';import { pathToFileURL } from 'node:url';import { createRequire } from 'node:module';
const F = process.env.FERRAMENTAS || path.resolve('..', '_ferramentas-jogo'), pega = async (p, a) => { for (const x of a) try { return await import(pathToFileURL(path.join(F, 'node_modules', p, x)).href); } catch (_) {} throw Error('falta ' + p); };
const { NodeIO } = await pega('@gltf-transform/core', ['dist/index.modern.js', 'dist/index.js']), { ALL_EXTENSIONS } = await pega('@gltf-transform/extensions', ['dist/index.modern.js', 'dist/index.js']);
const { prune, dedup, textureCompress, meshopt } = await pega('@gltf-transform/functions', ['dist/index.modern.js', 'dist/index.js']), { MeshoptEncoder, MeshoptDecoder } = await pega('meshoptimizer', ['index.js', 'index.module.js']), sharp = createRequire(path.join(F, 'x.js'))('sharp');
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), doc = await io.read('NewGanancia2.glb'), raiz = doc.getRoot();
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Pontas dos dedos da mão direita, no repouso (a esquerda é o espelho). */
const DEDOS = { Thumb: [-.463, .915, .257], Index: [-.489, .836, .258], Middle: [-.474, .803, .261], Ring: [-.450, .794, .267], Little: [-.417, .800, .259] };
const no = raiz.listNodes().find(n => n.getMesh() && n.getSkin()), malha = no.getMesh(), pele = no.getSkin(), J = pele.listJoints(), IB = pele.getInverseBindMatrices();
const inv = k => IB.getElement(k, []), pos = k => { const M = inv(k), s = M[0] ** 2 + M[1] ** 2 + M[2] ** 2; return [0, 1, 2].map(r => -(M[r * 4] * M[12] + M[r * 4 + 1] * M[13] + M[r * 4 + 2] * M[14]) / s); };
const naMao = (q, s) => s * q[0] > .35 && q[1] > .76 && q[1] < .93 && q[2] > .15 && q[2] < .29 && s * q[0] < .52 && !(q[1] < .818 && q[2] < .238); // o pingente da manga fica de fora
// ---- 1) divide os triângulos das mãos (duas vezes): ponto do meio de cada aresta, com tudo interpolado
for (let vez = 0; vez < 2; vez++) for (const p of malha.listPrimitives()) {
  const A = p.listSemantics().map(s => [s, p.getAttribute(s)]), I = Array.from(p.getIndices().getArray()), P = p.getAttribute('POSITION'), dados = Object.fromEntries(A.map(([s, a]) => { const l = []; for (let i = 0; i < a.getCount(); i++) l.push(a.getElement(i, [])); return [s, l]; })), meio = new Map(), Q = dados.POSITION, sai = [];
  const dentro = i => naMao(Q[i], 1) || naMao(Q[i], -1), corta = (a, b) => dentro(a) && dentro(b);
  const m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (meio.has(k)) return meio.get(k); const n = Q.length;
    for (const [s] of A) { if (s === 'JOINTS_0' || s === 'WEIGHTS_0') continue; let v = mix(dados[s][a], dados[s][b], .5); if (s === 'NORMAL') { const l = Math.hypot(...v) || 1; v = v.map(x => x / l); } dados[s].push(v); }
    const w = new Map(); for (const i of [a, b]) dados.JOINTS_0[i].forEach((j, c) => w.set(j, (w.get(j) || 0) + dados.WEIGHTS_0[i][c] / 2)); const l = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), t = l.reduce((x, y) => x + y[1], 0) || 1; while (l.length < 4) l.push([0, 0]); dados.JOINTS_0.push(l.map(x => x[0])); dados.WEIGHTS_0.push(l.map(x => x[1] / t)); meio.set(k, n); return n; };
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = I.slice(i, i + 3), ab = corta(a, b), bc = corta(b, c), ca = corta(c, a), n = ab + bc + ca;
    if (!n) { sai.push(a, b, c); continue; } if (n === 3) { const x = m(a, b), y = m(b, c), z = m(c, a); sai.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
    // borda: reparte sem deixar fresta
    const L = [[a, b, c, ab, bc, ca], [b, c, a, bc, ca, ab], [c, a, b, ca, ab, bc]]; if (n === 1) { const [u, v, w] = L.find(l => l[3]); const x = m(u, v); sai.push(u, x, w, x, v, w); } else { const [u, v, w] = L.find(l => !l[3]); const y = m(v, w), z = m(w, u); sai.push(u, v, y, u, y, z, z, y, w); } }
  for (const [s, a] of A) { const T = s === 'JOINTS_0' ? Uint16Array : Float32Array, n = a.getElementSize(); p.setAttribute(s, doc.createAccessor().setType(a.getType()).setArray(new T(dados[s].flat().slice(0, dados[s].length * n))).setBuffer(raiz.listBuffers()[0])); }
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(sai)).setBuffer(raiz.listBuffers()[0]));
}
// ---- 2) pele costurada (pontos iguais viram um) para medir a distância andando sobre ela
const prims = malha.listPrimitives(), V = new Map(), L = [], id = prims.map(() => []);
prims.forEach((p, k) => { const a = p.getAttribute('POSITION'); for (let i = 0; i < a.getCount(); i++) { const q = a.getElement(i, []), c = q.map(x => Math.round(x * 2e4)).join(); if (!V.has(c)) { V.set(c, L.length); L.push({ q, viz: new Set(), v: [] }); } id[k][i] = V.get(c); L[V.get(c)].v.push([k, i]); } });
prims.forEach((p, k) => { const I = p.getIndices(); for (let i = 0; i < I.getCount(); i += 3) { const t = [0, 1, 2].map(c => id[k][I.getScalar(i + c)]); for (const x of t) for (const y of t) if (x !== y) L[x].viz.add(y); } });
const anda = (ini, ok) => { const g = new Map([[ini, 0]]), f = [ini]; while (f.length) { let m = 0; for (let i = 1; i < f.length; i++) if (g.get(f[i]) < g.get(f[m])) m = i; const k = f.splice(m, 1)[0]; for (const q of L[k].viz) { if (!ok(L[q].q)) continue; const n = g.get(k) + D(L[k].q, L[q].q); if (!g.has(q) || n < g.get(q) - 1e-9) { g.set(q, n); if (!f.includes(q)) f.push(q); } } } return g; };
const novos = [], relatorio = {}; // {nome, pai, pos}
for (const [lado, s] of [['Right', -1], ['Left', 1]]) {
  const jMao = J.findIndex(j => j.getName() === lado + 'Hand'), ok = q => naMao(q, s), pontas = {}, dist = {};
  for (const [n, t] of Object.entries(DEDOS)) { const alvo = [t[0] * -s, t[1], t[2]]; let b = 9, k = -1; L.forEach((v, i) => { const d = D(v.q, alvo); if (d < b) { b = d; k = i; } }); pontas[n] = k; dist[n] = anda(k, ok); }
  const nomes = Object.keys(DEDOS), dono = new Map(); L.forEach((v, i) => { let m = null; for (const n of nomes) { const d = dist[n].get(i); if (d != null && (!m || d < m[1])) m = [n, d]; } if (m) dono.set(i, m); });
  // garras soltas da pele: vão com o ponto da pele mais perto
  { const pele0 = [...dono]; let n = 0; L.forEach((v, i) => { if (dono.has(i) || !ok(v.q)) return; let m = null; for (const [k, o] of pele0) { const d = D(L[k].q, v.q); if (d < .03 && (!m || d < m[0])) m = [d, o]; } if (m) { dono.set(i, m[1]); n++; } }); console.log(lado, 'pontos', dono.size, 'soltos', n); }
  // até onde o dedo é só dele: onde a pele encontra a do vizinho
  const web = Object.fromEntries(nomes.map(n => [n, 9])); for (const [i, [n, d]] of dono) for (const q of L[i].viz) { const o = dono.get(q); if (o && o[0] !== n) web[n] = Math.min(web[n], (d + o[1]) / 2); }
  const centro = (n, d, j = .012) => { let l = [...dono].filter(([, [m, x]]) => m === n && Math.abs(x - d) < j).map(([i]) => L[i].q); if (l.length < 3) l = [...dono].filter(([, [m, x]]) => m === n && Math.abs(x - d) < j * 2.2).map(([i]) => L[i].q); const lo = [0, 1, 2].map(k => Math.min(...l.map(q => q[k]))), hi = [0, 1, 2].map(k => Math.max(...l.map(q => q[k]))); return lo.map((x, k) => (x + hi[k]) / 2); };
  relatorio[lado] = {};
  for (const n of nomes) { const C = web[n] * (n === 'Thumb' ? 1.12 : 1.16), T = L[pontas[n]].q, cortes = n === 'Thumb' ? [C, C * .62, C * .32] : [C, C * .62, C * .34], reto = centro(n, C), pts = cortes.map((d, k) => k ? mix(mix(reto, T, 1 - d / C), centro(n, d), n === 'Little' ? 0 : .5) : reto); relatorio[lado][n] = { web: +web[n].toFixed(3), pts: pts.map(p => p.map(x => +x.toFixed(3)).join(' ')), pontos: [...dono.values()].filter(x => x[0] === n && x[1] < C).length };
    const base = J.length + novos.length; ['Proximal', 'Intermediate', 'Distal'].forEach((p, k) => novos.push({ nome: lado + n + p, pai: k ? base + k - 1 : jMao, pos: pts[k] })); novos.push({ nome: lado + n + 'DistalEnd', pai: base + 2, pos: T });
    for (const [i, [m, d]] of dono) { if (m !== n) continue; const w = [0, 0, 0, 0], g = C * .13; const k1 = suave((C + g * 1.6 - d) / (g * 3.2)), k2 = suave((cortes[1] + g - d) / (g * 2)), k3 = suave((cortes[2] + g - d) / (g * 2)); w[0] = 1 - k1; w[1] = k1 * (1 - k2); w[2] = k1 * k2 * (1 - k3); w[3] = k1 * k2 * k3; if (k1 <= 0 && d > C * 1.6) { /* palma: fica na mão */ }
      for (const [a, b] of L[i].v) { prims[a].getAttribute('JOINTS_0').setElement(b, [jMao, base, base + 1, base + 2]); prims[a].getAttribute('WEIGHTS_0').setElement(b, w); } } }
}
// ---- 3) ossos novos (os antigos dos dedos saem da pele e do esqueleto)
const VELHO = /^(Right|Left)(Thumb|Index|Middle|Ring|Little)/; for (const j of J) if (VELHO.test(j.getName())) j.setName('velho_' + j.getName());
const nJ = J.length, mats = new Float32Array((nJ + novos.length) * 16); for (let i = 0; i < nJ; i++) mats.set(inv(i), i * 16);
const Mm = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const nos = []; novos.forEach((o, i) => { const pai = o.pai < nJ ? J[o.pai] : nos[o.pai - nJ], iMao = o.pai < nJ ? o.pai : novos[i].raiz ?? null; let m = o.pai; while (m >= nJ) m = novos[m - nJ].pai; const M = inv(m), loc = q => [0, 1, 2].map(r => M[r] * q[0] + M[4 + r] * q[1] + M[8 + r] * q[2] + M[12 + r]); const eu = loc(o.pos), dele = o.pai < nJ ? [0, 0, 0] : loc(novos[o.pai - nJ].pos), t = eu.map((x, k) => x - dele[k]);
  const n = doc.createNode(o.nome).setTranslation(t); pai.addChild(n); nos.push(n); pele.addJoint(n); mats.set(Mm([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -eu[0], -eu[1], -eu[2], 1], M), (nJ + i) * 16); });
pele.setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(mats).setBuffer(raiz.listBuffers()[0]));
// normais das mãos de novo, lisas
console.log(JSON.stringify(relatorio, null, 1));
for (const a of raiz.listAnimations()) a.dispose();
await doc.transform(dedup(), prune({ keepAttributes: true, keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /baseColor/i, resize: [2048, 2048], quality: 84 }), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /normal|metal|rough|occl/i, resize: [1024, 1024], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(process.argv[2] || 'assets/entrada/ganancia.glb', doc); console.log('ok');
