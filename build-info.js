// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 442;
export const BUILD = 'mod442-barras-chefe';
export const DESCRIPTION = 'Mod 442: barra de vida dos chefes com caveira, rastro de dano e fúria em chamas da metade para baixo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
