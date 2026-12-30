// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 526;
export const BUILD = 'mod526-aberturas';
export const DESCRIPTION = 'Mod 526: abertura própria para cada um dos sete atos, mineiros desfeitos em cinza no ataque da trilha e horda batendo de verdade no muro de luz do Anjo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
