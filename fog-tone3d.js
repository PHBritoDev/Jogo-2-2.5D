/**
 * Mod 395 — névoa casada com o céu (causa das "faixas brancas/rosadas").
 *
 * O céu (cúpula, fundo e atmosfera) é desenhado SEM tone mapping; o chão, as rochas e as árvores passam pelo ACES
 * do renderer, que multiplica a cor por exposure/0,6 antes da curva. Assim, todo relevo além de fog.far — vales e
 * serras distantes vistos entre dois morros — virava a cor da névoa clareada pelo ACES: uma faixa lisa, mais clara
 * que o céu logo acima (branca de dia, rosa no entardecer), parecendo chão sem textura.
 *
 * A correção fica na origem: a cor PRETENDIDA da névoa (a que os sistemas de luz escrevem) é convertida pela inversa
 * do ACES do three, de modo que o relevo totalmente enevoado sai na tela exatamente com a cor pretendida.
 */

const IN = [[.59719, .35458, .04823], [.07600, .90834, .01566], [.02840, .13383, .83777]];
const OUT = [[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]];
const mul = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
const fit = v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081);
const sat = x => Math.min(1, Math.max(0, x));

/** O ACESFilmicToneMapping do three (r15x+), em espaço linear. */
export function acesFilmic(rgb, exposure = 1) {
  const k = exposure / .6, a = mul(IN, [rgb[0] * k, rgb[1] * k, rgb[2] * k]);
  const b = mul(OUT, [fit(a[0]), fit(a[1]), fit(a[2])]);
  return [sat(b[0]), sat(b[1]), sat(b[2])];
}

/** Cor linear que, depois do ACES, aparece como `target` (linear). Resolve por iteração amortecida (monótona). */
export function inverseAces(target, exposure = 1) {
  const t = target.map(c => Math.min(.985, Math.max(0, c)));
  let x = t.slice();
  for (let i = 0; i < 40; i++) {
    const y = acesFilmic(x, exposure); let err = 0;
    for (let c = 0; c < 3; c++) { const e = t[c] - y[c]; err = Math.max(err, Math.abs(e)); x[c] = Math.max(0, x[c] + e * (.55 + x[c])); }
    if (err < 1e-4) break;
  }
  return x;
}

/**
 * Mantém scene.fog.color casada com o céu. Chame uma vez por quadro, antes do render: qualquer sistema pode continuar
 * escrevendo a cor pretendida em scene.fog.color; aqui ela é guardada e trocada pela cor compensada.
 */
export function createFogToneSync(THREE) {
  let outHex = -1, intent = null, lastExp = -1, lastTm = -1;
  return function sync(scene, renderer) {
    const f = scene.fog; if (!f || !f.color) return;
    const tm = renderer.toneMapping, exp = renderer.toneMappingExposure, hex = f.color.getHex();
    if (hex === outHex && exp === lastExp && tm === lastTm) return;
    if (hex !== outHex || !intent) intent = [f.color.r, f.color.g, f.color.b];
    lastExp = exp; lastTm = tm;
    if (tm !== THREE.ACESFilmicToneMapping) { f.color.setRGB(intent[0], intent[1], intent[2]); outHex = f.color.getHex(); return; }
    const c = inverseAces(intent, exp); f.color.setRGB(c[0], c[1], c[2]); outHex = f.color.getHex();
  };
}
