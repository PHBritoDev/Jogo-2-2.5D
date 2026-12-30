// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 532;
export const BUILD = 'mod532-moradores';
export const DESCRIPTION = 'Mod 532: moradores com roupa de pano, bota, chapéu e oito penteados; ninguém mais careca nem descalço sem motivo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
