// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 395;
export const BUILD = 'mod395-ato1-renascimento';
export const DESCRIPTION = 'Mod 395: renascimento do Ato I (Eldória) — névoa casada com o céu (fim das faixas brancas/rosadas), falas novas e curtas, a Pessoa Misteriosa luta ao lado do herói contra o Guardião, VHAZRAEL adaptativo (salto giratório, fúria, dashes), Enemy1 mais físico, Relicário (loja 3D com TESTAR), herói ajoelhado de verdade no prólogo e moradores sempre no chão.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
