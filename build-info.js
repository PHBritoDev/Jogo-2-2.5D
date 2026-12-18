// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 439;
export const BUILD = 'mod439-dragao';
export const DESCRIPTION = 'Mod 439: Gaspar refeito — pesos do Blender, boca fechada, asas, patas e garras vivas, voo alto, sopro de ouro em brasa que queima e deixa fogo no chão, brado que atordoa e agarrão.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
