// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 464;
export const BUILD = 'mod464-monstro-de-areia';
export const DESCRIPTION = 'Mod 464: o Monstro de Areia virou luta: barra de vida, boca que fecha sem deformar, salto que atravessa a areia, cova, cuspe, prêmio e bando de até três.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
