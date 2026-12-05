// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 392;
export const BUILD = 'mod392-invernalia-neve';
export const DESCRIPTION = 'Mod 392: ADM com o início do Ato III; a cidade de casas genéricas de gelo saiu e a história passou para a Invernália Baixa (vila nórdica procedural ao pé da cidadela, janelas quentes, fumaça de chaminé, praça, feira, lago e caverna); relevo da neve refeito (vale com encostas e cristas, rocha estratificada nas encostas, maciço distante no lugar dos cones, outeiro da cidadela, sem paredões nas emendas), neve leve em toda a região e câmera que não entra mais no morro.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
