// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 504;
export const BUILD = 'mod504-cavalo-que-evolui';
export const DESCRIPTION = 'Mod 504: o cavalo evolui com a história em oito etapas: cresce, ganha armadura, pega fogo, atropela, pisa, vem quando é chamado e voa. A Bela dá o peitoral que derruba a barricada, e ele atravessa o fogo de Cinzária para buscar o herói.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
