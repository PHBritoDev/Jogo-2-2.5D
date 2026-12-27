// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 482;
export const BUILD = 'mod482-demonios-e-bordas';
export const DESCRIPTION = 'Mod 482: doze batalhas novas com os quatro demônios nas estradas dos Atos II a VI, cada uma com formação e motivo próprios; o Demônio 3 voltou a usar os poderes; a borda do mapa virou barranco que se vê, o herói desliza em vez de travar, as pedras assentam na encosta a poeira deixou de ser quadradinhos e os buracos no chão entre uma região e outra foram fechados.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
