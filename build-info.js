// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 475;
export const BUILD = 'mod475-tela-inicial';
export const DESCRIPTION = 'Mod 475: tela inicial em 3D que muda com o seu progresso, entrada com Google, Facebook, Discord, e-mail ou sem conta, ID do jogador e troca de conta nas configurações.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
