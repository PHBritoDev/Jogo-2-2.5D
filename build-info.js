// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 418;
export const BUILD = 'mod418-via-dos-contratados';
export const DESCRIPTION = 'Mod 418: Ato V · O Prêmio — o Coliseu saiu de perto de Eldória e fica no fim da Via dos Contratados, 1,5 km ao sul da praça da torre (escola de gladiadores vazia, muro com desenhos das crianças, carroça das fichas, via dos túmulos, o desertor e o veterano Vero). Na festa da véspera o herói conhece seis contratados com nome e pedido; assina com o Editor; luta contra eles e contra a própria sombra; larga a espada (stans missus) e a Mira joga a página do contrato dele: o Coliseu cai e a porta do leste leva ao deserto do Ato VI.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
