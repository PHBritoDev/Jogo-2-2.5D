'use strict';
/* Mod 474 (Z1) — piloto automático: joga pela marca da missão como uma pessoa (anda, conversa, compra, luta, esquiva), sem
   teleporte nem matar por comando. Diz quanto tempo cada etapa levou, onde ficou preso, quantas vezes morreu.
   Uso: node tools/qa/piloto.cjs --base http://127.0.0.1:4174 [--de etapa] [--min 8] [--fotos pasta]
   Sem --de começa do zero, com o save limpo. Com --de N o começo da etapa vem do atalho de teste do ato. */
const path = require('node:path'), fs = require('node:fs');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.FERRAMENTAS || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo', 'node_modules/playwright'))); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const base = String(arg('base', 'http://127.0.0.1:4174')).replace(/\/$/, ''), de = +arg('de', -1), MIN = +arg('min', 8), OUT = arg('fotos', 'visual-lab-results/piloto');
const NIVEL = [0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 11, 11, 11, 12, 12, 13, 13, 13, 14, 14, 14, 14, 14, 14];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }), erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) erros.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => { if (!sessionStorage.p) { sessionStorage.p = 1; localStorage.setItem('seven-sins-3d-prologo-ceu', '1'); localStorage.setItem('seven-sins-3d-graphics', 'low'); localStorage.setItem('seven-sins-3d-abertura-vista', '1'); } });
  if (de >= 0) { // chega ao ato com o nível e as compras de quem jogou até ali
    const { LEVELS, SHOP_ITEMS } = await import('../../progression3d.js'), nv = NIVEL[de] + 1, tem = SHOP_ITEMS.filter(i => i.step < de && i.level <= nv && i.cost > 0).map(i => i.id);
    await p.addInitScript(v => { if (!sessionStorage.q) { sessionStorage.q = 1; localStorage.setItem('sevenSins3DCampaignV6', JSON.stringify(v)); } }, { version: 6, act1Rev: 2, questStep: de, act1Sub: 0, bishopsDefeated: (de > 7) + (de > 13) + (de > 19) + (de > 23), coins: 40, xp: LEVELS[nv - 1], playerName: 'Davi', owned: tem, awakeningSeen: true, stats: {}, announced: [] });
  }
  await p.goto(base + '/mundo-3d-prototype.html?debug3d=1', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.SevenSinsDebug3D, null, { timeout: 120000 });
  const entra = async () => { for (let i = 0; i < 40; i++) { const ok = await p.evaluate(() => { const e = document.querySelector('.gx-enter'); if (e && !e.disabled) e.click(); return !document.querySelector('#galaxy-screen'); }); if (ok) break; await p.waitForTimeout(500); } }; await entra(); await p.waitForTimeout(3000);
  if (de >= 0) await p.evaluate(n => { const D = SevenSinsDebug3D, a = n < 9 ? ['act1', n] : n < 15 ? ['act2', n] : n < 21 ? ['act3', n] : n < 25 ? ['act4', n] : n < 27 ? ['act5', 0] : n < 31 ? ['act6', n] : ['ato7', n]; D[a[0]](...a.slice(1)); }, de);
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const D = SevenSinsDebug3D, tecla = c => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true })), vis = e => e && !e.hidden && !e.classList.contains('hidden') && e.getClientRects().length > 0 /* offsetParent é nulo em peça fixa */, $ = s => document.querySelector(s);
    const P = window.__piloto = { linhas: [], mortes: 0, preso: [], ditas: {}, cavalo: 0, t0: performance.now(), esp: {} }; let ult = '', tEt = performance.now(), ref = null, tRef = 0, desvio = 0, lado = 1, tLuta = 0, hp0 = 1, nAt = 0, tAt = 0, tCena = 0;
    const fala = t => P.linhas.push([+((performance.now() - P.t0) / 1000).toFixed(0), t]);
    const vai = (x, z, H, corre) => { const dx = x - H[0], dz = z - H[2], a = Math.atan2(dx, dz) + desvio; D.setJoy(0, 0, corre); D.atomicInput(Math.sin(a), Math.cos(a)); };
    P.id = setInterval(() => {
      const M = D.missao(), H = M.heroi, now = performance.now(), chave = M.etapa + '.' + M.sub; P.M = M;
      if (chave !== ult) { fala(`${chave} ${M.titulo} | ${M.objetivo} (hp ${M.hp}, ${M.moedas} moedas, xp ${M.xp})`.slice(0, 210)); P.durou = [ult, Math.round((now - tEt) / 1000)]; if (ult) P.esp[ult] = Math.round((now - tEt) / 1000); ult = chave; tEt = now; ref = null; }
      if (M.hp <= 0 && hp0 > 0) { P.mortes++; fala('MORREU em ' + chave); } hp0 = M.hp;
      const nome = $('#name-sheet'); if (vis(nome)) { const i = nome.querySelector('input'); if (!i.value) { i.value = 'Davi'; i.dispatchEvent(new Event('input', { bubbles: true })); } [...nome.querySelectorAll('button')].pop().click(); return; }
      if (M.conversa) { D.setJoy(0, 0, false); const op = [...document.querySelectorAll('#dialog-options:not([hidden]) button')].filter(x => !x.disabled), jaFoi = x => P.ditas[chave + x.textContent.slice(1)] || 0, o = op.sort((a, c) => jaFoi(a) - jaFoi(c))[0]; /* pergunta uma coisa de cada vez, como gente, em vez de repetir a primeira */ if (o) { P.ditas[chave + o.textContent.slice(1)] = jaFoi(o) + 1; o.click(); } else $('#dialog-continue')?.click(); $('#mission-accept')?.click(); ref = null; return; }
      if (M.cena) { D.setJoy(0, 0, false); if (!tCena) tCena = now; if (now - tCena > 60000 && now - tCena < 60200) fala('cena longa: ' + M.cinema); const s = $('#cine-skip'), c = $('#cine-say'); if (c && !c.hidden && now - (P.tc || 0) > 700) { P.tc = now; $('#cine-continue').click(); } if (vis(s)) s.click(); const ac = $('#mission-accept'); if (vis(ac) && now - (P.ta || 0) > 700) { P.ta = now; ac.click(); } const es = $('#choice-card'); if (vis(es) && now - (P.te2 || 0) > 900) { P.te2 = now; fala('escolha: ' + $('#choice-yes').textContent); $('#choice-yes').click(); } ref = null; return; } tCena = 0;
      for (const f of document.querySelectorAll('[role=dialog]')) if (vis(f) && f.id !== 'dialog-panel') { const bt = [...f.querySelectorAll('button')].filter(x => !x.disabled && vis(x)); const s = bt.find(x => /aceitar|continuar|seguir|comprar|pagar|entrar|sim|ok|fechar|×/i.test(x.textContent)) || bt[0]; if (s && now - (P.tf || 0) > 700) { P.tf = now; fala('folha: ' + (f.id || f.className) + ' → ' + s.textContent.trim().slice(0, 40)); s.click(); } return; }
      const V = (D.squadActors() || []).filter(a => a.alive), alvo = V.length ? V.sort((a, c) => Math.hypot(a.x - H[0], a.z - H[2]) - Math.hypot(c.x - H[0], c.z - H[2]))[0] : M.inimigo ? { x: M.inimigo[0], z: M.inimigo[1], act: '-' } : null;
      if (alvo && Math.hypot(alvo.x - H[0], alvo.z - H[2]) < 26) { if (!tLuta) { tLuta = now; fala('luta: ' + (V.length ? V.map(a => a.kind).join(',') : 'demônio') + ' hp ' + M.hp); }
        const d = Math.hypot(alvo.x - H[0], alvo.z - H[2]); desvio = 0; const perigo = V.some(a => a.act !== '-' && Math.hypot(a.x - H[0], a.z - H[2]) < 5);
        if (d > 2.4) vai(alvo.x, alvo.z, H, d > 7); else D.setJoy(0, 0, false);
        if (now - tAt > 330) { tAt = now; nAt++; if (perigo && nAt % 4 === 0) { vai(H[0] + (H[0] - alvo.x) + (alvo.z - H[2]), H[2] + (H[2] - alvo.z) - (alvo.x - H[0]), H, true); tecla('ShiftLeft'); } else if (d < 3.4) tecla('KeyX'); if (nAt % 9 === 0) tecla(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyR'][(nAt / 9 | 0) % 5]); }
        ref = null; return; }
      if (tLuta) { fala('fim da luta: ' + Math.round((now - tLuta) / 1000) + ' s, hp ' + M.hp); tLuta = 0; }
      if (M.marca) { const d = Math.hypot(M.marca[0] - H[0], M.marca[1] - H[2]); if (d > .7) vai(M.marca[0], M.marca[1], H, d > 6); else D.setJoy(0, 0, false); const cv = $('#horse'), on = cv?.classList.contains('on'); if (vis(cv) && now - (P.tz || 0) > 6000 && (on ? d < 9 : d > 45)) { P.tz = now; if (!on) P.cavalo++; tecla('KeyZ'); } if (d < 6) { if (now - (P.te || 0) > 900) { P.te = now; tecla('KeyF'); } } else if (now - (P.te || 0) > 14000) { P.te = now; tecla('KeyF'); }
      } else { D.setJoy(0, 0, false); if (now - (P.te || 0) > 1500) { P.te = now; tecla('KeyF'); } }
      if (!ref || now - tRef > 4000) { const chaveM = M.marca ? M.marca.map(Math.round).join() : '-'; if (ref && ref[3] === chaveM && Math.hypot(H[0] - ref[0], H[2] - ref[2]) < 2.5) { P.preso.push([chave, H.map(Math.round), M.marca && M.marca.map(Math.round), M.objetivo.slice(0, 60)]); lado = -lado; desvio = lado * (1 + Math.random() * .9); tecla('Space'); } else desvio = 0; ref = [...H, chaveM]; tRef = now; }
    }, 110);
  });
  const fim = Date.now() + MIN * 60000; let vi = 0, ultima = '', parado = Date.now(), k = 0;
  while (Date.now() < fim) { await p.waitForTimeout(3000); let R; try { R = await p.evaluate(() => ({ l: __piloto.linhas, M: __piloto.M, n: __piloto.preso.length, m: __piloto.mortes })); } catch (e) { console.log('página recarregou', e.message.slice(0, 80)); break; }
    for (; vi < R.l.length; vi++) console.log(String(R.l[vi][0]).padStart(5) + 's ' + R.l[vi][1]);
    const c = R.M.etapa + '.' + R.M.sub + (R.M.heroi.map(v => Math.round(v / 12)).join()); if (c !== ultima) { ultima = c; parado = Date.now(); } else if (Date.now() - parado > 60000) { console.log('TRAVOU 60 s:', JSON.stringify(R.M)); await p.screenshot({ path: `${OUT}/travou-${R.M.etapa}-${R.M.sub}.png` }).catch(() => {}); break; }
    if (++k % 20 === 0) await p.screenshot({ path: `${OUT}/e${de}-${k * 3}s.jpg`, type: 'jpeg', quality: 60 }).catch(() => {}); if (R.M.etapa >= 35) break; }
  await p.screenshot({ path: `${OUT}/fim-${de}.png` }).catch(() => {}); console.log("fim:", JSON.stringify(await p.evaluate(() => __piloto.M).catch(() => null)));
  const R = await p.evaluate(() => ({ esp: __piloto.esp, preso: __piloto.preso, m: __piloto.mortes, M: __piloto.M })).catch(() => null);
  if (R) { console.log('mortes', R.m, '| etapa final', R.M.etapa + '.' + R.M.sub); const g = {}; for (const [e, h, m, o] of R.preso) { const q = e + ' ' + h[0] + ',' + h[2] + ' → ' + m + ' ' + o; g[q] = (g[q] || 0) + 1; } console.log('preso:', JSON.stringify(Object.entries(g).sort((a, c) => c[1] - a[1]).slice(0, 14), null, 1)); }
  console.log('erros:', JSON.stringify([...new Set(erros)].slice(0, 8))); await b.close();
})();
