/**
 * MOD 202 — ícones da Loja e do HUD. Tudo é pintura guardada em assets/ui (Mods 545 e 546); só o cadeado é desenho.
 */
import { FOTO_PODER, fotoDoPoder, fotoDaEspada } from './menus-vivos3d.js';
let uid = 0;

/** Foto dentro do SVG: cabe em qualquer lugar que já usa ícone. */
function daFoto(id, caminho) {
  return '<clipPath id="ft' + id + '"><rect width="96" height="96" rx="6"/></clipPath><image href="' + caminho + '" width="96" height="96" preserveAspectRatio="xMidYMid slice" clip-path="url(#ft' + id + ')"/>';
}
/** Ícone feito do modelo real: o jogador vê na loja a mesma espada que vai segurar. */
function foto(id, nome) { return daFoto(id, './assets/ui/espadas/' + nome + '.webp'); }

const ART = {
  // Espadas da Palavra — três lâminas de luz em leque.
  // Mod 467 — Dívida de Sangue: foto do próprio modelo 3D do jogo.
  sword_aurora(id) { return foto(id, 'caveira'); },
  // Asa da Noite: foto do próprio modelo 3D do jogo.
  sword_vigilia(id) { return foto(id, 'asa'); },
  // Presa do Dragão: foto do próprio modelo 3D do jogo.
  sword_quantum(id) { return foto(id, 'dragao'); },
  // Espada do Sol: foto do próprio modelo 3D do jogo.
  sword_sakura(id) { return foto(id, 'florada'); },
  sword_celeste(id) { return foto(id, 'sol'); },
  // MOD 233 — Ruptura em X: duas lâminas carmesim cruzadas com núcleo branco-quente e filamentos pretos.
  lock(id) {
    return '<path d="M30 44 L30 34 C30 22 66 22 66 34 L66 44" fill="none" stroke="#c9a24d" stroke-width="6"/><rect x="22" y="44" width="52" height="38" rx="6" fill="#c9a24d"/><circle cx="48" cy="60" r="5" fill="#1a1208"/><rect x="46" y="62" width="4" height="12" fill="#1a1208"/>';
  }
};

/** Retorna o SVG completo (string) para o id de arte pedido, ou um selo genérico se o id for desconhecido. */
// Mod 480: cada poder é uma foto do efeito de verdade, tirada dentro do jogo (antes eram desenhos feitos em código)
for (const id of Object.keys(FOTO_PODER)) ART[id] = u => daFoto(u, fotoDoPoder(id));
// Mod 493: casaco, pergaminho e medalha pintados no Leonardo (assets/ui/artes)
for (const id of ['casaco', 'pergaminho', 'conquista']) ART['arte_' + id] = u => daFoto(u, './assets/ui/artes/' + id + '.webp');
// Mod 546 (A6): as abas da loja também são pinturas (assets/ui/loja)
for (const id of ['escrituras', 'arsenal', 'conquistas', 'arquivo', 'fragmentos']) ART['cat_' + id] = u => daFoto(u, './assets/ui/loja/' + id + '.webp');
ART.sword_prota = u => daFoto(u, fotoDaEspada('prota'));

export function iconSvg(name, { size = 96 } = {}) {
  const fn = ART[name] || ART.cat_arquivo;
  const id = ++uid;
  return '<svg class="art-svg" viewBox="0 0 96 96" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + fn(id) + '</svg>';
}

export const ICON_NAMES = Object.keys(ART);
