// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 483;
export const BUILD = 'mod483-falas-claras';
export const DESCRIPTION = 'Mod 483: avisos de luta curtos que dizem o que fazer, descrições da loja, do bestiário, das galáxias e dos lugares em português de todo dia, e fim dos textos que ainda falavam de corações.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
