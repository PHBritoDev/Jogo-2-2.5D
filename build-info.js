// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 481;
export const BUILD = 'mod481-cobradores';
export const DESCRIPTION = 'Mod 481: os Cobradores do Bispo viraram três lutadores diferentes, com espada de verdade, sequências de golpes, investidas e rastro na lâmina; em grupo eles se revezam e abrem a roda; os bonecos deformados do anjo antigo e das vítimas do vulcão saíram do jogo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
