// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 448;
export const BUILD = 'mod448-a-carta-e-o-premio';
export const DESCRIPTION = 'Mod 448: falas novas dos Atos IV e V, o VÉRAXION conversa na luta, cada andar da torre conta quem ficou preso e o caminho da Lira aparece na estrada até o Coliseu.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
