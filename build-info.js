// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 378;
export const BUILD = 'mod378-som-combate';
export const DESCRIPTION = 'Mod 378: identidade sonora do combate — golpes, golpes pesados, contatos e dash próprios do protagonista, VHAZRAEL, VORGAZHEK, ZAR’KHAEL, VÉRAXION e Ganância nos eventos reais (variações sem repetição), música de batalha nas 5 dimensões com escalada por seção conforme a luta';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
