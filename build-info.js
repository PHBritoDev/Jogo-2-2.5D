// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 409;
export const BUILD = 'mod409-planeta-preguica';
export const DESCRIPTION = 'Mod 409: o planeta da Preguiça ganhou arte própria no menu de galáxias (bicho-preguiça colossal dormindo sobre o mundo).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
