// ÚNICO lugar para atualizar identidade/cache da build publicada.
// NÃO editar HTML, loader ou mundo 3D apenas para trocar número de versão.
export const MOD = 402;
export const BUILD = 'mod402-teclas-camera-adm';
export const DESCRIPTION = 'Mod 402: teclas no padrão dos jogos de ação (Shift esquiva, E/F interagem, Q ultimate, Tab troca alvo); ADM com tela dos planetas, todos os poderes e início no Caminho das Pétalas às 21h; horário mantido no teleporte; aurora garantida no mapa a partir das 18:40 com cores por ambiente; câmera segue o alvo do golpe; golpes mais rápidos e ataque aéreo que alcança o chefe; Bispo 1 segura a Lâmina do Crepúsculo 4 s a mais com carga nova; menos travadas ao entrar nas dimensões.';
export function syncBuildMarker(marker) {
  if (!marker) return;
  marker.textContent = String(MOD);
  marker.setAttribute('aria-label', 'Modificação ' + MOD);
  marker.title = DESCRIPTION;
}
