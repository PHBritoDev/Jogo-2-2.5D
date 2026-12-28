// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 487;
export const BUILD = 'mod487-jogo-inteiro';
export const DESCRIPTION = 'Mod 487: jogo inteiro revisado do começo ao fim; quem cai volta perto da luta e a batalha final não trava mais.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
