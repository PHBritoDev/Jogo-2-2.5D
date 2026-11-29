// QA IN-GAME — Demonio2 e Demonio3 no JOGO REAL (mundo-3d-prototype.html, laboratório da esquadra ?testeEnemy2/?testeEnemy3).
// Relógio do jogo em passos fixos (combatStep), câmera de inspeção (fly) presa ao ator, telemetria real de dano no herói
// (window.__vxLog: cada contato com o resultado do resolvedor e se passou como sequência), estado dos atores por quadro.
// Uso: node tools/visual-lab/demonios-ingame-qa.cjs <saida> <2|3> [segundos=14]
//   THREE_ROOT=<node_modules/three> serve o Three.js 0.160 local quando o CDN não está acessível.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
(async () => {
  const out = path.resolve(process.argv[2] || 'demonios-qa'), which = process.argv[3] || '3', secs = +(process.argv[4] || 14); fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const page = await br.newPage({ viewport: { width: 852, height: 393 } }); const log = [], frames = [];
  page.on('pageerror', e => log.push('PAGEERROR ' + e.message)); page.on('console', m => m.type() === 'error' && log.push('console.error ' + m.text()));
  await page.addInitScript(() => { try { localStorage.setItem('seven-sins-3d-graphics', 'low'); } catch (_) {} window.__vxLog = []; });
  await page.route('**/*', r => { const u = new URL(r.request().url());
    if (u.hostname === 'cdn.jsdelivr.net' && process.env.THREE_ROOT) { const f = path.join(process.env.THREE_ROOT, u.pathname.split(/three@[^/]+\//)[1] || ''); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'application/javascript' }) : r.abort(); }
    if (u.hostname !== 'jogo.local') return r.continue(); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ path: f, contentType: TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' }); });
  await page.goto('http://jogo.local/mundo-3d-prototype.html?debug3d=1&testeEnemy' + which + '=1');
  const kind = which === '2' ? 'e2' : 'e3';
  await page.waitForFunction(k => { const d = window.SevenSinsDebug3D, a = d && d.squadActors && d.squadActors(); return a && a.some(x => x.kind === k && x.alive); }, kind, { timeout: 900000, polling: 1000 });
  await page.addStyleTag({ content: '#dim-test-panel,#admin-panel,#adm-panel,[id^="adm-"],[id^="admin-"],#enemy1-lab-hud{display:none!important}' });
  const D = (fn, arg) => page.evaluate(fn, arg);
  log.push('rig: ' + JSON.stringify(await D(() => window.SevenSinsDebug3D.squadInfo())));
  const step = 1 / 8, n = Math.round(secs / step);
  for (let i = 0; i < n; i++) {
    const st = await D(([k, dt]) => { const G = window.SevenSinsDebug3D; G.combatStep(dt, { fps: 30, draw: false }); const A = G.squadActors().filter(a => a.kind === k && a.alive), h = G.heroState();
      const a = A.find(x => x.nm) || A[0]; if (!a) return null; const hx = h.p[0], hz = h.p[2], dx = a.x - hx, dz = a.z - hz, L = Math.hypot(dx, dz) || 1;
      const mx = (a.x + hx) / 2, mz = (a.z + hz) / 2, px = -dz / L, pz = dx / L, d = Math.max(4.5, L * .9 + 3);
      G.fly([mx + px * d, h.p[1] + 2.1, mz + pz * d], [mx, h.p[1] + 1.1, mz]); G.render(); return { a, hero: h.p, hp: h.hp }; }, [kind, step]);
    const f = path.join(out, String(i).padStart(4, '0') + '.png'); await page.screenshot({ path: f }); frames.push({ f: path.basename(f), ...st });
  }
  const contacts = await D(() => window.__vxLog.slice());
  fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify(frames, null, 1));
  fs.writeFileSync(path.join(out, 'contatos.json'), JSON.stringify(contacts, null, 1));
  fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n'));
  await br.close(); console.log('frames', frames.length, 'contatos', contacts.length, 'erros', log.filter(l => /ERROR|error/.test(l)).length);
})().catch(e => { console.error(e); process.exitCode = 1; });
