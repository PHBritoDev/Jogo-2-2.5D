// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 529;
export const BUILD = 'mod529-mundo-inteiro';
export const DESCRIPTION = 'Mod 529: montanhas sem corte, ponte do dojo firme, queda da ponte mata, lava pega fogo no corpo, cavalo sobe a escada do dojo e jaulas novas nas carroças.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
