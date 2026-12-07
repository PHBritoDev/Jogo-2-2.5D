// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 401;
export const BUILD = 'mod401-otimiza-mapa';
export const DESCRIPTION = 'Mod 401: desempenho no celular — texturas de GLB limitadas a 1024² (céu e mundo; menos memória de vídeo e menos travões ao carregar) e o trigal do Bispo 1 com ~55 % das hastes, um pouco maiores (de ~610 mil para ~380 mil triângulos). Computador sem mudança. (Mod 400: aura da fúria removida.)';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
