// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 377;
export const BUILD = 'mod377-olhos-rito-ondas-ruptura';
export const DESCRIPTION = 'Mod 377: olhos presos ao rig, Rito do Olho na fase III da Ganância, execução do NPC, batalha em ondas (10/13/15/17/20), colisão 3D e Mergulho Balístico de Ruptura, asas da ultimate presas, abertura só após Deus, ADM por domínio';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
