// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 558;
export const BUILD = 'mod558-campeao-de-ouro';
export const DESCRIPTION = 'Mod 558: o campeão de ouro no lugar do inimigo com o corpo do herói, herói parado só respirando e falas sem contradição.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
