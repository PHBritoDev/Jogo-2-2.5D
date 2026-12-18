// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 437;
export const BUILD = 'mod437-ia-demonios';
export const DESCRIPTION = 'Mod 437: IA dos Demônios 1–4 com diretor — sequências de golpes, recuo com dash soltando poder, perseguição de quem foge, esquiva e contra-golpe, e revezamento no grupo (um pressiona por vez).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
