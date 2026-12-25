'use strict';
/* B1 — Anda pela rota da bússola de todos os atos com a MESMA colisão do herói (eixo por eixo) e lista onde ele empaca.
   Uso: node tools/qa/rota-guiada.cjs [--base http://localhost:4175] [--atos ato1,...]
   Cada rota é andada três vezes: pelo meio e começando 2 m para cada lado, mirando onde a bússola mira (`miraLivre`). */
const path = require('node:path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.FERRAMENTAS || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo', 'node_modules/playwright'))); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const base = String(arg('base', 'http://localhost:4175')).replace(/\/$/, ''), only = arg('atos', '');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } });
  await p.goto(base + '/mundo-3d-prototype.html?debug3d=1&adm=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => !!window.SevenSinsDebug3D, null, { timeout: 120000 });
  try { await p.getByText('ENTRAR', { exact: true }).first().click({ timeout: 30000 }); } catch {}
  await p.waitForTimeout(8000); await p.evaluate(require('node:fs').readFileSync(path.join(__dirname, 'varredura-mundo-pagina.js'), 'utf8') + ';0') /* a trava de conteúdo (Mod 474) não deixa injetar <script> */;
  let ruins = 0;
  const atos = [['ato1', ['act1', 1]], ['ato2', ['act2', 9]], ['ato3', ['act3', 15, 2]], ['ato4', ['act4', 21]], ['ato5', ['act5', 0]], ['ato6', ['act6', 27]], ['ato7', ['act7', 32]]].filter(a => !only || only.split(',').includes(a[0]));
  for (const [id, salto] of atos) {
    const j = await p.evaluate(s => __varredura.jump(s), salto); await p.waitForTimeout(6000); if (id !== 'ato1') await p.evaluate(s => __varredura.jump(s), salto);
    const r = await p.evaluate(async id => {
      const M = f => import('/' + f), P = q => Array.isArray(q) ? { x: q[0], z: q[1] } : { x: q.x, z: q.z };
      const { guiaNaRota, miraLivre, pontoDaMira } = await M('rio-vendido3d.js'), D = SevenSinsDebug3D, H = D.ctx().player; const R = {};
      if (id === 'ato1') { const a = await M('act1-world-layout.js'); for (const k of ['CART_ROUTE', 'TEREN_ROAD', 'SEWER_TRAIL', 'CAGE_TRAIL']) R[k] = a[k]; for (const t of a.FOREST_TRAILS) R['trilha ' + (t.id || t.name || '')] = t.points; }
      if (id === 'ato2') { const f = await M('act2-flow.js'), n = await M('jornada3d.js'); R.cinzaria = f.DISTRICT_PASS.concat(n.ROUTE); const s = await M('sakura-route3d.js'); R.vulcao = [[s.FROM_CITY[0].x, s.FROM_CITY[0].z]].concat(s.CITY_ALLEYS, n.TRAIL2); }
      if (id === 'ato3') { const s = await M('sakura-route3d.js'); R.petalas = s.FROM_CITY.concat(s.ROUTE); R.invernalia = s.CITY_ROAD; }
      if (id === 'ato4') R.cartas = (await M('estrada-cartas3d.js')).CARTAS_ROUTE;
      if (id === 'ato5') R.via = (await M('via-contratados3d.js')).VIA_ROUTE;
      if (id === 'ato6') { R.rio = (await M('rio-vendido3d.js')).RIO_WALK; R.deserto = (await M('desert-deep3d.js')).DEEP_PATH; }
      if (id === 'ato7') R.fim = (await M('act7-flow.js')).ACT7_TRAIL;
      const out = [];
      for (const [nome, raw] of Object.entries(R)) { if (!raw) { out.push([nome, 'sem rota']); continue; } const rota = raw.map(P); let L = 0; for (let i = 1; i < rota.length; i++) L += Math.hypot(rota[i].x - rota[i - 1].x, rota[i].z - rota[i - 1].z);
        for (let d = 0; d < L; d += 120) { const g = guiaNaRota(rota, rota[0].x, rota[0].z, d); D.placeAt(g.x, D.qaFloor(g.x, g.z), g.z, 0); await new Promise(r => setTimeout(r, 500)); } // cidade e cenário só são montados com o herói por perto
        const presos = [];
        for (const lado of [0, 2, -2]) { const A = rota[0], B = rota[1], l = Math.hypot(B.x - A.x, B.z - A.z) || 1; let x = A.x - (B.z - A.z) / l * lado, z = A.z + (B.x - A.x) / l * lado, y = D.qaFloor(x, z, raw[0].y); if (D.collisionAt(x, z)) { x = A.x; z = A.z; }
          let best = Infinity, parado = 0, mira = null; const livre = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); if (l < .5) return true; const nx = -dz / l * .35, nz = dx / l * .35; for (let d = .6; d < l; d += .7) { const X = a.x + dx * d / l, Z = a.z + dz * d / l; if (hit(X, Z) || hit(X + nx, Z + nz) || hit(X - nx, Z - nz)) return false; } return true; }; const hit = (a, c) => { const o = [H.position.x, H.position.y, H.position.z]; H.position.set(x, y, z); const v = D.collisionAt(a, c); H.position.set(...o); return v; };
          for (let n = 0; n < L * 8 && best > 3; n++) { if (n % 12 === 0) mira = miraLivre(rota, x, z, 32, livre); const g = pontoDaMira(rota, x, z, mira.adiante, mira.lado), dx = g.x - x, dz = g.z - z, d = Math.hypot(dx, dz) || 1, nx = x + dx / d * .3, nz = z + dz / d * .3;
            if (!hit(nx, z)) x = nx; if (!hit(x, nz)) z = nz; y = D.qaFloor(x, z, y + .5); if (g.falta < best - .25) { best = g.falta; parado = 0; } else if (++parado > 45) {
              if (!presos.some(q => Math.hypot(q.x - x, q.z - z) < 4)) { const w = D.whyBlocked(nx, nz, y); presos.push({ lado, x: +x.toFixed(1), y: +y.toFixed(1), z: +z.toFixed(1), rumo: [+(dx / d).toFixed(2), +(dz / d).toFixed(2)], falta: Math.round(best), por: w.walk || (w.tree ? 'arvore ' + w.tree : w.market ? 'estrutura ' + w.market : w.npc ? 'npc' : w.water > 1 ? 'agua' : 'outro') }); }
              const q = guiaNaRota(rota, x, z, 5); x = q.x; z = q.z; y = D.qaFloor(x, z, y + 1); best = Math.min(best, q.falta); parado = 0; }
            if (n % 400 === 0) await new Promise(r => setTimeout(r)); } }
        out.push([nome, Math.round(L) + ' m', presos]); }
      return out; }, id);
    for (const [n, m, l = []] of r) { console.log(id, j, n, m, l.length ? '' : 'livre'); for (const q of l) { ruins++; console.log('   ', JSON.stringify(q)); } }
  }
  console.log('pontos que empacam:', ruins); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
