// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 389;
export const BUILD = 'mod389-ganancia-bispos-demonio4-dash';
export const DESCRIPTION = 'Mod 389: Ganância com voo corrigido, mergulho brutal pós-rajada (arrasto, rachaduras), Vórtice da Usura, Selos do Juízo e Portais do Vazio; Demônio 4 novo (GLB, cauda, mandíbula, olhos, 5 técnicas); Bispos com investida aérea e penas; dash novo com linha de luz; ultimate buraco negro; contrato de câmera';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
