// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 410;
export const BUILD = 'mod410-rastros-lira';
export const DESCRIPTION = 'Mod 410: cinco rastros da Lira na mata e na trilha do esgoto (fita, casca de pão, boneca, sapato, desenho a carvão apontando o oeste); pedras do esgoto mais leves.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
