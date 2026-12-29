// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 498;
export const BUILD = 'mod498-primeiro-selo';
export const DESCRIPTION = 'Mod 498: história nova no Ato I. VHAZRAEL mata você na frente da Lira, Deus manda você de volta com a missão dos quatro selos, e a tela mostra quantos já foram quebrados.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
