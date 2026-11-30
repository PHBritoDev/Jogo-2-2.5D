// QA IN-GAME do voo da Ganância (Mod 380): abre o JOGO REAL (mundo-3d-prototype.html?adm=1&debug3d=1&testeDimensao=greed),
// leva a Ganância à fase II, força decolagem → cruzeiro → mergulho/pouso e → pendurar no teto (sóis) → soltar → pousar,
// avançando o relógio do jogo em passos fixos (SevenSinsDebug3D.combatStep) e fotografando cada passo com a câmera do jogo
// recuada para enquadrar chefe e herói. Grava PNGs numerados + estado (altura, estágio, posição) em JSON.
//
// Uso: node tools/visual-lab/ganancia-voo-ingame-qa.cjs <pasta-saida> [baseURL]
//   baseURL padrão: serve a própria pasta do repositório por interceptação (page.route), sem servidor.
//   THREE_ROOT=<node_modules/three> serve o Three.js 0.160 local quando o CDN não está acessível.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const W = 852, H = 393;

(async () => {
  const out = path.resolve(process.argv[2] || 'ganancia-voo-qa'); fs.mkdirSync(out, { recursive: true });
  const base = process.argv[3] || 'http://jogo.local/';
  const br = await chromium.launch();
  const page = await br.newPage({ viewport: { width: W, height: H } });
  const log = [], frames = [];
  page.on('pageerror', e => log.push('PAGEERROR ' + e.message));
  page.on('console', m => m.type() === 'error' && log.push('console.error ' + m.text()));
  await page.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname === 'cdn.jsdelivr.net' && process.env.THREE_ROOT) { const f = path.join(process.env.THREE_ROOT, u.pathname.split(/three@[^/]+\//)[1] || ''); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'application/javascript' }) : r.abort(); }
    if (u.hostname !== 'jogo.local') return r.continue();
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ path: f, contentType: TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  });
  await page.goto(new URL('mundo-3d-prototype.html?adm=1&debug3d=1&testeDimensao=greed', base).href);
  const D = (fn, arg) => page.evaluate(fn, arg);
  await page.addInitScript(() => { try { localStorage.setItem('seven-sins-3d-graphics', 'low'); } catch (_) {} });
  await page.reload();
  // a dimensão abre no cartão VS: só começa ao confirmar (mesmo caminho do jogador)
  await page.waitForFunction(() => { const d = window.SevenSinsDebug3D, s = d && d.dimState && d.dimState(), go = document.querySelector('#vs-go'); return !!(s && s.battle && s.battle.key === 'greed' && s.vs && go && !go.disabled); }, null, { timeout: 900000, polling: 500 });
  await page.evaluate(() => window.SevenSinsDebug3D.vsGo());
  await page.waitForFunction(() => { const d = window.SevenSinsDebug3D, s = d.dimState(); return !!(s && s.battle && s.battle.active && !s.vs && d.gk()); }, null, { timeout: 900000, polling: 500 });
  await page.evaluate(() => { const d = window.SevenSinsDebug3D; d.god && d.god(); });
  await page.addStyleTag({ content: '#dim-test-panel,#admin-panel,#adm-panel,[id^="adm-"],[id^="admin-"]{display:none!important}' });
  const step = s => D(s => window.SevenSinsDebug3D.combatStep(s, { fps: 30, draw: false }), s);
  const state = () => D(() => { const G = window.SevenSinsDebug3D, g = G.gk(), b = G.bossActor(), h = G.heroState(); return { kind: g && g.kind, phase: g && g.phase, act: g && g.act, airY: g && g.airY, boss: b && [b.x, b.z], hero: h && h.p }; });
  // fase I → II (morte real da fase I; o jogo troca o corpo pelo alado)
  await D(() => window.SevenSinsDebug3D.gk('kill'));
  for (let i = 0; i < 90; i++) { await step(.5); const s = await state(); if (s.kind === 'greedB' && s.phase === 2 && !String(s.act || '').startsWith('gkPhase')) break; }
  log.push('fase: ' + JSON.stringify(await state()));
  // enquadramento: câmera do jogo recuada, olhando do herói para o chefe
  const shot = async tag => {
    const s = await state(); const [bx, bz] = s.boss || [0, 0], [hx, hy, hz] = s.hero || [0, 0, 0];
    // câmera de inspeção (fly): de lado na linha herói→chefe, a 9 m do chefe, mirando o corpo na altura real do voo
    const dx = bx - hx, dz = bz - hz, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L, by = hy + (s.airY || 0) + 1.1;
    const from = [bx + px * 5.2 - dx / L * 2, by + 1.3, bz + pz * 5.2 - dz / L * 2], to = [bx, by, bz];
    const scr = await D(([from, to]) => { const G = window.SevenSinsDebug3D; G.combatStep(1 / 30, { fps: 30, draw: false }); G.fly(from, to); G.render(); return G.projectBoss && G.projectBoss(); }, [from, to]);
    const f = path.join(out, String(frames.length).padStart(4, '0') + '.png'); await page.screenshot({ path: f });
    frames.push({ f: path.basename(f), tag, ...s, scr });
  };
  const run = async (tag, secs, every = .2) => { for (let t = 0; t < secs; t += every) { await step(every); await shot(tag); } };
  await shot('chao');
  log.push('voo-dive: ' + await D(() => window.SevenSinsDebug3D.gk('voo-dive')));
  await run('voo-mergulho', 7);
  log.push('sois (pendurar): ' + await D(() => window.SevenSinsDebug3D.gk('sois')));
  await run('pendurar', 12);
  log.push('ruptura: ' + await D(() => window.SevenSinsDebug3D.gk('ruptura')));
  await run('ruptura', 8);
  fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify(frames, null, 1));
  fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n'));
  await br.close();
  console.log('frames', frames.length, 'erros', log.filter(l => /ERROR|error/.test(l)).length);
})().catch(e => { console.error(e); process.exitCode = 1; });
