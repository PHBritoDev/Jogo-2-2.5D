/**
 * MOD 203 — Marco 1: prólogo no céu, despertar e chamado do Ato I.
 * Mod 407: história do Ato I "O Pão" — docs/historia/BIBLIA.md (seção 5).
 * O nome digitado pelo jogador é usado nas falas; nenhum nome fixo.
 */
import { createDirector } from './cutscenes3d.js';
export { createDirector };

export const SPEAKERS = { god: 'A Voz', guide: 'Anjo-Guia' }; // no prólogo o guia fala com o próprio nome (GUIDE_NAME)

/**
 * Mod 407 (BIBLIA.md, seção 5): o prólogo começa no escuro, na noite em que o herói morreu defendendo a irmã, Lira.
 * Só se ouve: os Cobradores levando a menina como garantia da dívida do pão, o herói, o golpe. Depois o Reino Celestial:
 * uma Voz (nunca nomeada) diz "Ainda não." e manda o herói de volta. O porquê fica escondido (é o segredo da série).
 */
export function heavenScene(opts = {}) {
  // Mod 412: depois da luta jogável na vila, o céu começa no escuro só com a Lira (a briga já aconteceu de verdade).
  const opening = opts.fought ? [
    { type: 'do', id: 'noite-escura' },
    { type: 'wait', dur: 1.2 },
    { type: 'say', who: 'Lira', text: '…Irmão?' },
    { type: 'wait', dur: 1.4 }
  ] : null;
  const scene = [
    { type: 'do', id: 'noite-escura' },
    { type: 'say', who: 'Lira', text: 'Solta! Solta, eu não fiz nada!' },
    { type: 'say', who: 'Cobrador', text: 'A dívida do pão da sua casa venceu. Você é a garantia.' },
    { type: 'say', who: 'heroi', text: 'Larga a minha irmã!' },
    { type: 'say', who: 'Cobrador', text: 'Então paga. Não tem? Então sai da frente.' },
    { type: 'say', who: 'heroi', text: 'Corre, Lira! Corre!' },
    { type: 'do', id: 'golpe-no-escuro' },
    { type: 'wait', dur: 1.6 },
    { type: 'say', who: 'Lira', text: '…Irmão?' },
    { type: 'wait', dur: 1.4 },
    { type: 'shot', id: 'ceu-panorama', dur: 6, with: [{ id: 'abrir-luz' }, { id: 'titulo', args: { kicker: 'PRÓLOGO', title: 'Ainda não' } }] },
    { type: 'shot', id: 'ceu-caminhada', dur: 9, with: [{ id: 'heroi-caminha' }] },
    { type: 'shot', id: 'ceu-chegada', dur: 2.6, with: [{ id: 'heroi-ajoelha' }] },
    { type: 'shot', id: 'ceu-trono', dur: 2.2 },
    { type: 'say', who: 'heroi', text: 'Eu morri.' },
    { type: 'say', who: SPEAKERS.god, text: 'Morreu.' },
    { type: 'say', who: 'heroi', text: 'A Lira. Levaram a Lira.' },
    { type: 'say', who: SPEAKERS.god, text: 'Ainda não.' },
    { type: 'say', who: 'heroi', text: 'Ainda não o quê?' },
    { type: 'say', who: SPEAKERS.god, text: 'Ainda não acabou para você.' },
    { type: 'shot', id: 'ceu-asas', dur: 1.6 },
    { type: 'say', who: SPEAKERS.god, text: 'Essas asas ficam aqui. Lá embaixo, você volta a ser só um homem.' },
    { type: 'shot', id: 'ceu-retirada', dur: 4.2, with: [{ id: 'retirar-asas' }] },
    { type: 'say', who: 'heroi', text: 'Eu só quero a minha irmã.' },
    { type: 'shot', id: 'ceu-luz', dur: 2.4, with: [{ id: 'clarão' }] }
  ];
  return opening ? opening.concat(scene.slice(scene.findIndex(x => x.type === 'shot'))) : scene;
}

/**
 * MOD 317 — Despertar humano (roteiro v1, cena P0): tela escura → visão do chão para o céu com piscadas → o corpo levanta
 * de verdade (clipe Arise) → a câmera sai dos olhos para a terceira pessoa. Aethraziel JÁ está ao lado desde o primeiro
 * quadro: esperou o herói acordar (nada de anjo surgindo do nada). Falas curtas do roteiro, nome escolhido pelo jogador.
 */
export const GUIDE_NAME = 'Aethraziel';
export const GUIDE_PUBLIC_NAME = 'Vaelthar';
export function awakeningScene() {
  return [
    { type: 'shot', id: 'deitado', dur: 4.4, with: [{ id: 'deitado' }, { id: 'piscar-despertar' }] },
    { type: 'say', who: GUIDE_NAME, text: 'Calma. Não levanta rápido.' },
    { type: 'shot', id: 'levantar', dur: 2.6, with: [{ id: 'levantar' }] },
    { type: 'say', who: 'heroi', text: 'A Lira… cadê a Lira?' },
    { type: 'say', who: GUIDE_NAME, text: 'Levaram. Faz três dias.' },
    { type: 'say', who: 'heroi', text: 'Três dias? Eu lembro da lâmina. Eu morri.' },
    { type: 'say', who: GUIDE_NAME, text: 'Morreu.' },
    { type: 'say', who: 'heroi', text: 'E você me trouxe de volta. Por quê?' },
    { type: 'say', who: GUIDE_NAME, text: 'Meu nome é Aethraziel. E o seu?' },
    { type: 'ask', id: 'nome' },
    { type: 'say', who: GUIDE_NAME, text: '{nome}.' },
    { type: 'say', who: 'heroi', text: 'Você não respondeu.' },
    { type: 'say', who: GUIDE_NAME, text: 'Não.' },
    { type: 'shot', id: 'olhar-em-volta', dur: 4.2, with: [{ id: 'heroi-repouso' }] },
    { type: 'ask', id: 'aceitar-missao' },
    { type: 'do', id: 'prologo-card' },
    { type: 'wait', dur: 2.6 }
  ];
}

/** Antes de qualquer humano vê-lo: o herói repara nas asas e Aethraziel as recolhe (gesto curto + brilho que se fecha). */
export function wingsScene() {
  return [
    { type: 'shot', id: 'asas-anjo', dur: 2.2, args: { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 } },
    { type: 'say', who: 'heroi', text: 'Você tem asas.' },
    { type: 'shot', id: 'asas-recolher', dur: 2.6, args: { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 5.6 }, with: [{ id: 'anjo-recolhe-asas' }] },
    { type: 'say', who: GUIDE_NAME, text: 'Não na frente dos outros. Lá, me chame de Vaelthar.' },
    { type: 'do', id: 'sino-ouvido' },
    { type: 'say', who: 'heroi', text: 'O sino do dízimo. Estão cobrando o pão na estrada.' },
    { type: 'say', who: GUIDE_NAME, text: 'É o caminho para Eldória.' },
    { type: 'say', who: 'heroi', text: 'Então eu passo por eles.' }
  ];
}

export const MISSION_PROLOGUE = {
  kicker: 'PRÓLOGO · TRÊS DIAS DEPOIS',
  title: 'O sino do dízimo',
  objective: 'Siga o sino até a estrada de Eldória.'
};

/** Troca {nome} pelo nome do jogador e "heroi" pelo nome como orador. */
export function personalize(step, name) {
  const n = String(name || 'Viajante');
  if (step.type !== 'say') return step;
  return { ...step, who: step.who === 'heroi' ? n : step.who, text: step.text.replace(/\{nome\}/g, n) };
}

export const MISSION_ACT1 = {
  kicker: 'MISSÃO PRINCIPAL',
  title: 'O Pão',
  objective: 'Leve Nyra até Eldória e descubra para onde levaram a Lira.'
};
