// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 456;
export const BUILD = 'mod456-ganancia-supernova';
export const DESCRIPTION = 'Mod 456: Ganância voa e pousa de pé; a estrela que sai da boca do monstro vem mais rápida e explode como supernova; a transformação da fase 3 termina sem formas geométricas.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
