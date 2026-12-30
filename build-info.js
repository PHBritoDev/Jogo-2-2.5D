// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 541;
export const BUILD = 'mod541-primeiro-bispo';
export const DESCRIPTION = 'Mod 541: VHAZRAEL menos pesado e alívio maior para quem cai para um Bispo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
