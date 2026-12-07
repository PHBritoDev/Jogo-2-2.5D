// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 396;
export const BUILD = 'mod396-crepusculo-referencia';
export const DESCRIPTION = 'Mod 396: Lâmina do Crepúsculo do VHAZRAEL fiel ao vídeo de referência — mira com estrela em X, asas abissais e clarão branco, lavagem vermelho-laranja com estilhaços, domo vermelho que esfria para esfera violeta com anéis brancos inclinados e pilar de luz branco-violeta com raios; tudo com núcleo, sem fumaça. (Mod 395: renascimento do Ato I.)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
