// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 501;
export const BUILD = 'mod501-fragmentos-da-luz';
export const DESCRIPTION = 'Mod 501: a luz do herói quebrou em 21 fragmentos. Tome três em cada ato, viva o Despertar da lâmina e escolha um dom entre três. Níveis até 25 e inimigos mais fortes a cada ato.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
