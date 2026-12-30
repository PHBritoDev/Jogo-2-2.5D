// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 516;
export const BUILD = 'mod516-ruptura';
export const DESCRIPTION = 'Mod 516: a Ruptura do Trono do VHAZRAEL ganhou o chão estourando em fila, explosão dupla e dano de golpe forte.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
