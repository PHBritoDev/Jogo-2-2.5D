// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 542;
export const BUILD = 'mod542-cinza-e-ruina';
export const DESCRIPTION = 'Mod 542: rochas e crosta de lava de Cinzária refeitas, fogo do Gaspar com dano certo, ruína nova entre as árvores e pedra da praça.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
