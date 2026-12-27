// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 480;
export const BUILD = 'mod480-menus-vivos';
export const DESCRIPTION = 'Mod 480: menus com vida — pausa com o mundo aparecendo, inventário com o herói e cartas, missões com a arte de cada ato, cores próprias em cada tela e fotos de verdade nos poderes.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
