/**
 * Mod 421 — Ato II · A BRASA (BIBLIA.md, seção 4): a estrada de Eldória a Cinzária, a cidade onde ninguém morre e o que
 * sobra dela. VORGAZHEK, o Arauto, não deixou a esposa morrer: em Cinzária os velhos viram estátuas de cinza acordadas.
 *
 * Pesquisa usada (nada inventado no vazio):
 *  - Crieur des morts / clocheteur des trépassés: na França medieval (e na Normandia até a Revolução), um homem pago
 *    andava pelas ruas com uma sineta anunciando o nome de quem tinha morrido e a hora do enterro; na Grã-Bretanha, o
 *    "dead bell" de mão fazia o mesmo. Daí o ARAUTO: trinta anos dizendo nomes. Quando foi a vez da Isaura, a mão não tocou.
 *  - Batismo dos sinos: cada sino recebe um nome (de santo, ou escolhido por um padrinho) gravado na borda de baixo. Daí a
 *    FORJA DOS SINOS na estrada: os moldes quebrados (São Brás, Bendita, a Pequena) e o maior, inteiro, com "ISAURA". O
 *    sino da torre é o dela; o Fundidor guardou o badalo.
 *  - Toraja (Sulawesi): o morto é tratado como "doente" (to makula') e fica em casa, alimentado, até o enterro. Daí os
 *    velhos sentados nas portas, de pé há trinta anos, e as famílias que pagam a "vela do mês" para eles não irem.
 *  - Moldes de Pompeia (Fiorelli, 1863): gesso no oco que os corpos deixaram na cinza. Daí o corpo de cinza que cai aos
 *    pedaços (o joelho do Anselmo na estrada) e o fim deles: viram pó quando o sino toca.
 *  - Cruzes de beira de estrada (alminhas, capelinhas; herança portuguesa desde o Brasil Colônia, Câmara Cascudo): marcam
 *    onde alguém morreu na estrada. Daí AS CRUZES: muitas até trinta anos atrás, depois nenhuma.
 *  - Carpideiras e incelências: cantoras pagas para chorar o morto; versos curtos repetidos em volta do corpo. Daí a
 *    SOCORRO, carpideira sem trabalho há trinta anos, que quer cantar para a mãe.
 *  - Sakurajima: as casas ensacam a cinza que cai em sacos amarelos do governo e deixam nos pontos de coleta. Daí o TITO
 *    com os sacos amarelos da avó ("ela perde um pouco todo dia").
 *  - Saint-Pierre, 1902 (Pelée): Ludger Sylbaris sobreviveu numa cela de paredes grossas cuja única abertura dava para o
 *    lado oposto ao vulcão. Daí a cela virada de costas para o fogo, dentro do vulcão.
 *  - Heimaey, 1973: a cidade inteira saiu de noite pela estrada e pelos barcos quando a terra abriu. Daí a fuga para o leste
 *    quando o vulcão engole Cinzária.
 *  - Compadre de fogueira (São João, sertão): dois de mãos dadas pulam a fogueira três vezes e viram parentes "como
 *    escolher um irmão". Daí a MEMÓRIA DA LIRA: ela tinha medo do fogo e pulou de olho fechado, apertando a mão dele.
 *
 * Este arquivo: dados (puros, testados em node) + falas + construtor das malhas (recebe THREE).
 */
import { CITY2, CITY_PROPS, TRAIL2 } from './jornada3d.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fz = o => Object.freeze(o);
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const C = { x: CITY2.x, z: CITY2.z };

/* ===================== LUGARES (na estrada e na cidade) ===================== */
/** Na estrada (s = metros desde a Garganta): cruzes 128 · família 415 · mirante 685 · forja 938 · marco 1114 · cidade 1225. */
export const CRUZES = fz({ x: -236, z: -40, crosses: Object.freeze([[-222, -43.5], [-226, -42], [-229.5, -41.6], [-233, -40.4], [-237, -38.8], [-240.5, -37.6], [-244, -36.8], [-247.5, -36], [-251.5, -35.4]].map(p => Object.freeze(p))) });
export const FAMILIA = fz({ x: -503, z: -46, chair: fz({ x: -503.5, z: -44.2 }), dario: fz({ x: -501, z: -46.8 }), bela: fz({ x: -505.6, z: -46.4 }),
  foes: Object.freeze([[-511, -50], [-513.5, -54.5], [-514, -46.5]].map(([x, z]) => fz({ x, z }))) });
export const MIRANTE = fz({ x: -750, z: -46, mira: fz({ x: -754, z: -43 }), ash: fz({ x: -756.5, z: -45.5 }) });
export const FORJA = fz({ x: -1000, z: -6, furnace: fz({ x: -1004, z: 1 }), anvil: fz({ x: -998.5, z: -7.5 }), mold: fz({ x: -995.5, z: -1.5 }), molds: Object.freeze([[-1001.5, -12], [-997, -12.6], [-993.2, -9.4]].map(p => Object.freeze(p))) });
export const MARCO = fz({ x: -1154, z: -53, anselmo: fz({ x: -1152.4, z: -54.6 }) });
/** A torre do sino da praça (jornada3d.js) e o quadro do Arauto ao pé dela. */
export const TORRE = fz({ x: CITY_PROPS.tower.x, z: CITY_PROPS.tower.z, ring: fz({ x: CITY_PROPS.tower.x - 1.2, z: CITY_PROPS.tower.z - 3.3 }), board: fz({ x: CITY_PROPS.tower.x + 3.1, z: CITY_PROPS.tower.z - 1.6 }) });
/** Os de cinza nas portas da praça (frente das casas, olhando para a fonte). joana = mãe da Socorro; lurdes = avó do Tito. */
const door = (x, z, id, name) => fz({ x, z, yaw: yawTo({ x, z }, C), id, name });
export const ESTATUAS = Object.freeze([
  door(-1267.9, -53.7, 'joana', 'Joana'), door(-1255.7, -79.6, 'lurdes', 'Lurdes'),
  door(-1273.3, -76.3, 'oleiro', 'Bertoldo'), door(-1236.4, -53.7, 'tecela', 'Cândida'), door(-1287.8, -52.2, 'pescador', 'Inácio'), door(-1239.8, -83.6, 'parteira', 'Quitéria')
]);
export const SOCORRO = fz({ x: -1265.4, z: -55.6, yaw: yawTo({ x: -1265.4, z: -55.6 }, { x: -1267.9, z: -53.7 }) });
export const TITO = fz({ x: -1253.2, z: -78.2, yaw: yawTo({ x: -1253.2, z: -78.2 }, { x: -1255.7, z: -79.6 }), bags: Object.freeze([[-1254.2, -80.9], [-1253.4, -81.5], [-1252.5, -80.6]].map(p => Object.freeze(p))) });
/** O saco que o vento levou: na trilha de pegadas, a caminho da boca do vulcão. */
export const SACO = fz({ x: (TRAIL2[0][0] + TRAIL2[1][0]) / 2 - 1.5, z: (TRAIL2[0][1] + TRAIL2[1][1]) / 2 });
/** A família volta para a cidade se o herói derruba os Cobradores: fica na rua principal, perto da fonte. */
export const FAMILIA_CIDADE = fz({ x: -1240, z: -71, chair: fz({ x: -1240.6, z: -72.6 }), dario: fz({ x: -1238.2, z: -70.4 }), bela: fz({ x: -1242.6, z: -70.2 }) });

/** Eventos únicos (chegar perto). */
export const BRASA_EVENTS = Object.freeze([
  { id: 'cruzes', x: CRUZES.x, z: CRUZES.z, r: 16, title: 'AS CRUZES DA ESTRADA', line: 'Cruzes de madeira na beira da estrada, uma para cada um que morreu nela. Velas derretidas, flores secas. Depois da última, a estrada segue sem nenhuma.' },
  { id: 'familia', x: FAMILIA.x, z: FAMILIA.z, r: 30, title: 'A CADEIRA DE ARRUAR', line: 'Um homem e uma menina carregam uma velha numa cadeira com varas. A pele dela é cinza e solta poeira quando a cadeira balança. Ela está de olhos abertos.' },
  { id: 'forja', x: FORJA.x, z: FORJA.z, r: 26, title: 'A FORJA DOS SINOS', line: 'Uma forja na cinza, fria há anos. Moldes de barro rachados, do tamanho de sinos. No chão, bronze derretido em gotas grossas, como cera de vela.' },
  { id: 'marco', x: MARCO.x, z: MARCO.z, r: 18, title: 'O MARCO DE CINZÁRIA', line: 'Um marco de pedra na entrada da cidade. Alguém riscou uma palavra da inscrição até sumir.' },
  { id: 'quadro', x: TORRE.board.x, z: TORRE.board.z, r: 9, title: 'A TORRE DO SINO', line: 'O sino da torre está lá em cima, mas não tem badalo. Ao pé da torre, um quadro do Arauto.' }
].map(fz));
/** Textos curtos para ler de perto (botão LER). */
export const BRASA_READABLES = Object.freeze([
  { id: 'cruzes', x: CRUZES.crosses[4][0], z: CRUZES.crosses[4][1] + 1.6, r: 5, who: 'As cruzes', text: '"Bastião, tropeiro. Caiu do cavalo." "Dona Ritinha. Ia ver a filha." "Menino do Chico, 9 anos." A última, nova, de trinta anos atrás: "Mestre Abdias, sineiro. Quem tocou por ele foi o Arauto." Depois dela, nenhuma.' },
  { id: 'molde', x: FORJA.mold.x, z: FORJA.mold.z, r: 4.2, who: 'Moldes de sino', text: 'Os sinos de Cinzária foram derretidos aqui. Nos cacos dos moldes ainda se leem os nomes de batismo, gravados na borda: "SÃO BRÁS" · "BENDITA" · "A PEQUENA". O maior molde está inteiro. Na borda: "ISAURA". Esse sino não está aqui.' },
  { id: 'marco', x: MARCO.x, z: MARCO.z + 1.4, r: 4, who: 'Marco de pedra', text: '"CINZÁRIA · ONDE O SINO CHAMA." A palavra "CHAMA" foi raspada a faca. Por cima, em carvão: "NÃO CHAMA MAIS."' },
  { id: 'quadro', x: TORRE.board.x, z: TORRE.board.z, r: 3.6, who: 'Quadro do Arauto', text: '"VELA DO MÊS: uma moeda por cada um que não vai. Quem não paga a vela, o Arauto vem buscar. — VORGAZHEK, Arauto de Cinzária." Embaixo, uma lista de casas riscadas. Ao lado de cada uma: "levado ao vulcão".' }
].map(fz));
/** Checkpoints de queda/retorno nos lugares novos (a jornada já tem os dela). */
export const BRASA_POIS = Object.freeze([
  { id: 'brasa-cruzes', name: 'As Cruzes da Estrada', x: CRUZES.x, z: CRUZES.z, kind: 'secret', revealRadius: 26 },
  { id: 'brasa-forja', name: 'A Forja dos Sinos', x: FORJA.x, z: FORJA.z, kind: 'camp', revealRadius: 30 },
  { id: 'brasa-marco', name: 'Marco de Cinzária', x: MARCO.x, z: MARCO.z, kind: 'clearing', revealRadius: 22 }
].map(fz));

/* ===================== FALAS ===================== */
/** 'heroi' vira o nome do jogador. */
export function familiaBarkLines() {
  return [
    { who: 'Cobrador da Vela', text: 'Pode dar meia-volta. A velha é de Cinzária, a vela dela é do Arauto. Ninguém leva vela embora.' },
    { who: 'Dário', text: 'Ela é a minha avó! Ela pediu, moço. Trinta anos sentada naquela porta, e a única coisa que ela pediu foi ir embora.' },
    { who: 'Cobrador da Vela', text: 'Então paga a saída. Uma moeda por cada ano que ela devia estar morta. Ou a menina vem trabalhar no lugar.' }
  ];
}
export const FAMILIA_LINES = Object.freeze({
  after: [
    { who: 'Bela', text: 'Vó! Vó, eles foram embora. Já pode olhar.' },
    { who: 'Benta', text: 'Eu tava olhando, menina. Faz trinta anos que eu não consigo fechar o olho. Moço, obrigada. Você bate bem.' },
    { who: 'heroi', text: 'Pra onde vocês tão indo com ela nessa cadeira?' },
    { who: 'Dário', text: 'Pro leste. Dizem que lá as vilas ainda têm sino. A gente queria achar um, e pedir pra alguém falar o nome dela direito.' },
    { who: 'Benta', text: 'Benta. O meu nome é Benta. Mas fala alto, que a cinza entope o ouvido.' },
    { who: 'heroi', text: 'E o sino de Cinzária? Não dava pra usar o de vocês?' },
    { who: 'Dário', text: 'Tá na torre, mas mudo. O Arauto arrancou o badalo quando a esposa dele morreu. Desde aquele dia ninguém mais foi embora.' },
    { who: 'heroi', text: 'Eu tô indo pra lá, atrás da minha irmã. Se eu encontrar esse badalo, eu toco.' },
    { who: 'Dário', text: '…Então a gente volta. Se aquele sino tocar, eu quero ela pertinho. É o sino da rua dela.' },
    { who: 'Dário', text: 'Leva isso. É a moeda da vela deste mês. Se você conseguir, ninguém mais vai precisar pagar.' }
  ],
  city: [{ who: 'Dário', text: 'Voltamos, viu? Ficamos perto da torre, como eu falei. Ela tá ansiosa, do jeito dela.' }, { who: 'Benta', text: 'Benta, hein, moço. Não vai trocar o meu nome na hora. Eu esperei muito.' }]
});
export const FAMILIA_REWARD = fz({ coins: 5, xp: 60 });
/** A Mira no mirante da serra: daqui se vê a fumaça do vulcão e a cidade. A pergunta do ato. */
export function miraMiranteLines() {
  return [
    { who: 'Mira', text: 'Demorou. Eu falei que a gente se via no oeste, mas achei que você vinha mais rápido.' },
    { who: 'heroi', text: 'Parei pra ajudar uma família na estrada.' },
    { who: 'Mira', text: 'Claro que parou. Olha lá embaixo: a fumaça é o vulcão, e a cidade é Cinzária. Faz trinta anos que ninguém morre lá.' },
    { who: 'heroi', text: 'E isso é ruim?' },
    { who: 'Mira', text: 'Eu também achei que era bom, até ver. Eles não morrem, mas também não ficam vivos. Vai lá e me diz.' },
    { who: 'Mira', text: 'O Bispo deles é o VORGAZHEK. Era o Arauto da cidade: andava com uma sineta e dizia o nome de quem tinha morrido, pra família se despedir.' },
    { who: 'heroi', text: 'E o que ele tem a ver com a Lira?' },
    { who: 'Mira', text: 'A página da tua irmã passou pela mão dele. No livro do celeiro tava escrito: "Garantia repassada ao oeste." Depois disso, não tinha mais nada.' },
    { who: 'heroi', text: 'Mira, fala a verdade. A Lira está viva?' },
    { who: 'Mira', text: 'Em Cinzária, todo mundo está. Desculpa, é ruim, eu sei. Eu não tenho resposta melhor. O Arauto tem.' },
    { who: 'Mira', text: 'Dentro do vulcão ele guarda os livros. Eu vou na frente, tem página lá que eu também quero. Não morre antes de chegar.' }
  ];
}
/** Anselmo, sentado no marco: está indo para o sul (é ele que o herói reencontra no Coliseu, no Ato V). */
export const ANSELMO_LINES = Object.freeze({
  first: [
    { who: 'Anselmo', text: 'Ô, moço. Faz um favor pra um velho: que dia é hoje?' },
    { who: 'heroi', text: 'Não sei dizer. Perdi a conta na estrada.' },
    { who: 'Anselmo', text: 'Ah, então somos dois. Depois de uns anos todo dia fica parecendo o mesmo. Senta aí, se quiser.' },
    { who: 'Anselmo', text: 'Cento e dez anos eu tinha quando o sino parou. Já tinha me despedido de todo mundo. Tava até de roupa nova. E aí… nada.' },
    { who: 'Anselmo', text: 'Hoje eu tenho cento e quarenta. A pele virou cinza. Olha ali na estrada: é um pedaço do meu joelho. Deixa, não dói.' },
    { who: 'heroi', text: 'E pra onde o senhor tá indo desse jeito?' },
    { who: 'Anselmo', text: 'Pro sul. Tem um Coliseu lá que dá o que a pessoa pedir, se ela ganhar. Eu não luto nada, mas tempo eu tenho.' },
    { who: 'heroi', text: 'O que o senhor vai pedir?' },
    { who: 'Anselmo', text: 'Deitar e não acordar. Minha mulher tá me esperando faz quarenta e dois anos. Ela nunca gostou de atraso.' }
  ],
  again: [{ who: 'Anselmo', text: 'Pode ir, moço. Eu só tô juntando coragem pra levantar. Com esse joelho, levantar é metade da viagem.' }]
});
/** A forja dos sinos: a fita da Lira amarrada na bigorna. A memória do ato (a Lira com medo do fogo). */
export function forjaMemoryLines() {
  return [
    { who: 'heroi', text: 'Tem uma fita amarrada na bigorna. Amarela.' },
    { who: 'heroi', text: 'É dela. Fui eu que dei esse nó, ela nunca aprendeu a dar.' },
    { who: 'heroi', text: '(Noite de São João, na praça. A fogueira alta, todo mundo pulando. A Lira atrás de mim, agarrada na minha camisa.)' },
    { who: 'Lira', text: 'Eu não vou. Queima.' },
    { who: 'heroi', text: '(Me dá a mão. A gente pula junto, três vezes. Aí você vira minha comadre de fogueira.)' },
    { who: 'Lira', text: 'Eu já sou tua irmã, bobo.' },
    { who: 'heroi', text: '(Então fica sendo as duas coisas. Vai, no três. Eu não solto.)' },
    { who: 'Lira', text: 'Se você soltar eu conto pra vila inteira que você tem medo de galinha.' },
    { who: 'heroi', text: 'Ela pulou de olho fechado, apertando a minha mão até doer. E depois quis ir de novo.' },
    { who: 'heroi', text: 'Trouxeram ela pra cá. Do lado de uma forja acesa, e eu não tava pra dar a mão. Ela deixou a fita pra eu achar. Eu achei, Lira.' }
  ];
}
/** Socorro, a carpideira: trinta anos sem cantar. Quer que o nome da mãe esteja no livro do Arauto, para ela ser chamada. */
export const SOCORRO_LINES = Object.freeze({
  ask: [
    { who: 'Socorro', text: 'Pode chegar, ela não estranha visita. Essa é a minha mãe, a Joana. Ela não fala mais, mas escuta tudo. Né, mãe?' },
    { who: 'Socorro', text: 'Eu era carpideira. As famílias me pagavam pra cantar pros mortos, pra ninguém ir embora no silêncio. Eu sabia todas as incelências.' },
    { who: 'Socorro', text: 'Aí pararam de morrer, e eu parei de cantar. Trinta anos. Outro dia fui cantar pra ela e só lembrei o começo.' },
    { who: 'heroi', text: 'E a senhora queria que ela pudesse ir?' },
    { who: 'Socorro', text: 'Eu queria que ela pudesse escolher. O Arauto tem um livro com o nome de quem já devia ter ido. Se você entrar lá, olha pra mim?' },
    { who: 'Socorro', text: 'Joana, da casa da estalagem. Se tiver o nome dela, quer dizer que o sino chama ela quando voltar. Aí eu me preparo.' }
  ],
  remind: [{ who: 'Socorro', text: 'O livro fica lá dentro do vulcão, atrás de uma porta trancada, é o que dizem. Joana, da casa da estalagem. Não esquece, por favor.' }],
  tell: [
    { who: 'heroi', text: 'Dona Socorro, eu achei. "Joana, da casa da estalagem." Tá logo nas primeiras páginas.' },
    { who: 'Socorro', text: '…Então ela vai. Eu pedi pra você olhar e agora não sei se queria saber. Que coisa, né.' },
    { who: 'Socorro', text: 'Não, foi bom. Agora dá tempo de pentear o cabelo dela. E quando o sino tocar eu canto, lembrando ou não lembrando.' },
    { who: 'Socorro', text: 'Fica com isso. Era pra pagar a vela do mês que vem. Se Deus quiser, não vai ter vela no mês que vem.' }
  ],
  after: [{ who: 'Socorro', text: 'Uma incelência pra quem vai embora… quem chamou foi o sino… Tá voltando, viu? Um pedacinho por dia.' }]
});
export const SOCORRO_REWARD = fz({ coins: 6, xp: 60 });
/** Tito: junta a cinza que cai da avó em sacos amarelos. O vento levou um. Em troca, conta da menina da fita. */
export const TITO_LINES = Object.freeze({
  ask: [
    { who: 'Tito', text: 'Não pisa aí! É a minha vó!' },
    { who: 'Tito', text: 'Ela vai soltando cinza, um pouquinho todo dia. Aí eu varro e guardo nos saquinhos. São amarelos pra eu não perder.' },
    { who: 'Tito', text: 'Só que ontem o vento levou um. Era a mão esquerda dela, a que fazia carinho. Voou pro sudoeste, pra trilha das pegadas.' },
    { who: 'Tito', text: 'Minha mãe não deixa eu ir lá por causa dos Cobradores. Você vai pra lá? Se achar, traz pra mim?' }
  ],
  remind: [{ who: 'Tito', text: 'É um saco amarelo, com barbante. Deve tá na trilha das pegadas, pro sudoeste. Eu tô vigiando os outros.' }],
  give: [
    { who: 'Tito', text: 'É esse! É esse mesmo, olha o meu nó! Vó, o moço achou a tua mão! Brigado, brigado!' },
    { who: 'Tito', text: 'Moço, você também perdeu alguém, né? Você fica olhando pra todo lado igual eu fiquei ontem.' },
    { who: 'heroi', text: 'Perdi. A minha irmã. Ela tem doze anos e usa uma fita amarela no cabelo.' },
    { who: 'Tito', text: 'A menina da fita! Eu vi da janela! Passou de noite com os Cobradores. Eles tinham parado na forja da estrada.' },
    { who: 'Tito', text: 'O moço da forja contou que ela gritou tanto que eles apagaram o fogo só pra ela parar. Aí foram pela trilha de trás, pro vulcão.' },
    { who: 'Tito', text: 'E ela tava viva. Viva viva, não que nem a vó. Ela até mostrou a língua pra um deles.' }
  ],
  after: [{ who: 'Tito', text: 'Já contei os saquinhos, agora tem todos. Quando a vó for embora, ela vai inteira.' }]
});
export const TITO_REWARD = fz({ coins: 4, xp: 50 });
export const SACO_LINE = 'Um saquinho amarelo, com um nó de criança, preso numa pedra da trilha. Não pesa quase nada.';

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g; gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function paintTexture(THREE, lines, { w = 512, h = 256, bg = '#cdb48a', fg = '#3b2414', font = 'bold 40px serif', grime = .25, strike = -1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const R = rng(lines.join('').length * 31 + w); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(40,25,10,${R() * grime})`; g.fillRect(R() * w, R() * h, 2 + R() * 18, 1 + R() * 6); }
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const lh = h / (lines.length + 1);
  lines.forEach((l, i) => { g.fillText(l, w / 2, lh * (i + 1)); if (i === strike) { const m = g.measureText(l).width; g.fillRect(w / 2 - m / 2 - 6, lh * (i + 1) - 4, m + 12, 9); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Perfil de sino (raio, altura) para LatheGeometry: ombro redondo, cintura, boca aberta. */
const BELL = [[0, 1.62], [.3, 1.6], [.46, 1.48], [.52, 1.2], [.56, .8], [.66, .42], [.86, .12], [.98, 0]];

/**
 * Props do Ato II. heightAt(x, z) = altura do chão da jornada. Devolve root (estrada), city (some quando a cidade é
 * engolida), buried (aparece quando ela é engolida), solids e solidAt.
 */
export function createBrasaProps(THREE, { heightAt, low = false } = {}) {
  const root = new THREE.Group(); root.name = 'ato2-brasa';
  const city = new THREE.Group(); city.name = 'ato2-brasa-cidade'; root.add(city);
  const buried = new THREE.Group(); buried.name = 'cinzaria-engolida'; buried.visible = false; root.add(buried);
  const solids = [], R = rng(421);
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
  const wood = std(0x5a4030), woodDark = std(0x3a2a20), stone = std(0x6a625a, { flatShading: true }), soot = std(0x2c2724, { flatShading: true }), clay = std(0x9a6a48, { flatShading: true });
  const bronze = std(0x8a6a34, { metalness: .7, roughness: .42 }), cloth = std(0x9a8f7a, { side: THREE.DoubleSide }), wax = std(0xe8dcc0, { emissive: 0x3a2a10, emissiveIntensity: .4 });
  const yellow = std(0xd8b22a, { emissive: 0x2a1e00, emissiveIntensity: .25 });
  const panel = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }));
  const place = (o, x, z, yaw = 0, dy = 0, parent = root) => { o.position.set(x, heightAt(x, z) + dy, z); o.rotation.y = yaw; parent.add(o); return o; };
  const flameTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.35, 'rgba(255,170,60,.85)'); gr.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const flames = [];
  const flame = (parent, x, y, z, s = .32) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.scale.setScalar(s); sp.position.set(x, y, z); parent.add(sp); flames.push(sp); return sp; };
  const candle = (parent, x, z, lit = true) => { const g = new THREE.Group(), y = heightAt(x, z); g.position.set(x, y, z); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .24, 7), wax).translateY(.12)); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .04, 8), clay).translateY(.02)); if (lit) flame(g, 0, .33, 0, .26); parent.add(g); return g; };

  /* As Cruzes da Estrada: cruzes de madeira (duas com capelinha de telhado), velas derretidas, flores secas; e a estaca
     sem nada depois da última. */
  { const parts = [], roofs = [];
    CRUZES.crosses.forEach(([x, z], i) => { const y = heightAt(x, z), h = 1.1 + R() * .5, tilt = (R() - .5) * .16, yaw = .15 + (R() - .5) * .3;
      if (i === CRUZES.crosses.length - 1) { parts.push({ g: new THREE.BoxGeometry(.09, .9, .09), m: M(x, y + .45, z, 0, yaw, tilt) }); solids.push({ x, z, r: .2 }); return; }
      parts.push({ g: new THREE.BoxGeometry(.1, h, .08), m: M(x, y + h / 2, z, 0, yaw, tilt) }, { g: new THREE.BoxGeometry(.56, .09, .08), m: M(x, y + h * .74, z, 0, yaw, tilt) });
      if (i === 2 || i === 6) { roofs.push({ g: new THREE.BoxGeometry(.5, .5, .38), m: M(x - .5, y + .25, z + .2, 0, yaw, 0) }, { g: new THREE.ConeGeometry(.42, .3, 4), m: M(x - .5, y + .65, z + .2, 0, yaw + Math.PI / 4, 0) }); solids.push({ x: x - .5, z: z + .2, r: .35 }); }
      solids.push({ x, z, r: .18 });
      if (i % 2 === 0) candle(root, x + .25, z - .3, false); });
    const cm = new THREE.Mesh(mergeGeos(THREE, parts), wood); cm.castShadow = true; cm.name = 'cruzes-da-estrada'; root.add(cm);
    const rm = new THREE.Mesh(mergeGeos(THREE, roofs), stone); rm.name = 'capelinhas'; root.add(rm);
    const fl = []; for (let i = 0; i < 26; i++) { const [x, z] = CRUZES.crosses[i % 8]; fl.push({ g: new THREE.IcosahedronGeometry(.09, 0), m: M(x + (R() - .5) * .7, heightAt(x, z) + .05, z - .35 + (R() - .5) * .4) }); }
    const fm = new THREE.Mesh(mergeGeos(THREE, fl), std(0x8a5a3a, { flatShading: true })); fm.name = 'flores-secas'; root.add(fm); }

  /* A cadeira de arruar da família (a velha vai sentada nela; o NPC é posto por cima no mundo). */
  const cadeira = (parent, at, yaw) => { const g = new THREE.Group(), parts = [];
    parts.push({ g: new THREE.BoxGeometry(.6, .06, .6), m: M(0, .42, 0) }, { g: new THREE.BoxGeometry(.6, .7, .06), m: M(0, .78, -.3) });
    for (const [x, z] of [[-.27, -.27], [.27, -.27], [-.27, .27], [.27, .27]]) parts.push({ g: new THREE.BoxGeometry(.06, .42, .06), m: M(x, .21, z) });
    for (const s of [-1, 1]) parts.push({ g: new THREE.CylinderGeometry(.04, .04, 3.2, 6), m: M(s * .38, .5, 0, Math.PI / 2, 0, 0) });
    g.add(new THREE.Mesh(mergeGeos(THREE, parts), wood)); g.name = 'cadeira-de-arruar'; place(g, at.x, at.z, yaw, 0, parent); solids.push({ x: at.x, z: at.z, r: .5, tag: parent === city ? 'chair-city' : 'chair-road' }); return g; };
  const cadeiraEstrada = cadeira(root, FAMILIA.chair, Math.PI / 2), cadeiraCidade = cadeira(city, FAMILIA_CIDADE.chair, -Math.PI / 2);

  /* O mirante: cinza de uma fogueira apagada e a mochila da Mira (ela some depois da conversa; o resto fica). */
  { const g = new THREE.Group(), st = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; st.push({ g: new THREE.DodecahedronGeometry(.16, 0), m: M(Math.cos(a) * .5, .08, Math.sin(a) * .5, R(), R(), R()) }); }
    g.add(new THREE.Mesh(mergeGeos(THREE, st), stone)); const ash = new THREE.Mesh(new THREE.CircleGeometry(.42, 10), soot); ash.rotation.x = -Math.PI / 2; ash.position.y = .03; g.add(ash);
    g.name = 'fogueira-da-mira'; place(g, MIRANTE.ash.x, MIRANTE.ash.z); }

  /* A Forja dos Sinos: forno de pedra com boca escura e chaminé, bigorna com a fita amarela, moldes quebrados e o molde
     inteiro do sino ISAURA, gotas de bronze no chão e um monte de escória. */
  let fita = null;
  { const f = FORJA.furnace, g = new THREE.Group(), body = [];
    body.push({ g: new THREE.BoxGeometry(3.4, 2.2, 2.8), m: M(0, 1.1, 0) }, { g: new THREE.CylinderGeometry(.55, .75, 3.6, 7), m: M(.9, 3.8, -.6) });
    g.add(new THREE.Mesh(mergeGeos(THREE, body), soot)); const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshBasicMaterial({ color: 0x0a0605 })); mouth.position.set(0, .8, 1.41); g.add(mouth);
    g.name = 'forja-dos-sinos'; place(g, f.x, f.z, yawTo(f, FORJA), -.1); solids.push({ x: f.x, z: f.z, r: 2 });
    const a = FORJA.anvil, ag = new THREE.Group(); ag.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.CylinderGeometry(.28, .34, .6, 8), m: M(0, .3, 0) }, { g: new THREE.BoxGeometry(.9, .26, .34), m: M(0, .73, 0) }, { g: new THREE.ConeGeometry(.17, .5, 6), m: M(.62, .73, 0, 0, 0, -Math.PI / 2) }]), std(0x34302c, { metalness: .6, roughness: .5 })));
    fita = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .012), yellow); fita.position.set(-.2, .62, .18); fita.rotation.z = .25; ag.add(fita);
    const knot = new THREE.Mesh(new THREE.TorusGeometry(.06, .02, 5, 10), yellow); knot.position.set(-.22, .86, .18); ag.add(knot);
    ag.name = 'bigorna-com-a-fita'; place(ag, a.x, a.z, .4); solids.push({ x: a.x, z: a.z, r: .55 });
    const bellGeo = new THREE.LatheGeometry(BELL.map(([r, y]) => new THREE.Vector2(r, y)), 18), broken = [];
    FORJA.molds.forEach(([x, z], i) => { const s = .7 + i * .12; broken.push({ g: bellGeo, m: M(x, heightAt(x, z) - .15, z, (R() - .5) * 1.4 + (i === 1 ? Math.PI / 2 : 0), R() * 6, (R() - .5) * .5, s, s, s) }); solids.push({ x, z, r: .75 * s }); });
    const bm = new THREE.Mesh(mergeGeos(THREE, broken), clay); bm.name = 'moldes-quebrados'; root.add(bm);
    const mg = new THREE.Group(), big = new THREE.Mesh(bellGeo, clay); big.scale.setScalar(1.25); mg.add(big);
    const name = panel(paintTexture(THREE, ['ISAURA'], { w: 256, h: 64, bg: '#9a6a48', fg: '#3a1e10', font: 'bold 42px serif', grime: .35 }), .9, .22); name.position.set(0, .3, 1.08); name.rotation.x = -.42; mg.add(name);
    mg.name = 'molde-isaura'; place(mg, FORJA.mold.x, FORJA.mold.z, yawTo(FORJA.mold, FORJA) + .3); solids.push({ x: FORJA.mold.x, z: FORJA.mold.z, r: 1.3 });
    const drops = []; for (let i = 0; i < 22; i++) { const x = FORJA.x + (R() - .5) * 9, z = FORJA.z + (R() - .5) * 7; drops.push({ g: new THREE.SphereGeometry(.09 + R() * .1, 6, 4), m: M(x, heightAt(x, z) + .02, z, 0, 0, 0, 1.4, .45, 1.2) }); }
    const dm = new THREE.Mesh(mergeGeos(THREE, drops), bronze); dm.name = 'gotas-de-bronze'; root.add(dm);
    const slag = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 1), soot); slag.scale.set(1.5, .55, 1.2); slag.name = 'escoria'; place(slag, FORJA.x - 7, FORJA.z + 3.5, 0, .1); solids.push({ x: FORJA.x - 7, z: FORJA.z + 3.5, r: 1.6 }); }

  /* O marco de pedra na entrada de Cinzária (a palavra riscada). */
  { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.6, .38), stone); s.position.y = .8; s.castShadow = true; g.add(s);
    const p = panel(paintTexture(THREE, ['CINZÁRIA', 'ONDE O SINO', 'CHAMA'], { w: 256, h: 256, bg: '#6a625a', fg: '#1e1a16', font: 'bold 36px serif', grime: .4, strike: 2 }), .7, .7); p.position.set(0, 1.05, .2); g.add(p);
    g.name = 'marco-de-cinzaria'; place(g, MARCO.x, MARCO.z, yawTo(MARCO, { x: MARCO.x + 10, z: MARCO.z - 6 })); solids.push({ x: MARCO.x, z: MARCO.z, r: .55 });
    const knee = new THREE.Mesh(new THREE.DodecahedronGeometry(.11, 0), std(0x9a948c, { flatShading: true })); knee.name = 'joelho-de-cinza'; place(knee, MARCO.x + 3.2, MARCO.z - 3.4, 0, .06); }

  /* Na cidade: a vela acesa ao lado de cada um de cinza, o quadro do Arauto ao pé da torre, os sacos amarelos do Tito. */
  for (const e of ESTATUAS) { const sx = e.x + Math.sin(e.yaw + 1.4) * .75, sz = e.z + Math.cos(e.yaw + 1.4) * .75; candle(city, sx, sz, true); }
  { const g = new THREE.Group(); g.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.14, 2, .14), m: M(-.7, 1, 0) }, { g: new THREE.BoxGeometry(.14, 2, .14), m: M(.7, 1, 0) }]), woodDark));
    const p = panel(paintTexture(THREE, ['VELA DO MÊS', 'UMA MOEDA POR CADA UM', 'QUE NÃO VAI', '— O ARAUTO'], { w: 512, h: 320, bg: '#d0bf98', fg: '#3a1a0c', font: 'bold 34px serif' }), 1.5, .95); p.position.set(0, 1.45, .08); g.add(p);
    g.name = 'quadro-do-arauto'; place(g, TORRE.board.x, TORRE.board.z, yawTo(TORRE.board, C), 0, city); solids.push({ x: TORRE.board.x, z: TORRE.board.z, r: .5, tag: 'city' }); }
  const bagGeo = new THREE.SphereGeometry(.2, 8, 6);
  { const bags = TITO.bags.map(([x, z], i) => ({ g: bagGeo, m: M(x, heightAt(x, z) + .16, z, 0, i, 0, 1, 1.3 - i * .12, 1) })); const bm = new THREE.Mesh(mergeGeos(THREE, bags), yellow); bm.name = 'sacos-amarelos'; city.add(bm); }
  const saco = new THREE.Mesh(bagGeo, yellow); saco.scale.set(1, 1.2, 1); saco.name = 'saco-amarelo-perdido'; place(saco, SACO.x, SACO.z, 0, .18);

  /* Cinzária engolida (depois do Ato II): crosta de cinza com rachaduras de lava esfriando, tocos de parede e chaminés
     saindo do chão, e só o alto da torre do sino de fora, com o sino. */
  { const crackTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); const r = rng(77);
      for (let k = 0; k < 70; k++) { let x = r() * 512, y = r() * 512; g.strokeStyle = `rgba(255,${90 + r() * 80 | 0},20,${.5 + r() * .5})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - .5) * 60; y += (r() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
    /* Mod 427: CircleGeometry só tem centro e borda: o miolo virava um cone liso e o chão furava a crosta (o herói parecia afundar no magma). Anéis radiais seguem o relevo. */ const crustGeo = new THREE.RingGeometry(.05, CITY2.r + 4, low ? 32 : 64, low ? 16 : 32); crustGeo.rotateX(-Math.PI / 2);
    { const p = crustGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + C.x, z = p.getZ(i) + C.z, d = Math.hypot(x - C.x, z - C.z); p.setY(i, heightAt(x, z) + .14 + .5 * clamp(1 - d / (CITY2.r + 4), 0, 1) * .3); } crustGeo.computeVertexNormals(); }
    const crust = new THREE.Mesh(crustGeo, new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 1, emissive: 0xff5a10, emissiveMap: crackTex, emissiveIntensity: .9 })); crust.position.set(C.x, 0, C.z); crust.receiveShadow = true; crust.name = 'crosta-de-cinza'; buried.add(crust);
    const stubs = []; const rr = rng(9); for (let i = 0; i < (low ? 18 : 30); i++) { const a = rr() * 6.28, d = 14 + rr() * (CITY2.r - 18), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d; if (Math.abs(z - C.z) < 5 && Math.abs(x - C.x) > 8) continue; const h = .4 + rr() * 1.4, w = 1 + rr() * 2.4;
      stubs.push({ g: new THREE.BoxGeometry(w, h, .4), m: M(x, heightAt(x, z) + h / 2, z, 0, a, (rr() - .5) * .2) }); solids.push({ x, z, r: w * .45, tag: 'buried' }); }
    const sm = new THREE.Mesh(mergeGeos(THREE, stubs), soot); sm.castShadow = true; sm.name = 'tocos-de-parede'; buried.add(sm);
    const tw = CITY_PROPS.tower, tg = new THREE.Group(), th = 4.2; tg.add(new THREE.Mesh(new THREE.BoxGeometry(tw.w, th, tw.w), soot).translateY(th / 2));
    const arch = []; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) arch.push({ g: new THREE.BoxGeometry(.5, 2.4, .5), m: M(x * (tw.w / 2 - .25), th + 1.2, z * (tw.w / 2 - .25)) }); arch.push({ g: new THREE.BoxGeometry(tw.w + .3, .4, tw.w + .3), m: M(0, th + 2.6, 0) });
    tg.add(new THREE.Mesh(mergeGeos(THREE, arch), soot)); const bell = new THREE.Mesh(new THREE.LatheGeometry(BELL.map(([r, y]) => new THREE.Vector2(r * .8, y * .8)), 14), bronze); bell.position.y = th + .9; tg.add(bell);
    tg.name = 'torre-do-sino-enterrada'; place(tg, tw.x, tw.z, 0, -.4, buried); solids.push({ x: tw.x, z: tw.z, r: tw.w * .72, tag: 'buried' });
    for (let i = 0; i < (low ? 4 : 8); i++) { const a = i / 8 * 6.28 + .3, d = 18 + (i % 3) * 14, x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d; flame(buried, x, heightAt(x, z) + .6, z, 1.4 + (i % 2)); } }

  let cityGone = false, family = 'road';
  const active = o => o.tag === 'buried' ? cityGone : o.tag === 'city' ? !cityGone && city.visible : o.tag === 'chair-road' ? family === 'road' : o.tag === 'chair-city' ? family === 'city' && !cityGone : true;
  function solidAt(x, z, pad = .3) { for (const o of solids) { if (!active(o)) continue; const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; } return false; }
  return {
    root, city, buried, solids, fita, saco, cadeiraEstrada, cadeiraCidade, solidAt,
    setCityGone(v) { cityGone = !!v; city.visible = !cityGone; buried.visible = cityGone; },
    get cityGone() { return cityGone; },
    /** onde está a cadeira da família: 'road' (estrada), 'city' (voltou para a cidade) ou 'none' */
    setFamily(where) { family = where; cadeiraEstrada.visible = where === 'road'; cadeiraCidade.visible = where === 'city'; },
    update(dt, t) { for (let i = 0; i < flames.length; i++) { const f = flames[i]; if (!f.parent || !f.parent.visible) continue; f.material.opacity = .75 + Math.sin(t * 9 + i * 1.7) * .2; } if (fita && fita.visible) fita.rotation.z = .25 + Math.sin(t * 2.1) * .12; }
  };
}
