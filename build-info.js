// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 426;
export const BUILD = 'mod426-sandra-meshy';
export const DESCRIPTION = 'Mod 426: a Sandra/Mira agora é o modelo que o criador fez no Meshy — cabelo vermelho comprido, coroa escura, vestido gótico preto e vermelho — em todos os atos, com rig e animações do Meshy (parada, andar, correr, ataque, combo, magia, esquiva, golpe e morte) e cabelo, saia e mangas que balançam com o movimento; a Misteriosa encapuzada e a Sandra feita a código saíram do jogo.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
