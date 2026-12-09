// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 404;
export const BUILD = 'mod404-adm-inicio-ato3';
export const DESCRIPTION = 'Mod 404: o modo ADM sempre começa no Caminho das Pétalas (Ato III) às 21h, qualquer que seja o ponto do save (antes falhava se o save estivesse em cena, diálogo, combate ou dimensão).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
