// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 406;
export const BUILD = 'mod406-galaxia-preguica';
export const DESCRIPTION = 'Mod 406: a Galáxia 3 virou Preguiça (Avareza repetia a Ganância); falas do chefe da Ganância usam o nome certo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
