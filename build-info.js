// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 413;
export const BUILD = 'mod413-prologo-e-auditoria';
export const DESCRIPTION = 'Mod 413: prólogo jogável (a noite da cobrança, luta contra três Cobradores até o golpe pelas costas) e auditoria do Ato I (mureta do Mirante e Caminho do Vau desbloqueados, Posto dos Cobradores no Mirante).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
