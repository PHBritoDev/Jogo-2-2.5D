// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 559;
export const BUILD = 'mod559-ganancia-e-dificuldade';
export const DESCRIPTION = 'Mod 559: Ganância em ouro e veludo, um poder só não limpa mais o bando, tropa mais dura do Ato III em diante e trigo que não esconde a luta.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
