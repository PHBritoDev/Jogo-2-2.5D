/**
 * MOD 207 — Marco 5: Ato IV. Dados e transições puras; as cenas são passos do diretor (cutscenes3d.js).
 * Mod 417 — falas reescritas pela BIBLIA.md v2 (Ato IV · A Carta): VÉRAXION guarda as cartas nunca entregues "para ninguém
 * se magoar" e a torre é feita delas; Mira trai o herói pela carta do irmão; a carta da Lira que nunca chegou. A torre saiu
 * de perto de Eldória e fica no fim da Estrada das Cartas (estrada-cartas3d.js), ~1,7 km ao sul de Invernália.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  21 a estrada: 0 os salteadores no Posto da Muda · 1 Mira no Mirante do Correio · 2 a porta da torre
 *  22 a torre: sub = piso (1 a 7); o 5º é a sala de descanso
 *  23 VÉRAXION (dentro do portal do 7º piso)
 *  24 a torre cai; Mira conta o que fez
 * Depois vem o Ato V (passo 25, act5-flow.js).
 */
export const ACT4N = {
  road: 21, tower: 22, boss: 23, after: 24, next: 25,
  bandits: 3, banditHp: 140, enemy4Hp: 190, minibossHp: 560, leaderHp: 640, bossHp: 760, reward: 100, xp: 400, scrollBonus: .2
};
/** Os sete pisos: quantos Enemy4, se há mini-chefe/líder e se é a sala de descanso. */
export const FLOORS = [
  null,
  { foes: 1 }, { foes: 2 }, { foes: 3 }, { foes: 4 }, { rest: true }, { miniboss: true }, { leader: true, foes: 2 }
];
export const SPEAKERS4 = { hero: 'heroi', rival: 'Mira', bandit: 'Salteador de Malas', demon: 'Demônio', miniboss: 'Guardião do 6º Piso', leader: 'Líder dos Guardiões', boss: 'VÉRAXION', greed: 'Ganância (lembrança)' };
const S = SPEAKERS4;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const ask = id => ({ type: 'ask', id });
const wait = dur => ({ type: 'wait', dur });

export function act4Presentation(step, sub = 0) {
  const pages = {
    21: [['ATO IV · A ESTRADA DAS CARTAS', 'Desça ao sul de Invernália pela estrada do correio até o Posto da Muda'], ['ATO IV · O MIRANTE', 'Alguém espera no Mirante do Correio'], ['ATO IV · A TORRE', 'Siga a estrada até a torre e entre']][Math.max(0, Math.min(2, sub))],
    22: sub === 5 ? ['ATO IV · 5º PISO', 'Descanse na sala de descanso'] : ['ATO IV · ' + Math.max(1, Math.min(7, sub)) + 'º PISO', sub >= 7 ? 'Vença o líder e os dois guardiões' : sub === 6 ? 'Vença o guardião do 6º piso' : 'Vença os guardiões do piso e suba'],
    23: ['ATO IV · VÉRAXION', 'Enfrente o Quarto Bispo'],
    24: ['ATO IV · A TORRE CAIU', 'Mira está esperando']
  };
  const pair = pages[step];
  return pair ? { title: pair[0], objective: pair[1] } : null;
}
export function isAct4Step(step) { return step >= ACT4N.road && step <= ACT4N.after; }
/** Inimigos de um piso: lista de {kind, scale} (o motor luta um por vez). */
export function floorFoes(n) {
  const f = FLOORS[n];
  if (!f || f.rest) return [];
  if (f.miniboss) return [{ kind: 'miniboss' }];
  const list = [];
  for (let i = 0; i < (f.foes || 0); i++) list.push({ kind: 'enemy4' });
  if (f.leader) list.push({ kind: 'leader' });
  return list;
}
export function nextFloor(n) { return n >= 7 ? 7 : n + 1; }
export function scrollMultiplier(owned) { return owned ? 1 + ACT4N.scrollBonus : 1; }
export function afterVeraxion(progress) {
  const p = progress || {}, first = !p.claimed;
  return { coinsGained: first ? ACT4N.reward : 0, xpGained: first ? ACT4N.xp : 0, bishopsDefeated: Math.max(4, Math.floor(Number(p.bishopsDefeated) || 0)) };
}

/* ---------- Falas (Mod 417: BIBLIA.md v2, Ato IV · A Carta) ---------- */
export function banditScene4() {
  return [say(S.bandit, 'Carta não vale nada. O que vale é o que vem dentro. Pode ir embora, morto.'), say(S.hero, 'Larga a mala.')];
}
export function rivalReturnScene() {
  return [
    shot('reencontro', 2.2, { cam: 'look', on: 'rival', off: [1.6, 1.7, 3.2], at: [0, 1.3, 0] }),
    say(S.rival, 'Demorou. Achei que o gelo tinha ficado com você também.', { actor: 'rival' }),
    say(S.hero, 'O que você tá lendo?'),
    say(S.rival, 'Nada que seja seu.', { actor: 'rival' }),
    say(S.hero, 'Escondeu rápido demais.'),
    say(S.rival, 'Hábito de ladra.', { actor: 'rival' }),
    say(S.hero, 'Você saiu da escada sem falar com ninguém. Agora aparece aqui.'),
    say(S.rival, 'Eu vou aonde tem página roubada. E a torre lá embaixo é feita disso. Vem, a vista é melhor da beirada.', { actor: 'rival' })
  ];
}
export function towerViewScene() {
  return [
    shot('torre', 5.5, { cam: 'crane', anchor: 'tower', from: [-18, 6, 46], to: [-10, 26, 34], lookFrom: [0, 10, 0], lookTo: [0, 50, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO IV', title: 'A Torre de VÉRAXION' }), act('som-descoberta')] }),
    say(S.hero, 'A torre… é de papel?'),
    say(S.rival, 'De carta. Cada pedra é um envelope que alguém esperou e não recebeu.', { actor: 'rival' }),
    say(S.rival, 'VÉRAXION guarda toda carta que ia machucar alguém. Depois guardou todas. Ninguém chora há trinta anos.', { actor: 'rival' }),
    say(S.hero, 'E você quer uma.'),
    say(S.rival, 'A do meu irmão. A última coisa que ele escreveu antes do gelo.', { actor: 'rival' }),
    say(S.rival, 'Toma. Raspei de um contrato da Ganância. Vai precisar lá dentro.', { actor: 'rival' }),
    ask('pergaminho'),
    say(S.rival, 'Se achar a carta dele… traz pra mim. Por favor.', { actor: 'rival' }),
    act('misteriosa-parte4')
  ];
}
export function floorIntroScene(n) {
  const L = {
    1: [say(S.demon, 'Ninguém sobe. Ninguém lê.'), say(S.hero, 'Ele repete como quem decorou.')],
    2: [say(S.demon, 'Devolve… a mala…'), say(S.hero, 'Que mala?')],
    3: [say(S.demon, 'Quantos dias… eu contei…')],
    4: [say(S.demon, 'Fica. Aqui ninguém se machuca.'), say(S.hero, 'É isso que ele chama de cuidado.')],
    5: [say(S.hero, 'Cama feita, água morna. Ele cuida de quem prende.')],
    6: [say(S.miniboss, 'Eu guardava a muda. Ele me prometeu que eu ia ler a minha carta. Faz trinta anos que eu espero.')],
    7: [say(S.leader, 'Daqui pra cima só tem o que ninguém pode saber. Volta. Ainda dá tempo de não saber.'),
      say(S.hero, 'Então é pra lá que eu vou.')]
  };
  return (L[n] || []).slice();
}
export function floorClearScene(n) {
  const L = {
    1: [act('escada'), say(S.hero, 'O ar pesa. Como se o papel puxasse pra baixo.')],
    2: [say(S.demon, 'Eu só vim… buscar uma carta…'), say(S.hero, 'O quê?'), act('escada')],
    3: [say(S.hero, 'Os riscos param no meio da parede. Alguém desistiu de contar.'), act('escada')],
    4: [say(S.hero, 'Preciso parar. Minhas pernas não obedecem mais.'), act('escada')],
    6: [say(S.miniboss, 'Salve-nos…'), say(S.hero, 'O quê?'), act('queimar4'), wait(1.8),
      say(S.hero, 'Ele pediu ajuda e queimou. Esses demônios… eram gente que veio buscar carta.'), act('escada')]
  };
  return (L[n] || []).slice();
}
export function restScene() {
  return [act('descansar'), wait(2.2), act('piscar4'), wait(1.4), say(S.hero, 'Sonhei com o sino de Eldória. A Lira contava as badaladas.'), act('escada')];
}
export function leaderDefeatScene() {
  return [
    say(S.leader, 'Eu também vim buscar uma carta. Esqueci de quem era.'),
    act('queimar4'), wait(1.4),
    say(S.hero, 'Eram gente.'),
    say(S.boss, 'Gente que veio buscar a verdade. Eu guardei eles junto com as cartas. Aqui ninguém sofre com o que leu.', { actor: 'sky' }),
    say(S.hero, 'Você prendeu a dor junto com eles.'),
    say(S.boss, 'Prendi o choro. A dor não sai de lugar nenhum, menino.', { actor: 'sky' }),
    say(S.boss, 'Entra no portal. Tem uma carta aqui com o seu nome.', { actor: 'sky' }),
    shot('portal-torre', 2.6, { cam: 'look', on: 'portal', off: [3, 2.4, 6], at: [0, 2.2, 0] }, { with: [act('portal-torre')] }),
    say(S.hero, 'Então eu vou buscar.')
  ];
}
export function veraxionIntroScene() {
  return [say(S.boss, 'Eu li todas as cartas desta torre. Inclusive as que falam de você.')];
}
export function veraxionDefeatScene() {
  return [
    say(S.boss, 'Pronto. Agora você vai ler tudo. Vai chorar tudo.'),
    say(S.hero, 'Por que guardar as cartas dos outros?'),
    say(S.boss, 'Eu era o carteiro-mor do sul. Na peste, cada mala trazia mais morte. Eu comecei a guardar as tristes.'),
    say(S.boss, 'As mães paravam de chorar. Então eu guardei as outras também. Quem não recebe nada, não perde nada.'),
    shot('lembranca', 2.2, { cam: 'look', on: 'enemy', off: [0, 2.6, 5], at: [0, 2, 0] }, { with: [act('lembranca')] }),
    say(S.greed, 'Quer que ninguém mais chore? Me dá o que você guarda. E você guarda pra sempre.'),
    say(S.boss, 'Eu aceitei. Era só cuidado.'),
    act('fim-lembranca'),
    say(S.boss, 'No alto da torre tem uma carta que não veio de gente. Veio do céu, para o seu anjo.'),
    say(S.boss, 'Diz só: "traga-o de volta". Ele não te salvou, menino. Ele te buscou.'),
    say(S.hero, 'Buscou pra quê?'),
    say(S.boss, 'Não sei. Foi a única que eu não tive coragem de abrir.'),
    say(S.boss, 'Solta elas… deixa as cartas chegarem.'),
    act('dimensao-desaba4'), act('correr-mao'), wait(2.4)
  ];
}
export function towerFallScene() {
  return [
    shot('torre-cai', 5.5, { cam: 'crane', anchor: 'tower', from: [-30, 10, 60], to: [-26, 14, 56], lookFrom: [0, 30, 0], lookTo: [0, 6, 0] }, { with: [act('torre-cai')] }),
    say(S.hero, 'As cartas… o vento está levando todas embora. Pra casa.'),
    say(S.hero, 'O lacre de ouro da carta da Lira… abriu sozinho.'),
    say(S.hero, '"Irmão. Disseram que você morreu. Eu não acreditei. Guardei a metade maior do pão. Lira."'),
    say(S.hero, 'Ela me escreveu. E ele guardou.')
  ];
}
export function rivalRevealScene() {
  return [
    act('misteriosa-volta'),
    say(S.rival, 'Achei a dele. Estava no meio das que caíram.', { actor: 'rival' }),
    say(S.hero, 'Você sabia o que tinha nos sete pisos.'),
    say(S.rival, 'Eu contei pra VÉRAXION que você vinha. Em troca, ele me deu a carta do meu irmão.', { actor: 'rival' }),
    say(S.rival, 'Ele disse que só ia te ler. Não disse que ia te matar.', { actor: 'rival' }),
    say(S.hero, 'E valeu a pena?'),
    say(S.rival, '"Mira, não espera o degelo pra viver." Foi o que ele escreveu. Valeu.', { actor: 'rival' }),
    say(S.hero, 'O anjo recebeu uma ordem do céu. "Traga-o de volta." Você sabia disso também?'),
    say(S.rival, 'Não. Mas agora você sabe que alguém mente pra você. Bem-vindo.', { actor: 'rival' }),
    say(S.rival, 'Antes da Ganância tem o Coliseu. Lá eles prometem devolver o que você perdeu. Não aceita.', { actor: 'rival' }),
    act('escuro4'), wait(1.2), act('ato-5'), wait(3.4), act('fecha-cartao')
  ];
}
