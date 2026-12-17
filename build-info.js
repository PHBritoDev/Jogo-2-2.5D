// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 436;
export const BUILD = 'mod436-testes-chefes';
export const DESCRIPTION = 'Mod 436: Ganância encostada na borda volta a acertar; chefe se aproxima antes do 1º corte; combo aéreo completo (lançar, 3 cortes segurando o alvo, queda que arrasta) e peso em todo golpe.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
