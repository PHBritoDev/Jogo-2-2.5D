/**
 * Mod 484 — a música da tela de entrada: o trecho forte do tema da Ganância que o jogo já tem (nenhum crédito gasto), cortado
 * em 16 compassos (120 batidas por minuto = 32 s) para repetir sem emenda. O arquivo leva meio segundo a mais em cada ponta,
 * porque o MP3 acrescenta silêncio no começo; abertura-video.js repete só o miolo.
 *   node tools/abertura/som.mjs <node_modules>
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { VOLTA } from './chefes-vivos.mjs';
const ffmpeg = createRequire(path.resolve(process.argv[2]) + '/')('ffmpeg-static'), SR = 48000, DE = 78, BORDA = .5, CRUZA = .9, G = 10 ** (2.2 / 20);
const b = execFileSync(ffmpeg, ['-v', 'error', '-i', 'audio/musica/cb_mus_greed.mp3', '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const N = VOLTA * SR, laco = new Float32Array(N * 2), C = CRUZA * SR;
for (let i = 0; i < N; i++) for (const c of [0, 1]) { let v = x[(DE * SR + i) * 2 + c]; const k = (i - (N - C)) / C; if (k > 0) v = v * Math.cos(k * Math.PI / 2) + x[(DE * SR + i - N) * 2 + c] * Math.sin(k * Math.PI / 2); laco[i * 2 + c] = Math.tanh(v * G * .92) / .92; }
const M = Math.round(BORDA * SR), sai = new Float32Array((N + 2 * M) * 2); let pico = 0; for (let i = 0; i < N + 2 * M; i++) for (const c of [0, 1]) { const v = laco[((i - M + N) % N) * 2 + c]; sai[i * 2 + c] = v; pico = Math.max(pico, Math.abs(v)); }
if (pico > .9) for (let i = 0; i < sai.length; i++) sai[i] *= .9 / pico;
execFileSync(ffmpeg, ['-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', 'assets/abertura/musica.mp3'], { input: Buffer.from(sai.buffer), maxBuffer: 1 << 28 });
console.log(`volta de ${VOLTA} s · pico ${Math.min(pico, .9).toFixed(2)}`);
