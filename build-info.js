// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 411;
export const BUILD = 'mod411-pedidos-moradores';
export const DESCRIPTION = 'Mod 411: pedidos dos moradores (água sem dono no Remanso, o trigo do Edrik na Reserva Oeste, o nome na pedra do Círculo) com marca dourada sobre quem pede.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
