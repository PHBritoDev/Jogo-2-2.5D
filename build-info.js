// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 445;
export const BUILD = 'mod445-progressao-minichefes';
export const DESCRIPTION = 'Mod 445: mini-chefes maiores, com golpes e poderes próprios; chefe ferido usa mais poder; vida e mana por nível, aviso de poder novo e atalho para a loja.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
