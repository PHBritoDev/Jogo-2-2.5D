// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 509;
export const BUILD = 'mod509-ganancia';
export const DESCRIPTION = 'Mod 509: história nova no Ato VI. Atravesse o deserto voando com o Verme atrás, faça ele quebrar a porta da Ganância, vença os quatro Bispos de novo e lute ao lado da Mira e do anjo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
