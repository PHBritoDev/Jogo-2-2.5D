/**
 * Mod 484 — grava o filme da abertura. Toca a cena de palco.html quadro a quadro (relógio e sorteio fixos), com os modelos
 * originais do jogo, sombra e luz de cinema, e manda cada quadro direto para o ffmpeg. Demora o que precisar: a fluidez do
 * filme não depende da força deste computador.
 *
 *   node tools/abertura/renderiza.mjs <node_modules> <http://127.0.0.1:porta> <mestre.mp4> [de] [até] [largura] [altura] [fps]
 * Junto sai <mestre>.json: o segundo de cada golpe, investida e salto, para o som. Com SO_EVENTOS=1 grava só esse arquivo.
 * Depois: som.mjs (a trilha) e exporta.mjs (os arquivos do jogo).
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { writeFileSync } from 'node:fs';
const [nm, base, saida, de = '0', ate = '999', L = '1920', A = '1080', FPS = '60'] = process.argv.slice(2);
const req = createRequire(path.resolve(nm) + '/'), { chromium } = req('playwright'), ffmpeg = req('ffmpeg-static');
const soEventos = !!process.env.SO_EVENTOS;
const fps = +FPS, ff = soEventos ? null : spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-pix_fmt', 'yuv420p', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
let n = 0; const t0 = Date.now();
// os quadros chegam por aqui (binário): bem mais rápido que passar imagem pelo canal do navegador
const srv = createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); if (q.method !== 'POST') return r.end(); const p = []; q.on('data', d => p.push(d)).on('end', () => { n++; ff.stdin.write(Buffer.concat(p), () => r.end()); }); });
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const b = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
try {
  const p = await b.newPage({ viewport: { width: +L, height: +A } }), erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(nm, 'three', new URL(r.request().url()).pathname.split('/three@0.160.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(base + '/tools/abertura/palco.html'); await p.waitForFunction(() => window.palco && palco.kneeler && palco.battle && palco.battle.ready, null, { timeout: 90000 });
  p.setDefaultTimeout(0);
  const fim = await p.evaluate(async ([porta, de, ate, fps, soEventos]) => {
    const a = window.palco, s = a.state, c = a.renderer.domElement; a.pause(); window.requestAnimationFrame = () => 0; a.renderer.setPixelRatio(1); s.segT = window.FILME.inicio; s.real = 0; let t = 0, voltou = false; const ev = []; let cena = '';
    // o filme: marcha → batalha → título; acaba quando a cena voltaria para a marcha
    while (t < ate) { s.eventos = []; a.seek(s.t + 1 / fps, fps); t += 1 / fps; for (const e of s.eventos) ev.push([+t.toFixed(3), ...e]); const c2 = s.seg === 'battle' ? 'luta' : s.seg; if (c2 !== cena) ev.push([+t.toFixed(3), 'cena', cena = c2, +s.segT.toFixed(2)]); if (s.seg === 'battle') voltou = true; if (voltou && s.segT >= window.FILME.batalha - .02) break; if (t < de || soEventos) { if ((t * fps | 0) % 30 === 0) await new Promise(k => setTimeout(k)); continue; }
      const q = await new Promise(k => c.toBlob(k, 'image/jpeg', .95)); await fetch('http://127.0.0.1:' + porta, { method: 'POST', body: q }); }
    return { t, ev };
  }, [srv.address().port, +de, +ate, fps, soEventos]);
  writeFileSync(saida.replace(/\.\w+$/, '') + '.json', JSON.stringify(fim));
  console.log(`${n} quadros · ${fim.t.toFixed(2)} s de filme · ${Math.round((Date.now() - t0) / 1000)} s de gravação`, erros.slice(0, 4));
} finally { await b.close(); srv.close(); if (ff) { ff.stdin.end(); await new Promise(k => ff.on('close', k)); } }
