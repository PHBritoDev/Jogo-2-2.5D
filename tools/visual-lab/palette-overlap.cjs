// Mod 395 — sobreposição de PALETA entre uma folha de quadros de referência e capturas do jogo.
// Uso: node tools/visual-lab/palette-overlap.cjs referencia.png captura1.png [captura2.png ...]
// Mede só a distribuição de matiz dos pixels com cor (v ≥ .25, saturação ≥ .2) em 12 faixas e devolve a
// interseção dos histogramas (0–1). É UMA medida objetiva de paleta, não de forma, movimento nem composição:
// não serve, sozinha, para afirmar "X % igual à referência".
const sharp = require('sharp');
const LBL = ['vermelho', 'laranja', 'amarelo', 'lima', 'verde', 'verde2', 'ciano', 'azul2', 'azul', 'violeta', 'magenta', 'rosa'];
async function hist(file) {
  const { data } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const B = new Float64Array(12); let n = 0;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (mx < .25 || d / mx < .2) continue;
    const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    B[Math.floor(h * 2) % 12]++; n++;
  }
  return [...B].map(x => x / Math.max(1, n));
}
(async () => {
  const [refFile, ...shots] = process.argv.slice(2);
  if (!refFile || !shots.length) { console.error('uso: palette-overlap.cjs referencia.png captura.png [...]'); process.exit(2); }
  const ref = await hist(refFile), out = {};
  for (const f of shots) { const h = await hist(f); out[f.split(/[\\/]/).pop()] = +h.reduce((s, x, i) => s + Math.min(x, ref[i]), 0).toFixed(3); }
  console.log(JSON.stringify({ referencia: Object.fromEntries(ref.map((x, i) => [LBL[i], +x.toFixed(3)])), intersecao: out }, null, 1));
})();
