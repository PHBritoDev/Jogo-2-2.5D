// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 379;
export const BUILD = 'mod379-modelos';
export const DESCRIPTION = 'Mod 379: personagens sem facetado — normais suavizadas (35°) em VHAZRAEL, VORGAZHEK, ZAR’KHAEL, VÉRAXION, Ganância I/II, Demônio 1, Enemy3 e Enemy4; asas da Ganância II/III soltas dos dedos, da cabeça e dos chifres (não esticam mais com o braço)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
