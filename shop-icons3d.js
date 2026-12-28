/**
 * MOD 202 — ícones da Loja e do HUD. Poderes e espadas são fotos do próprio jogo (Mods 467 e 480); só as categorias e o cadeado são desenho.
 */
import { FOTO_PODER, fotoDoPoder, fotoDaEspada } from './menus-vivos3d.js';
let uid = 0;

const GOLD = ['#fff6cf', '#f3c25a', '#a8741c'];
const ICE = ['#ffffff', '#9fd0ff', '#3b6fc4'];

function defs(id, light, dark) {
  return '<defs>' +
    '<radialGradient id="bg' + id + '" cx="50%" cy="58%" r="70%"><stop offset="0" stop-color="' + dark[0] + '"/><stop offset="1" stop-color="#05060c"/></radialGradient>' +
    '<linearGradient id="bl' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + light[0] + '"/><stop offset=".55" stop-color="' + light[1] + '"/><stop offset="1" stop-color="' + light[2] + '"/></linearGradient>' +
    '<radialGradient id="gl' + id + '" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + light[1] + '" stop-opacity=".75"/><stop offset="1" stop-color="' + light[1] + '" stop-opacity="0"/></radialGradient>' +
    '</defs>';
}

/** Lâmina apontando para cima, pivô na base (cx, cy). */
function blade(id, cx, cy, len, w, angle, extra = '') {
  const t = cy - len, g = cy - len * .16;
  return '<g transform="rotate(' + angle + ' ' + cx + ' ' + cy + ')"' + extra + '>' +
    '<path d="M' + cx + ' ' + t + ' L' + (cx + w) + ' ' + (t + len * .16) + ' L' + (cx + w * .7) + ' ' + g + ' L' + (cx - w * .7) + ' ' + g + ' L' + (cx - w) + ' ' + (t + len * .16) + 'Z" fill="url(#bl' + id + ')" stroke="#fff8dc" stroke-opacity=".7" stroke-width=".8"/>' +
    '<path d="M' + cx + ' ' + (t + 3) + ' L' + cx + ' ' + (g - 1) + '" stroke="#fff" stroke-opacity=".75" stroke-width=".9"/>' +
    '<rect x="' + (cx - w * 1.5) + '" y="' + (cy - len * .16 + 1) + '" width="' + (w * 3) + '" height="2.6" rx="1.2" fill="#7a5410"/>' +
    '<rect x="' + (cx - 1.4) + '" y="' + (cy - len * .16 + 3.5) + '" width="2.8" height="' + (len * .1) + '" fill="#5a3d0a"/>' +
    '</g>';
}

function sparks(color, n, seed) {
  let s = '', r = seed;
  for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const x = 6 + (r / 233280) * 84; r = (r * 9301 + 49297) % 233280; const y = 6 + (r / 233280) * 84;
    s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (0.7 + (i % 3) * .45) + '" fill="' + color + '" opacity="' + (0.45 + (i % 4) * .13) + '"/>'; }
  return s;
}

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
  sword_celeste(id) { return foto(id, 'sol'); },
  // Categorias.
  cat_escrituras(id) {
    return defs(id, GOLD, ['#2a1c06']) + '<rect width="96" height="96" fill="none"/><path d="M48 30 C36 22 22 22 12 26 L12 72 C22 68 36 68 48 76 C60 68 74 68 84 72 L84 26 C74 22 60 22 48 30Z" fill="#1a1208" stroke="url(#bl' + id + ')" stroke-width="3"/><path d="M48 30 L48 76" stroke="url(#bl' + id + ')" stroke-width="2.4"/>' +
      '<path d="M48 8 L52 20 L48 32 L44 20Z" fill="url(#bl' + id + ')"/><path d="M28 38 C34 36 40 38 44 42 M28 48 C34 46 40 48 44 52 M68 38 C62 36 56 38 52 42 M68 48 C62 46 56 48 52 52" stroke="#c9a24d" stroke-opacity=".7" fill="none" stroke-width="1.6"/>';
  },
  cat_arsenal(id) {
    return defs(id, GOLD, ['#2a1c06']) + '<g transform="rotate(-38 48 50)">' + blade(id, 48, 82, 70, 6, 0) + '</g><g transform="rotate(38 48 50)">' + blade(id, 48, 82, 70, 6, 0) + '</g>';
  },
  cat_conquistas(id) {
    let star = '';
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5, b = a + Math.PI / 5; star += (i ? 'L' : 'M') + (48 + Math.cos(a) * 18).toFixed(1) + ' ' + (44 + Math.sin(a) * 18).toFixed(1) + ' L' + (48 + Math.cos(b) * 8).toFixed(1) + ' ' + (44 + Math.sin(b) * 8).toFixed(1); }
    return defs(id, GOLD, ['#2a1c06']) + '<path d="M48 8 L82 20 L82 48 C82 68 64 82 48 90 C32 82 14 68 14 48 L14 20Z" fill="#150f06" stroke="url(#bl' + id + ')" stroke-width="3"/><path d="' + star + 'Z" fill="url(#bl' + id + ')" stroke="#fff3c0" stroke-width="1"/>';
  },
  cat_arquivo(id) {
    return defs(id, GOLD, ['#2a1c06']) + '<path d="M6 48 C22 24 74 24 90 48 C74 72 22 72 6 48Z" fill="#150f06" stroke="url(#bl' + id + ')" stroke-width="3"/><circle cx="48" cy="48" r="15" fill="url(#bl' + id + ')"/><circle cx="48" cy="48" r="7" fill="#0a0604"/><circle cx="52" cy="44" r="2.6" fill="#fff"/>';
  },
  cat_fragmentos(id) {
    return defs(id, ['#ffd6d6', '#ff5a5a', '#8a1420'], ['#2a0608']) + '<path d="M48 6 L74 34 L62 90 L34 90 L22 34Z" fill="url(#bl' + id + ')" stroke="#ffd6d6" stroke-opacity=".8" stroke-width="1.6"/><path d="M48 6 L48 90 M22 34 L74 34 M34 90 L48 34 L62 90" stroke="#fff" stroke-opacity=".45" fill="none" stroke-width="1.2"/>';
  },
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
ART.sword_prota = u => daFoto(u, fotoDaEspada('prota'));

export function iconSvg(name, { size = 96 } = {}) {
  const fn = ART[name] || ART.cat_arquivo;
  const id = ++uid;
  return '<svg class="art-svg" viewBox="0 0 96 96" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + fn(id) + '</svg>';
}

export const ICON_NAMES = Object.keys(ART);
