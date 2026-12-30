// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 505;
export const BUILD = 'mod505-missoes-dos-cavalos';
export const DESCRIPTION = 'Mod 505: cada cavalo novo vem de uma missão da história e dá um bônus que fica para sempre: levar a Nyra na garupa, acalmar o cavalo solto, seguir pegadas na nevasca, pegar as páginas da Lira no galope e cansar o cavalo de guerra.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
