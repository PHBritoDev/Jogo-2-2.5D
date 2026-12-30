// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 547;
export const BUILD = 'mod547-energia';
export const DESCRIPTION = 'Mod 547: poderes do herói refeitos em energia: clarão, corpo de energia que se rasga, parede de choque, chão rachado e raio que sobe, um desenho para cada poder.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
