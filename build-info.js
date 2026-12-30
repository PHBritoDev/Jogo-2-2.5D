// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 531;
export const BUILD = 'mod531-ruinas-e-botoes';
export const DESCRIPTION = 'Mod 531: torre e Coliseu caem em pedra de verdade, botões com foto do herói, moeda nova e plateia de gente de ouro.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
