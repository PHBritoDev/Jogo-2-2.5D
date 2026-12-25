// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 476;
export const BUILD = 'mod476-antitrapaca';
export const DESCRIPTION = 'Mod 476: antitrapaça no servidor, com suspensão que cresce (1 dia, 1 semana, 1 mês…), contestação e proteção para quem não trapaceou.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
