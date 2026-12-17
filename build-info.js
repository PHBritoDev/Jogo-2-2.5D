// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 428;
export const BUILD = 'mod428-ganancia-bispo4';
export const DESCRIPTION = 'Mod 428: os sóis da Ganância voam a 30 m/s (antes 13), o feixe contínuo dos Selos não empurra mais o herói, o VÉRAXION não surge mais dentro do herói depois do teleporte do Arremesso e os poderes comuns dos Bispos (Eclipse, Quatro Sentenças, Quatro Vórtices) não tiram mais a câmera do herói — só as ultimates.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
