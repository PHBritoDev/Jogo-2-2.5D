// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 557;
export const BUILD = 'mod557-forma-final';
export const DESCRIPTION = 'Mod 557: a forma final do herói, com os quatro fragmentos dos Bispos juntos no inventário.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
