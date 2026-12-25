// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 477;
export const BUILD = 'mod477-memoria';
export const DESCRIPTION = 'Mod 477: jogo mais leve na memória — imagens dos modelos no tamanho do aparelho, sem cópia repetida, e o que saiu de cena é solto.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
