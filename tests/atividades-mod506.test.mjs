import test from 'node:test';
import assert from 'node:assert/strict';
import { criaVigias, vista, VIGIA, RONDAS, ABRIGOS_VIGIA, FIM_VIGIAS, criaComportas, QUEDAS, VOLANTES, criaChave, CONGELADOS, combina, PISTAS, perfeito } from '../atividades.js';
import { caveWalk } from '../ascension-layout.js';
import { CAMINHO_PORTAL } from '../celeiro-caverna.js';
import { supported } from '../volcano-cave-layout.js';

const livre = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); for (let d = .6; d < L; d += .6) if (!caveWalk(ax + (bx - ax) * d / L, az + (bz - az) * d / L)) return false; return true; };

test('vigias: rondas e pontos de volta ficam em chão da caverna', () => {
  for (const r of RONDAS) { const [[ax, az], [bx, bz]] = r.pts; for (let k = 0; k <= 10; k++) assert.ok(caveWalk(ax + (bx - ax) * k / 10, az + (bz - az) * k / 10), `ronda ${ax},${az}`); }
  for (const [x, z] of ABRIGOS_VIGIA) assert.ok(caveWalk(x, z), `abrigo ${x},${z}`);
});
test('vigias: a vista respeita o leque, a distância e a parede', () => {
  const v = { x: 0, z: 0, yaw: 0 };
  assert.ok(vista(v, 0, 5) > 0); assert.equal(vista(v, 0, -3), 0); assert.equal(vista(v, 0, VIGIA.alcance + 1), 0); assert.equal(vista(v, 0, 5, () => false), 0);
  assert.ok(vista(v, 0, 9) < vista(v, 0, 4), 'de longe enche mais devagar');
});
test('vigias: nenhum ponto de volta é visto na hora em que se recomeça', () => {
  ABRIGOS_VIGIA.forEach(([x, z], i) => { const L = criaVigias({ livre }); L.abrigo = i; for (let t = 0; t < 4; t += .05) assert.notEqual(L.tick(.05, { x, z }), 'visto', 'abrigo ' + i); });
});
/** Uma pessoa paciente: avança quando o caminho está livre e recua quando o vigia vira para o lado dela. */
function joga(corre) {
  const pts = []; for (let i = 0; i < 7; i++) { const [a, b] = CAMINHO_PORTAL[i], [c, d] = CAMINHO_PORTAL[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 4); for (let k = 0; k < n; k++) pts.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const L = criaVigias({ livre }), v = corre ? 7 : 3.2; let k = 0, t = 0, visto = 0;
  const risco = q => { const [x, z] = pts[Math.max(0, Math.min(pts.length - 1, Math.round(q)))]; return L.V.some(g => { const d = Math.hypot(x - g.x, z - g.z), a = Math.abs(Math.atan2(Math.sin(Math.atan2(x - g.x, z - g.z) - g.yaw), Math.cos(Math.atan2(x - g.x, z - g.z) - g.yaw))); return d < VIGIA.alcance + .8 && a < VIGIA.abre + .3 && livre(g.x, g.z, x, z); }); };
  while (t < 240 && !L.fim) {
    if (corre || !risco(k + 6) && !risco(k + 12)) k += v * .05 * 4; else if (risco(k)) k = Math.max(0, k - v * .05 * 4);
    const [x, z] = pts[Math.min(pts.length - 1, Math.round(k))];
    if (L.tick(.05, { x, z, corre }) === 'visto') { visto++; L.recomeca(); const [ax, az] = ABRIGOS_VIGIA[L.abrigo]; k = pts.reduce((m, q, i) => Math.hypot(q[0] - ax, q[1] - az) < Math.hypot(pts[m][0] - ax, pts[m][1] - az) ? i : m, 0); if (visto > 6) break; }
    t += .05;
  }
  return { fim: L.fim, t, visto };
}
test('vigias: andando com paciência dá para passar; correndo reto, não', () => {
  const calmo = joga(false), pressa = joga(true);
  assert.ok(calmo.fim, JSON.stringify(calmo)); assert.ok(calmo.t < 120, 'tempo ' + calmo.t); assert.ok(pressa.visto >= 1, JSON.stringify(pressa));
});
test('vigias: correr perto e bater fazem barulho', () => {
  const L = criaVigias(), v = L.V[0]; assert.equal(L.tick(.05, { x: v.x - 6, z: v.z, corre: true }), 'ouviu'); assert.ok(FIM_VIGIAS < -80);
  const M = criaVigias(); assert.equal(M.tick(.05, { x: v.x - 13, z: v.z, bate: true }), 'ouviu');
});
test('comportas: quedas e volantes ficam em chão firme e na ordem do caminho', () => {
  for (const q of QUEDAS) assert.ok(supported(q.x, q.z)); for (const v of VOLANTES) assert.ok(supported(v.x, v.z));
  const L = criaComportas(); assert.deepEqual(VOLANTES.map(v => L.trecho(v.x, v.z)), [0, 1, 0]); assert.equal(L.trecho(0, 60), 3); assert.equal(L.trecho(8, 263), 0);
});
test('comportas: cada queda fecha o caminho inteiro, de beira a beira', () => {
  const L = criaComportas();
  for (const q of QUEDAS) for (let s = -9; s <= 9; s += .25) { const x = q.x - q.nz * s, z = q.z + q.nx * s; if (supported(x, z)) assert.ok(L.barra(x, z), `buraco em ${x.toFixed(1)},${z.toFixed(1)}`); }
  for (const v of VOLANTES) assert.ok(!L.barra(v.x, v.z, 2), 'volante longe da lava');
});
/** Busca todos os estados: dá para sair de qualquer um e o mínimo é três giros. */
test('comportas: nunca trava e a melhor saída são três giros', () => {
  const alcanca = f => { const s = new Set([0]); let muda = true; while (muda) { muda = false; for (const n of [...s]) for (const m of [n - 1, n + 1]) if (m >= 0 && m <= 3 && !s.has(m) && f.includes(Math.min(n, m))) { s.add(m); muda = true; } } return s; };
  const passos = (f0, n0) => { let fila = [[f0, n0, 0]]; const vi = new Set(); while (fila.length) { const [f, n, k] = fila.shift(); const viz = new Set([n]); let muda = true; while (muda) { muda = false; for (const a of [...viz]) for (const m of [a - 1, a + 1]) if (m >= 0 && m <= 3 && !viz.has(m) && f.includes(Math.min(a, m))) { viz.add(m); muda = true; } } if (viz.has(3)) return k; const c = f.join() + '|' + [...viz].sort().join(); if (vi.has(c)) continue; vi.add(c); for (const a of viz) for (const i of a === 0 ? [0, 2] : a === 1 ? [1] : []) { const L = criaComportas(); L.fechadas = f.slice(); L.gira(i); fila.push([L.fechadas, a, k + 1]); } } return Infinity; };
  assert.deepEqual([...alcanca([])], [0]); assert.equal(passos([], 0), 3);
  // tudo o que dá para fazer a partir da entrada, andando e girando, ainda tem saída
  const vistos = new Set(), fila = [[[], 0]];
  while (fila.length) { const [f, n] = fila.pop(), c = f.join() + '|' + n; if (vistos.has(c)) continue; vistos.add(c); if (n === 3) continue; assert.ok(passos(f, n) < Infinity, '[' + f + '] no trecho ' + n);
    if (f.includes(n)) fila.push([f, n + 1]); if (n > 0 && f.includes(n - 1)) fila.push([f, n - 1]); for (const i of [[0, 2], [1], []][n]) { const L = criaComportas(); L.fechadas = f.slice(); L.gira(i); fila.push([L.fechadas, n]); } }
  assert.ok(vistos.size > 8);
});
test('chave: só um combina com as três pistas e cada errado falha em uma', () => {
  assert.equal(CONGELADOS.filter(combina).length, 1); assert.equal(PISTAS.length, 3);
  for (const c of CONGELADOS) if (!combina(c)) { assert.equal([c.bengala, c.canhoto, c.bagagem].filter(v => !v).length, 1, c.id); assert.ok(c.falta.length > 10); }
  const L = criaChave(() => .4), i = L.gente.findIndex(combina); assert.equal(L.procura((i + 1) % 4).certo, false); assert.equal(L.procura((i + 1) % 4), null); assert.ok(L.procura(i).certo); assert.equal(perfeito('chave', L), false);
});

test('nenhum volante fica em cima de poça de lava, e o caminho até a gruta pede a chave', async () => {
  const { heatPools } = await import('../volcano-cave-layout.js'), { VOLANTES } = await import('../atividades.js'), fs = await import('node:fs');
  for (const v of VOLANTES) for (const h of heatPools) assert.ok(Math.hypot(v.x - h.x, v.z - h.z) > h.r + 2, JSON.stringify(v));
  const src = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /atFeita\('chave'\)\|\|at\.falhou\)\)return 'ENTRAR NA GRUTA'/); assert.match(src, /&&!atBarra\(lx,lz\)/);
});
