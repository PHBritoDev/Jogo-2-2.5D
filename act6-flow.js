/**
 * MOD 209 — Marco 7: as etapas do Ato VI (dados e transições puras; as cenas são passos do diretor, cutscenes3d.js).
 * MOD 420 — falas e sentido reescritos pela BIBLIA.md (Ato VI · A Raiz). Do roteiro antigo ficam só a mecânica (estátua,
 * revanche, três formas) e os nomes dos Bispos. A "Pessoa Misteriosa", a "Sandra", a Inveja roubando a alma e o portal dos
 * anjos para o próximo mundo saíram: a Mira se sacrifica para abrir a Raiz, o herói lembra como morreu (e que a Lira viu) e
 * o ouro da Ganância entra na marca dele, o primeiro pecado absorvido.
 *
 * Pesquisa usada:
 *  - Midas (Ovídio, Metamorfoses XI): o rei pede que tudo vire ouro, quase morre de fome e só se livra lavando as mãos na
 *    nascente do Pactolo; o ouro passou para a areia do rio. Daí a Raiz: a nascente do Rio Vendido, guardada pela Ganância,
 *    e a água que volta a descer quando ela cai.
 *  - O pacto de cada Bispo (Atos I–IV): VHAZRAEL comprou as colheitas, VORGAZHEK não deixou a esposa morrer, ZAR'KHAEL
 *    congelou a noite mais feliz, VÉRAXION guardou as cartas ("Eu aceitei. Era só cuidado."). Os quatro encaixes da esfera
 *    são esses pactos. Na revanche eles não perdem o pacto: soltam.
 *
 * Etapas (questStep) e sub-etapas (salvas em act1Sub):
 *  27 o deserto: 0 a travessia com a Mira · 1 o Guardador (os pactos) · 2 a página que falta · 3 a boca que a Mira abriu
 *  28 os que não soltaram: sub = quantos Bispos já soltaram o pacto (0 a 4), na dimensão de cada um
 *  29 a Raiz: 0 a esfera de novo e as três formas da Ganância · 1 o que fica (Aethraziel)
 *  30 Galáxia 1 libertada (o planeta da Inveja é desbloqueado)
 */
export const ACT6N = { desert: 27, rematch: 28, greed: 29, done: 30, reward: 250, xp: 800 };
export const REMATCH = [
  { key: 'bishop1', name: 'VHAZRAEL', hp: 340 },
  { key: 'bishop2', name: 'VORGAZHEK', hp: 380 },
  { key: 'bishop3', name: "ZAR'KHAEL", hp: 420 },
  { key: 'bishop4', name: 'VÉRAXION', hp: 460 }
];
export const GREED_FORMS = [
  { rig: 'greed1', profile: 'greed1', name: 'GANÂNCIA · PRIMEIRA FORMA', hp: 540 },
  { rig: 'greed2', profile: 'greed2', name: 'GANÂNCIA · SEGUNDA FORMA', hp: 640 },
  { rig: 'greed3', profile: 'greed3', name: 'GANÂNCIA · FORMA FINAL', hp: 900 }
];
export function act6Presentation(step, sub = 0) {
  if (step === 27) return [{ title: 'ATO VI · A RAIZ', objective: 'Desça o Rio Vendido com a Mira até o deserto' }, { title: 'ATO VI · O GUARDADOR', objective: 'Coloque os quatro pactos na esfera da estátua' },
    { title: 'ATO VI · A PÁGINA QUE FALTA', objective: 'Volte à estátua' }, { title: 'ATO VI · A BOCA DA RAIZ', objective: 'Entre na boca que a Mira abriu' }][Math.max(0, Math.min(3, sub))];
  if (step === 28) return { title: 'ATO VI · OS QUE NÃO SOLTARAM (' + Math.min(4, sub) + '/4)', objective: sub >= 4 ? 'Volte à estátua com os quatro pactos' : 'Faça os quatro Bispos soltarem o pacto' };
  if (step === 29) return sub >= 1 ? { title: 'ATO VI · O QUE FICA', objective: 'Siga o Aethraziel' } : { title: 'ATO VI · A GANÂNCIA', objective: 'Coloque os pactos na esfera e desça à Raiz' };
  return null;
}
export function isAct6Step(step) { return step >= ACT6N.desert && step <= ACT6N.greed; }
/** Próximo Bispo da revanche (ou null quando os quatro caíram). */
export function nextRematch(defeated) { return defeated >= 0 && defeated < REMATCH.length ? REMATCH[defeated] : null; }
export function greedReward(claimed) { return claimed ? { coins: 0, xp: 0 } : { coins: ACT6N.reward, xp: ACT6N.xp }; }

export const SPEAKERS6 = { hero: 'heroi', guide: 'Aethraziel', rival: 'Mira', voice: 'A Voz', greed: 'Ganância', greedSky: 'Ganância (voz)',
  b1: 'VHAZRAEL', b2: 'VORGAZHEK', b3: "ZAR'KHAEL", b4: 'VÉRAXION' };
const S = SPEAKERS6;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });

/* ---------- Falas (Mod 420, BIBLIA.md · Ato VI · A Raiz) ---------- */
const M = (text, extra) => say(S.rival, text, Object.assign({ actor: 'rival' }, extra || {}));
const G = text => say(S.guide, text, { actor: 'guide' });
export function desertArrivalScene() {
  return [
    shot('deserto', 6, { cam: 'crane', anchor: 'statue', from: [-26, 5, -18], to: [-14, 13, -26], lookFrom: [0, 14, 0], lookTo: [0, 22, 0] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO VI', title: 'A Raiz' }), act('som-descoberta')] }),
    M('Ali. O Guardador.'),
    M('Tudo que se vendeu neste mundo tem uma página. As páginas descem pra raiz, embaixo dele. Onde o rio nascia.'),
    say(S.hero, 'A esfera tem quatro encaixes.'),
    M('Quatro pactos. Os dos teus Bispos. Você carrega os quatro desde que eles caíram.'),
    say(S.hero, 'E a minha página?'),
    M('Tá comigo. E vai continuar.')
  ];
}
/** Os pactos voltam ao dono, a Ganância cobra a página que falta e a Mira paga no lugar do herói (a perda do ato). */
export function statueScene() {
  return [
    shot('fragmentos', 3.2, { cam: 'crane', anchor: 'statue', from: [-10, 6, -30], to: [-6, 12, -27], lookFrom: [0, 12, -4], lookTo: [0, 20, -6] }, { with: [act('fragmentos')] }),
    act('caos'), wait(1.2),
    shot('caos', 4.5, { cam: 'crane', anchor: 'statue', from: [-26, 8, -48], to: [-20, 18, -40], lookFrom: [0, 16, 0], lookTo: [0, 10, -8] }, { with: [act('caos-forte')] }),
    shot('ganancia-surge', 2.8, { cam: 'look', on: 'greed', off: [5, 4, 13], at: [0, 3.4, 0] }, { with: [act('ganancia-aparece')] }),
    say(S.greed, 'Quatro pactos. Falta uma página.'),
    say(S.greed, 'Alguém tirou do meu livro o nome de um morto. Quem tirou, devolve. Ou paga no lugar.'),
    M('Fui eu.'),
    say(S.hero, 'Mira, não.'),
    M('Sem página, ninguém te cobra. Comigo é diferente. Eu sou ladra: eu sei pagar.'),
    M('Abre a raiz pra ele. Eu fico.'),
    shot('puxar', 2.2, { cam: 'crane', anchor: 'statue', from: [-26, 9, -46], to: [-21, 10, -42], lookFrom: [0, 5, -14], lookTo: [0, 6, -11] }, { with: [act('puxar-misteriosa')] }),
    act('ganancia-some'), wait(1.2), act('calma')
  ];
}
export function closedPortalScene() {
  return [
    act('aviso-fragmentos'), wait(2.8),
    say(S.hero, 'Mira…'),
    say(S.greedSky, 'Ela pagou a entrada dela. A tua, não.', { actor: 'sky' }),
    say(S.greedSky, 'Os quatro pactos voltaram pra mim. E quem tem pacto comigo não descansa.', { actor: 'sky' }),
    say(S.hero, 'Eles já caíram.'),
    say(S.greedSky, 'Caíram. Não soltaram.', { actor: 'sky' }),
    act('encontre-portal')
  ];
}
export function mysteryPortalScene() {
  return [say(S.hero, 'A areia ainda tem o vermelho da capa dela. Foi ela que abriu isso.')];
}
/* Na revanche, cada Bispo está de pé de novo dentro do que ele não soltou. Ele não perde o pacto: ele solta. */
const RM = {
  bishop1: { intro: [say(S.b1, 'Ela me devolveu os celeiros. Cheios. Aqui dentro ninguém passa fome.'), say(S.hero, 'Aqui dentro ninguém come.')],
    outro: [say(S.b1, 'Tá leve… a mão tá leve.'), say(S.b1, 'Leva o pacto. Abre os celeiros. Dessa vez de verdade.')] },
  bishop2: { intro: [say(S.b2, 'Ela me devolveu a minha mulher. Acordada. Não vou deixar ninguém levar ela de novo.'), say(S.hero, 'Ela tá de cinza, VORGAZHEK. Olha pra ela.')],
    outro: [say(S.b2, 'Ela queria descansar. Eu sabia.'), say(S.b2, 'Leva. Eu deixo ela ir.')] },
  bishop3: { intro: [say(S.b3, 'A festa começou de novo. Ninguém vai embora antes do amanhecer. Nem você.')],
    outro: [say(S.b3, 'Amanheceu.'), say(S.b3, 'Deixa amanhecer. O pacto é teu.')] },
  bishop4: { intro: [say(S.b4, 'Ela me deu a torre de volta. Nenhuma carta sai. Nenhuma notícia ruim chega.'), say(S.hero, 'A da Lira chegou.')],
    outro: [say(S.b4, 'Então entrega o resto.'), say(S.b4, 'Leva o meu pacto, menino. E não deixa ela te chamar pelo nome.')] }
};
export function rematchIntroScene(key) { return RM[key].intro.slice(); }
export function rematchOutroScene(key) { return RM[key].outro.concat([act('fragmento-cai')]); }
export function returnStatueScene() {
  return [shot('fragmentos', 3.0, { cam: 'crane', anchor: 'statue', from: [-10, 6, -30], to: [-6, 12, -27], lookFrom: [0, 12, -4], lookTo: [0, 20, -6] }, { with: [act('fragmentos')] }), act('caos'), wait(1.6), act('puxar-heroi'), wait(1.8)];
}
export function greedIntroScene() {
  return [say(S.hero, 'Cadê a Mira?'), say(S.greed, 'Guardada. Como tudo. Ninguém mais leva ela de ninguém.')];
}
export function greedPhase2Scene() {
  return [
    act('transformar', { rig: 'greed2' }), wait(1.6),
    say(S.greed, 'Eu era o cuidado. Vocês me pediram pra guardar. Eu só não soltei.'),
    say(S.greed, 'Me deixa guardar a Lira. Ninguém leva ela de novo. Nunca mais.')
  ];
}
/** A memória do ato: a Ganância mostra o que guardou dele, a noite da cobrança. Depois o anjo chega (sem a Mira). */
export function greedPhase3Scene() {
  return [
    act('transformar', { rig: 'greed3' }), wait(1.8),
    say(S.greed, 'Quer ver o que eu guardei de você?'),
    act('memoria'), wait(1.4),
    say(S.hero, 'A Rua da Entrada. Três Cobradores. O golpe veio pelas costas.'),
    say(S.hero, '"Atrás de você." Ela gritou antes. Ela viu.'),
    say(S.hero, 'A Lira me viu morrer.'),
    say(S.greed, 'Viu. E vai ver de novo, se você não me deixar guardar ela.'),
    say(S.hero, 'Foi assim que vocês todos começaram.'),
    act('aliados-chegam'), wait(1.4),
    G('Ele não está sozinho.')
  ];
}
export function greedFallScene() {
  return [
    act('ultimate-heroi'), wait(1.8), act('ultimate-anjo'), wait(2.3),
    act('tudo-branco'), wait(1.6), act('ganancia-caida'), wait(1),
    say(S.greed, 'Se eu soltar… o que fica?'),
    say(S.hero, 'O resto. O que vocês nunca deixaram andar.'),
    act('absorver'), wait(2.4),
    say(S.hero, 'A marca… o ouro dela entrou na minha mão.'),
    say(S.voice, 'Um de sete.', { actor: 'sky' }),
    act('anjo-ouve'), wait(1.2)
  ];
}
export function epilogueScene() {
  return [
    say(S.hero, 'A Mira.'),
    G('Ela não volta.'),
    say(S.hero, 'Ela tirou a minha página do livro. E pagou no meu lugar.'),
    act('agua-volta'), wait(1.6),
    say(S.hero, 'Tá ouvindo? Água.'),
    G('O rio. Voltou a descer.'),
    say(S.hero, 'E a Lira?'),
    G('O livro caiu com ela. Garantia sem livro não vale nada. Ela voltou pra casa.'),
    say(S.hero, 'Eldória.'),
    say(S.hero, 'Lá atrás, você ouviu alguma coisa? Quando ela caiu.'),
    G('Vento.'),
    say(S.hero, 'Você olhou pra minha mão.'),
    G('Segura firme. Eu te levo pra casa.'),
    shot('portal-anjos', 5, { cam: 'crane', anchor: 'angels', from: [56, 7, 8], to: [48, 10, 7], lookFrom: [0, 12, 0], lookTo: [0, 16, 0] }, { with: [act('portal-anjos')] }),
    act('entrar-portal'), wait(3.2), act('escuro6'), wait(1.2)
  ];
}
