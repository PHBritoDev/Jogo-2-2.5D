// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 468;
export const BUILD = 'mod468-ciclone-e-poderes';
export const DESCRIPTION = 'Mod 468: ciclone no alto da torre, vórtices novos nos poderes, poder novo Olho da Tempestade, Espada do Círculo funcionando e dano dos poderes equilibrado.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
