// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 421;
export const BUILD = 'mod421-a-brasa';
export const DESCRIPTION = 'Mod 421: Ato II · A Brasa — a estrada até Cinzária e as cenas do vulcão foram refeitas pela Bíblia: as cruzes da estrada, a família da cadeira de arruar contra os Cobradores da Vela, a Mira no mirante, a forja dos sinos com a memória da Lira, o Anselmo no marco, os de cinza nas portas, a Socorro e o livro do Arauto, o Tito e o saco amarelo, o Fundidor e o badalo. No fim o herói toca o sino, os mortos descansam e o vulcão enterra Cinzária; a página da Mira aponta Invernália.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
