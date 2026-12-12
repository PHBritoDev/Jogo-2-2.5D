// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 423;
export const BUILD = 'mod423-o-que-fica';
export const DESCRIPTION = 'Mod 423: Ato VII · O Que Fica — a volta a Eldória (o ouro saiu de todo mundo, o Bento enterrado), a Lira com medo da marca, o rastro de ouro até o Marco do Dízimo e o prado onde o herói acordou. O dragão do criador (Tripo) é o Gaspar, o Cobrador do Dízimo que engoliu o selo do VHAZRAEL: voa, sopra ouro derretido que vira poça e prende, faz o rasante da cobrança, bate a asa e, no fim, abre o núcleo e bebe as poças da arena. "Não. Fica na terra." A Lira guarda a metade maior do pão e a Galáxia 2 se liberta.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
