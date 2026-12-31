/**
 * Mod 509 — Ato VI · O DESERTO: A GANÂNCIA (BIBLIA.md v3). Dados e cenas puras; o diretor (cutscenes3d.js) toca as cenas.
 *
 * Sem selos e de volta com as asas, o herói vai atrás da Ganância. A casa dela fica embaixo da estátua, no meio do deserto,
 * e quem pisa na areia é comido pelo Verme. Ele atravessa voando com o Verme atrás (travessia6.js) e faz o bicho arrebentar a
 * porta. Ela traz os quatro Bispos de volta e puxa a Mira pelo sangue: o poder da Mira é um pedaço dela. Depois vem a luta em
 * três formas; na última o anjo e a Mira lutam junto. A Ganância morre, entra na marca (1 de 7) e a Mira morre com ela
 * (decisão do criador, 17/12/2026).
 *
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  27 o deserto: 0 o rio seco até a beira do deserto · 1 a travessia voando · 2 a porta arrebentada
 *  28 os quatro Bispos em seguida (revanche6.js): 0 a 3 quantos caíram · 4 o portão abriu
 *  (o Ato VII vem aqui: o dragão ataca Eldória, etapas 31 a 33 em act7-flow.js)
 *  34 a Ganância, a última luta (Mod 556): 0 o portão e as três formas · 1 a volta para Eldória · 2 o dia seguinte (act7-flow.js)
 */
export const ACT6N = { desert: 27, rematch: 28, greed: 34, done: 30, reward: 25000, revanche: 5000, xp: 800 };
/** Mod 562: quatro seguidos com 25% de vida entre um e outro só cabem se cada um for mais curto que a luta original. Cada um levava de 40 a 134 s. */
export const REMATCH = [
  { key: 'bishop1', name: 'VHAZRAEL', hp: 560 },
  { key: 'bishop2', name: 'VORGAZHEK', hp: 380 },
  { key: 'bishop3', name: "ZAR'KHAEL", hp: 420 },
  { key: 'bishop4', name: 'VÉRAXION', hp: 460 }
];
export const GREED_FORMS = [
  { rig: 'greed1', profile: 'greed1', name: 'GANÂNCIA · PRIMEIRA FORMA', hp: 1500 },
  { rig: 'greed2', profile: 'greed2', name: 'GANÂNCIA · SEGUNDA FORMA', hp: 1720 },
  { rig: 'greed3', profile: 'greed3', name: 'GANÂNCIA · FORMA FINAL', hp: 1880 }
];
export function act6Presentation(step, sub = 0) {
  if (step === 27) return [{ title: 'ATO VI · O RIO SECO', objective: 'A Ganância fugiu para o deserto. Siga o rio seco, a Mira está mais à frente' }, { title: 'ATO VI · A TRAVESSIA', objective: 'Voe até a estátua. Não deixe a areia encher as suas asas' },
    { title: 'ATO VI · A PORTA QUEBRADA', objective: 'A Ganância levou a Mira. Entre pela porta que o Verme quebrou' }][Math.max(0, Math.min(2, sub))];
  if (step === 28) return { title: 'ATO VI · OS QUATRO DE VOLTA (' + Math.min(4, sub) + '/4)', objective: sub >= 4 ? 'Veja o que está subindo da areia, na frente da estátua' : 'Vença os quatro Bispos em seguida. Se cair, recomeça do primeiro' };
  if (step === 34 && sub < 2) return sub === 1 ? { title: 'ATO VII · 1 DE 7', objective: 'Volte para Eldória com o Aethraziel' } : { title: 'ATO VII · A GANÂNCIA', objective: 'É a última luta. Entre pelo portão, na frente da estátua' };
  return null;
}
export function isAct6Step(step) { return step === ACT6N.desert || step === ACT6N.rematch || step === ACT6N.greed; }
/** Próximo Bispo que voltou (ou null quando os quatro caíram). */
export function nextRematch(defeated) { return defeated >= 0 && defeated < REMATCH.length ? REMATCH[defeated] : null; }
export function greedReward(claimed) { return claimed ? { coins: 0, xp: 0 } : { coins: ACT6N.reward, xp: ACT6N.xp }; }

export const SPEAKERS6 = { hero: 'heroi', guide: 'Aethraziel', rival: 'Mira', greed: 'Ganância', greedSky: 'Ganância (voz)',
  b1: 'VHAZRAEL', b2: 'VORGAZHEK', b3: "ZAR'KHAEL", b4: 'VÉRAXION' };
const S = SPEAKERS6;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });
const wait = dur => ({ type: 'wait', dur });
const M = (text, extra) => say(S.rival, text, Object.assign({ actor: 'rival' }, extra || {}));
const A = text => say(S.guide, text, { actor: 'guide' });
const H = text => say(S.hero, text), HP = text => say(S.hero, text, { actor: 'plano' }), GP = text => say(S.greed, text, { actor: 'plano' });

/* ---------- O caminho ---------- */
/** Na beira do deserto: por que voar, quem é a isca e o que faz cair. No fim ele abre as asas e a travessia começa. */
export function desertArrivalScene() {
  return [
    shot('deserto', 4.6, { cam: 'look', on: 'hero', off: [-4.2, 2.6, -7.5], at: [0, 2.4, 14] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO VI', title: 'A Ganância' }), act('som-descoberta')] }),
    M('A casa dela fica do outro lado, embaixo da estátua.'),
    shot('areia-mexe', 2.6, { cam: 'look', on: 'hero', off: [-2.4, 2.2, -4.6], at: [0, 1.2, 16] }, { with: [act('areia-mexe')] }),
    say(S.rival, 'Viu a areia mexer? É o Verme. Ele come tudo que pisa ali.', { actor: 'plano' }),
    H('A pé não dá.'),
    M('Não. Foi por isso que você foi buscar as asas.'),
    M('Você voa e ele vai atrás de você. Eu dou a volta pela serra enquanto isso.'),
    H('Então eu sou a isca.'),
    M('É a melhor que eu tenho. E olha: se a asa encher de areia, você cai.'),
    M('Passa por dentro das colunas de ar quente. Elas limpam tudo.'),
    H('Te vejo do outro lado.')
  ];
}
/** O Verme arrebenta a porta. A Ganância aparece, traz os quatro de volta e puxa a Mira pelo sangue. */
export function statueScene() {
  return [
    shot('verme-bate', 4.6, { cam: 'crane', anchor: 'boca', from: [-52, 9, -44], to: [-44, 12, -38], lookFrom: [-6, 16, -4], lookTo: [0, 7, 0] }, { with: [act('verme-porta')] }),
    H('Ele bateu com tudo. E abriu a porta dela para mim.'),
    act('mira-chega6'), wait(1.6),
    M('Eu ouvi o estrondo lá da serra. Você está inteiro?'),
    H('Estou. Tem areia até na minha orelha.'),
    act('portal-toma-tela'), wait(2.5), act('caos'), wait(.6),
    shot('ganancia-surge', 2.8, { cam: 'look', on: 'greed', off: [2.4, 1.7, 6.8], at: [0, 1.9, 0] }, { with: [act('ganancia-aparece')] }),
    GP('Primeiro as asas. Agora a minha porta. Você só me dá prejuízo.'),
    HP('Os seus Bispos morreram. Acabou quem lutava por você.'),
    GP('Eu nunca jogo fora o que comprei. Nem depois de morto.'),
    shot('quatro-voltam', 3.6, { cam: 'crane', anchor: 'boca', from: [-9, 4, -31], to: [-6, 7, -27], lookFrom: [0, 7, 0], lookTo: [0, 11, 0] }, { with: [act('bispos-voltam')] }),
    HP('Os quatro. Eu estou sentindo os quatro lá dentro.'),
    shot('ganancia-cobra', 1.2, { cam: 'look', on: 'greed', off: [-2.6, 2.6, 7], at: [0, 2.2, 0] }),
    GP('E você, menina? Esse poder de sangue é um pedaço meu. Eu quero de volta.'),
    M('O contrato rasgou. Você não manda mais em mim.'),
    GP('No papel, não. No sangue, mando.'),
    shot('puxar', 2.2, { cam: 'look', on: 'rival', off: [-3.5, 1.9, -6], at: [0, 1.2, 0] }, { with: [act('puxar-misteriosa')] }),
    HP('Mira!'),
    GP('Passe pelos quatro, se conseguir. Eu espero no meu salão.'),
    act('ganancia-some'), wait(1), act('calma'),
    H('Os quatro primeiro. Depois, ela.')
  ];
}
/** Na porta arrebentada. */
export function mysteryPortalScene() {
  return [
    H('Quatro salas, uma dentro da outra. Não dá para sair no meio.'),
    H('A Mira está depois da última. Então é um atrás do outro.')
  ];
}
/* Os quatro lembram que morreram. Cada um volta do mesmo jeito que era: provoca e não se arrepende. */
const RM = {
  bishop1: { intro: [say(S.b1, 'Voltou de novo para morrer?'), H('Da última vez quem morreu foi você.'), say(S.b1, 'Ela me devolveu cada moeda. Desta vez eu não perco nada.')],
    outro: [say(S.b1, 'O meu ouro… Está virando areia na minha mão!'), H('Nunca foi seu.')] },
  bishop2: { intro: [say(S.b2, 'Queimei Cinzária inteira para ganhar de você. Não bastou. Agora basta.'), H('Você já perdeu duas guerras. Quer perder a terceira?'), say(S.b2, 'Cala a boca e luta!')],
    outro: [say(S.b2, 'De novo, não! Eu não perco! Eu não…'), H('Perde, sim.')] },
  bishop3: { intro: [say(S.b3, 'Eu morri. É escuro lá, e não tem fim. Eu não volto para aquilo.'), H('Quantas pessoas você mandou para lá?'), say(S.b3, 'Todas que eu pude. Você é a próxima.')],
    outro: [say(S.b3, 'Espera! Me dá um ano! Me dá só um dia!'), H('Eles também pediram.')] },
  bishop4: { intro: [say(S.b4, 'Sentença nova. Culpado. A pena é ficar aqui embaixo para sempre.'), H('A sua palavra não vale mais nada, juiz.'), say(S.b4, 'Aqui na casa dela, vale.')],
    outro: [say(S.b4, 'Pode ir. Mate ela. Aí ela vai morar em você, como está escrito.'), H('Eu li. E vim do mesmo jeito.')] }
};
export function rematchIntroScene(key) { return RM[key].intro.slice(); }
export function rematchOutroScene(key) { return RM[key].outro.concat([act('fragmento-cai')]); }
/** Mod 555: os quatro caíram. O portão dela sobe da areia, as quatro trancas estouram e as folhas abrem (portao-ganancia3d.js). */
export function portaoScene() {
  const tranca = (i, y, x) => shot('tranca-' + (i + 1), i === 3 ? 1.7 : 1.35, { cam: 'crane', anchor: 'portao', from: [x, y - 1.5, 13.5], to: [x * .8, y - 1, 12.4], lookFrom: [0, y, 2.5], lookTo: [0, y - .3, 2.5] }, { with: [act('tranca', { i })] });
  return [
    act('portao-chega'), wait(.5),
    shot('portao-sobe', 5.4, { cam: 'crane', anchor: 'portao', from: [7, 1.8, 27], to: [4, 2.4, 25], lookFrom: [0, 2, 0], lookTo: [0, 10.5, 0] }, { with: [act('portao-sobe')] }),
    HP('Isso estava debaixo da areia o tempo todo.'),
    shot('portao-inteiro', .8, { cam: 'crane', anchor: 'portao', from: [0, 2.2, 27], to: [0, 2.2, 26.6], lookFrom: [0, 10, 0], lookTo: [0, 10, 0] }),
    say(S.greedSky, 'Cada Bispo era uma tranca da minha porta. Você quebrou as quatro.', { actor: 'plano' }),
    tranca(0, 14.1, 4), tranca(1, 11.5, -4), tranca(2, 5.9, 4), tranca(3, 3.1, -4),
    shot('portao-abre', 5.6, { cam: 'crane', anchor: 'portao', from: [3, 2, 27], to: [0, 3, 21], lookFrom: [0, 9, 0], lookTo: [0, 8, 0] }, { with: [act('portao-abre')] }),
    say(S.greedSky, 'Pode entrar, anjo. Sair é que custa caro.', { actor: 'plano' }),
    HP('A Mira está aí dentro. Eu saio com ela.'),
    say(S.greedSky, 'Então entre logo. Ou vá ver a sua casa: eu mandei o Gaspar para Eldória.', { actor: 'plano' }),
    act('portao-anjo'),
    shot('heroi-ouve', .8, { cam: 'look', on: 'hero', off: [1.1, 1.6, 2.7], at: [-.35, 1.45, 0] }),
    HP('O chefe dos bandidos? O que ele pode fazer?'),
    say(S.greedSky, 'Dei ouro para ele até não caber mais num homem. Agora ele tem asas.', { actor: 'plano' }),
    shot('anjo-olha', .7, { cam: 'look', on: 'guide', off: [.9, 1.7, 2.5], at: [-.3, 1.55, 0] }),
    say(S.guide, 'É verdade. Dá para ver o fogo daqui. A Lira está lá.', { actor: 'plano' }),
    shot('mira-chama', .8, { cam: 'crane', anchor: 'portao', from: [1.6, 3, 21], to: [.8, 3.2, 19], lookFrom: [0, 7, 0], lookTo: [0, 7, 0] }),
    say(S.rival, 'Vai, eu aguento! Salva a Lira e o povo da vila. Depois você volta!', { actor: 'plano' }),
    shot('heroi-promete', .7, { cam: 'look', on: 'hero', off: [-.9, 1.6, 2.1], at: [.25, 1.5, 0] }),
    HP('Eu volto, Mira.'),
    act('escuro6'), wait(1.3)
  ];
}
/** Na frente do portão aberto: ele entra e o poço puxa. */
export function returnStatueScene() {
  return [
    shot('na-soleira', 1.4, { cam: 'crane', anchor: 'portao', from: [2.2, 2.4, 17], to: [1.4, 2.6, 15.5], lookFrom: [0, 5, 0], lookTo: [0, 5.6, 0] }),
    HP('Aguenta mais um pouco, Mira. Cheguei.'),
    act('puxar-heroi'), wait(1.8)
  ];
}

/** Mod 563: os quatro fragmentos viram correntes. Ele cai, arrebenta uma por vez e o corpo novo sai de cada uma (forma-cena3d.js). */
export function formaScene() {
  return [
    act('forma-evolui'),
    shot('forma-prende', 1.75, { cam: 'orbit', on: 'hero', from: .5, to: .2, r: 4.3, r2: 3.5, h: .75, h2: .55, y: .95 }),
    shot('forma-cai', 1.15, { cam: 'orbit', on: 'hero', from: 1.25, to: 1.05, r: 2.6, r2: 2.3, h: .42, y: .85, chao: true }),
    shot('forma-bracos', 1.75, { cam: 'orbit', on: 'hero', from: -.5, to: .35, r: 2.8, r2: 3, h: .7, h2: .85, y: .85 }),
    shot('forma-levanta', 1.2, { cam: 'orbit', on: 'hero', from: .3, to: .1, r: 2.4, r2: 2.9, h: .35, y: 1.15, chao: true }),
    shot('forma-capa', 2.35, { cam: 'orbit', on: 'hero', from: 2.45, to: 3.35, r: 3.1, r2: 4, h: .6, h2: 1.25, y: 1.15 }),
    shot('forma-olhos', 2, { cam: 'orbit', on: 'hero', from: .34, to: .16, r: 1.5, r2: 1.15, h: 1.36, h2: 1.5, y: 1.52, y2: 1.6 }),
    shot('forma-ultima', 1.45, { cam: 'orbit', on: 'hero', from: -.75, to: -.4, r: 3.2, r2: 2.8, h: .5, y: 1.15, chao: true }),
    shot('forma-pronta', 2.1, { cam: 'orbit', on: 'hero', from: .35, to: .05, r: 2.5, r2: 3.7, h: .45, h2: .75, y: 1.1 }),
    HP('Agora sim. Aguenta aí, Mira.')
  ];
}

/* ---------- A Ganância ---------- */
export function greedIntroScene() {
  return [
    H('Cadê a Mira?'),
    say(S.greed, 'Aqui do meu lado. Eu cuido do que é meu.'),
    shot('mira-presa', 3, { cam: 'look', on: 'rival', off: [.9, 1.6, 2.8], at: [0, 1.1, 0] }, { with: [act('mira-presa')] }),
    M('Não olha para mim! Olha para ela!'),
    say(S.greed, 'Está vendo este fio? É o sangue dela. Está ligado em mim.'),
    say(S.greed, 'Agora pense, anjo. Se você me matar, o que acontece com ela?'),
    M('Ela está te enrolando! Luta!'),
    H('Solta ela.'),
    say(S.greed, 'Eu nunca soltei nada na minha vida.'),
    act('mira-levada'),
    say(S.greed, 'Pronto. Agora somos só nós dois.')
  ];
}
export function greedPhase2Scene() {
  return [
    act('transformar', { rig: 'greed2' }), wait(1.6),
    say(S.greed, 'Fazia tempo que ninguém tirava nada de mim.'),
    say(S.greed, 'Eu dei a cada um o que ele pediu. Eles assinaram porque quiseram.'),
    H('Você esperou eles ficarem sem saída. Aí você apareceu.'),
    say(S.greed, 'Claro. Quem tem saída não vende barato.')
  ];
}
/** A última forma: o anjo volta, a Mira se solta e conta a verdade sobre o fio. Os três lutam juntos. */
export function greedPhase3Scene() {
  return [
    act('transformar', { rig: 'greed3' }), wait(1.8),
    say(S.greed, 'Chega. Agora eu vou gastar tudo o que juntei. Tudo em você.'),
    say(S.greed, 'Sozinho ninguém passa daqui.'),
    act('aliados-chegam'), wait(1.4),
    A('Ele não está sozinho.'),
    H('Achei que você só me ensinava o caminho.'),
    A('Eu escondi a verdade de você. Hoje eu luto do seu lado.'),
    act('mira-vem'), wait(1),
    M('Cabe mais um? Eu cortei o meu braço. Sangue escorre, e o fio escorregou.'),
    say(S.greed, 'Conte para ele, menina! Se eu morrer, você morre junto!'),
    H('Mira. É verdade?'),
    M('É. O poder é um pedaço dela. Quando ela for embora, ele vai, e eu vou com ele.'),
    H('Então eu não vou matar ela. A gente acha outro jeito.'),
    M('Eu procurei outro jeito por três invernos. Não tem.'),
    M('O meu irmão está vivo e em casa. Eu já ganhei a minha guerra. Me ajuda a ganhar a deles.'),
    H('…Está bem. Juntos.')
  ];
}
export function greedFallScene() {
  return [
    act('tudo-branco'), wait(1.6), act('ganancia-caida'), wait(.8),
    say(S.greed, 'Espera! Eu te dou tudo! Ouro, anos de vida, este mundo inteiro! Escolhe!'),
    act('memoria'),
    H('Eu não quero nada seu.'),
    say(S.greed, 'Mentira… Todo mundo quer alguma coisa…'),
    act('absorver'), wait(2.4),
    H('A marca está queimando. Ela entrou. Eu estou sentindo ela aqui dentro.'),
    act('anjo-ouve'), wait(.6),
    A('Um de sete. Ela não sai mais daí.'),
    act('mira-brilha'),
    M('Ei. A gente conseguiu.'),
    H('Mira, a sua mão está sumindo.'),
    M('Eu sei. Não dói. É só quente.'),
    H('Aethraziel, faz alguma coisa!'),
    A('Eu não posso. Era o poder que segurava ela viva.'),
    M('Escuta, que é rápido. Eu prometi para o Leif que voltava para jantar.'),
    M('Conta você para ele. Não deixa ele saber por outra pessoa.'),
    H('Eu conto.'),
    M('Fala que eu não tive medo. É mentira, mas fala.'),
    M('E você, não para. Faltam seis.'),
    act('mira-luz'), wait(3),
    H('Eu vou contar tudo para ele, Mira. Do jeito certo.')
  ];
}
/** De volta ao deserto: o que mudou no mundo, e quem ele precisa procurar. */
export function epilogueScene() {
  return [
    H('Acabou. E a Mira não vai voltar.'),
    A('Ela salvou o mundo inteiro. Quem era estátua de ouro está virando gente de novo.'),
    act('agua-volta'), wait(1.6),
    H('E a água está voltando para o rio.'),
    H('O Leif está em Eldória, esperando ela para jantar.'),
    A('Eu abro um caminho até a vila. Você não precisa ir andando.'),
    shot('portal-anjos', 5, { cam: 'crane', anchor: 'angels', from: [56, 7, 8], to: [48, 10, 7], lookFrom: [0, 12, 0], lookTo: [0, 16, 0] }, { with: [act('portal-anjos')] }),
    act('entrar-portal'), wait(3.2), act('escuro6'), wait(1.2)
  ];
}
