// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 395;
export const BUILD = 'mod395-ato1-renascimento';
export const DESCRIPTION = 'Mod 395: renascimento do Ato I (Eldória) — névoa casada com o céu, falas curtas, a Pessoa Misteriosa luta ao lado do herói, VHAZRAEL adaptativo e Lâmina do Crepúsculo sem fumaça, Enemy1 mais físico, Relicário (loja 3D com TESTAR), céu com Deus e guardiões legíveis e o herói ajoelhado, Anjo-Guia mais celeste, moradores vestidos e no chão, musgo e serras melhores, combate aéreo de 3 cortes para toda espada.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
