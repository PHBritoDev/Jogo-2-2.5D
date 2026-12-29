// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 497;
export const BUILD = 'mod497-personagens';
export const DESCRIPTION = 'Mod 497: o herói antigo e os Bispos antigos saíram do jogo, o Cobrador-Mor deixou de ter a sua cara, a espada solta a habilidade no meio do golpe e o escudo funciona montado.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
