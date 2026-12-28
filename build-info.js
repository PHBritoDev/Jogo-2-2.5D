// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 496;
export const BUILD = 'mod496-viagem';
export const DESCRIPTION = 'Mod 496: na estrada do Ato III o cavalo galopa mais e acompanha as curvas, e o herói conversa com ele nos trechos vazios.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
