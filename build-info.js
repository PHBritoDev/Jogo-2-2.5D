// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 397;
export const BUILD = 'mod397-anjo-sandra-heroi';
export const DESCRIPTION = 'Mod 397: Anjo-Guia com modelo NOVO (Meshy) e gestos de conversa (fala, concorda, escuta, reverência, conjuração e golpe); Sandra luta com golpes e poderes próprios — Corte Carmesim, Ilusão Rubra e Selo Escarlate (vermelho com núcleo branco, sem fumaça); herói com nado em braçadas, queda livre, golpe, nocaute e levantar novos; Ato I com motivo pessoal, VHAZRAEL presente antes da luta e o mistério do Anjo. (Mod 396: Lâmina do Crepúsculo.)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
