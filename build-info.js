// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 538;
export const BUILD = 'mod538-torre-do-tribunal';
export const DESCRIPTION = 'Mod 538: torre do Tribunal nova, com contratos pendurados e balança de ouro, e memorial da estrada modelado.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
