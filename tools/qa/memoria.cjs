'use strict';
/* Mede quanta memória o jogo ocupa de verdade, com UMA cópia aberta: texturas na placa (somadas a cada criação e soltura),
   imagens abertas, memória do JavaScript e dos processos do navegador (Windows).
   Uso: node tools/qa/memoria.cjs --base http://127.0.0.1:4174 [--de etapa] [--celular] [--modo auto|low|high] [--foto arquivo.png] [--seg 30] [--lista 20] */
const path = require('node:path'), { execFileSync } = require('node:child_process');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.FERRAMENTAS || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo', 'node_modules/playwright'))); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, tem = k => process.argv.includes('--' + k);
const base = String(arg('base', 'http://127.0.0.1:4174')).replace(/\/$/, ''), de = +arg('de', -1), SEG = +arg('seg', 30), extra = arg('extra', '');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const c = await b.newContext(tem('celular') ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } });
    const p = await c.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
    await p.addInitScript(modo => {
      if (!sessionStorage.m) { sessionStorage.m = 1; localStorage.setItem('seven-sins-3d-prologo-ceu', '1'); if (modo) localStorage.setItem('seven-sins-3d-graphics', modo); }
      const M = window.__mem = { tex: new Map(), rb: new Map(), pico: 0, img: 0, picoImg: 0, nome: new WeakMap() }, G = WebGL2RenderingContext.prototype;
      const BPP = { 0x8058: 4, 0x8C43: 4, 0x8051: 3, 0x8C41: 3, 0x881A: 8, 0x8814: 16, 0x822D: 2, 0x8229: 1, 0x822B: 2, 0x81A6: 4, 0x81A5: 2, 0x88F0: 4, 0x8CAC: 4, 0x8C3A: 4, 0x822E: 4, 0x8230: 8, 0x822F: 4, 0x1908: 4, 0x1907: 3 };
      const soma = m => { let s = 0; for (const v of m.values()) s += v.b; return s; }; M.soma = soma;
      const alvo = (gl, t) => gl.getParameter(t === 0x0DE1 ? 0x8069 : t === 0x806F ? 0x806A : t === 0x8C1A ? 0x8C1D : 0x8514);
      const poe = (gl, t, f, w, h, d, n) => { const x = alvo(gl, t); if (!x) return; let B = 0, a = w, e = h; for (let i = 0; i < n; i++) { B += a * e * d * (BPP[f] || 4); a = Math.max(1, a >> 1); e = Math.max(1, e >> 1); } if (t >= 0x8513 && t <= 0x851A) B *= 6; M.tex.set(x, { b: B, k: w + 'x' + h + (d > 1 ? 'x' + d : '') }); M.pico = Math.max(M.pico, soma(M.tex)); };
      let o = G.texStorage2D; G.texStorage2D = function (t, n, f, w, h) { o.call(this, t, n, f, w, h); poe(this, t, f, w, h, 1, n); };
      let o3 = G.texStorage3D; G.texStorage3D = function (t, n, f, w, h, d) { o3.call(this, t, n, f, w, h, d); poe(this, t, f, w, h, d, n); };
      let oi = G.texImage2D; G.texImage2D = function (...a) { oi.apply(this, a); if (a[1] === 0) { const im = a.length === 6 ? a[5] : null; poe(this, a[0], a[2], im ? im.width : a[3], im ? im.height : a[4], 1, 1); } };
      let od = G.deleteTexture; G.deleteTexture = function (t) { M.tex.delete(t); od.call(this, t); };
      let or = G.renderbufferStorageMultisample; G.renderbufferStorageMultisample = function (t, s, f, w, h) { or.call(this, t, s, f, w, h); const r = this.getParameter(0x8CA7); if (r) M.rb.set(r, { b: w * h * Math.max(1, s) * (BPP[f] || 4) }); };
      let os = G.renderbufferStorage; G.renderbufferStorage = function (t, f, w, h) { os.call(this, t, f, w, h); const r = this.getParameter(0x8CA7); if (r) M.rb.set(r, { b: w * h * (BPP[f] || 4) }); };
      let dr = G.deleteRenderbuffer; G.deleteRenderbuffer = function (r) { M.rb.delete(r); dr.call(this, r); };
      const buf = new Map(); M.buf = buf; let bd = G.bufferData; G.bufferData = function (t, d, ...r) { bd.call(this, t, d, ...r); const x = this.getParameter(t === 0x8893 ? 0x8895 : t === 0x8A11 ? 0x8A28 : 0x8894); if (x) buf.set(x, { b: typeof d === 'number' ? d : d ? d.byteLength : 0 }); }; let db = G.deleteBuffer; G.deleteBuffer = function (x) { buf.delete(x); db.call(this, x); };
      const F = new FinalizationRegistry(v => { M.img -= v; }), ci = window.createImageBitmap; window.createImageBitmap = async function (...a) { const i = await ci.apply(this, a), v = i.width * i.height * 4; M.img += v; M.picoImg = Math.max(M.picoImg, M.img); const u = {}; F.register(i, v, u); const cl = i.close; i.close = function () { if (this.width) { M.img -= v; F.unregister(u); } cl.call(this); }; return i; };
    }, arg('modo', ''));
    if (de >= 0) { const { LEVELS } = await import('../../progression3d.js'); await p.addInitScript(v => { if (!sessionStorage.q) { sessionStorage.q = 1; localStorage.setItem('sevenSins3DCampaignV6', JSON.stringify(v)); } }, { version: 6, act1Rev: 2, questStep: de, act1Sub: 0, bishopsDefeated: (de > 7) + (de > 13) + (de > 19) + (de > 23), coins: 40, xp: LEVELS[Math.min(9, 1 + (de >> 1))], playerName: 'Davi', owned: [], awakeningSeen: true, stats: {}, announced: [] }); }
    const cdp = await c.newCDPSession(p), bc = await b.newBrowserCDPSession(); await cdp.send('Performance.enable');
    const mede = async nome => {
      const m = await p.evaluate(() => { const M = __mem, MB = x => Math.round(x / 1048576); return { texturas: MB(M.soma(M.tex)), qtd: M.tex.size, picoTex: MB(M.pico), alvos: MB(M.soma(M.rb)), malhas: MB(M.soma(M.buf)), imagens: MB(M.img), picoImg: MB(M.picoImg) }; });
      const h = (await cdp.send('Performance.getMetrics')).metrics; m.js = Math.round(h.find(x => x.name === 'JSHeapUsedSize').value / 1048576);
      if (process.platform === 'win32') { const ps = (await bc.send('SystemInfo.getProcessInfo')).processInfo; try { const t = execFileSync('powershell', ['-NoProfile', '-Command', 'Get-Process -Id ' + ps.map(x => x.id).join(',') + ' | % { "$($_.Id) $($_.PrivateMemorySize64)" }']).toString().trim().split(/\r?\n/).map(l => l.split(' ').map(Number)); for (const x of ps) { const v = t.find(q => q[0] === x.id); if (v && /renderer|gpu/i.test(x.type)) m['proc_' + x.type.toLowerCase()] = Math.round(v[1] / 1048576); } } catch { } }
      m.faxina = await p.evaluate(() => window.__imagensLeves && { ...__imagensLeves.contas }); console.log(nome.padEnd(12), JSON.stringify(m)); return m;
    };
    const t0 = Date.now(); await p.goto(base + '/mundo-3d-prototype.html?debug3d=1' + extra, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.SevenSinsDebug3D, null, { timeout: 120000 }); await mede('carregou');
    for (let i = 0; i < 40; i++) { const ok = await p.evaluate(() => { const e = document.querySelector('.gx-enter'); if (e && !e.disabled) e.click(); return !document.querySelector('#galaxy-screen:not(.hidden)') || document.body.classList.contains('playing'); }).catch(() => false); if (ok) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(SEG * 500); await mede('meio'); await p.waitForTimeout(SEG * 500); await mede('final');
    /* --passeio 9,15,21: vai de ato em ato na mesma partida; mostra se o que ficou para trás sai da memória. */
    for (const n of String(arg('passeio', '')).split(',').filter(Boolean).map(Number)) {
      await p.evaluate(n => { const D = SevenSinsDebug3D, a = n < 9 ? ['act1', n] : n < 15 ? ['act2', n] : n < 21 ? ['act3', n] : n < 25 ? ['act4', n] : n < 27 ? ['act5', 0] : n < 31 ? ['act6', n] : ['ato7', n]; return D[a[0]] && void D[a[0]](a[1]); }, n).catch(e => console.log('salto', n, e.message.slice(0, 120)));
      await p.waitForTimeout(SEG * 350); await mede('etapa ' + n);
    }
    const l = await p.evaluate(() => { const g = {}; for (const v of __mem.tex.values()) { const q = g[v.k] ||= [0, 0]; q[0]++; q[1] += v.b / 1048576; } return Object.entries(g).sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => k + ' ×' + v[0] + ' = ' + Math.round(v[1]) + ' MB'); });
    console.log(l.slice(0, +arg('lista', 14)).join('\n')); if (arg('foto', '')) await p.screenshot({ path: arg('foto') });
    console.log('segundos', ((Date.now() - t0) / 1000).toFixed(0), 'erros', JSON.stringify(erros.slice(0, 4)));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
