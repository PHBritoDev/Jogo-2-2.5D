// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 450;
export const BUILD = 'mod450-a-bussola-basta';
export const DESCRIPTION = 'Mod 450: o Anjo e a Mira já esperam no destino e a bússola mostra o caminho, painel de missão e moedas novos, sem papéis girando na torre, e as cinco lâminas celestiais ganharam desenho próprio.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
