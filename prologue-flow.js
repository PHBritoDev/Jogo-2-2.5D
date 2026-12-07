/**
 * MOD 203 — Marco 1: prólogo no céu, despertar e chamado do Ato I.
 * Texto revisado a partir do roteiro original do autor (comparação em docs/roteiro/M1-PROLOGO.md).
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
    { type: 'say', who: SPEAKERS.god, text: 'Levanta, meu filho. Sete mundos estão caindo. Em cada um reina um Pecado Capital.' },
    { type: 'say', who: SPEAKERS.god, text: 'Não vais como conquistador. Vais como luz. Salva-os antes que não reste ninguém para salvar.' },
    { type: 'shot', id: 'ceu-asas', dur: 1.6 },
    { type: 'say', who: SPEAKERS.god, text: 'Lá embaixo, a glória só chamaria os teus inimigos. Deixa aqui as tuas asas e a tua aura.' },
    { type: 'shot', id: 'ceu-retirada', dur: 4.2, with: [{ id: 'retirar-asas' }] },
    { type: 'say', who: SPEAKERS.god, text: 'No quarto mundo, elas voltam para ti. Se ainda lembrares por que as recebeste.' },
    { type: 'say', who: 'heroi', text: 'Eis-me aqui. Envia-me.' },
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
    { type: 'say', who: GUIDE_NAME, text: 'Consegue ficar em pé?' },
    { type: 'shot', id: 'levantar', dur: 2.6, with: [{ id: 'levantar' }] },
    { type: 'say', who: 'heroi', text: 'Onde… eu estou? Quem é você?' },
    { type: 'say', who: GUIDE_NAME, text: 'Aethraziel. Fui enviado para acompanhar você.' },
    { type: 'say', who: 'heroi', text: 'Acompanhar para onde?' },
    { type: 'say', who: GUIDE_NAME, text: 'Para o primeiro mundo. Antes… como devo chamar você aqui embaixo?' },
    { type: 'ask', id: 'nome' },
    { type: 'say', who: GUIDE_NAME, text: '{nome}. Combina com você. Vamos, parado aqui você é alvo.' },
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
    { type: 'say', who: 'heroi', text: 'O que aconteceu com suas asas?' },
    { type: 'shot', id: 'asas-recolher', dur: 2.6, args: { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 5.6 }, with: [{ id: 'anjo-recolhe-asas' }] },
    { type: 'say', who: GUIDE_NAME, text: 'Continuam aqui. Só não precisam ser vistas.' },
    { type: 'say', who: GUIDE_NAME, text: 'Na frente das pessoas, sou Vaelthar. Um viajante, como você.' },
    { type: 'do', id: 'carroca-ouvida' },
    { type: 'say', who: GUIDE_NAME, text: 'Ouviu? Rodas. Alguém vem pela estrada.' }
  ];
}

export const MISSION_PROLOGUE = {
  kicker: 'PRÓLOGO · O CHÃO DESCONHECIDO',
  title: 'Passageiros da estrada',
  objective: 'Siga com Aethraziel até a estrada de terra.'
};

/** Troca {nome} pelo nome do jogador e "heroi" pelo nome como orador. */
export function personalize(step, name) {
  const n = String(name || 'Viajante');
  if (step.type !== 'say') return step;
  return { ...step, who: step.who === 'heroi' ? n : step.who, text: step.text.replace(/\{nome\}/g, n) };
}

export const MISSION_ACT1 = {
  kicker: 'MISSÃO PRINCIPAL',
  title: 'O Pecado da Ganância',
  objective: 'Encontre uma pequena vila, fale com um vendedor e descubra onde o Pecado da Ganância está.'
};
