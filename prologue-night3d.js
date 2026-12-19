/**
 * Mod 412 — Prólogo jogável (BIBLIA.md, seção 5): Eldória à noite. Os Cobradores levam a Lira como garantia da dívida
 * do pão. O herói luta de verdade contra os três Cobradores da rua; o chefe espera com a Lira na saída da vila.
 * Quando o último cai, o herói corre atrás dela e leva o golpe final pelas costas. Tudo escurece e o céu começa.
 * A luta não mata antes da hora (vida mínima 1) e tem tempo-limite: o herói não pode vencer esta noite.
 *
 * Mod 446 — antes da luta, a última noite em casa: o jogador anda até a porta, janta com a Lira e pede para ela guardar a
 * metade maior do pão ("Eu já volto"). É a metade que volta na carta do Ato IV e no reencontro do Ato VII.
 */
export const HOME_NIGHT = Object.freeze({
  hour: 20.4,
  start: { x: -11, z: -44 },
  /** Banco ao lado da porta da casa (medida no modelo: porta em −11,4/−32,1, virada para a rua). */
  bench: { x: -9.75, z: -30.6, yaw: 2.084, seat: .44 },

  reach: 3.1,
  callAt: 11
});
export const HOME_CALL = 'Até que enfim! Vem, senta aqui. O pão ainda tá morno.';

const S = (who, text) => ({ type: 'say', who, text, ...(who === 'Lira' ? { actor: 'lira' } : {}) });
/** O jantar no banco da porta. Dois irmãos, um pão e uma conversa comum; a última coisa que ele diz é que já volta. */
export function breadScene() {
  return [
    { type: 'shot', id: 'banco', dur: 2.6, args: {}, with: [{ id: 'pao-inteiro' }] },
    S('Lira', 'Você demorou. Achei que tinha dormido no mato de novo.'),
    S('heroi', 'Fui ver as armadilhas lá no lago. Não caiu nada.'),
    S('Lira', 'Nada, nada? Nem um coelho bem magrinho?'),
    S('heroi', 'Nem rastro. O que o Bento te deu?'),
    S('Lira', 'Só tinha um pão. Ele falou que amanhã tenta guardar dois.'),
    S('heroi', 'Então come você. Eu comi no caminho.'),
    S('Lira', 'Comeu nada. Você sempre fala isso.'),
    { type: 'shot', id: 'partir-pao', dur: 2.2, args: {}, with: [{ id: 'partir-pao' }] },
    S('heroi', 'Esse é o pedaço maior.'),
    S('Lira', 'Eu sei. Você é mais comprido.'),
    S('Lira', 'Quando eu plantar o meu pomar, ninguém mais vai precisar dividir. Vai ter ameixa até enjoar.'),
    S('heroi', 'E quem vai espantar os passarinhos?'),
    S('Lira', 'Você, ué. Vai ficar lá no meio, de braço aberto, com esse capuz. Já tá pronto.'),
    { type: 'shot', id: 'batida', dur: 1.8, args: {}, with: [{ id: 'bater-no-portao' }] },
    S('Lira', 'É gente do Bispo? A gente não pagou esse mês, né?'),
    S('heroi', 'Nem esse, nem o outro. Entra e fica quieta. Eu converso com eles.'),
    S('Lira', 'E o seu pão?'),
    S('heroi', 'Guarda pra mim. Eu já volto.'),
    { type: 'shot', id: 'olhar-da-lira', dur: 1.6, args: {}, with: [{ id: 'escurecer-rua' }] }
  ];
}
/** Objetivo na tela enquanto a noite corre (a seta aponta para a Lira). */
export function nightObjective(phase) {
  return phase === 'home' ? { title: 'PRÓLOGO · A ÚLTIMA NOITE EM CASA', objective: 'A Lira está esperando na porta de casa. Vá jantar com ela.' }
    : phase === 'bread' ? { title: 'PRÓLOGO · A ÚLTIMA NOITE EM CASA', objective: 'Jante com a Lira.' }
      : { title: 'PRÓLOGO · A NOITE DA COBRANÇA', objective: 'Derrube os Cobradores antes que levem a Lira.' };
}
export const NIGHT_FIGHT = Object.freeze({
  hour: 23.2,
  hero: { x: -9.6, z: -40.2, yaw: Math.PI * .92 },
  lira: { x: -6.8, z: -31.4 },
  chief: { x: -6.1, z: -30.6 },
  exit: [[-6.8, -31.4], [-4.2, -30.4], [-1.6, -29.4]],
  foes: [[-9.2, -35.6], [-11.2, -37.4], [-7.4, -37.2]],
  limit: 95,
  minHp: 1
});

export const NIGHT_INTRO = Object.freeze([
  { who: 'Cobrador', text: 'Boa noite. É a casa do pão atrasado? Quatro meses, tá anotado aqui.' },
  { who: 'heroi', text: 'Eu vendo lenha no fim da semana e pago uma parte. Me dá até lá.' },
  { who: 'Cobrador', text: 'Você falou isso mês passado. Hoje eu só saio com o dinheiro ou com uma garantia.' },
  { who: 'Lira', text: 'Me solta! Irmão, eles entraram pelos fundos!' },
  { who: 'heroi', text: 'Ela não! Me leva no lugar dela!' },
  { who: 'Cobrador', text: 'Não sou eu que escolho, rapaz. Sai da frente e deixa a gente trabalhar.' }
]);

export const NIGHT_LAST = Object.freeze([
  { who: 'Lira', text: 'Irmão! Atrás! Atrás de você!' },
  { who: 'heroi', text: 'Corre, Lira! Corre!' }
]);

/** Linhas que o Cobrador grita conforme a luta avança (0 = começo; n = Cobradores no chão). */
export function nightBark(down) {
  return ['Segura ele! Sem matar, que morto não paga!', 'Ele ainda tá de pé? Me ajuda aqui!', 'Fica no chão, rapaz! Pelo amor de Deus, fica no chão!'][down] || '';
}

/** Posição do grupo (chefe + Lira) arrastando a menina até a saída; t em segundos, devagar e com pausas. */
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
