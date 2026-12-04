// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 391;
export const BUILD = 'mod391-fluidez-pc-demonio4';
export const DESCRIPTION = 'Mod 391: voo e poderes da Ganância sem queda de FPS (colisão da arena em grade, shaders aquecidos), selos da fase III com impacto, detonação em cadeia e explosão final, controles de PC refeitos (botão direito = escudo, Shift dash, C corrida, ajuda H), dash/pulo/ataque livres com ataque aéreo que sustenta, e esgrima de garras do Demônio 4 (6 golpes, cadeias táticas, rastro e impacto próprios)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
