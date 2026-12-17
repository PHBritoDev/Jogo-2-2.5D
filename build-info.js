// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 432;
export const BUILD = 'mod432-golpe-chefes';
export const DESCRIPTION = 'Mod 432: golpe de chefe que encosta no herói passa a dar dano — corte novo não some na graça pós-acerto, janela de dano segue o arco visível da lâmina e o braço da arma acerta quando o chefe está colado. Ferramenta tools/qa/golpes-chefes.cjs mede cada chefe.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
