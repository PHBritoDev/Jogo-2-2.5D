// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 463;
export const BUILD = 'mod463-arenas-rota-livre';
export const DESCRIPTION = 'Mod 463: arenas de Zar\'khael, Véraxion e da Ganância maiores e com limite visível; o círculo da missão não aponta mais através de casa, fonte ou pedra.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
