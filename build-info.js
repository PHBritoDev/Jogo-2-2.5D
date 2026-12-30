// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 545;
export const BUILD = 'mod545-bandos-e-forja';
export const DESCRIPTION = 'Mod 545: bandos no mapa inteiro que renascem e largam peças; espada sobe de nível e funde as antigas; cavalo com vida e treino; cristais para os poderes; venda na loja; 60 níveis e luta mais dura; ícones pintados.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
