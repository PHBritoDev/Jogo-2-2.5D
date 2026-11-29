// Mod 378 — avaliador de áudio local (uso: ver docs/audio/MOD378-SOM-COMBATE.md › Avaliação).
// Avaliador de áudio local: CLAP (LAION, laion/clap-htsat-unfused em ONNX via transformers.js). Modelo aprendido áudio↔texto:
// classifica o SOM (não metadados) contra rótulos em linguagem natural. Não é audição humana nem juízo estético.
import { pipeline, env } from '@huggingface/transformers';
import { execFileSync } from 'node:child_process';
env.allowRemoteModels = false; env.localModelPath = process.env.CLAP_MODELS || './models/';
const [mode, ...files] = process.argv.slice(2);
const labels = JSON.parse(process.env.LABELS);
const clf = await pipeline('zero-shot-audio-classification', 'Xenova/clap-htsat-unfused', { dtype: 'fp32' });
const out = {};
for (const f of files) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const segs = mode === 'music' ? JSON.parse(process.env.SEGS || '[[0,10]]') : [[0, x.length / 48000]];
  out[f] = [];
  for (const [a, b] of segs) {
    const s = x.slice(Math.floor(a * 48000), Math.floor(Math.min(b, a + 10) * 48000));
    const r = await clf(s, labels); out[f].push({ seg: [a, b], top: [...r].sort((p, q) => q.score - p.score).map(o => [o.label, +o.score.toFixed(3)]) });
  }
  console.log(JSON.stringify({ f: f.split('/').pop(), r: out[f] }));
}
