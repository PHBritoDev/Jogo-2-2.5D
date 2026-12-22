// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 466;
export const BUILD = 'mod466-lutas-com-proposito';
export const DESCRIPTION = 'Mod 466: lutas com propósito. Apague as velas que não deixam os Cobradores caírem, solte os moradores acorrentados da Invernália, ache a mala 1.204 e leia as cartas da torre em voz alta.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
