// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 555;
export const BUILD = 'mod555-portao';
export const DESCRIPTION = 'Mod 555: o portão da Ganância sobe da areia, as quatro trancas dos Bispos estouram e ele abre.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
