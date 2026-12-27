// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 478;
export const BUILD = 'mod478-trilha';
export const DESCRIPTION = 'Mod 478: trilha própria no menu, na loja, nas lutas e nos lugares frios, de brasa e de areia; jogo mais leve na memória.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
