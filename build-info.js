// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 507;
export const BUILD = 'mod507-torre-do-juiz';
export const DESCRIPTION = 'Mod 507: história nova no Ato IV. A torre do VÉRAXION tem uma prova diferente em cada piso (balança, caminho, leis, depoimento e martelo), a ordem que o anjo escondeu aparece e o herói cobra a verdade dele.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
