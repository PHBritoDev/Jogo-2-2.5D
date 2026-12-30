// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 506;
export const BUILD = 'mod506-atividades-sem-luta';
export const DESCRIPTION = 'Mod 506: três partes da história sem luta: passar pelos vigias da caverna sem ser visto, fechar as comportas de lava do vulcão na ordem certa e descobrir quem está com a chave da gruta.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
