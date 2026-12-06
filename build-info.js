// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 393;
export const BUILD = 'mod393-limpeza-glb';
export const DESCRIPTION = 'Mod 393: limpeza de 7 GLBs antigos que o jogo não carregava mais (~59 MB), sem mudar o jogo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
