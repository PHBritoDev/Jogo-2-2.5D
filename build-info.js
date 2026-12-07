// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 399;
export const BUILD = 'mod399-falas-naturais';
export const DESCRIPTION = 'Mod 399: falas do prólogo, do Ato I, da vila e do VHAZRAEL reescritas em linguagem simples e direta (sem frases exageradas); nomes e títulos dos Bispos mantidos como antes. (Mod 398: Ato I novo, O Nome Empenhado.)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
