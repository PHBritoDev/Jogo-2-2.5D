// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 455;
export const BUILD = 'mod455-coliseu';
export const DESCRIPTION = 'Mod 455: Coliseu com plateia de gente dourada, braseiros com fogo, pedra e areia; os contratados falam como gente e se transformam na arena; aura fluida.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
