// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 508;
export const BUILD = 'mod508-coliseu-e-hud';
export const DESCRIPTION = 'Mod 508: história nova no Ato V. A Ganância convida o herói para jantar, cada luta do Coliseu tem uma armadilha diferente e as asas voltam. HUD arrumado no PC e no celular, e o herói não sai mais da tela.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
