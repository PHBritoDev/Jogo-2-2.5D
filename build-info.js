// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 382;
export const BUILD = 'mod382-modelos-npcs-voo';
export const DESCRIPTION = 'Mod 382: personagens sem facetado (Bispos/Ganância), asas da Ganância soltas dos dedos, cabelo dos moradores preso ao crânio, olhar com o corpo e voo da Ganância com inércia; inclui a Mod 381 (Demonio2/Demonio3)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
