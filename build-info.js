// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 465;
export const BUILD = 'mod465-memorias-dos-bispos';
export const DESCRIPTION = 'Mod 465: quando um Bispo cai, você anda dentro da memória dele: a fome de Eldória, a vez da Isaura, a Festa do Sol, o portão da dona Firmina e o mundo da Ganância.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
