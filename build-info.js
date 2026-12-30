// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 553;
export const BUILD = 'mod553-rostos';
export const DESCRIPTION = 'Mod 553: moradores de rosto novo em alta, maquiagem nas mulheres, cabelo e barba modelados na cabeça, costas retas e pele com cor.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
