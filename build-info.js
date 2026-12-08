// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 403;
export const BUILD = 'mod403-merge-agentes';
export const DESCRIPTION = 'Mod 403: integra o trabalho de outros agentes — magias viajantes param em paredes finas; Bispo 2 com um só rig (VORGAZHEK novo) em todos os fluxos; clique esquerdo ataca só no jogo (não em botões); J removido (golpe: clique ou X).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
