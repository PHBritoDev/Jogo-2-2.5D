// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 469;
export const BUILD = 'mod469-asas-e-voo';
export const DESCRIPTION = 'Mod 469: asas de penas no céu, no Aethraziel e no herói; as asas voltam pelo correio no começo do Ato V e liberam o voo, que gasta mana e fecha com inimigo por perto.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
