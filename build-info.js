// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 488;
export const BUILD = 'mod488-espadas';
export const DESCRIPTION = 'Mod 488: a habilidade das cinco espadas foi refeita, com efeitos muito maiores e uma cena própria para cada uma.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
