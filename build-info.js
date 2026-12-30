// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 527;
export const BUILD = 'mod527-corpo-vivo';
export const DESCRIPTION = 'Mod 527: o herói conversa de pé e solto, cada bandido tem a sua parada, o cavalo salta em fases, a estalagem ganhou balcão e cama de verdade e a guarda do trono ataca.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
