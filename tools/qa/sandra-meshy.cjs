// Mod 426 — QA da Sandra/Mira com o modelo Meshy do criador, no jogo de verdade (Ato VI, perto da estátua).
// Uso: GAME_URL=http://127.0.0.1:4175/ THREE_ROOT=<node_modules/three> OUT=<pasta> node tools/qa/sandra-meshy.cjs
// Confere clipes/papéis, que o clone na cena tem o shader de balanço e tira fotos de frente e de lado; falha com erro de página.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const OUT = process.env.OUT || '/tmp/sandra-qa'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  if (process.env.THREE_ROOT) await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(process.env.THREE_ROOT, new URL(r.request().url()).pathname.split('/three@0.160.0/')[1]), contentType: 'application/javascript' }));
  const url = new URL('mundo-3d-prototype.html', process.env.GAME_URL || 'http://127.0.0.1:4175/'); url.searchParams.set('debug3d', '1');
  await page.goto(url.toString(), { waitUntil: 'domcontentloaded' });
  const wait = (fn, arg, t = 180000) => page.waitForFunction(fn, arg, { timeout: t });
  await wait(() => window.SevenSinsDebug3D && document.querySelector('#loading')?.classList.contains('hidden'));
  const G = (fn, arg) => page.evaluate(fn, arg);
  const info = await G(() => SevenSinsDebug3D.inspectSandra());
  console.log('sandra', JSON.stringify(info));
  for (const r of ['idle', 'walk', 'run', 'attack', 'cast', 'spell', 'dash', 'hit', 'death']) assert.ok(info.roles.includes(r), r);
  await G(() => SevenSinsDebug3D.act6(27, 1));
  const findMira = () => G(() => { const { scene } = SevenSinsDebug3D.ctx(); let hit = null;
    scene.traverse(o => { if (!hit && o.isSkinnedMesh && o.name === 'SandraMeshy' && o.parent && o.material.userData.sway) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) hit = o; } });
    if (!hit) return null; let h = hit; while (h.parent && h.parent.type !== 'Scene') h = h.parent; const v = h.position; return { x: v.x, y: v.y, z: v.z, yaw: h.rotation.y, sway: !!hit.material.userData.sway }; });
  let m = null; for (let i = 0; i < 120 && !m; i++) { await page.waitForTimeout(500); m = await findMira(); }
  assert.ok(m, 'Mira não apareceu no Ato VI');
  console.log('mira', JSON.stringify(m));
  for (const [name, ang] of [['frente', 0], ['lado', Math.PI / 2], ['costas', Math.PI]]) {
    const a = m.yaw + ang, px = m.x + Math.sin(a) * 2.6, pz = m.z + Math.cos(a) * 2.6;
    await G(([x, z, yaw]) => SevenSinsDebug3D.teleport(x, z, yaw), [px + Math.cos(a) * 1.2, pz - Math.sin(a) * 1.2, a + Math.PI]);
    await G(([mx, my, mz, px, pz]) => SevenSinsDebug3D.freeCam([px, my + 1.45, pz, mx, my + 1.0, mz]), [m.x, m.y, m.z, px, pz]);
    await page.waitForTimeout(900); await page.screenshot({ path: path.join(OUT, 'sandra-' + name + '.png') }); console.log('foto', name);
  }
  assert.deepEqual(errs, []);
  await browser.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
