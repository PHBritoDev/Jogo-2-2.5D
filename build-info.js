// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 512;
export const BUILD = 'mod512-juizo';
export const DESCRIPTION = 'Mod 512: Juízo com mais que o dobro do tamanho, câmera que contorna o herói na magia, e a estrada do Ato III sem a conversa e a luta que sobravam.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
