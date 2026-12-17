// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 430;
export const BUILD = 'mod430-ganancia-fases';
export const DESCRIPTION = 'Mod 430: na passagem da fase I para a II, o corpo caído da Ganância vira cinza e some antes de o corpo alado surgir — nunca dois corpos ao mesmo tempo. A fase III continua no mesmo corpo da II.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
