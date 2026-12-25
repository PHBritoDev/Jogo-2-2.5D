// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 472;
export const BUILD = 'mod472-equilibrio';
export const DESCRIPTION = 'Mod 472: Bispos com muito mais vida, golpe inimigo que acompanha o ato, 15 níveis, bolsa nas lutas do Coliseu e descanso entre as formas da Ganância.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
