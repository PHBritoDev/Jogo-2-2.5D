// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 528;
export const BUILD = 'mod528-armas-na-mao';
export const DESCRIPTION = 'Mod 528: os Bispos fecham a mão no cabo da arma, a foice do ZAR\'KHAEL ganhou gume e rasgos no metal, e as frases dos Bispos 1 e 2 batem com a história deles.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
