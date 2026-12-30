// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 544;
export const BUILD = 'mod544-em-guarda';
export const DESCRIPTION = 'Mod 544: vídeo e tela de abertura com todos em guarda, armas presas no punho fechado e só a respiração; a Ganância no ar diante do herói.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
