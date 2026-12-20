// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 458;
export const BUILD = 'mod458-fenix-estrelas-dragao';
export const DESCRIPTION = 'Mod 458: fênix de fogo com asas de penas, chuva de estrelas que rasga o céu, Dragão do Julgamento com o dragão 3D em chamas e Anjo-guia e Mira parados com calma e na altura certa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
