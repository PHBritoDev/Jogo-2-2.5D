// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 400;
export const BUILD = 'mod400-otimiza-ceu-bispo1';
export const DESCRIPTION = 'Mod 400: desempenho no celular — a aura da fúria do VHAZRAEL (pouca vida) saiu, era exagerada e travava o jogo; o céu do prólogo não projeta sombras no celular. (Mod 399: falas em linguagem normal.)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
