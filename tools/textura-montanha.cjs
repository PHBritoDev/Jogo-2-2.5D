/* Mod 461 — desenha assets/montanha-viva.webp (R = rocha, G = grama, B = manchas). Uso: NODE_PATH=<node_modules com playwright> node tools/textura-montanha.cjs */
const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const hash = (n, s) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Ruído que se repete sem emenda a cada `p` células. */
function ruidoPeriodico(x, y, p, s = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const m = n => ((n % p) + p) % p, h = (a, b) => hash(m(a) + m(b) * 57.31, s + p * .37);
  const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const camadas = (x, y, p, s, n = 4) => { let t = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { t += ruidoPeriodico(x * p, y * p, p, s + i * 13) * a; k += a; a *= .5; p *= 2; } return t / k; };

const crista = (x, y, p, s, n = 4) => { let t = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { const r = 1 - Math.abs(ruidoPeriodico(x * p, y * p, p, s + i * 13) * 2 - 1); t += r * r * a; k += a; a *= .5; p *= 2; } return t / k; };
/** Rocha: altura 0..1. Contrafortes em pé, poucas camadas inclinadas de espessura desigual e fendas raras (nada de grade). */
function alturaRocha(u, v) {
  const tu = (camadas(u, v, 2, 1) - .5) * .34, tv = (camadas(u, v, 3, 9) - .5) * .42;
  const pilar = crista(u + tu, v + tv, 4, 31, 3);
  const veio = (v + tv + u) * 3, f = veio - Math.floor(veio), n = ((Math.floor(veio) % 3) + 3) % 3, larg = .25 + .5 * hash(n, 5);
  const ledge = Math.min(1, f / .07) * (1 - Math.max(0, (f - larg) / (1 - larg)) * .7);
  const lasca = crista(u + tv * .3, v + tu * .3, 10, 60, 4), grao = camadas(u, v, 24, 40, 3);
  const racha = Math.abs(ruidoPeriodico((u + tv * .6) * 5, (v + tu * .8) * 5, 5, 21) * 2 - 1), aberta = Math.max(0, camadas(u, v, 3, 77) - .5) * 4;
  const corte = 1 - Math.min(1, aberta) * Math.max(0, 1 - racha / .07) * .8;
  return Math.max(0, Math.min(1, (.06 + .3 * pilar + .2 * ledge + .34 * lasca + .22 * grao) * corte));
}
/** Grama: 0 = fundo do tufo, 1 = ponta iluminada. */
function alturaGrama(u, v) {
  const w = (camadas(u, v, 4, 70) - .5) * .12, fio = ruidoPeriodico((u + w) * 64, (v + w * .6) * 22, 22 * 64, 80), tufo = camadas(u, v, 10, 90, 3);
  return Math.max(0, Math.min(1, .5 * tufo + .34 * fio + .22 * ruidoPeriodico(u * 128, v * 128, 128, 95) - .02));
}


(async () => {
  const W = 512, d = Buffer.alloc(W * W * 4);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const u = i / W, v = j / W, k = (j * W + i) * 4; d[k] = alturaRocha(u, v) * 255; d[k + 1] = alturaGrama(u, v) * 255; d[k + 2] = camadas(u, v, 4, 120, 5) * 255; d[k + 3] = 255; }
  const b = await chromium.launch(), p = await b.newPage();
  const url = await p.evaluate(({ W, b64 }) => { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), s = atob(b64), a = new Uint8ClampedArray(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); g.putImageData(new ImageData(a, W, W), 0, 0); return c.toDataURL('image/webp', .93); }, { W, b64: d.toString('base64') });
  await b.close(); const out = path.resolve(__dirname, '../assets/montanha-viva.webp'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, fs.statSync(out).size);
})();
