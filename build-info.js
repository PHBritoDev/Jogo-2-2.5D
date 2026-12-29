// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 502;
export const BUILD = 'mod502-moedas-por-ato';
export const DESCRIPTION = 'Mod 502: cada ato paga mais moedas e tem preços maiores, e a loja ganhou a Forja da Espada, com um degrau por ato. Quem já tinha moedas recebe o valor convertido.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
