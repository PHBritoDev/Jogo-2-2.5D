// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 414;
export const BUILD = 'mod414-camera-feira-e-ci';
export const DESCRIPTION = 'Mod 414: conversa com o Téo enquadrada na frente da banca (a lona tampava a câmera), câmera das cenas da vila desvia de lona e postes, noite da mata mantida ao recarregar e três testes de CI corrigidos (espada do Bispo 1, câmera do abrigo e água).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
