// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 416;
export const BUILD = 'mod416-agentes-e-robos';
export const DESCRIPTION = 'Mod 416: robôs e agentes revistos — a suíte inteira de testes passa a rodar em toda PR, o vigia diário percorre todos os pontos e abrigos do mapa e só avisa quando acha problema, triagem de PR que falhava desde 03/12 corrigida, robôs de 5 e 15 minutos viram diários, instruções dos agentes atualizadas com a Bíblia e filas de tarefas reais, e árvore tirada do centro do Abrigo da Fronteira (a viagem rápida caía dentro do tronco).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
