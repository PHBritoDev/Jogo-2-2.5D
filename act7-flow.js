/**
 * Mod 423 — Ato VII · O Que Fica (BIBLIA.md, G1). Dados e cenas puras (passos do diretor, cutscenes3d.js).
 *
 * A Bíblia previa o Ato VII sem chefe. O criador pediu (11/12/2026) para lutar contra o dragão que ele fez no Tripo
 * "em algum Ato", então o Ato VII ganhou um: GASPAR, O QUE FICOU. A pergunta, a perda e a memória continuam as da Bíblia.
 *
 * Quem é o dragão: Gaspar, o Cobrador do Dízimo — o chefe que leu a dívida no Marco, arrastou a Lira na noite da cobrança
 * e deu no herói o golpe pelas costas. Quando o VHAZRAEL caiu ele ficou com o SELO do Bispo (o carimbo que dourava quem
 * comia sem pagar). Quando a Ganância caiu, o ouro dos Dourados saiu dos corpos e ficou sem dono — e todo ouro que o selo
 * marcou correu pela estrada até quem segura o selo. Ele engoliu o selo e virou o que guarda o tesouro.
 *
 * Pesquisa usada:
 *  - Fáfnir (Saga dos Volsungos; Edda em prosa, "Fáfnismál"): o anão que matou o pai pelo ouro de Andvari, foi para o
 *    ermo e virou dragão deitado em cima do tesouro, soprando veneno na charneca. Daí o homem que vira dragão pelo que
 *    guardou, o sopro que envenena o chão (aqui: ouro derretido que endurece e prende) e o tesouro que volta ao dono.
 *  - Smaug (O Hobbit) e o dragão de Beowulf: o dragão conhece cada peça do tesouro e acorda quando falta uma taça.
 *    Daí o NÚCLEO: na última fase ele chama de volta TODAS as poças da arena, e quanto mais ouro bebe, mais anéis derrama.
 *  - Dízimo (a décima parte da colheita, cobrada pela Igreja e, no Brasil colonial, arrematada por contratadores
 *    particulares que cobravam com violência): daí o Cobrador do Dízimo com o livro e a frase "tudo anotado".
 *  - Pão partido (Ato I): a Lira dava a metade maior ao irmão. O fim do ato volta a ela.
 *
 * Mod 449 — falas naturais (N1) e a Bia. Duas promessas do caminho fecham aqui: a metade do pão ("Guarda pra mim. Eu já volto.",
 * prólogo) e a irmã do Caetano ("Só dorme com a porta aberta", Ato V). Pesquisa:
 *  - criança que reencontra quem perdeu se aproxima e recua; quem cuida espera e deixa ela marcar a distância (Child and
 *    Parent Resource Institute, Ontário; Hechinger Report sobre reunificação de famílias). Daí a Lira correr, parar e dizer até onde;
 *  - notícia de morte para criança: palavras simples e diretas, sem "foi dormir" nem "partiu", e dizer que não foi culpa dela.
 *    Daí o herói contar à Bia com a palavra certa.
 *
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  31 a volta: 0 chegada a Eldória (Téo conta: o ouro saiu dos Dourados, o Bento foi enterrado) · 1 a banca do Bento (a Lira)
 *  32 o ouro na estrada: 0 seguir o rastro até o Marco do Dízimo (a Nyra) · 1 seguir até o prado
 *  33 o prado: 0 o Gaspar no lugar onde o herói acordou e a luta · 1 o que fica (o ouro afunda)
 *  34 a metade: 0 voltar à banca (a Lira guarda a metade maior)
 *  35 Galáxia 1 libertada
 */
export const ACT7N = { volta: 31, estrada: 32, prado: 33, metade: 34, done: 35, reward: 30000, xp: 900 };
export const GASPAR = { name: 'GASPAR · O QUE FICOU', hp: 5200 };
export const SPEAKERS7 = { hero: 'heroi', guide: 'Aethraziel', angel: 'Aethraziel', lira: 'Lira', teo: 'Téo', nyra: 'Nyra', bia: 'Bia', gaspar: 'Gaspar', dragon: 'Gaspar (dragão)', villager: 'Moradora' };

export function isAct7Step(step) { return step >= ACT7N.volta && step <= ACT7N.metade; }
export function act7Presentation(step, sub = 0) {
  if (step === 31) return sub >= 1 ? { title: 'ATO VII · O QUE FICA', objective: 'A Lira está na banca do Bento. Vá até ela' } : { title: 'ATO VII · O QUE FICA', objective: 'Entre em Eldória e procure a Lira' };
  if (step === 32) return sub >= 1 ? { title: 'ATO VII · O OURO NA ESTRADA', objective: 'O Gaspar foi para o prado onde você acordou. Siga o ouro' } : { title: 'ATO VII · O OURO NA ESTRADA', objective: 'O ouro está indo para o Gaspar. Siga o rastro pela estrada' };
  if (step === 33) return sub >= 1 ? { title: 'ATO VII · O QUE FICA', objective: 'Volte para a Lira' } : { title: 'ATO VII · GASPAR', objective: 'Pare o Gaspar antes que ele volte a cobrar a vila' };
  if (step === 34) return { title: 'ATO VII · A METADE', objective: 'Volte para a Lira, na banca do Bento' };
  if (step === ACT7N.done) return { title: 'GALÁXIA 1 LIBERTADA', objective: 'Eldória está livre. Termine os pedidos da vila ou abra as Sete Galáxias no menu de pausa' };
  return null;
}
export function act7Reward(claimed) { return claimed ? { coins: 0, xp: 0 } : { coins: ACT7N.reward, xp: ACT7N.xp }; }

const S = SPEAKERS7;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });

const L = (text, extra) => say(S.lira, text, Object.assign({ actor: 'lira' }, extra || {}));
const B = text => say(S.bia, text, { actor: 'plano' });
const Gs = text => say(S.gaspar, text, { actor: 'gaspar' });
/** Rosto de quem fala, visto do lado do herói; a fala seguinte usa { actor: 'plano' } e continua nele. */
const rosto = (on, dur = .5) => shot('rosto-' + on, dur, { cam: 'look', on, off: [.42, on === 'bia' ? 1.12 : 1.22, 1.55], at: [0, on === 'bia' ? .98 : 1.1, 0] });
const plano = { actor: 'plano' };

/** 31·0 — a volta: a vila come, o ouro saiu de todo mundo, o Bento foi enterrado. Notícias do oeste e do norte. */
export function homecomingScene() {
  return [
    shot('eldoria-volta', 5.5, { cam: 'crane', anchor: 'village', from: [-14, 9, 16], to: [-4, 14, 22], lookFrom: [0, 2, 0], lookTo: [0, 3, -6] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO VII', title: 'O Que Fica' }), act('som-descoberta')] }),
    say(S.teo, 'Olha só quem voltou. Eu tinha apostado com a Mara que você não voltava. Nunca fiquei tão feliz de perder dinheiro.'),
    say(S.hero, 'Que cheiro é esse?'),
    say(S.teo, 'Pão! A vila inteira fazendo pão. Ontem à noite o ouro saiu de todo mundo, do celeiro, dos Dourados, tudo. Virou trigo de novo.'),
    say(S.hero, 'E o Bento?'),
    say(S.teo, 'Voltou a ser gente. Só que frio. Ficou tempo demais daquele jeito. A gente enterrou ele hoje cedo, com um pão no bolso.'),
    say(S.hero, 'Ele dividia escondido com as crianças. Eu queria ter chegado antes.'),
    say(S.teo, 'Todo mundo aqui queria alguma coisa antes. Olha, chegou carroça do oeste e do norte. Em Cinzária abriram as celas. Em Invernália o povo não sai do sol.'),
    say(S.hero, 'Téo. A minha irmã.'),
    say(S.teo, 'Na banca do Bento, desde que amanheceu. Chegou com uma menininha pela mão e foi logo dividindo o pão dele. Vai lá, homem!'),
    say(S.guide, 'Vá. Eu espero aqui.', { actor: 'guide' })
  ];
}

/** 31·1 — o reencontro (a memória do ato) e a perda: a Lira tem medo da marca. O ouro da rua começa a correr. */
export function reunionScene() {
  return [
    shot('banca', 3.2, { cam: 'two', a: 'hero', b: 'lira', side: 1, dist: 4.4 }),
    L('Irmão…?'),
    act('lira-corre'),
    rosto('lira', 1), L('Eu fiquei falando pra todo mundo que você ia voltar. Ninguém acreditava. Nem eu, no fim.', plano),
    say(S.hero, 'Desculpa a demora.'),
    L('Você falou "eu já volto". Aí eu gritei, e você caiu, e eu não consegui fazer nada. Eu só gritei.'),
    say(S.hero, 'Lira, olha pra mim. Você avisou. Eu é que não virei a tempo. Não foi culpa sua.'),
    shot('a-mao', 2.6, { cam: 'look', on: 'hero', off: [.9, 1.5, 1.1], at: [0, 1.05, 0] }, { with: [act('marca7')] }),
    L('Essa mão… é igual à do Bento, quando começou nele.'),
    act('lira-recua'),
    say(S.hero, 'Não é a mesma coisa. Eu acho que não é.'),
    L('Você acha.'),
    say(S.hero, 'É. Eu não vou mentir pra você.'),
    rosto('lira'), L('Tá. Mas fica daí, do outro lado. Só por enquanto. Eu vi muita gente virar ouro.', plano),
    say(S.hero, 'Fico. O tempo que você quiser.'),
    L('A moça da capa vermelha não veio com você? Foi ela que tirou a gente de lá. Ela falou que era sua amiga.'),
    say(S.hero, 'Era. A Mira não vem, Lira. Depois eu te conto dela, com calma.'),
    shot('o-ouro-corre', 3.4, { cam: 'look', on: 'lira', off: [-3.2, 2.2, 3.6], at: [0, .3, -2] }, { with: [act('ouro-corre')] }),
    say(S.villager, 'Gente, o ouro! O ouro tá se mexendo! Tá descendo a rua sozinho!'),
    L('É o Gaspar. O que me puxou pelo braço naquela noite. Ele passou aqui cedo e não quis pão. Só queria saber do livro.'),
    say(S.hero, 'Se esse ouro voltar pra mão dele, começa tudo de novo. Eu vou lá.'),
    rosto('lira'), L('Você vai falar "eu já volto"?', plano),
    say(S.hero, 'Vou falar que dessa vez eu viro pra trás.'),
    L('…Tá bom. Assim eu espero.')
  ];
}

/** 32·0 — no Marco do Dízimo (falas curtas, sem cinemática): o ouro saiu do Edrik. */
export const NYRA7 = Object.freeze([
  { who: S.nyra, text: 'Moço! O ouro saiu do meu pai! Ele tá frio, mas o rosto é o dele de novo. Eu fechei o olho dele, igual a Mara ensinou.' },
  { who: S.hero, text: 'Você foi muito corajosa, Nyra. Tem alguém aqui com você?' },
  { who: S.nyra, text: 'A Mara tá vindo com a carroça. A gente vai levar ele pra casa. Pra casa mesmo, não pro celeiro.' },
  { who: S.nyra, text: 'O Gaspar passou correndo com aquele livro. O ouro ia atrás dele, subindo na perna, e ele rindo. Falou que ainda tinha conta pra cobrar.' },
  { who: S.hero, text: 'Pra onde ele foi?' },
  { who: S.nyra, text: 'Pro prado das flores. Não deixa ele voltar aqui, tá? O meu pai já pagou.' },
  { who: S.hero, text: 'Não volta. Fica com a Mara.' }
]);

/** 33·0 — o Gaspar no lugar onde o herói acordou. Engole o selo e vira o dragão. */
export function gasparScene() {
  return [
    shot('prado-ouro', 4.6, { cam: 'crane', anchor: 'gaspar', from: [16, 7, 18], to: [8, 4, 12], lookFrom: [0, 1, 0], lookTo: [0, 1.4, 0] }, { with: [act('ouro-no-prado')] }),
    Gs('Foi bem aqui que você acordou, não foi? Eu vi o clarão lá da estrada. Fiquei três dias sem dormir.'),
    Gs('Porque fui eu que te acertei pelas costas. Eu ouvi você cair. E aí você me aparece andando. Você voltou. Então deve.'),
    say(S.hero, 'Acabou, Gaspar. Os Bispos caíram, a Ganância caiu. Não tem mais pra quem cobrar.'),
    Gs('E eu faço o quê? Vinte anos batendo de porta em porta. Ninguém nunca me mandou entrar. Eu só tenho este livro.'),
    say(S.hero, 'Larga ele e volta comigo. Tem pão na vila hoje.'),
    Gs('Pão. Pra mim. Você sabe o que eles fariam comigo.'),
    shot('o-selo', 2.8, { cam: 'look', on: 'gaspar', off: [1.2, 1.7, 1.6], at: [0, 1.5, 0] }, { with: [act('gaspar-engole')] }),
    Gs('Eu fiquei com o selo do Bispo. Tudo que ele carimbou volta pra quem tem o selo. Agora quem tem sou eu. Agora eu sou rico.'),
    shot('o-que-ficou', 5.2, { cam: 'look', on: 'gaspar', off: [0, 5, 20], at: [0, 6, 0] }, { with: [act('transformar-dragao')] }),
    say(S.dragon, 'TRÊS SACAS DE TRIGO. A CASA. A MENINA. TÁ TUDO ANOTADO!', plano)
  ];
}

/** 33·1 — o dragão cai. O ouro quer entrar na marca; o herói fecha a mão e deixa afundar na terra. */
export function gasparFallScene() {
  return [
    shot('dragao-caido', 4, { cam: 'look', on: 'gaspar', off: [9, 5, 13], at: [0, 1.8, 0] }, { with: [act('ouro-afunda')] }),
    say(S.gaspar, 'Que engraçado. Eu fiquei com tudo… e continuei com fome.', plano),
    say(S.gaspar, 'Em vinte anos ninguém me ofereceu a metade de nada.', plano),
    say(S.hero, 'A Lira ofereceu. Hoje de manhã. Você não quis.', plano),
    say(S.gaspar, '…É. Eu não quis.', plano),
    act('gaspar-some'),
    shot('a-marca-chama', 3, { cam: 'look', on: 'hero', off: [1.1, 1.5, 1.4], at: [0, 1.05, 0] }, { with: [act('marca-puxa')] }),
    say(S.hero, 'O ouro tá vindo pra minha mão. Ele quer entrar. E uma parte de mim quer deixar.', plano),
    say(S.hero, 'Não. Fica na terra.', plano),
    act('ato7-anjo-chega'),
    say(S.angel, 'Você fechou a mão. Eu nunca vi ninguém fechar.', { actor: 'guide' }),
    say(S.hero, 'Ninguém quem? Teve outros antes de mim?'),
    act('anjo-olha-marca'),
    say(S.angel, 'A sua irmã está esperando. Vá comer enquanto o pão está quente.', { actor: 'guide' })
  ];
}

/** 34·0 — a metade (fim da G1): a Bia ouve do herói o que houve com o Caetano; a Lira guarda a metade maior, mas não pega na mão dele. */
export function halfScene() {
  return [
    shot('a-metade', 3.4, { cam: 'two', a: 'hero', b: 'lira', side: 1, dist: 4.6 }, { with: [act('pao-metade')] }),
    rosto('lira'), L('Você virou pra trás?', plano),
    say(S.hero, 'Virei. Umas dez vezes.'),
    L('Essa é a Bia. Ela tava guardada do meu lado. Ela quer te perguntar uma coisa, e eu falei que você não mente.'),
    rosto('bia'), B('Moço, você conheceu o meu irmão? Ele é alto e chama Caetano. Ele foi me buscar.'),
    say(S.hero, 'Conheci. Você tem uma pinta no queixo e só dorme com a porta aberta. Ele me falou de você até o fim.'),
    rosto('bia'), B('E cadê ele?'),
    say(S.hero, 'Ele morreu, Bia. No Coliseu. Eu lutei com ele. Colocaram a gente um contra o outro, e os dois queriam a mesma coisa.'),
    rosto('bia'), B('…Foi porque ele foi me buscar?'),
    say(S.hero, 'Foi porque mentiram pra ele. Não foi por sua causa. Nada disso foi culpa sua.'),
    say(S.hero, 'Você pode ficar com raiva de mim. Pode ficar o tempo que precisar. E pode morar com a gente, se quiser.'),
    rosto('bia'), B('A porta fica aberta?'),
    say(S.hero, 'A noite inteira.'),
    rosto('lira'), L('Vem, Bia. Senta aqui comigo. …E você, toma. Guardei a metade maior. Tá um pouco dura.', plano),
    say(S.hero, 'Lira…'),
    rosto('lira'), L('Come. Daí mesmo, do outro lado. Amanhã talvez eu chegue mais perto.', plano),
    act('lira-fica'),
    shot('o-que-sobrou', 4, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 4.6 }),
    say(S.hero, 'Ela tem medo da minha mão. E eu também. O que sobrou de mim, Aethraziel?'),
    say(S.guide, 'O bastante para ela guardar a metade.', { actor: 'guide' }),
    say(S.hero, 'Faltam seis. E no fim você vai me contar quem mandou me trazer de volta.'),
    say(S.guide, 'Vou. Eu prometo.', { actor: 'guide' }),
    act('galaxia-libertada')
  ];
}

/* ---------------- o rastro de ouro (da Rua da Entrada ao prado) ---------------- */
/** Do pé da Rua da Entrada (onde a Lira foi arrastada) pela ponte, pela estrada do Teren, pelo Marco do Dízimo, até o
 *  prado onde o herói acordou. A banca do Bento entra como primeiro ponto, vinda do jogo. */
export const ACT7_TRAIL = Object.freeze([[-6.8, -31.4], [-1.6, -29.4], [.2, -1.2], [0, 4], [0, 14], [10, 15], [24, 16], [40, 14], [52, 10], [53, 34], [58, 56], [71, 76], [74.5, 89], [76, 98], [66, 120], [58, 140], [55, 152]]);
export const MARCO7 = Object.freeze({ x: 73.6, z: 90 });            // o Marco do Dízimo (TITHE_SPOT do prólogo)
export const GASPAR_SPOT = Object.freeze({ x: 54, z: 160 });        // onde o herói acordou (FALL_SPOT)
export const ARENA7 = Object.freeze({ x: 60, z: 152, r: 30 });      // o prado (PROLOGUE_MEADOW)
export const BRIDGE7 = Object.freeze({ x: -.4, z: -12.3, hx: 3, hz: 7.5 }); // na ponte o ouro não empoça (cai no rio)

/** Comprimento acumulado e ponto a s metros. */
export function trailLength(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
export function trailPoint(pts, s) {
  let d = Math.max(0, s);
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az); if (d <= L) { const k = d / L; return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, dx: (bx - ax) / L, dz: (bz - az) / L }; } d -= L; }
  const [ax, az] = pts[pts.length - 2], [bx, bz] = pts[pts.length - 1], L = Math.hypot(bx - ax, bz - az) || 1; return { x: bx, z: bz, dx: (bx - ax) / L, dz: (bz - az) / L };
}
/** s do ponto do rastro mais perto de (x,z). */
export function trailNearest(pts, x, z) {
  let best = Infinity, bs = 0, acc = 0;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez, L = Math.sqrt(L2);
    const u = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2)), d = Math.hypot(ax + ex * u - x, az + ez * u - z); if (d < best) { best = d; bs = acc + u * L; } acc += L; }
  return { s: bs, d: best };
}
/** Poças de ouro endurecido ao longo do rastro (determinístico): { x, z, r, yaw }. Pula a ponte. */
export function goldTrailSpots(pts, every = 3.6) {
  const out = [], L = trailLength(pts); let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let s = 2; s < L - 4; s += every * (.75 + rnd() * .5)) {
    const p = trailPoint(pts, s), off = (rnd() - .5) * 1.4, x = p.x - p.dz * off, z = p.z + p.dx * off;
    if (Math.abs(x - BRIDGE7.x) < BRIDGE7.hx && Math.abs(z - BRIDGE7.z) < BRIDGE7.hz) continue;
    out.push({ x, z, r: .32 + rnd() * .5, yaw: rnd() * Math.PI * 2, s });
  }
  return out;
}
