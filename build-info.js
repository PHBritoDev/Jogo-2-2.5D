// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 394;
export const BUILD = 'mod394-travessia-jornadas';
export const DESCRIPTION = 'Mod 394: nado, queda e câmera de queda; ravinas e horizonte corrigidos; relicários do Ato III; clima, vórtice, memorial e ecos da torre (Ato IV); coliseu novo com feira (Ato V); deserto profundo com eventos (Ato VI).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
