// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 388;
export const BUILD = 'mod388-adm-reorganizado';
export const DESCRIPTION = 'Mod 388: painel ADM reorganizado em 3 abas para celular e PC — teleportes (cavernas dos Atos 1 e 2, Vale, Cinzária, Invernália), dimensões, invocar Demônio 1/2/3 e Enemy4, pausa, kill, poderes por inimigo e Modo ADM com vida infinita; abertura volta a tocar no ADM';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
