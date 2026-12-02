// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 384;
export const BUILD = 'mod384-arquivos-sem-uso';
export const DESCRIPTION = 'Mod 384: remove 126 arquivos sem uso (~97 MB); Mod 383: integra trepadeiras do sub-bosque (A3), luz solar na grama (A7) e passagem segura (A2); limpeza de 1069 mídias de QA antigas fora do runtime; inclui a Mod 382';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
