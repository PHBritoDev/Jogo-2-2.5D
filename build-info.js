// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 419;
export const BUILD = 'mod419-rio-vendido';
export const DESCRIPTION = 'Mod 419: Ato VI · O Rio Vendido — a viagem rápida até o deserto saiu: do portão leste do Coliseu caído o herói desce a pé, com a Mira, ~1 km pelo vale do rio que enchia o mar que virou o deserto (açude do Ceifador, kasria do Abel e a parte da neta que ele vendeu, a árvore sozinha e o poço de 35 m, o cemitério dos barcos e os Cobradores da Água) e entra no deserto pelo gassi, um corredor aberto no paredão de dunas.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
