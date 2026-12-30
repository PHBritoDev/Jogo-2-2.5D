// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 551;
export const BUILD = 'mod551-cacada';
export const DESCRIPTION = 'Mod 551: demônios a cavalo perseguem o herói no galope, e o golpe montado vira espada quando um deles emparelha.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
