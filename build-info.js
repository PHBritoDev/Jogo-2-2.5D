// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 435;
export const BUILD = 'mod435-ia-chefes';
export const DESCRIPTION = 'Mod 435: ultimate dos chefes só abaixo de 50 % da vida e no máximo 2 vezes; perseguição longa dos chefes termina em dash + salto.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
