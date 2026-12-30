// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 530;
export const BUILD = 'mod530-loja-e-rostos';
export const DESCRIPTION = 'Mod 530: 46 conquistas com foto, arquivo com a foto nova de cada inimigo, cada pessoa com o próprio rosto na conversa e serra de Eldória sem a linha pontilhada.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
