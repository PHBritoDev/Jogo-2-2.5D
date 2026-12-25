// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 473;
export const BUILD = 'mod473-abertura-leve';
export const DESCRIPTION = 'Mod 473: abertura quase três vezes mais rápida no trecho em que a tela ficava parada; a bússola não derruba mais o jogo longe da estrada.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
