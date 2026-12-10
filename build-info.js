// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 415;
export const BUILD = 'mod415-santo-do-pau-oco';
export const DESCRIPTION = 'Mod 415: colinas entre a mina e o esgoto ganham história — um mineiro sentado na trilha pede o santo oco do oratório do morro leste, onde dois Cobradores reviram o nicho atrás do ouro escondido (luta, santo para pegar e entrega com pista da Mira).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
