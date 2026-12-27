/**
 * Mod 471 — prepara uma faixa para o jogo: mede andamento, acha a melhor volta de laço em compassos inteiros, assa a
 * emenda (um tempo de cruzamento) e nivela em −17 LUFS com ganho FIXO (o normalizador dinâmico mudaria o volume no meio).
 *   node tools/audio/prepara-trilha.mjs entrada.mp3 saida.mp3 --bpm 96 [--laco] [--kbps 128]
 * O ffmpeg vem de FFMPEG_BIN ou do pacote ffmpeg-static da pasta de ferramentas.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
const [ent, sai, ...resto] = process.argv.slice(2), op = n => { const i = resto.indexOf('--' + n); return i < 0 ? null : resto[i + 1] ?? true; };
const FF = process.env.FFMPEG_BIN || createRequire(path.resolve('../_ferramentas-jogo/package.json'))('ffmpeg-static'), SR = 44100;
const cru = execFileSync(FF, ['-v', 'error', '-i', ent, '-af', 'highpass=f=30', '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 });
let X = new Float32Array(cru.buffer.slice(cru.byteOffset, cru.byteOffset + cru.length)); let N = X.length / 2;
// silêncio nas pontas
const nivel = i => Math.max(Math.abs(X[i * 2]), Math.abs(X[i * 2 + 1])); let p0 = 0, p1 = N - 1; while (p0 < N && nivel(p0) < .004) p0++; while (p1 > p0 && nivel(p1) < .004) p1--;
p0 = Math.max(0, p0 - 200); X = X.slice(p0 * 2, (p1 + 1) * 2); N = X.length / 2;
// características por quadro: energia em 18 bandas (Goertzel barato em janelas de 1024 @ 11 kHz)
const HOP = 512, D = 4, M = Math.floor(N / D), mono = new Float32Array(M); for (let i = 0; i < M; i++) { let s = 0; for (let k = 0; k < D; k++) s += X[(i * D + k) * 2] + X[(i * D + k) * 2 + 1]; mono[i] = s / (2 * D); }
const sr = SR / D, hop = HOP / D * 2, W = 1024, Q = Math.floor((M - W) / hop), notas = []; for (let n = 0; n < 48; n++) notas.push(65.4 * 2 ** (n / 12));
const jan = Float32Array.from({ length: W }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / W)), F = [], fluxo = new Float32Array(Q);
for (let q = 0; q < Q; q++) { const v = new Float32Array(48); for (let n = 0; n < 48; n++) { const c = 2 * Math.cos(2 * Math.PI * notas[n] / sr); let a = 0, b = 0; for (let i = 0; i < W; i++) { const s = mono[q * hop + i] * jan[i] + c * a - b; b = a; a = s; } v[n] = Math.log1p(40 * Math.sqrt(Math.max(0, a * a + b * b - c * a * b)) / W * 8); } F.push(v); if (q) { let f = 0; for (let n = 0; n < 48; n++) f += Math.max(0, v[n] - F[q - 1][n]); fluxo[q] = f; } }
const fps = sr / hop, media = fluxo.reduce((a, b) => a + b, 0) / Q, pedido = Number(op('bpm')) || 100; let melhor = [pedido, -1e9];
for (let bpm = pedido * .94; bpm <= pedido * 1.06; bpm += .05) { const l = 60 / bpm * fps; let s = 0, c = 0; for (const m of [1, 2, 4, 8, 16, 32]) { const d = l * m; for (let q = 0; q + d + 1 < Q; q++) { const k = q + d, i = Math.floor(k), f = k - i; s += (fluxo[q] - media) * ((fluxo[i] * (1 - f) + fluxo[i + 1] * f) - media); c++; } } if (s / c > melhor[1]) melhor = [bpm, s / c]; }
const bpm = +melhor[0].toFixed(2), tempo = 60 / bpm; let laco = null, emenda = null;
if (op('laco')) {
  const dur = N / SR, comp = tempo * 4, xf = Math.min(.5, tempo * .9), jq = Math.round(2.4 * fps); let top = [1e9];
  const dist = (a, b) => { const qa = Math.round(a * fps), qb = Math.round(b * fps); if (qa - 4 < 0 || qb + jq * .6 >= Q) return 1e9; let s = 0, c = 0; for (let k = -Math.round(jq * .4); k < jq * .6; k++) { const u = F[qa + k], v = F[qb + k]; if (!u || !v) continue; for (let n = 0; n < 48; n++) s += Math.abs(u[n] - v[n]); c++; } return s / c; };
  for (let a = Math.max(xf + .1, 1); a < Math.min(dur * .3, 24); a += tempo / 4) for (let n = 8; ; n += 4) { const b = a + n * comp; if (b > dur - .8) break; if (b - a < dur * .55) continue; const d = dist(a, b) * (1 + .25 * (1 - (b - a) / dur)); if (d < top[0]) top = [d, a, b, n]; }
  if (top[0] >= 1e9) throw Error('sem volta de laço');
  let [, a, b, n] = top;
  // afina pelo ataque das batidas (envelope de 5 ms, até ±40% de um tempo) e depois pela onda (±12 ms)
  const H = 220, E = new Float32Array(Math.floor(N / H)); { let ant = 0; for (let i = 0; i < E.length; i++) { let s = 0; for (let k = 0; k < H; k++) { const j = (i * H + k) * 2; s += X[j] * X[j] + X[j + 1] * X[j + 1]; } const l = Math.log(1e-6 + s / H); E[i] = Math.max(0, l - ant); ant = l; } }
  { const ka = Math.round(a * SR / H), kb = Math.round(b * SR / H), J = Math.min(Math.round(tempo * 8 * SR / H), E.length - kb - 60), T = Math.round(tempo * .4 * SR / H); let m = [-1, 0]; for (let o = -T; o <= T; o++) { let s = 0; for (let i = -Math.round(J * .5); i < J; i++) s += (E[ka + i] || 0) * (E[kb + o + i] || 0); s *= 1 - .25 * Math.abs(o) / T; if (s > m[0]) m = [s, o]; } b = (kb + m[1]) * H / SR + (a - ka * H / SR); }
  let best = [-1, 0]; const wa = Math.round(a * SR); for (let o = -530; o <= 530; o += 2) { const wb = Math.round(b * SR) + o; let s = 0, e1 = 0, e2 = 0; for (let i = -9000; i < 9000; i += 5) { const u = X[(wa + i) * 2] || 0, v = X[(wb + i) * 2] || 0; s += u * v; e1 += u * u; e2 += v * v; } const r = s / Math.sqrt(e1 * e2 + 1e-9); if (r > best[0]) best = [r, o]; }
  const ib = Math.round(b * SR) + best[1], L = Math.round(xf * SR), igual = best[0] > .6;
  for (let i = 0; i < L; i++) { const k = (i + .5) / L, u = igual ? 1 - k : Math.cos(k * Math.PI / 2), v = igual ? k : Math.sin(k * Math.PI / 2); for (const c of [0, 1]) X[(ib - L + i) * 2 + c] = X[(ib - L + i) * 2 + c] * u + X[(wa - L + i) * 2 + c] * v; }
  X = X.slice(0, Math.min(N, ib + Math.round(.12 * SR)) * 2); laco = [+(wa / SR).toFixed(4), +(ib / SR).toFixed(4)]; emenda = { compassos: n, distancia: +top[0].toFixed(3), correlacao: +best[0].toFixed(3) };
} else { const L = Math.round(3.2 * SR), n = X.length / 2; for (let i = 0; i < L; i++) { const k = 1 - i / L; for (const c of [0, 1]) X[(n - L + i) * 2 + c] *= k * k; } }
const entrada = Buffer.from(X.buffer, X.byteOffset, X.byteLength), base = ['-v', 'info', '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-i', '-'];
const mede = a => { const r = spawnSync(FF, [...a, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { input: a === base ? entrada : undefined, maxBuffer: 1 << 28 }).stderr.toString(), z = r.slice(r.lastIndexOf('Summary')); return { lufs: +/I:\s+(-?[\d.]+)/.exec(z)[1], lra: +/LRA:\s+([\d.]+)/.exec(z)[1], pico: +/Peak:\s+(-?[\d.]+)/.exec(z)[1] }; };
const antes = mede(base), g = -17 - antes.lufs;
execFileSync(FF, ['-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-i', '-', '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.84:attack=4:release=60:level=false`, '-c:a', 'libmp3lame', '-b:a', (op('kbps') || 128) + 'k', '-map_metadata', '-1', sai], { input: entrada, maxBuffer: 1 << 28 });
console.log(JSON.stringify({ bpm, laco_s: laco, emenda, duracao_s: +(X.length / 2 / SR).toFixed(2), antes, depois: mede(['-v', 'info', '-i', sai]) }));
