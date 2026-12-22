// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 467;
export const BUILD = 'mod467-quatro-espadas';
export const DESCRIPTION = 'Mod 467: quatro espadas novas na loja, cada uma com modelo, golpes, rito, efeitos e som próprios: Dívida de Sangue, Asa da Noite, Presa do Dragão e Espada do Sol.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
