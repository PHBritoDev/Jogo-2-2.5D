// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 438;
export const BUILD = 'mod438-abertura';
export const DESCRIPTION = 'Mod 438: abertura com soldados de verdade — textura, rosto e equipamento por tropa, poucos por chefe, reagem, caem, levantam e contra-atacam; chefes em movimento (dash que entra no golpe, troca de alvo, salto).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
