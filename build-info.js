// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 520;
export const BUILD = 'mod520-erupcao';
export const DESCRIPTION = 'Mod 520: a erupção do vulcão refeita, com coluna de fogo, onda de choque, rios de lava e bombas que estouram em Cinzária.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
