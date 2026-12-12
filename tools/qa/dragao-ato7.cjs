// Mod 423 — QA do Ato VII e do dragão (GASPAR, O QUE FICOU) no jogo de verdade.
// Uso: GAME_URL=http://127.0.0.1:4174/ THREE_ROOT=<node_modules/three> OUT=<pasta> node tools/qa/dragao-ato7.cjs [fases]
// fases: volta,lira,marco,prado,luta,fim (padrão: todas). Salva capturas em OUT e falha se houver erro de página.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const OUT = process.env.OUT || '/tmp/dragao-qa'; fs.mkdirSync(OUT, { recursive: true });
const want = new Set((process.argv[2] || 'volta,lira,marco,prado,luta,fim').split(','));

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  if (process.env.THREE_ROOT) await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(process.env.THREE_ROOT, new URL(r.request().url()).pathname.split('/three@0.160.0/')[1]), contentType: 'application/javascript' }));
  const url = new URL('mundo-3d-prototype.html', process.env.GAME_URL || 'http://127.0.0.1:4174/'); url.searchParams.set('debug3d', '1');
  await page.goto(url.toString(), { waitUntil: 'domcontentloaded' });
  const wait = (fn, arg, t = 180000) => page.waitForFunction(fn, arg, { timeout: t });
  await wait(() => window.SevenSinsDebug3D && document.querySelector('#loading')?.classList.contains('hidden'));
  const G = (fn, arg) => page.evaluate(fn, arg);
  const shot = async name => { await page.screenshot({ path: path.join(OUT, name + '.png') }); console.log('foto', name); };
  const skipAll = async () => { for (let i = 0; i < 40; i++) { const c = await G(() => SevenSinsDebug3D.cineState()); if (!c.active) return; await G(() => SevenSinsDebug3D.skipStory()); await page.waitForTimeout(250); } };
  const st = () => G(() => SevenSinsDebug3D.act7State());

  if (want.has('volta')) {
    await G(() => SevenSinsDebug3D.ato7(31, 0));
    await wait(() => SevenSinsDebug3D.cineState().scene === 'ato7-volta', null, 60000);
    await page.waitForTimeout(2500); await shot('01-volta');
    await skipAll(); await wait(() => SevenSinsDebug3D.act7State().act1Sub === 1, null, 20000);
    console.log('volta ok', JSON.stringify(await st()));
  }
  if (want.has('lira')) {
    await G(() => SevenSinsDebug3D.ato7(31, 1));
    await wait(() => SevenSinsDebug3D.act7State().lira, null, 60000);
    await page.waitForTimeout(800);
    { const f = (await st()).stall; await G(([x, z]) => SevenSinsDebug3D.teleport(x + .6, z + 2.2, Math.PI), f); }
    await wait(() => SevenSinsDebug3D.cineState().scene === 'ato7-lira', null, 30000).catch(async () => { console.log('aproximando da banca'); });
    if (!(await G(() => SevenSinsDebug3D.cineState().scene === 'ato7-lira'))) throw new Error('cena da Lira não começou: ' + JSON.stringify(await st()));
    await page.waitForTimeout(2200); await shot('02-lira');
    for (let i = 0; i < 6; i++) { await G(() => SevenSinsDebug3D.skipStory()); await page.waitForTimeout(300); }
    await skipAll(); await wait(() => SevenSinsDebug3D.act7State().questStep === 32, null, 20000);
    await shot('03-rastro');
    console.log('lira ok', JSON.stringify(await st()));
  }
  if (want.has('marco')) {
    await G(() => SevenSinsDebug3D.ato7(32, 0));
    await wait(() => SevenSinsDebug3D.act7State().nyra, null, 60000);
    await G(() => SevenSinsDebug3D.teleport(73.6, 94, Math.PI));
    await page.waitForTimeout(1500); await shot('04-marco');
    for (let i = 0; i < 10 && (await st()).act1Sub === 0; i++) { await G(() => document.getElementById('dialog-continue')?.click()); await page.waitForTimeout(500); }
    assert.equal((await st()).act1Sub, 1, 'a fala da Nyra não terminou');
    console.log('marco', JSON.stringify(await st()));
  }
  if (want.has('prado')) {
    await G(() => SevenSinsDebug3D.ato7(33, 0));
    await wait(() => SevenSinsDebug3D.act7State().gaspar, null, 60000);
    await G(() => SevenSinsDebug3D.teleport(56, 146, Math.PI));
    await wait(() => SevenSinsDebug3D.cineState().scene === 'ato7-gaspar', null, 30000);
    await page.waitForTimeout(2500); await shot('05-gaspar');
    for (let i = 0; i < 7; i++) { await G(() => SevenSinsDebug3D.skipStory()); await page.waitForTimeout(350); }
    await wait(() => SevenSinsDebug3D.dragonState(), null, 120000).catch(() => {});
    await page.waitForTimeout(1500); await shot('06-transformacao');
    await skipAll();
    await wait(() => SevenSinsDebug3D.dragonState() && !SevenSinsDebug3D.dragonState().cine, null, 120000);
    console.log('luta começou', JSON.stringify(await G(() => SevenSinsDebug3D.dragonState())));
  }
  if (want.has('luta')) {
    if (!(await G(() => SevenSinsDebug3D.dragonState()))) { await G(() => SevenSinsDebug3D.ato7(33, 0)); await G(() => SevenSinsDebug3D.dragonStart()); }
    await G(() => { window.__god = true; SevenSinsDebug3D.speed(3); }); // swiftshader roda a ~5 fps: acelera o relógio do jogo
    const atAct = (act, t) => wait(([a, tt]) => { const s = SevenSinsDebug3D.dragonState(); return s && s.act === a && s.actT >= tt; }, [act, t], 60000);
    await page.waitForTimeout(3500); await shot('07-voo'); console.log('cam', JSON.stringify(await G(() => SevenSinsDebug3D.cameraInfo ? SevenSinsDebug3D.cameraInfo() : null)));
    for (const [act, t, name] of [['breath', 2.4, '08-sopro'], ['strafe', 2.2, '09-rasante'], ['gust', 1.2, '10-asa'], ['land', 1.0, '11-pouso'], ['coreCharge', 3.0, '12-nucleo']]) {
      await G(a => SevenSinsDebug3D.dragonForce(a === 'coreCharge' ? 'core' : a), act); await atAct(act, t).catch(() => console.log('tempo esgotado em', act)); await shot(name);
      console.log(act, JSON.stringify(await G(() => { const s = SevenSinsDebug3D.dragonState(); return s && { act: s.act, phase: s.phase, t: s.actT, alt: s.alt, pools: s.pools, hp: s.hp, proxy: s.proxy, stats: s.stats }; })));
    }
    await wait(() => SevenSinsDebug3D.dragonState().stats.waves > 0, null, 120000).catch(() => console.log('sem derrame')); await page.waitForTimeout(500); await shot('13-derrame');
    await G(() => SevenSinsDebug3D.speed(1));
    const hp0 = await G(() => SevenSinsDebug3D.dragonState().hp);
    await G(() => SevenSinsDebug3D.dragonHurt(300)); await page.waitForTimeout(300);
    const hp1 = await G(() => SevenSinsDebug3D.dragonState().hp); assert.ok(hp1 < hp0, 'o dano do procurador não chegou ao dragão');
  }
  if (want.has('fim')) {
    if (process.env.SKIP_LUTA_FIM) { await G(() => SevenSinsDebug3D.ato7(34, 0)); } else {
    if (!(await G(() => SevenSinsDebug3D.dragonState()))) { await G(() => SevenSinsDebug3D.ato7(33, 0)); await G(() => SevenSinsDebug3D.dragonStart()); await page.waitForTimeout(3000); }
    await G(() => SevenSinsDebug3D.speed(3)); await wait(() => SevenSinsDebug3D.dragonState().act !== 'intro', null, 90000); // na entrada ele não sofre dano
    await G(() => SevenSinsDebug3D.dragonHurt(99999));
    await wait(() => SevenSinsDebug3D.cineState().scene === 'ato7-gaspar-cai', null, 120000).catch(async e => { console.log('estado', JSON.stringify(await G(() => SevenSinsDebug3D.dragonState()))); throw e; });
    await G(() => SevenSinsDebug3D.speed(1));
    await page.waitForTimeout(2600); await shot('14-queda');
    await skipAll(); await wait(() => SevenSinsDebug3D.act7State().questStep === 34, null, 30000);
    }
    await G(() => SevenSinsDebug3D.ato7(34, 0)); await wait(() => SevenSinsDebug3D.act7State().lira, null, 60000);
    { const f = (await st()).stall; await G(([x, z]) => SevenSinsDebug3D.teleport(x + .6, z + 2.2, Math.PI), f); }
    await wait(() => SevenSinsDebug3D.cineState().scene === 'ato7-metade', null, 30000);
    await page.waitForTimeout(2600); await shot('15-metade');
    await skipAll(); await wait(() => SevenSinsDebug3D.act7State().questStep === 35, null, 30000);
    console.log('fim ok', JSON.stringify(await st()));
  }
  console.log('erros', errs.slice(0, 8));
  assert.equal(errs.length, 0, 'erros de página: ' + errs.join(' | '));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
