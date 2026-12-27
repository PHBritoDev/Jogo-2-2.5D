/**
 * Mod 484 — o som do filme da abertura, só com músicas e efeitos que o jogo já tem (nenhum crédito gasto): o tema na marcha, a
 * música de elite na batalha, a da Ganância no fim, e cada golpe, investida, salto e queda no segundo em que aparece.
 *   node tools/abertura/som.mjs <node_modules> <eventos.json> <saida.wav>
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const [nm, evs, saida] = process.argv.slice(2), ffmpeg = createRequire(path.resolve(nm) + '/')('ffmpeg-static');
const { t: DUR, ev } = JSON.parse(readFileSync(evs, 'utf8')), SR = 48000, N = Math.ceil(DUR * SR), L = new Float32Array(N), R = new Float32Array(N), cache = {};
const pcm = f => cache[f] ||= (b => new Float32Array(b.buffer, b.byteOffset, b.length >> 2))(execFileSync(ffmpeg, ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 }));
const db = x => 10 ** (x / 20), lisa = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
let sorte = 7; const rnd = () => (sorte = (sorte * 16807) % 2147483647) / 2147483647;
function poe(f, t, ganho, { de = 0, dur = 1e9, entra = 0, sai = 0, lado = 0, vel = 1 } = {}) {
  const p = pcm(f), n = Math.min(Math.floor((p.length / 2 - de * SR) / vel), Math.floor(dur * SR)), i0 = Math.round(t * SR), gL = ganho * Math.min(1, 1 - lado), gR = ganho * Math.min(1, 1 + lado);
  for (let i = 0; i < n; i++) { const o = i0 + i; if (o < 0) continue; if (o >= N) break; const q = Math.floor(de * SR + i * vel) * 2, s = i / SR, e = (entra ? lisa(s / entra) : 1) * (sai ? lisa((n / SR - s) / sai) : 1); L[o] += p[q] * gL * e; R[o] += p[q + 1] * gR * e; }
}
const EF = .62, sfx = f => 'audio/sfx/' + f, mus = f => 'audio/musica/' + f, NOME = { bispo1: 'vhazrael', bispo2: 'vorgazhek', bispo3: 'zarkhael', bispo4: 'veraxion', ganancia: 'greed' };
const luta = (ev.find(e => e[1] === 'cena' && e[2] === 'luta') || [12])[0], em = s => luta + s; // segundo da batalha → segundo do filme
// música
poe(mus('tr_tema.mp3'), 0, db(0), { de: 40, dur: luta + .8, entra: 1.2, sai: 1 });
poe(mus('tr_elite.mp3'), em(-.2), db(-1), { dur: 57.4, entra: .3, sai: 1.4 });
poe(mus('cb_mus_greed.mp3'), em(56.6), db(3), { de: 78, dur: DUR - em(56.6), entra: .7, sai: 2.6 });
// golpes: variação alternada, nunca a mesma amostra duas vezes seguidas; nada de metralhadora
const vez = {}, ult = {}; const troca = (k, n) => (vez[k] = ((vez[k] ?? Math.floor(rnd() * n)) + 1) % n) + 1;
const toca = (k, n, t, g, espera, o) => { if (t - (ult[k] ?? -9) < espera) return; ult[k] = t; poe(sfx(`${k}_${troca(k, n)}.mp3`), t, db(g) * EF, { lado: (rnd() - .5) * .5, vel: .95 + rnd() * .1, ...o }); };
for (const [t, quem, tipo, extra, aparou] of ev) { const b = NOME[quem]; if (!b) continue;
  if (tipo === 'bossSwing') toca(`cb_${b}_swing`, 3, t - .14, 3, .2);
  else if (tipo === 'hit' && extra !== 'special') aparou ? toca('cb_prota_hit', 3, t, 0, .1) : toca(`cb_${b}_hit`, 3, t, 3, .12);
  else if (tipo === 'dash') toca(`cb_${b}_dash`, 3, t, 5, .3);
  else if (tipo === 'npcDash') toca('cb_prota_dash', 3, t, 0, .35);
  else if (tipo === 'npcSwing') toca('cb_prota_swing', 4, t - .1, -1, .15);
  else if (tipo === 'bossHurt' || tipo === 'airClash') toca('cb_prota_hit', 3, t, 1, .15);
  else if (tipo === 'parry' || tipo === 'counter') poe(sfx('parry_perfeito.mp3'), t, db(-9) * EF);
  else if (tipo === 'land') { toca('cb_vhazrael_heavy', 2, t, 5, .4); } }
// poderes finais: trovão e peso no instante do impacto de cada um
for (const [s, g] of [[13.05, 0], [29.1, 3], [43.85, 4], [55.9, 1], [70.55, 4]]) { poe(sfx('trovao_1.mp3'), em(s), db(g - 6) * EF); poe(sfx('cb_vhazrael_heavy_1.mp3'), em(s) - .05, db(g + 4) * EF, { vel: .8 }); poe(sfx('cb_prota_heavy_1.mp3'), em(s) + .03, db(g + 3) * EF, { vel: .7 }); }
// limitador suave: nada estoura
let pico = 0; for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * .95); R[i] = Math.tanh(R[i] * .95); pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i])); }
const k = .89 / pico, b = Buffer.alloc(44 + N * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { b.writeInt16LE(L[i] * k * 32767 | 0, 44 + i * 4); b.writeInt16LE(R[i] * k * 32767 | 0, 46 + i * 4); }
writeFileSync(saida, b); console.log(DUR.toFixed(2) + ' s · pico antes do ajuste ' + pico.toFixed(2) + ' · ' + ev.length + ' eventos · luta em ' + luta);
