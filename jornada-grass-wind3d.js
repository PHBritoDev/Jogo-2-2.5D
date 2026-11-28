/**
 * Vento do capim do Vale do Entardecer (jornada).
 *
 * O deslocamento é em espaço do objeto, antes da escala da instância, e só
 * cresce com uv.y² — a base fica plantada. Há uma inclinação média (o campo
 * lê uma direção) e uma oscilação por posição (os tufos não batem em uníssono).
 * O shader em jornada-world3d.js injeta grassWindGlsl(); os números saem daqui.
 */
export const GRASS_WIND = Object.freeze({
  tipX: 0.46,
  tipZ: 0.22,
  leanX: 0.30,
  leanZ: 0.14,
});

/** Deslocamento da ponta (uvY=1) ou de um ponto da lâmina. Base (uvY=0) = 0. */
export function grassTipOffset(t, x, z, uvY = 1) {
  const gust = 0.6 + 0.4 * Math.sin(t * 0.35 + x * 0.013);
  const sw = (Math.sin(t * 1.6 + x * 0.17 + z * 0.13) * 0.5 + Math.sin(t * 2.7 + x * 0.41) * 0.25) * gust;
  const k = uvY * uvY;
  return {
    x: (sw * GRASS_WIND.tipX + GRASS_WIND.leanX * gust) * k,
    z: (sw * GRASS_WIND.tipZ + GRASS_WIND.leanZ * gust) * k,
  };
}

/** Trecho GLSL de <begin_vertex>. Mesma fórmula de grassTipOffset. */
export function grassWindGlsl() {
  const n = (v) => Number(v).toFixed(2);
  const w = GRASS_WIND;
  return 'vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);float gust=.6+.4*sin(uWind*.35+wp.x*.013);float sw=(sin(uWind*1.6+wp.x*.17+wp.z*.13)*.5+sin(uWind*2.7+wp.x*.41)*.25)*gust;float k=uv.y*uv.y;transformed.x+=(sw*' + n(w.tipX) + '+' + n(w.leanX) + '*gust)*k;transformed.z+=(sw*' + n(w.tipZ) + '+' + n(w.leanZ) + '*gust)*k;';
}
