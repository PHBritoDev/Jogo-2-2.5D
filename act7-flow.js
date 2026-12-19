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
 * Etapas (questStep) e sub-etapas (act1Sub):
 *  31 a volta: 0 chegada a Eldória (Téo conta: o ouro saiu dos Dourados, o Bento foi enterrado) · 1 a banca do Bento (a Lira)
 *  32 o ouro na estrada: 0 seguir o rastro até o Marco do Dízimo (a Nyra) · 1 seguir até o prado
 *  33 o prado: 0 o Gaspar no lugar onde o herói acordou e a luta · 1 o que fica (o ouro afunda)
 *  34 a metade: 0 voltar à banca (a Lira guarda a metade maior)
 *  35 Galáxia 1 libertada
 */
export const ACT7N = { volta: 31, estrada: 32, prado: 33, metade: 34, done: 35, reward: 300, xp: 900 };
export const GASPAR = { name: 'GASPAR · O QUE FICOU', hp: 5200 };
export const SPEAKERS7 = { hero: 'heroi', guide: 'Vaelthar', angel: 'Aethraziel', lira: 'Lira', teo: 'Téo', nyra: 'Nyra', gaspar: 'Gaspar', dragon: 'Gaspar (dragão)', villager: 'Moradora' };

export function isAct7Step(step) { return step >= ACT7N.volta && step <= ACT7N.metade; }
export function act7Presentation(step, sub = 0) {
  if (step === 31) return sub >= 1 ? { title: 'ATO VII · O QUE FICA', objective: 'Vá até a banca do Bento' } : { title: 'ATO VII · O QUE FICA', objective: 'Entre em Eldória' };
  if (step === 32) return sub >= 1 ? { title: 'ATO VII · O OURO NA ESTRADA', objective: 'Siga o ouro até o prado onde você acordou' } : { title: 'ATO VII · O OURO NA ESTRADA', objective: 'Siga o rastro de ouro até o Marco do Dízimo' };
  if (step === 33) return sub >= 1 ? { title: 'ATO VII · O QUE FICA', objective: 'Volte para a Lira' } : { title: 'ATO VII · GASPAR', objective: 'Enfrente o que o Gaspar virou' };
  if (step === 34) return { title: 'ATO VII · A METADE', objective: 'Volte à banca do Bento' };
  if (step === ACT7N.done) return { title: 'GALÁXIA 1 LIBERTADA', objective: 'Eldória está livre. Termine os pedidos da vila ou abra as Sete Galáxias no menu de pausa' };
  return null;
}
export function act7Reward(claimed) { return claimed ? { coins: 0, xp: 0 } : { coins: ACT7N.reward, xp: ACT7N.xp }; }

const S = SPEAKERS7;
const say = (who, text, extra) => Object.assign({ type: 'say', who, text }, extra || {});
const shot = (id, dur, args, extra) => Object.assign({ type: 'shot', id, dur, args: args || {} }, extra || {});
const act = (id, args) => ({ type: 'do', id, args: args || {} });

/** 31·0 — a volta: a vila come, o ouro saiu de todo mundo, o Bento foi enterrado. Notícias do oeste e do norte. */
export function homecomingScene() {
  return [
    shot('eldoria-volta', 5.5, { cam: 'crane', anchor: 'village', from: [-14, 9, 16], to: [-4, 14, 22], lookFrom: [0, 2, 0], lookTo: [0, 3, -6] }, { with: [act('titulo', { kicker: 'GALÁXIA 1 · ATO VII', title: 'O Que Fica' }), act('som-descoberta')] }),
    say(S.teo, 'Você de novo. O morto que anda.'),
    say(S.hero, 'O que aconteceu aqui?'),
    say(S.teo, 'Ontem à noite o ouro saiu de todo mundo. Dos Dourados, do celeiro, da laje do Círculo.'),
    say(S.teo, 'O Bento voltou a ser gente. Frio. A gente enterrou ele hoje cedo, com pão no bolso.'),
    say(S.teo, 'E o ouro desceu a rua sozinho. Feito água procurando o rio.'),
    say(S.teo, 'Chegou carroça do oeste e do norte. Cinzária está embaixo da pedra, mas o povo está vivo. Em Invernália o sol não se pôs por três dias.'),
    say(S.hero, 'E a Lira?'),
    say(S.teo, 'Na banca do Bento. Desde cedo, dividindo o pão dele.'),
    say(S.guide, 'Vai. Eu espero aqui.', { actor: 'guide' })
  ];
}

/** 31·1 — o reencontro (a memória do ato) e a perda: a Lira tem medo da marca. O ouro da rua começa a correr. */
export function reunionScene() {
  return [
    shot('banca', 3.2, { cam: 'two', a: 'hero', b: 'lira', side: 1, dist: 4.4 }),
    say(S.lira, 'Irmão…?', { actor: 'lira' }),
    act('lira-corre'),
    say(S.lira, 'Eu vi você cair. Eu vi.', { actor: 'lira' }),
    say(S.hero, 'Eu sei. Eu voltei.'),
    shot('a-mao', 2.6, { cam: 'look', on: 'hero', off: [.9, 1.5, 1.1], at: [0, 1.05, 0] }, { with: [act('marca7')] }),
    say(S.lira, 'Sua mão…', { actor: 'lira' }),
    act('lira-recua'),
    say(S.lira, 'É igual à deles. Dos que viraram ouro.', { actor: 'lira' }),
    say(S.hero, 'Não é o selo, Lira. Sou eu.'),
    say(S.lira, 'Eu sei que é você. Só não chega mais perto. Ainda não.', { actor: 'lira' }),
    shot('o-ouro-corre', 3.4, { cam: 'look', on: 'lira', off: [-3.2, 2.2, 3.6], at: [0, .3, -2] }, { with: [act('ouro-corre')] }),
    say(S.villager, 'O ouro está correndo de novo! Desce a rua, vai pro Marco do Dízimo!'),
    say(S.lira, 'É o Gaspar. Foi ele que me arrastou naquela noite.', { actor: 'lira' }),
    say(S.hero, 'Fica aqui. Divide o pão.'),
    say(S.lira, 'Volta direito, dessa vez.', { actor: 'lira' })
  ];
}

/** 32·0 — no Marco do Dízimo (falas curtas, sem cinemática): o ouro saiu do Edrik. */
export const NYRA7 = Object.freeze([
  { who: S.nyra, text: 'O ouro saiu do meu pai. Ele está frio, mas é ele de novo.' },
  { who: S.nyra, text: 'O Gaspar passou correndo com o livro do dízimo. O ouro ia junto, subindo nas pernas dele.' },
  { who: S.nyra, text: 'Ele gritava que ainda tinha conta pra cobrar. Foi pro prado.' },
  { who: S.hero, text: 'Fica com o seu pai. Eu volto.' }
]);

/** 33·0 — o Gaspar no lugar onde o herói acordou. Engole o selo e vira o dragão. */
export function gasparScene() {
  return [
    shot('prado-ouro', 4.6, { cam: 'crane', anchor: 'gaspar', from: [16, 7, 18], to: [8, 4, 12], lookFrom: [0, 1, 0], lookTo: [0, 1.4, 0] }, { with: [act('ouro-no-prado')] }),
    say(S.gaspar, 'Foi aqui que você acordou. Eu vi o clarão daquela noite.', { actor: 'gaspar' }),
    say(S.gaspar, 'Fui eu que te acertei pelas costas. Você voltou. Então deve.', { actor: 'gaspar' }),
    say(S.gaspar, 'Três sacas de trigo, a casa, a menina. Tudo anotado.', { actor: 'gaspar' }),
    say(S.hero, 'Acabou, Gaspar. O livro caiu com a Ganância.'),
    say(S.gaspar, 'O livro caiu. O ouro, não.', { actor: 'gaspar' }),
    shot('o-selo', 2.8, { cam: 'look', on: 'gaspar', off: [1.2, 1.7, 1.6], at: [0, 1.5, 0] }, { with: [act('gaspar-engole')] }),
    say(S.gaspar, 'Eu fiquei com o selo do Bispo. Tudo que ele marcou volta pra mão de quem segura o selo.', { actor: 'gaspar' }),
    shot('o-que-ficou', 5.2, { cam: 'look', on: 'gaspar', off: [0, 5, 20], at: [0, 6, 0] }, { with: [act('transformar-dragao')] }),
    say(S.dragon, 'VOCÊ VOLTOU. ENTÃO DEVE.', { actor: 'gaspar' })
  ];
}

/** 33·1 — o dragão cai. O ouro quer entrar na marca; o herói fecha a mão e deixa afundar na terra. */
export function gasparFallScene() {
  return [
    shot('dragao-caido', 4, { cam: 'look', on: 'gaspar', off: [7, 3.5, 9], at: [0, 1.5, 0] }, { with: [act('ouro-afunda')] }),
    say(S.gaspar, 'Eu cobrei a fome de todo mundo…', { actor: 'gaspar' }),
    say(S.gaspar, 'E ninguém nunca me deu a metade de nada.', { actor: 'gaspar' }),
    say(S.hero, 'A Lira dava.'),
    act('gaspar-some'),
    shot('a-marca-chama', 3, { cam: 'look', on: 'hero', off: [1.1, 1.5, 1.4], at: [0, 1.05, 0] }, { with: [act('marca-puxa')] }),
    say(S.hero, 'Não. Fica na terra.'),
    act('ato7-anjo-chega'),
    say(S.angel, 'Ele ia entrar na sua mão.', { actor: 'guide' }),
    say(S.hero, 'Eu sei.'),
    act('anjo-olha-marca')
  ];
}

/** 34·0 — a metade (fim da G1): a Lira guarda a metade maior, mas não pega na mão dele. */
export function halfScene() {
  return [
    shot('a-metade', 3.4, { cam: 'two', a: 'hero', b: 'lira', side: -1, dist: 5.2 }, { with: [act('pao-metade')] }),
    say(S.lira, 'Guardei a metade maior. É sua. Sempre foi.', { actor: 'lira' }),
    say(S.hero, 'Lira…'),
    say(S.lira, 'Come. Do outro lado da banca, tá?', { actor: 'lira' }),
    act('lira-fica'),
    shot('o-que-sobrou', 4, { cam: 'two', a: 'hero', b: 'guide', side: 1, dist: 5 }),
    say(S.hero, 'O que sobrou de mim, Vaelthar?'),
    say(S.guide, 'O bastante pra ela guardar a metade.', { actor: 'guide' }),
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
