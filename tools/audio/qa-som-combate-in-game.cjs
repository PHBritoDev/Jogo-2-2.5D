// QA Mod 378 no jogo real (Chromium + SwiftShader, emulado — NÃO é Android físico e NÃO é escuta).
// Abre a dimensão da Ganância com ?som378=1, desbloqueia o áudio por gesto real, ataca/dá dash pelo teclado e registra cada cue().
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const REPO = process.env.REPO || process.cwd(), [dim = 'greed', mode = '1', secs = '45'] = process.argv.slice(2);
const types = { '.js': 'application/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.wasm': 'application/wasm', '.css': 'text/css', '.bin': 'application/octet-stream' };
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const c = await b.newContext({ viewport: { width: 1280, height: 720 } });
 await c.route('http://lab.local/**', r => { const f = path.join(REPO, decodeURIComponent(new URL(r.request().url()).pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: 'nf' }); r.fulfill({ path: f, contentType: types[path.extname(f)] || 'application/octet-stream' }); });
 const p = await c.newPage(); const errs = [], audioReq = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
 p.on('request', r => { if (/\/audio\//.test(r.url())) audioReq.push(new URL(r.url()).pathname); });
 await p.goto(`http://lab.local/mundo-3d-prototype.html?adm=1&debug3d=1&testeDimensao=${dim}`);
 await p.waitForFunction(() => window.SevenSinsDebug3D && window.SevenSinsDebug3D.audioRef, null, { timeout: 600000 });
 await p.evaluate(() => { const A = window.SevenSinsDebug3D.audioRef(); window.__cues = []; const cue = A.cue; A.cue = (k, w, o) => { const r = cue(k, w, o); window.__cues.push({ t: performance.now() | 0, k, w, r, when: o?.when || 0 }); return r; };
   for (const f of ['whoosh', 'hit']) { const o = A[f]; A[f] = (...x) => { window.__cues.push({ t: performance.now() | 0, legacy: f, x }); return o(...x); }; } });
 await p.waitForTimeout(20000); await p.mouse.click(640, 300); const go = p.getByText('ENTRAR NA LUTA'); await go.waitFor({ timeout: 120000 }).catch(() => {}); await go.click().catch(() => {}); await p.waitForTimeout(6000);
 const t0 = Date.now(); let i = 0;
 while (Date.now() - t0 < +secs * 1000) { await p.keyboard.press(i % 5 === 4 ? 'KeyF' : 'KeyJ'); await p.waitForTimeout(i % 5 === 4 ? 700 : 380); i++; }
 const r = await p.evaluate(() => { const A = window.SevenSinsDebug3D.audioRef(); const st = A.bankStats(); return { state: A.state, bank: st, cues: window.__cues }; });
 r.errs = errs.slice(0, 10); r.audioReq = [...new Set(audioReq)]; const sum = {};
 for (const e of r.cues) { const k = e.legacy ? 'legacy:' + e.legacy : `cue:${e.k}:${e.w}:${e.r}`; sum[k] = (sum[k] || 0) + 1; }
 r.summary = sum; fs.writeFileSync(`${process.env.OUT || '.'}/ingame-${dim}-${mode}.json`, JSON.stringify(r, null, 1));
 console.log(JSON.stringify({ dim, state: r.state, audiveis: r.bank && r.bank.audiveis, secoes: r.bank && r.bank.secoes, decod: r.bank && r.bank.decodificados, summary: sum, cbReq: r.audioReq.filter(x => /cb_/.test(x)).length, musReq: r.audioReq.filter(x => /musica/.test(x)), errs: r.errs }));
 await p.screenshot({ path: `${process.env.OUT || '.'}/ingame-${dim}-${mode}.jpg`, type: 'jpeg', quality: 70 }); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
