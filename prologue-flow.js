/**
 * MOD 203 — Marco 1: prólogo no céu, despertar e chamado do Ato I.
 * Mod 398: história nova do Ato I — docs/narrativa/ato-1-o-nome-empenhado-mod398.md.
 * O nome digitado pelo jogador é usado nas falas; nenhum nome fixo.
 */
import { createDirector } from './cutscenes3d.js';
export { createDirector };

export const SPEAKERS = { god: 'Deus', guide: 'Anjo-Guia' }; // no prólogo o guia fala com o próprio nome (GUIDE_NAME)

/** C01–C06 · Reino Celestial: caminhada até o trono, ajoelhar, a missão, asas e aura retiradas. */
export function heavenScene() {
  return [
    { type: 'shot', id: 'ceu-panorama', dur: 6, with: [{ id: 'titulo', args: { kicker: 'PRÓLOGO', title: 'O Reino Celestial' } }] },
    { type: 'shot', id: 'ceu-caminhada', dur: 9, with: [{ id: 'heroi-caminha' }] },
    { type: 'shot', id: 'ceu-chegada', dur: 2.6, with: [{ id: 'heroi-ajoelha' }] },
    { type: 'shot', id: 'ceu-trono', dur: 2.2 },
    { type: 'say', who: SPEAKERS.god, text: 'Levante-se. Sete mundos caíram nas mãos dos Pecados.' },
    { type: 'say', who: SPEAKERS.god, text: 'Você começa pelo mundo da Ganância. Lá, tudo é comprado e vendido.' },
    { type: 'shot', id: 'ceu-asas', dur: 1.6 },
    { type: 'say', who: SPEAKERS.god, text: 'Suas asas ficam aqui. Lá embaixo, elas chamariam atenção demais.' },
    { type: 'shot', id: 'ceu-retirada', dur: 4.2, with: [{ id: 'retirar-asas' }] },
    { type: 'say', who: SPEAKERS.god, text: 'Quando o quarto mundo estiver livre, elas voltam para você.' },
    { type: 'say', who: 'heroi', text: 'Eu vou.' },
    { type: 'shot', id: 'ceu-luz', dur: 2.4, with: [{ id: 'clarão' }] }
  ];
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
    { type: 'say', who: 'heroi', text: 'Espera… eu não lembro o meu nome.' },
    { type: 'say', who: GUIDE_NAME, text: 'Isso acontece depois da queda. Com o tempo, volta.' },
    { type: 'say', who: 'heroi', text: 'E você é…?' },
    { type: 'say', who: GUIDE_NAME, text: 'Aethraziel. Vou com você nessa jornada. Como quer que eu te chame?' },
    { type: 'ask', id: 'nome' },
    { type: 'say', who: GUIDE_NAME, text: '{nome}. Tudo bem.' },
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
    { type: 'say', who: 'heroi', text: 'Você vai andar com essas asas à mostra?' },
    { type: 'shot', id: 'asas-recolher', dur: 2.6, args: { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 5.6 }, with: [{ id: 'anjo-recolhe-asas' }] },
    { type: 'say', who: GUIDE_NAME, text: 'Não. Aqui embaixo, um anjo chama atenção demais.' },
    { type: 'say', who: GUIDE_NAME, text: 'Na frente das pessoas, me chame de Vaelthar. Sou só um viajante.' },
    { type: 'do', id: 'sino-ouvido' },
    { type: 'say', who: 'heroi', text: 'Um sino. Tem uma igreja por perto?' },
    { type: 'say', who: GUIDE_NAME, text: 'Não. Aqui, sino de manhã quer dizer dia de cobrança.' }
  ];
}

export const MISSION_PROLOGUE = {
  kicker: 'PRÓLOGO · O CHÃO DESCONHECIDO',
  title: 'O sino do dízimo',
  objective: 'Siga o som do sino até a estrada.'
};

/** Troca {nome} pelo nome do jogador e "heroi" pelo nome como orador. */
export function personalize(step, name) {
  const n = String(name || 'Viajante');
  if (step.type !== 'say') return step;
  return { ...step, who: step.who === 'heroi' ? n : step.who, text: step.text.replace(/\{nome\}/g, n) };
}

export const MISSION_ACT1 = {
  kicker: 'MISSÃO PRINCIPAL',
  title: 'O Nome Empenhado',
  objective: 'Leve a notícia de Edrik a Eldória e descubra quem cobra a marca da sua mão.'
};
