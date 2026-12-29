// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 499;
export const BUILD = 'mod499-comboio';
export const DESCRIPTION = 'Mod 499: história nova no Ato II. Persiga a cavalo as três carroças de prisioneiros, solte o povo dentro do vulcão, vença VORGAZHEK e fuja da erupção com a nuvem de fogo atrás de você.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
