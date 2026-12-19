// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 447;
export const BUILD = 'mod447-o-sino-e-o-sol';
export const DESCRIPTION = 'Mod 447: falas novas dos Atos II e III, o Arauto e o vigia do sol conversam na luta, a queda do VORGAZHEK voltou, o povo da Escada do Sol está de joelhos e as conversas têm câmera de perto.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
