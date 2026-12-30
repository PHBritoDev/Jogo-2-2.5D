// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 515;
export const BUILD = 'mod515-cogumelo';
export const DESCRIPTION = 'Mod 515: a ultimate do VORGAZHEK estoura em três tempos, com coluna, cogumelo e parede de fogo pela arena.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
