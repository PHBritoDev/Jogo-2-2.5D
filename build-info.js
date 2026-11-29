// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 378;
export const BUILD = 'mod378-prototipo-sonoro-teste';
export const DESCRIPTION = 'Mod 378: TESTE — protótipos sonoros de combate em modo reversível (?som378=1 ou ADM › Som) — corte/dash do herói no frame real, cortes de VORGAZHEK/VÉRAXION, dash de ZAR’KHAEL, impacto e música da Ganância; dash de todos os chefes com evento real. Sons atuais preservados; aprovação final pendente';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
