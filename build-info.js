// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 431;
export const BUILD = 'mod431-varredura';
export const DESCRIPTION = 'Mod 431: ferramenta de varredura do mapa (tools/qa); inimigos acertáveis em rochas e deques altos (mesmo chão do herói); borda de Cinzária com barranco em vez de parede invisível; gráfico sem chiado (MSAA, resolução pela densidade da tela, automático começa alto em GPU forte); água de Eldória com profundidade real (leito, cáusticas, canal escuro).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
