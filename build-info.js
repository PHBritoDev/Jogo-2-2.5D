// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 500;
export const BUILD = 'mod500-noite-longa';
export const DESCRIPTION = "Mod 500: história nova no Ato III. Defenda a porta da estalagem numa noite de quatro ondas, invada o castelo pela gruta, quebre os anos roubados no cofre e vença ZAR'KHAEL.";
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
