// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 503;
export const BUILD = 'mod503-magias-que-evoluem';
export const DESCRIPTION = 'Mod 503: as magias sobem de nível conforme derrotam inimigos, ganham dois caminhos para escolher e um final novo. Cada Bispo vencido deixa um poder na marca do herói (tecla B).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
