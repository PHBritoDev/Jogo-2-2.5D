// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 440;
export const BUILD = 'mod440-npcs';
export const DESCRIPTION = 'Mod 440: NPCs sem repetição — 10 pessoas diferentes feitas no Meshy, animações da biblioteca (parado, conversar, escutar, colher, sentar, acenar) e fim do contorcionismo e do parado congelado.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
