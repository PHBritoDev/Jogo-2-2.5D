// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 398;
export const BUILD = 'mod398-ato1-nome-empenhado';
export const DESCRIPTION = 'Mod 398: Ato I reescrito do zero — "O Nome Empenhado": o Marco do Dízimo na estrada (Edrik cobrado diante da filha), a marca dourada na mão do herói, Téo o penhorista que trai e depois entrega a chave, a gaiola das garantias, a página assinada com uma pena e VHAZRAEL, o banqueiro que deve à Ganância. Anjo-Guia na altura do herói e sem bater palmas ao falar. (Mod 397: Anjo, Sandra e herói.)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
