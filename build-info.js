// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 380;
export const BUILD = 'mod380-npcs-voo';
export const DESCRIPTION = 'Mod 380: cabelo dos moradores encaixado com a cabeça em pé e preso ao crânio (não solta ao sentar/andar), corpo vira para o herói ao olhar, sem pose de luta ao vigiar; Ganância voa com inércia, inclina nas curvas, asas com chicote e não pousa encostada em parede; Mod 379: personagens sem facetado e asas soltas dos dedos';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
