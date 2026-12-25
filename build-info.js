// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 470;
export const BUILD = 'mod470-relicario';
export const DESCRIPTION = 'Mod 470: a loja saiu de Eldória e virou o Relicário, na mata do oeste. Quem atende é a Mira e, quando ela não está, a Socorro; cada compra solta uma página do varal.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
