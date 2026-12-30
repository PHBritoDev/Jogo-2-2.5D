// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 510;
export const BUILD = 'mod510-eldoria';
export const DESCRIPTION = 'Mod 510: história nova no Ato VII. O Gaspar virou dragão e ataca Eldória: tire as famílias do fogo, segure a ferraria com quem você salvou, derrube ele com os guinchos e veja quem aparece no céu.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
