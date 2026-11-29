// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 381;
export const BUILD = 'mod381-demonios';
export const DESCRIPTION = 'Mod 381: Demonio3 substitui o Enemy3 (GLB enxuto, garras em cadeia com dano em sequência, perseguição/flanco por dash, rasgos carmesins) e Demonio2 substitui o Enemy2';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
