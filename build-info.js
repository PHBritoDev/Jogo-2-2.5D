// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 568;
export const BUILD = 'mod568-bispos-dificeis-e-poder-sorteado';
export const DESCRIPTION = 'Mod 568: bispos mais difíceis, derrota que devolve o herói à frente do portal, poder do Bispo por sorteio com níveis e caminhos, HUD do celular refeito, marcas da espada e do cavalo e chance das peças na barra do alvo (Mods 564 a 568).';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
