// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 387;
export const BUILD = 'mod387-protecao-copia';
export const DESCRIPTION = 'Mod 387: licença proprietária e trava de domínio (cópias fora do site oficial não abrem); Mod 386: passos no ritmo real do pé com 7–10 variações por superfície, ambiente gravado longo e sem costura (grilos suaves), eventos pontuais aleatórios e trilha de exploração com silêncios; Mod 385: a abertura (marcha dos Bispos e da Ganância) começa no toque do planeta e cobre o carregamento, sem travar; Mod 384: remove 126 arquivos sem uso (~97 MB); Mod 383: integra trepadeiras do sub-bosque (A3), luz solar na grama (A7) e passagem segura (A2); limpeza de 1069 mídias de QA antigas fora do runtime; inclui a Mod 382';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
