// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 573;
export const BUILD = 'mod573-primeira-tela-e-celular-leve';
export const DESCRIPTION = 'Mod 573: tela inicial refeita com mãos que seguram as armas, rosto certo em cada fala, jogo mais leve no celular, câmera segurando o botão esquerdo e inimigos que contornam paredes (Mods 569 a 573).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
