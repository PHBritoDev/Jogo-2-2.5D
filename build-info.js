// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 474;
export const BUILD = 'mod474-conta-segura';
export const DESCRIPTION = 'Mod 474: conta com progresso na nuvem conferido pelo servidor; modo de administrador só com a sua conta; asas e conquista das dunas não somem mais ao recarregar.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
