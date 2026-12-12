// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 425;
export const BUILD = 'mod425-devorador-lunar';
export const DESCRIPTION = 'Mod 425: o Devorador Lunar da ultimate de VÉRAXION refeito igual à referência a nanquim do criador — quadrúpede de pernas longas e finas, cabeça baixa com focinho de agulhas e olhos acesos, chifres enormes em meia-lua quase fechando um círculo, com uma pequena lua de anel entre as pontas, cauda enrolada, gravura violeta; maior em cena (~47 m), respira, acena a cabeça, abre a mandíbula na carga e estoca no arremesso.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
