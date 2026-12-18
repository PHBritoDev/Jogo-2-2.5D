// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 443;
export const BUILD = 'mod443-combate-fluido';
export const DESCRIPTION = 'Mod 443: golpe sem travar o quadro do acerto (oclusão da lâmina com cache) e o botão GOLPE mostra a tecla real (X).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
