// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 546;
export const BUILD = 'mod546-bussola-e-botoes';
export const DESCRIPTION = 'Mod 546: dois poderes e uma habilidade nos botões; bússola que gira com a câmera no lugar da seta; dons, caminhos, abas da loja, botões do alto e retratos dos inimigos em pintura.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
