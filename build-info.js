// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 390;
export const BUILD = 'mod390-ganancia-asas-parede';
export const DESCRIPTION = 'Mod 390: Ganância com asas rigadas de novo no Blender (8 ossos por lado, corpo intacto), batida de asa natural com atraso nas penas, e a investida-bala da parede: voa até um ponto real da parede, se apoia, dispara em linha reta no herói e racha o chão no impacto';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
