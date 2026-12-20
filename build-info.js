// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 449;
export const BUILD = 'mod449-o-fio-da-mira';
export const DESCRIPTION = 'Mod 449: falas novas dos Atos VI e VII, a Mira volta na luta contra a Ganância, a Ganância conversa durante a luta e a Bia chega a Eldória com a Lira.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
