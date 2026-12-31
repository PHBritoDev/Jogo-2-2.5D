/**
 * MOD 203 — Marco 1: prólogo no céu, despertar e chamado do Ato I.
 * Mod 498: história nova (docs/historia/BIBLIA.md, v3). Deus traz o herói de volta e dá a missão; o anjo só vem ajudar.
 * O nome digitado pelo jogador é usado nas falas; nenhum nome fixo.
 */
import { createDirector } from './cutscenes3d.js';
export { createDirector };

export const SPEAKERS = { god: 'Deus', guide: 'Anjo-Guia' }; // no prólogo o guia fala com o próprio nome (GUIDE_NAME)

/** O céu: o herói morreu na luta da noite. Deus diz a missão inteira em falas curtas (quatro selos, a Ganância, os outros seis). */
export function heavenScene() {
  return [
    { type: 'do', id: 'noite-escura' },
    { type: 'wait', dur: 1.2 },
    { type: 'shot', id: 'ceu-panorama', dur: 6, with: [{ id: 'abrir-luz' }, { id: 'titulo', args: { kicker: 'PRÓLOGO', title: 'Ainda não' } }] },
    { type: 'shot', id: 'ceu-caminhada', dur: 9, with: [{ id: 'heroi-caminha' }] },
    { type: 'shot', id: 'ceu-chegada', dur: 2.6, with: [{ id: 'heroi-ajoelha' }] },
    { type: 'shot', id: 'ceu-trono', dur: 2.2 },
    { type: 'say', who: 'heroi', text: 'Eu morri?' },
    { type: 'say', who: SPEAKERS.god, text: 'Morreu. VHAZRAEL matou você com um golpe.' },
    { type: 'say', who: 'heroi', text: 'Então acabou. Os sete Pecados estão soltos por minha culpa.' },
    { type: 'say', who: SPEAKERS.god, text: 'Ainda não. Eu vou mandar você de volta.' },
    { type: 'say', who: 'heroi', text: 'E como eu mato a Ganância?' },
    { type: 'say', who: SPEAKERS.god, text: 'Quatro selos protegem ela. Cada Bispo carrega um. Mate os quatro Bispos e ela fica sem proteção.' },
    { type: 'say', who: SPEAKERS.god, text: 'Depois dela, faltam seis. Um Pecado de cada vez.' },
    { type: 'shot', id: 'ceu-asas', dur: 1.6 },
    { type: 'say', who: SPEAKERS.god, text: 'Lá embaixo, suas asas estão com a Ganância. Você volta sem elas.' },
    { type: 'shot', id: 'ceu-retirada', dur: 4.2, with: [{ id: 'retirar-asas' }] },
    { type: 'say', who: SPEAKERS.god, text: 'Leve esta marca na mão. É ela que quebra os selos.' },
    { type: 'say', who: 'heroi', text: 'Dessa vez eu não vou falhar.' },
    { type: 'shot', id: 'ceu-luz', dur: 2.4, with: [{ id: 'clarão' }] }
  ];
}

/**
 * MOD 317 — Despertar humano (roteiro v1, cena P0): tela escura → visão do chão para o céu com piscadas → o corpo levanta
 * de verdade (clipe Arise) → a câmera sai dos olhos para a terceira pessoa. Aethraziel JÁ está ao lado desde o primeiro
 * quadro: esperou o herói acordar (nada de anjo surgindo do nada). Falas curtas do roteiro, nome escolhido pelo jogador.
 */
export const GUIDE_NAME = 'Aethraziel';
/** Mod 498: o anjo usa um nome só. Antes ele tinha um segundo nome diante das pessoas, e isso confundia. */
export const GUIDE_PUBLIC_NAME = GUIDE_NAME;
export function awakeningScene() {
  return [
    { type: 'shot', id: 'deitado', dur: 4.4, with: [{ id: 'deitado' }, { id: 'piscar-despertar' }] },
    { type: 'say', who: GUIDE_NAME, text: 'Calma, não levante rápido. Você ficou três dias morto.' },
    { type: 'shot', id: 'levantar', dur: 2.6, with: [{ id: 'levantar' }] },
    { type: 'say', who: 'heroi', text: 'VHAZRAEL me acertou. E a Lira? A menina que estava comigo?' },
    { type: 'say', who: GUIDE_NAME, text: 'Ela fugiu a tempo. Está em Eldória, na banca do Bento.' },
    { type: 'say', who: 'heroi', text: 'Foi você que me trouxe de volta?' },
    { type: 'say', who: GUIDE_NAME, text: 'Não. Foi Deus. Ele me mandou para ajudar você.' },
    { type: 'say', who: GUIDE_NAME, text: 'Eu me chamo Aethraziel. Que nome você vai usar aqui embaixo?' },
    { type: 'ask', id: 'nome' },
    { type: 'say', who: GUIDE_NAME, text: '{nome}. Consegue andar, {nome}?' },
    { type: 'say', who: 'heroi', text: 'Consigo. Onde está VHAZRAEL?' },
    { type: 'say', who: GUIDE_NAME, text: 'Escondido. Alguém em Eldória deve saber onde. Ele carrega o primeiro selo.' },
    { type: 'shot', id: 'olhar-em-volta', dur: 4.2, with: [{ id: 'heroi-repouso' }] },
    { type: 'ask', id: 'aceitar-missao' },
    { type: 'do', id: 'prologo-card' },
    { type: 'wait', dur: 2.6 }
  ];
}

/** Antes de qualquer humano vê-lo: Aethraziel esconde as asas. O herói já está sem as dele (a Ganância tomou). */
export function wingsScene() {
  return [
    { type: 'shot', id: 'asas-anjo', dur: 2.2, args: { cam: 'two', a: 'hero', b: 'guide', side: -1, dist: 4.4 } },
    { type: 'say', who: 'heroi', text: 'Esconde as asas. Se a vila vir isso, vai todo mundo correr.' },
    { type: 'shot', id: 'asas-recolher', dur: 2.6, args: { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 5.6 }, with: [{ id: 'anjo-recolhe-asas' }] },
    { type: 'say', who: GUIDE_NAME, text: 'Pronto. Agora parecemos dois viajantes.' },
    { type: 'do', id: 'grito-ouvido' },
    { type: 'say', who: 'heroi', text: 'Ouviu? Tem gente gritando na estrada.' },
    { type: 'say', who: GUIDE_NAME, text: 'Devem ser os bandidos do Gaspar. Eles trabalham para VHAZRAEL.' },
    { type: 'say', who: 'heroi', text: 'Então vamos.' }
  ];
}

export const MISSION_PROLOGUE = {
  kicker: 'MISSÃO PRINCIPAL · SELOS 0/4',
  title: 'O primeiro selo',
  objective: 'Vá até Eldória e descubra onde VHAZRAEL se esconde.'
};

/** Troca {nome} pelo nome do jogador e "heroi" pelo nome como orador. */
export function personalize(step, name) {
  const n = String(name || 'Viajante');
  if (step.type !== 'say') return step;
  return { ...step, who: step.who === 'heroi' ? n : step.who, text: step.text.replace(/\{nome\}/g, n) };
}

export const MISSION_ACT1 = {
  kicker: 'MISSÃO PRINCIPAL',
  title: 'O primeiro selo',
  objective: 'Vá até Eldória e descubra onde VHAZRAEL se esconde.'
};
