/**
 * Mod 549 (E1) — o duelo da Mestra Chiyo no dojo (Ato III). Regras e falas; quem luta está em bandit-squad3d.js ('mestra').
 *
 * Pedido do criador: ela recebe uma espada grande de sakura com brilho; só esgrima, poderes bloqueados; chefe de verdade.
 * Quem vence ganha a espada. Quem perde não ganha nunca mais.
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md (Sekiro: o golpe avisa e a resposta certa abre a guarda; Ghost of Tsushima:
 * calma antes do duelo e a vida dividida em fases, sem virar esponja).
 */
const fz = Object.freeze;
export const DUELO = fz({
  NAO: 0, VENCEU: 1, PERDEU: 2,   // o que fica salvo em geloSt.duelo
  hp: 2900,                       // ficha; a força do ato multiplica (equilibrio3d.js)
  aviso: 12.5, sai: 21,           // metros do centro do dojo: avisa, depois vale como derrota
  premio: 'sakura', nome: 'Florada', xp: 260,
  expositor: fz({ x: 0, y: .56, z: 9.1 }) // onde a espada espera, no tablado do fundo (local do dojo)
});
export const podeDuelar = v => (v | 0) === DUELO.NAO;
/** Só a espada: nada de poder, habilidade, dom, voo ou cavalo. */
export const PROIBIDO = new Set(['magic', 'magic2', 'magic3', 'ultimate', 'sword-skill', 'bispo']);
const say = (who, text, actor) => ({ type: 'say', who, text, ...(actor ? { actor } : {}) }), M = t => say('Mestra Chiyo', t, 'sensei'), H = t => say('heroi', t);
const shot = (id, dur, args) => ({ type: 'shot', id, dur, args });
export function ofertaScene(volta) {
  return [
    ...(volta ? [M('Mudou de ideia sobre a espada?')] : [
      shot('florada', 3, { cam: 'look', on: 'florada', off: [-1.1, 1.05, 2.3], at: [0, .85, 0] }),
      M('Está vendo a espada ali atrás? É a Florada. Eu mesma forjei.'),
      H('Ela brilha sozinha.'),
      M('Se você me vencer, ela é sua. Só na espada, sem nenhum poder.'),
      M('Mas eu luto uma vez só. Se você perder, ela fica comigo.')]),
    { type: 'ask', id: 'mestra' }
  ];
}
export const CARTAO = fz({ sobre: 'MESTRA CHIYO', titulo: 'Duelo pela Florada', texto: 'Só espada: poderes, habilidades e dons ficam bloqueados. Se vencer, a espada é sua. Se perder, não tem segunda chance.', sim: 'LUTAR', nao: 'AGORA NÃO' });
export const aceitaScene = () => [M('Então vem. E não pega leve só porque eu sou velha.')];
export const recusaDuelo = () => [M('Tudo bem. Ela não vai sair dali. Volta quando se sentir pronto.')];
export const fase2Fala = 'Agora sim. Chega de aquecimento!';
export const venceuScene = () => [
  M('Chega. Você venceu.'), M('Faz trinta anos que ninguém me vence. Doeu, mas foi bonito.'),
  M('Leva a Florada. Ela é leve: corta uma vez e as pétalas cortam de novo.'), H('Obrigado, Mestra. Eu vou cuidar bem dela.')
];
export const perdeuScene = fugiu => [
  M(fugiu ? 'Saiu do dojo no meio do duelo? Então acabou.' : 'Parou. Mais um golpe e eu te matava.'),
  M('Você é bom, mas eu fui melhor. A Florada fica comigo.'), H('Trato é trato.'), M('Senta aí. Eu faço um chá e cuido desse corte.')
];
export const depoisLinha = v => (v === DUELO.VENCEU ? 'Está cuidando bem da Florada? Limpa a lâmina antes de guardar.' : 'A Florada fica comigo. Trato é trato. O chá continua de graça.');
