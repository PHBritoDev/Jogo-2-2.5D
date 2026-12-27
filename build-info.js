// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 479;
export const BUILD = 'mod479-entrada-mapa';
export const DESCRIPTION = 'Mod 479: botões da tela de planetas funcionando, tela de missões, viagem pelo mapa para qualquer lugar conhecido, loja no mapa, tela cheia no primeiro toque; saem os corações e os pontos de clicar.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
