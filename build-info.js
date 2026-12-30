// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 517;
export const BUILD = 'mod517-cobradores';
export const DESCRIPTION = 'Mod 517: cobradores mais rápidos, com combo aéreo e corrida, bandos com mais vida e golpe mais pesado nos Atos I e II.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
