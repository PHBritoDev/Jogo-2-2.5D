// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 417;
export const BUILD = 'mod417-estrada-das-cartas';
export const DESCRIPTION = 'Mod 417: Ato IV · a Estrada das Cartas — a torre de VÉRAXION saiu da floresta de Eldória e agora fica no fim de uma estrada de correio de 1,7 km ao sul de Invernália (Marco do Correio, Garganta do Estafeta, Posto da Muda assaltado, Mirante, Árvore das Cartas, Celeste esperando na légua nove, Caixa do Vento), com seis cartas perdidas para achar, três abrigos novos, a torre vista de longe e todas as falas do ato reescritas pela Bíblia: Mira, o carteiro-mor e a carta da Lira.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
