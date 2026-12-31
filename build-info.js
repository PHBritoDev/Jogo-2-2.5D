// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 561;
export const BUILD = 'mod561-estradas-vivas-e-folego';
export const DESCRIPTION = 'Mod 561: capim alto, flores e pedras com musgo nas estradas dos Atos IV e V, árvore e telhado que abrem para mostrar a luta, vida que volta fora do combate, porta da taverna mais justa e bandos do Ato IV mais duros.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
