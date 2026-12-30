/**
 * Mod 485 (U7) — cavalgar. Só regras e movimento: sem Three, testável no Node.
 *
 * Pedido do criador: "se jogador tive que sempre ir a pe correndo pode ser chato e cansativo entao eu te recomendaria coloca
 * em algum ato algo como alguma montaria". O cavalo chega no começo do Ato I; as asas continuam sendo o prêmio do Ato V.
 *
 * Pesquisa: a moto do Wuthering Waves (chamada na hora, sai cedo na história e gasta energia só no turbo), o cavalo do Red Dead 2
 * e do Breath of the Wild (o bicho reage ao terreno e não é um herói mais rápido: vira em curva, tem embalo) e a queixa comum
 * de cavalo de jogo (trava em pedrinha e demora a chegar). Daí: chega em um segundo, vira parado no lugar, não tem fôlego para
 * vigiar, e atacar já desce lutando.
 * Passadas: passo em 4 tempos, trote em 2 (diagonais juntas), galope em 4 com um instante no ar (Horse gait; vanat.ahc.umn.edu).
 */
export const CAVALO = Object.freeze({
  passo: 2.4, trote: 7.6, galope: 13.6, estrada: 16.2 /* Mod 496: galope embalado na estrada batida; abaixo das asas (16.5) */, re: 1.2,
  acel: 1.9, freio: 2.6, giroParado: 5.4, giroGalope: 1.9, pulo: 7.4,
  assento: 1.6, focinho: 1.35, vem: 9, chega: 1.05, monta: .42, desce: .34, espera: .9, some: 2.6, perigo: 13
});

/** Pode chamar o cavalo? Devolve o aviso ('' = pode; 'nada' = não pode e não precisa explicar). */
export function porQueNaoMonta(c) {
  if (!c.tem || c.ocupado) return 'nada';
  if (c.fechado) return 'O cavalo não entra aqui.';
  if (c.agua) return 'Saia da água para chamar o cavalo.';
  if (c.ar) return 'Pouse antes de chamar o cavalo.';
  if (c.perigo) return 'Com inimigo tão perto o cavalo não vem.';
  if (c.apertado) return 'Aqui não há espaço para o cavalo.';
  return '';
}

/** O cavalo é do herói desde a primeira luta na estrada (Ato I). */
export function temCavalo(passo, sub) { return passo > 1 || passo === 1 && sub >= 1; }

const lerp = (a, b, k) => a + (b - a) * k, prende = (v, a, b) => Math.max(a, Math.min(b, v)), curto = a => Math.atan2(Math.sin(a), Math.cos(a));
export function novoCavalo() { return { vel: 0, yaw: 0, curva: 0, fase: 0 }; }

/**
 * Um quadro. e: { dt, dx, dz (rumo pedido no mundo, 0..1), corre, lento (0..1: água, areia), estrada (0..1: embalo na estrada batida) }.
 * O cavalo anda para onde o focinho aponta: primeiro vira, depois embala.
 */
export function passoCavalo(c, e) {
  const dt = e.dt, quer = Math.min(1, Math.hypot(e.dx, e.dz)); let falta = 0, alvo = 0, freia = CAVALO.freio;
  if (quer > .05) {
    falta = curto(Math.atan2(e.dx, e.dz) - c.yaw);
    const k = prende(c.vel / CAVALO.galope, 0, 1), giro = lerp(CAVALO.giroParado, CAVALO.giroGalope, Math.sqrt(k)), passo = prende(falta * 5, -giro, giro) * dt;
    c.yaw = curto(c.yaw + (Math.abs(passo) > Math.abs(falta) ? falta : passo)); c.curva += (prende(falta, -1, 1) - c.curva) * (1 - Math.exp(-6 * dt));
    const frente = prende((Math.cos(falta) + .15) / 1.05, 0, 1); // de costas para o rumo ele não avança: gira
    if (Math.abs(falta) > 1.9) freia = 6; // meia-volta: finca as patas e gira
    alvo = (e.corre ? CAVALO.galope + (CAVALO.estrada - CAVALO.galope) * prende(e.estrada || 0, 0, 1) : quer < .55 ? CAVALO.passo : CAVALO.trote) * (e.corre ? Math.max(.6, quer) : quer < .55 ? quer / .55 : 1) * frente * (e.lento ?? 1);
  } else c.curva *= Math.exp(-6 * dt);
  c.vel += (alvo - c.vel) * (1 - Math.exp(-(alvo > c.vel ? CAVALO.acel : freia) * dt)); if (alvo === 0 && c.vel < .12) c.vel = 0;
  return { x: Math.sin(c.yaw) * c.vel, z: Math.cos(c.yaw) * c.vel, falta };
}

/** Passadas: quando cada pata toca o chão (fração do ciclo) e quanto do ciclo ela fica apoiada. Ordem: TE, DE, TD, DD (trás/frente, esquerda/direita). */
export const PASSADAS = Object.freeze([
  { ate: 1.2, ciclo: .8, apoio: .64, toque: [0, .25, .5, .75], sobe: .13, balanco: .012, inclina: .01 },
  { ate: 3.2, ciclo: 1.05, apoio: .6, toque: [0, .25, .5, .75], sobe: .17, balanco: .018, inclina: .012 },
  { ate: 5.2, ciclo: 1.42, apoio: .44, toque: [0, .5, .5, 1], sobe: .24, balanco: .05, inclina: .012 },
  { ate: 8.4, ciclo: 1.72, apoio: .36, toque: [.08, .42, 0, .5], sobe: .32, balanco: .075, inclina: .055 },
  { ate: 14, ciclo: 2.25, apoio: .23, toque: [.12, .5, 0, .38], sobe: .42, balanco: .085, inclina: .085 },
]);
const MEIO = 1.24; // o quanto o casco alcança para a frente ou para trás, somado, sem esticar a perna

/** Mistura as duas passadas vizinhas da velocidade pedida. */
export function passada(v) {
  const P = PASSADAS; let i = 0; while (i < P.length - 1 && v > P[i].ate) i++;
  const a = P[Math.max(0, i - 1)], b = P[i], k0 = i ? prende((v - a.ate) / (b.ate - a.ate), 0, 1) : 1, k = k0 * k0 * (3 - 2 * k0), m = n => lerp(a[n], b[n], k);
  const ciclo = m('ciclo'), apoio = Math.min(m('apoio'), MEIO * ciclo / Math.max(.01, v));
  // interpola pelo lado mais curto do ciclo (0,75 → 1 e não 0,75 → 0)
  return { ciclo, apoio, sobe: m('sobe'), balanco: m('balanco'), inclina: m('inclina'), toque: a.toque.map((t, n) => { let d = b.toque[n] - t; d -= Math.round(d); return ((t + d * k) % 1 + 1) % 1; }) };
}

/** Onde está o casco: { z (frente +), y (altura), apoio: bool, u (0..1 dentro da fase) }. `anda` 0..1 leva ao repouso. */
export function casco(p, n, fase, v, anda = 1) {
  const u = ((fase - p.toque[n]) % 1 + 1) % 1, meio = p.apoio * v / p.ciclo / 2;
  if (u < p.apoio) { const k = u / p.apoio; return { z: lerp(meio, -meio, k) * anda, y: 0, apoio: true, u: k }; }
  const k = (u - p.apoio) / (1 - p.apoio), s = k * k * (3 - 2 * k);
  return { z: lerp(-meio, meio, s) * anda, y: Math.sin(Math.PI * Math.pow(k, .85)) * p.sobe * anda, apoio: false, u: k };
}

/**
 * Pelagens do cavalo (pedido do criador, 27/12/2026). É sempre o mesmo modelo dele: muda a cor do pelo e da crina, mais as marcas brancas.
 * Cada uma vem de uma missão da história (Mod 505). `meias` = quantas patas brancas (trás-esq., trás-dir., frente-esq., frente-dir.).
 */
export const PELAGENS = Object.freeze([
  { id: 'baio', nome: 'Baio', cor: '#8a5a3a', texto: 'O cavalo do Bento, que levou a Nyra até Eldória. Pelo castanho, crina e patas pretas.' },
  { id: 'alazao', nome: 'Alazão', cor: '#b5622c', texto: 'Puxava uma carroça de presos. Pelo cor de cobre, crina clara e duas patas brancas.', pelo: '#6f4029', crina: '#8a6242', meias: [1, 1, 0, 0], faixa: 1 },
  { id: 'tordilho', nome: 'Tordilho', cor: '#a9adb8', texto: 'Esperou o dono na nevasca. Cinza-claro com manchas redondas e a crina escura.', pelo: '#a8a8ab', crina: '#4d4d54', rodado: 1 },
  { id: 'palomino', nome: 'Palomino', cor: '#d9a64f', texto: 'O cavalo do escrivão que fugiu da torre. Pelo dourado e crina quase branca.', pelo: '#a07c50', crina: '#cfc4b0', faixa: 1, meias: [1, 0, 0, 0] },
  { id: 'preto', nome: 'Preto', cor: '#4a4a5c', texto: 'Guardava o túmulo do dono. Preto por inteiro, com uma pata branca.', pelo: '#211f24', crina: '#121115', meias: [0, 0, 1, 0] },
  { id: 'rubi', raro: true, nome: 'Rubi', cor: '#c0202a', texto: 'Vivia solto perto do vulcão. Pelo vermelho-escuro e crina preta.', pelo: '#4c1216', crina: '#16090b' },
  { id: 'fantasma', raro: true, nome: 'Fantasma', cor: '#dfe8f5', texto: 'Ninguém em Invernália acreditava que ele existia. Branco da crina aos cascos.', pelo: '#d4dbe6', crina: '#f1f5fb', meias: [1, 1, 1, 1] },
  { id: 'meianoite', raro: true, nome: 'Meia-noite', cor: '#6a6cd8', texto: 'O mais rápido do deserto. Pelo azul de noite e crina clara.', pelo: '#0d1028', crina: '#4a50a0', faixa: 1 },
]);
/** Mod 505: cada cavalo vem de uma missão da história (missoes-cavalo.js). ganhos = ids que já são do jogador; sem a lista, todos. */
export function pelagem(id, ganhos = null) { const p = PELAGENS.find(x => x.id === id); return p && (!ganhos || ganhos.includes(id)) ? p : PELAGENS[0]; }
