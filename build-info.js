// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 457;
export const BUILD = 'mod457-juizo-e-usura';
export const DESCRIPTION = 'Mod 457: Juízo do herói com asas de penas, braços certos, buraco negro que cresce no arremesso e supernova; ultimate da Ganância refeita: ela voa, carrega a estrela na espada e explode.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
