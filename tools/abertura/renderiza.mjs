/**
 * Mod 484 — grava a tela de entrada (chefes-vivos.mjs) quadro a quadro, com os modelos originais do jogo, sombra e luz de
 * cinema, e manda cada quadro direto para o ffmpeg. Demora o que precisar: a fluidez não depende da força deste computador.
 *
 *   node tools/abertura/renderiza.mjs <node_modules> <http://127.0.0.1:porta> <mestre.mp4> [largura] [altura] [fps] [de] [até]
 * O padrão grava DOBRA segundos antes do zero até o fim da volta; exporta.mjs dissolve essa sobra e a volta fica sem emenda.
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { VOLTA } from './chefes-vivos.mjs';
export const DOBRA = 2;
const [nm, base, saida, L = '1920', A = '1080', FPS = '60', de = String(-DOBRA), ate = String(VOLTA)] = process.argv.slice(2);
const req = createRequire(path.resolve(nm) + '/'), { chromium } = req('playwright'), ffmpeg = req('ffmpeg-static'), fps = +FPS;
const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-pix_fmt', 'yuv420p', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
let n = 0; const t0 = Date.now();
// os quadros chegam por aqui (binário): bem mais rápido que passar imagem pelo canal do navegador
const srv = createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); if (q.method !== 'POST') return r.end(); const p = []; q.on('data', d => p.push(d)).on('end', () => { n++; ff.stdin.write(Buffer.concat(p), () => r.end()); }); });
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const b = await chromium.launch({ headless: true, channel: process.env.CANAL || undefined, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
try {
  const p = await b.newPage({ viewport: { width: +L, height: +A } }), erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(nm, 'three', new URL(r.request().url()).pathname.split('/three@0.160.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(base + '/tools/abertura/palco.html'); await p.waitForFunction(() => window.palco && palco.battle && palco.battle.ready, null, { timeout: 90000 });
  p.setDefaultTimeout(0);
  await p.evaluate(async ([porta, de, ate, fps]) => {
    const a = window.palco, s = a.state, c = a.renderer.domElement; a.pause(); window.requestAnimationFrame = () => 0; a.renderer.setPixelRatio(1); a.toBattle();
    s.segT = de - 1; for (let i = 0; i < 30; i++) a.seek(s.t + 1 / 30, 30); // um segundo de preparo
    for (let i = 0, N = Math.round((ate - de) * fps); i < N; i++) { s.segT = de + (i - 1) / fps; a.seek(s.t + 1 / fps, fps);
      const q = await new Promise(k => c.toBlob(k, 'image/jpeg', .95)); await fetch('http://127.0.0.1:' + porta, { method: 'POST', body: q }); }
  }, [srv.address().port, +de, +ate, fps]);
  console.log(`${n} quadros · ${Math.round((Date.now() - t0) / 1000)} s de gravação`, erros.slice(0, 4));
} finally { await b.close(); srv.close(); ff.stdin.end(); await new Promise(k => ff.on('close', k)); }
