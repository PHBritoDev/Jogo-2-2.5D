// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 401;
export const BUILD = 'mod401-controles-pc';
export const DESCRIPTION = 'Mod 401: controles do PC esclarecidos; Mod 400: unifica o modelo e a espada cósmica do Bispo 2 nos fluxos normal e ADM, remove os arquivos legados e habilita ataque pelo clique esquerdo sem ataques ao interagir com a interface.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
