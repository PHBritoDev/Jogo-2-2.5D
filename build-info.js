// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 422;
export const BUILD = 'mod422-o-gelo';
export const DESCRIPTION = 'Mod 422: Ato III · O Gelo — o caminho das pétalas e Invernália refeitos pela Bíblia: a Mira e o irmão Leif, os romeiros do sol, os Cobradores da Foice na galeria das cerejeiras e no corte do gelo, a Pedra da Peste, a noite do vigia, a muralha ("Fui eu."), o molde da Lira no trono, a Sunniva e as luvas do pai, e o amanhecer na Escada do Sol: o espelho vira, o povo degela e o Leif envelhece cem anos. A Mira desce para o sul atrás da carta.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
