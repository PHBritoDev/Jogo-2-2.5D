// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 560;
export const BUILD = 'mod560-tela-preta-e-arena-em-chamas';
export const DESCRIPTION = 'Mod 560: tela não fica mais preta ao pular a cena da mina, primeira luta ensina, quem cai volta para perto da luta, pedra dos golpes sem bola preta e guerra em chamas no horizonte do 2º Bispo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
