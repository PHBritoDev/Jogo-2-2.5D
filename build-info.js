// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 522;
export const BUILD = 'mod522-conversa';
export const DESCRIPTION = 'Mod 522: na conversa com cada Bispo a câmera chega perto de quem fala, com luz no rosto.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
