// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 451;
export const BUILD = 'mod451-jornada-real';
export const DESCRIPTION = 'Mod 451: o jogo foi jogado do começo ao fim. O herói volta para onde parou, a bússola segue a estrada, os Atos III, VI e VII podem ser terminados, e há encontros novos no gelo e no deserto.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
