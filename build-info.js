// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 424;
export const BUILD = 'mod424-batalha-dos-bispos';
export const DESCRIPTION = 'Mod 424: batalhas dos Bispos e da Ganância — diretor de batalha comum: dash em sequência (persegue quando o herói recua, recua quando ele avança), cordas de 4–5 golpes, corte → recuo → poder → volta, sem ficar parado, escudo em sequência sob pressão. Os poderes autorais dos Bispos 2–4 (Vórtices, Lâminas Endividadas, Eclipse, Hidra, Chamas Negras, Sentença, Quatro Sentenças, Quatro Vórtices) e as ultimates voltaram na luta. VORGAZHEK também ganha a Lâmina Crescente (1/2/3 lâminas por fase) e as asas do Trono do VHAZRAEL deixam de ser cinzas e translúcidas.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
