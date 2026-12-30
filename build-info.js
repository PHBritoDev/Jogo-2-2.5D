// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 513;
export const BUILD = 'mod513-voltou';
export const DESCRIPTION = 'Mod 513: quem cai para um Bispo volta para a frente do portal, o Bispo recupera a vida toda e provoca de um jeito novo a cada volta.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
