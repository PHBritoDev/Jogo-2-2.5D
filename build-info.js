// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 485;
export const BUILD = 'mod485-cavalo';
export const DESCRIPTION = 'Mod 485: o herói ganha um cavalo no começo do Ato I. Ele vem na hora, trota, galopa e salta, em todos os atos.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
