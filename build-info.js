// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 429;
export const BUILD = 'mod429-ajustes';
export const DESCRIPTION = 'Mod 429: a Sentença Omnidirecional do ZAR\'KHAEL detona uma vez só e a onda fica rente ao chão; ultimates com mais alcance (Extinção Orbital 19 m, Juízo da Espada Cósmica 10 m, Seis Selos com 15% de área segura, Devorador Lunar 6,5 m); o carregador de Eldória anda sem o saco no ombro.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
