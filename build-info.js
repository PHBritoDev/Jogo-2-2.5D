// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 444;
export const BUILD = 'mod444-combate-aereo';
export const DESCRIPTION = 'Mod 444: golpe de chefe não volta mais ao lugar; Demônios 2 a 4 com combo aéreo e defesa; esgrima nova do Demônio 4; poderes do herói alcançam quem voa.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
