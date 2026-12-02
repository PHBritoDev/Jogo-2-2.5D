// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 383;
export const BUILD = 'mod383-integracao-limpeza';
export const DESCRIPTION = 'Mod 383: integra trepadeiras do sub-bosque (A3), luz solar na grama (A7) e passagem segura (A2); limpeza de 1069 mídias de QA antigas fora do runtime; inclui a Mod 382';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
