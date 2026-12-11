// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 420;
export const BUILD = 'mod420-a-raiz';
export const DESCRIPTION = 'Mod 420: Ato VI · A Raiz — as cenas do deserto foram reescritas pela Bíblia: os quatro pactos dos Bispos na esfera do Guardador, a Mira paga a página do herói e abre a Raiz, os Bispos soltam o pacto na revanche, a Ganância mostra a noite em que o herói morreu (a Lira viu), o ouro dela entra na marca ("Um de sete") e o rio volta a descer. Saíram a Pessoa Misteriosa, a Sandra e a Inveja roubando a alma.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
