/**
 * Prólogo jogável: Eldória à noite. Mod 498 — história nova (docs/historia/BIBLIA.md, v3).
 * O herói guardava a prisão dos sete Pecados. Eles fugiram e ele caiu junto. A Lira, uma menina da vila, achou ele ferido
 * e divide o pão. Os bandidos do Gaspar vêm buscar gente para o Bispo; o herói derruba os três, e então VHAZRAEL desce do
 * céu na frente dele e o mata com um golpe só. A Lira não é levada: ela foge para a vila.
 * A luta com os bandidos não mata antes da hora (vida mínima 1) e tem tempo-limite.
 */
export const HOME_NIGHT = Object.freeze({
  hour: 20.4,
  start: { x: -11, z: -44 },
  /** Banco ao lado da porta da casa (medida no modelo: porta em −11,4/−32,1, virada para a rua). */
  bench: { x: -9.75, z: -30.6, yaw: 2.084, seat: .44 },

  reach: 3.1,
  callAt: 11
});
export const HOME_CALL = 'Você já consegue andar! Senta aqui, eu trouxe pão.';

const S = (who, text) => ({ type: 'say', who, text, ...(who === 'Lira' ? { actor: 'lira' } : {}) });
/** O banco da porta: em menos de um minuto o jogador sabe quem ele é, o que fugiu e o que precisa fazer. */
export function breadScene() {
  return [
    { type: 'shot', id: 'banco', dur: 2.6, args: {}, with: [{ id: 'pao-inteiro' }] },
    S('Lira', 'Faz uma semana que eu te achei caído no mato. Eu sou a Lira. As suas costas ainda doem?'),
    S('heroi', 'Doem. Eu tinha asas ali.'),
    S('Lira', 'Asas? Então você caiu mesmo do céu?'),
    S('heroi', 'Caí. Eu guardava a prisão dos sete Pecados Capitais. Eles fugiram e me derrubaram.'),
    { type: 'shot', id: 'partir-pao', dur: 2.2, args: {}, with: [{ id: 'partir-pao' }] },
    S('Lira', 'Toma, metade é sua. E pra onde eles foram?'),
    S('heroi', 'Cada um tomou um mundo. A Ganância ficou com este. Eu vim matar ela.'),
    S('Lira', 'Foi ela que mudou o Bispo? Ele leva gente embora toda semana. Ninguém volta.'),
    S('heroi', 'Foi. Ela compra pessoas e transforma em demônio.'),
    { type: 'shot', id: 'batida', dur: 1.8, args: {}, with: [{ id: 'bater-no-portao' }] },
    S('Lira', 'São os bandidos do Gaspar! Eles pegam gente pro Bispo!'),
    S('heroi', 'Fica atrás de mim.'),
    { type: 'shot', id: 'olhar-da-lira', dur: 1.6, args: {}, with: [{ id: 'escurecer-rua' }] }
  ];
}
/** Objetivo na tela enquanto a noite corre (a seta aponta para a Lira). */
export function nightObjective(phase) {
  return phase === 'home' ? { title: 'PRÓLOGO · UMA SEMANA DEPOIS DA QUEDA', objective: 'Vá falar com a menina que cuidou de você.' }
    : phase === 'bread' ? { title: 'PRÓLOGO · UMA SEMANA DEPOIS DA QUEDA', objective: 'Converse com a Lira.' }
      : phase === 'end' ? { title: 'PRÓLOGO · O BISPO', objective: 'VHAZRAEL chegou.' }
        : { title: 'PRÓLOGO · O ATAQUE À VILA', objective: 'Derrube os bandidos e proteja a Lira.' };
}
export const NIGHT_FIGHT = Object.freeze({
  hour: 23.2,
  hero: { x: -9.6, z: -40.2, yaw: Math.PI * .92 },
  lira: { x: -10.6, z: -43.4 },
  chief: { x: -6.8, z: -32.6 },
  /** A morte acontece no largo aberto da praça: nada entre a câmera, o herói e o Bispo (medido com whyBlocked). */
  kill: { x: -3.5, z: -46.5, chief: { x: -5.2, z: -41.2 }, lira: { x: -5.4, z: -48.6 } },
  /** Por onde o Gaspar foge quando o Bispo chega. */
  exit: [[-5.2, -41.2], [-5.8, -37], [-5, -29.5]],
  /** Onde VHAZRAEL pousa, a esta distância do herói. */
  bishopGap: 3.4,
  foes: [[-9.2, -35.6], [-11.2, -37.4], [-7.4, -37.2]],
  limit: 95,
  minHp: 1
});

export const NIGHT_INTRO = Object.freeze([
  { who: 'Gaspar', text: 'Boa noite. O Bispo quer dez pessoas hoje. Faltam duas.' },
  { who: 'heroi', text: 'Vai embora. Daqui você não leva ninguém.' },
  { who: 'Gaspar', text: 'Já achei as duas. Peguem ele e a menina!' }
]);

/** O que o Bispo diz antes do golpe. Cenas em passos do diretor; câmera e golpe em mundo-3d-prototype.js. */
export function bishopKillScene() {
  return [
    { type: 'shot', id: 'gaspar-chama', dur: 1.6, args: { cam: 'look', on: 'gaspar', off: [1.1, 1.55, 2.3], at: [0, 1.4, 0] } },
    { type: 'say', who: 'Gaspar', actor: 'gaspar', text: 'VHAZRAEL! Ele derrubou todo mundo! Me ajuda!' },
    { type: 'shot', id: 'bispo-desce', dur: 2.8, args: { cam: 'look', on: 'hero', off: [2.6, 1.1, -3.6], at: [0, 2.1, 3.2] }, with: [{ id: 'bispo-desce' }] },
    { type: 'say', who: 'VHAZRAEL', actor: 'enemy', text: 'Então é você. O anjo que deixou os Pecados fugirem.' },
    { type: 'say', who: 'heroi', text: 'Cadê a Ganância?' },
    { type: 'say', who: 'VHAZRAEL', actor: 'enemy', text: 'Longe demais pra você. Sem asas, você morre como qualquer um.' },
    { type: 'shot', id: 'bispo-golpe', dur: 1.7, args: { cam: 'look', on: 'hero', off: [4.6, 1.5, 1.2], at: [0, 1.2, 1.4] }, with: [{ id: 'bispo-golpe' }] },
    { type: 'shot', id: 'heroi-cai', dur: 2.6, args: { cam: 'look', on: 'hero', off: [3.4, 2.1, -1.9], at: [0, .7, .5] } },
    { type: 'do', id: 'bispo-apaga' },
    { type: 'wait', dur: 1 }
  ];
}

/** Linhas que os bandidos gritam conforme a luta avança (0 = começo; n = bandidos no chão). */
export function nightBark(down) {
  return ['Pega ele vivo! O Bispo paga mais!', 'Ele derrubou um! Vai todo mundo junto!', 'Quem é esse cara?!'][down] || '';
}

/** Posição de quem anda por um caminho de pontos; t em segundos. */
export function dragAlong(path, t, speed = .35) {
  let d = Math.max(0, t) * speed;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i], [bx, bz] = path[i + 1], L = Math.hypot(bx - ax, bz - az);
    if (d <= L) { const k = d / L; return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, yaw: Math.atan2(bx - ax, bz - az), moving: true }; }
    d -= L;
  }
  const n = path.length, [ax, az] = path[n - 2], [bx, bz] = path[n - 1];
  return { x: bx, z: bz, yaw: Math.atan2(bx - ax, bz - az), moving: false };
}

/** Linhas trocam 'heroi' pelo nome escolhido (no prólogo ainda não há nome: fica "Você"). */
export function nightPages(lines, heroName) {
  return lines.map(l => ({ who: l.who === 'heroi' ? (heroName || 'Você') : l.who, text: l.text }));
}
