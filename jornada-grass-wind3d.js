/**
 * Vento do capim e das flores do Vale do Entardecer (jornada).
 *
 * O deslocamento é em espaço do objeto, antes da escala da instância, e só
 * cresce com uv.y² — a base fica plantada. Há uma inclinação média (o campo
 * lê uma direção) e uma oscilação por posição (os tufos não batem em uníssono).
 * As flores usam a mesma direção com amplitude menor: o cartão da flor é curto
 * e a curva do capim a arrancaria do caule.
 */
export const GRASS_WIND = Object.freeze({
  tipX: 0.46,
  tipZ: 0.22,
  leanX: 0.30,
  leanZ: 0.14,
});

export const FLOWER_WIND = Object.freeze({
  tipX: 0.16,
  tipZ: 0.08,
  leanX: 0.10,
  leanZ: 0.05,
});

/** Deslocamento da ponta (uvY=1) ou de um ponto da lâmina. Base (uvY=0) = 0. */
export function grassTipOffset(t, x, z, uvY = 1, wind = GRASS_WIND) {
  const gust = 0.6 + 0.4 * Math.sin(t * 0.35 + x * 0.013);
  const sw = (Math.sin(t * 1.6 + x * 0.17 + z * 0.13) * 0.5 + Math.sin(t * 2.7 + x * 0.41) * 0.25) * gust;
  const k = uvY * uvY;
  return {
    x: (sw * wind.tipX + wind.leanX * gust) * k,
    z: (sw * wind.tipZ + wind.leanZ * gust) * k,
  };
}

/** Trecho GLSL de <begin_vertex>. Mesma fórmula de grassTipOffset. */
export function grassWindGlsl(wind = GRASS_WIND) {
  const n = (v) => Number(v).toFixed(2);
  return 'vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);float gust=.6+.4*sin(uWind*.35+wp.x*.013);float sw=(sin(uWind*1.6+wp.x*.17+wp.z*.13)*.5+sin(uWind*2.7+wp.x*.41)*.25)*gust;float k=uv.y*uv.y;transformed.x+=(sw*' + n(wind.tipX) + '+' + n(wind.leanX) + '*gust)*k;transformed.z+=(sw*' + n(wind.tipZ) + '+' + n(wind.leanZ) + '*gust)*k;';
}
