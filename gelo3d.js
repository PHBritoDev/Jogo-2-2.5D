/**
 * Mod 422 — Ato III · O GELO (BIBLIA.md, seção 4): o caminho das pétalas, a cidadela e Invernália. ZAR'KHAEL, a Foice,
 * era o VIGIA DO SOL de Invernália. Na festa da volta do sol, com a cidade inteira ajoelhada na escada da cidadela
 * esperando o primeiro raio, ele viu da torre a peste subindo pela estrada do sul. Fez o pacto: a noite não acaba. O povo
 * está ajoelhado no gelo há cem anos, na noite mais feliz da vida dele, e a lua fina parada no céu é a Foice.
 *
 * Pesquisa usada (nada inventado no vazio):
 *  - Solfest de Longyearbyen (Svalbard, 8 de março): depois da noite polar, o sol é "declarado de volta" quando o primeiro
 *    raio toca a escada do velho hospital; a cidade se junta nos degraus, cantando. Daí a ESCADA DO SOL da cidadela e o
 *    povo ajoelhado nela, virado para o sul (no Ártico, o sol volta pelo sul).
 *  - Soldagen de Tromsø (21 de janeiro) e os "solboller", pães de sol com creme amarelo, assados para o dia em que o sol
 *    volta. Daí o PÃO DE SOL nas cestas da escada e na mão do Bo. A data "21" do calendário da vigia vem daí.
 *  - Rjukan (Noruega): a cidade fica na sombra da montanha de setembro a março. Em 1913 Sam Eyde propôs espelhos no alto
 *    para mandar o sol para a praça; em 1928 fizeram um teleférico para o povo subir até o sol; os espelhos (solspeil)
 *    só vieram em 2013. Daí o ESPELHO do vigia, no alto da torre, e os romeiros da Invernália Baixa que descem uma vez
 *    por ano até as pétalas para ver o sol.
 *  - Comércio de gelo natural da Noruega (c. 1850–1920): blocos serrados à mão nos lagos (Oppegård), arados de gelo e
 *    trenós. Daí o CORTE DO GELO no Espelho Glacial: os Cobradores serram blocos para trocar o gelo que derrete embaixo.
 *  - Eyam (Inglaterra, 1665–66): a vila se fechou na peste; na "pedra da fronteira" com seis furos, as moedas eram
 *    deixadas no vinagre e os vizinhos deixavam comida. Daí a PEDRA DA PESTE no pinhal.
 *  - Hanami e yozakura: as lanternas de papel (bonbori) nas cerejeiras de noite; a flor é bonita porque cai. Daí a
 *    MESTRA do dojo, que recusou ensinar ao vigia como guardar uma flor, e o galho cuja pétala cai no fim.
 *  - Lur de casca de bétula (näverlur): trompa longa usada para sinal e para chamar o povo à festa. Daí a TROMPA do Leif.
 *
 * Personagens novos: Leif (irmão da Mira, ia tocar a trompa), Ragna e Bo (romeiros do sol), a Mestra Chiyo, Eskil (o
 * vendedor de casacos), Sunniva (103 anos; tricota luvas para o pai, Arne, ajoelhado na escada), Haldor (o pescador),
 * Bjørn (o estalajadeiro; a filha Elin está no degrau de baixo), o Capataz do Gelo e Halvard, o vigia (ZAR'KHAEL).
 *
 * Este arquivo: dados (puros, testados em node) + falas + construtor das malhas (recebe THREE).
 */
import { ROUTE, CASTLE, THRONE } from './sakura-route3d.js';
import { TOWN_GUILLOTINE, TOWN_STORY, PLAZA } from './invernalia-town3d.js';

const fz = o => Object.freeze(o);
const r1 = n => Math.round(n * 10) / 10;
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
/** Ponto no trecho i→i+1 da estrada (t de 0 a 1), afastado d metros para um lado (side = +1/−1). */
export function along(i, t, side = 0, d = 0) {
  const a = ROUTE[i], b = ROUTE[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
  return { x: r1(a.x + dx * t + (-dz / l) * side * d), z: r1(a.z + dz * t + (dx / l) * side * d) };
}
const off = (p, dx, dz) => fz({ x: r1(p.x + dx), z: r1(p.z + dz) });

/* ===================== LUGARES ===================== */
/** Na estrada (índices do eixo da rota): Mira 1 · romeiros 5 · galeria 8 · lanterna 13 · dojo 22 · casaco 30 ·
 *  pedra 33 · corte do gelo 41 · vigia 47 · muralha 55 · escada 57–60 · trono 62. */
export const MIRA3 = fz({ ...along(1, .55, 1, 4.5) });
export const ROMEIROS = fz({ ...along(5, .3, -1, 5), ragna: fz(along(5, .3, -1, 5.2)), bo: fz(along(5, .31, -1, 3.8)) });
export const GALERIA = fz({ ...along(8, .72), foes: Object.freeze([along(8, .8, 1, 3), along(8, .83, -1, 3.4), along(8, .87, 1, .5)].map(fz)),
  stumps: Object.freeze([along(8, .7, 1, 7), along(8, .76, 1, 8.5), along(8, .82, -1, 7.5), along(8, .66, -1, 8)].map(fz)),
  baskets: Object.freeze([along(8, .74, 1, 5.6), along(8, .78, -1, 5.8)].map(fz)) });
export const LANTERNA = fz({ ...along(13, .5, 1, 5.5) });
export const PESTE = fz({ ...along(33, .45, 1, 5.2) });
/** O corte do gelo fica na margem do Espelho Glacial (lado +1 é o lago). */
export const CORTE = fz({ ...along(41, .5), foes: Object.freeze([along(41, .55, 1, 3), along(41, .6, -1, 2.5), along(41, .64, 1, .5)].map(fz)),
  sled: fz(along(41, .46, 1, 7)), hole: fz(along(41, .52, 1, 11)), blocks: fz(along(41, .42, 1, 8.5)) });
export const VIGIA = fz({ ...along(47, .3, -1, 5.5) });
export const MURALHA = fz({ ...along(55, .35, -1, 3.2) });

/** A Escada do Sol: a escadaria da frente da cidadela (local z −101 a −41, 12 m de subida), virada para o sul (−z). */
export const ESCADA = fz({ x: CASTLE.x, z0: CASTLE.z - 101, z1: CASTLE.z - 41, y0: CASTLE.y - 12, y1: CASTLE.y, half: 17.5, foot: fz({ x: CASTLE.x, z: CASTLE.z - 108 }) });
/** Altura do degrau (o chão da escada) em z do mundo. */
export function stairY(z) { const t = Math.max(0, Math.min(1, (z - ESCADA.z0) / (ESCADA.z1 - ESCADA.z0))); return ESCADA.y0 + (ESCADA.y1 - ESCADA.y0) * t + .17; }
/** Os ajoelhados (virados escada abaixo, para a boca do vale, por onde o sol volta). Famílias juntas, um corredor livre no meio. lx = deslocamento leste-oeste no eixo da escada; quem sobe tem +x à esquerda. */
const K = (id, name, lx, lz, sex, extra) => fz({ id, name, x: CASTLE.x + lx, z: CASTLE.z + lz, yaw: Math.PI, sex, ...(extra || {}) });
export const AJOELHADOS = Object.freeze([
  K('elin', 'Elin', -4.2, -98.5, 'girl', { hair: 'long', hairColor: 'loiro' }),
  K('arne', 'Arne', 5.2, -95.5, 'man', { hair: 'short', hairColor: 'castanho', beard: 'full' }),
  K('k1', '', -9.5, -92, 'woman', { hair: 'long', hairColor: 'castanho' }),
  K('k2', '', 11.5, -86, 'man', { hair: 'short', hairColor: 'preto' }),
  K('hilda', 'Hilda', 7.6, -77, 'woman', { hair: 'long', hairColor: 'ruivo' }),
  K('k3', '', -12.5, -74, 'boy'),
  K('k4', '', -6.8, -66, 'woman', { hair: 'long', hairColor: 'loiro' }),
  K('k5', '', 13.4, -62, 'man', { hair: 'balding', hairColor: 'grisalho' }),
  K('leif', 'Leif', -4, -52, 'man', { hair: 'short', hairColor: 'loiro' }),
  K('k6', '', 9.8, -50, 'girl'),
  K('k7', '', -6.6, -97, 'woman', { hair: 'long', hairColor: 'castanho' }),
  K('k8', '', 7.4, -96.5, 'boy'),
  K('k9', '', -14.2, -88, 'man', { hair: 'short', hairColor: 'ruivo', beard: 'full' }),
  K('k10', '', -11.8, -87, 'girl', { hair: 'long', hairColor: 'ruivo' }),
  K('k11', '', 14.6, -80, 'woman', { hair: 'long', hairColor: 'preto' }),
  K('k12', '', 4.2, -70, 'man', { hair: 'short', hairColor: 'loiro' }),
  K('k13', '', -15.4, -60, 'woman', { hair: 'long', hairColor: 'grisalho' }),
  K('k14', '', -9.6, -56, 'man', { hair: 'balding', hairColor: 'castanho' }),
  K('k15', '', 5.6, -45, 'woman', { hair: 'long', hairColor: 'castanho' }),
  K('k16', '', -13, -46, 'boy')
].map(k => fz({ ...k, y: r1(stairY(k.z) * 100) / 100 })));
export const LEIF = AJOELHADOS.find(k => k.id === 'leif');
export const ARNE = AJOELHADOS.find(k => k.id === 'arne');
/** O molde da Lira: um bloco de gelo oco em forma de menina, ao pé do trono. */
export const MOLDE = fz({ x: CASTLE.x - 5.2, z: THRONE.z - 9 });
/** Topo da torre do meio (o espelho do vigia) e o ponto onde o primeiro raio bate. */
export const ESPELHO = fz({ x: CASTLE.x, y: CASTLE.y + 29 + 100, z: CASTLE.z + 41 });
/** Na Invernália Baixa: Sunniva (na porta de casa, tricotando), o quadro do degelo (onde ficava a guilhotina). */
export const SUNNIVA = fz({ x: TOWN_STORY.villager.x, z: TOWN_STORY.villager.z, yaw: yawTo(TOWN_STORY.villager, PLAZA) });
export const QUADRO_DEGELO = fz({ x: TOWN_GUILLOTINE.x, z: TOWN_GUILLOTINE.z, yaw: TOWN_GUILLOTINE.yaw });

/** Faixa da estrada onde a noite começa (índice do eixo) e o peso da noite (0 = dia normal, 1 = a noite do vigia). */
export const NIGHT_FROM = 44, NIGHT_FULL = 50;
export function nightWeight(i, inTown) { if (inTown) return 1; if (!(i >= 0)) return 0; return Math.max(0, Math.min(1, (i - NIGHT_FROM) / (NIGHT_FULL - NIGHT_FROM))); }
/** Hora em que a noite do vigia fica parada. */
export const NIGHT_HOUR = 23.4;

/** Eventos únicos (chegar perto). */
export const GELO_EVENTS = Object.freeze([
  { id: 'galeria', x: GALERIA.x, z: GALERIA.z, r: 34, title: 'A GALERIA DAS CEREJEIRAS', line: 'Serrotes, cestos e galhos no chão. Alguém está cortando as cerejeiras em flor.' },
  { id: 'lanterna', x: LANTERNA.x, z: LANTERNA.z, r: 12, title: 'A LANTERNA RISCADA', line: 'Uma lanterna de papel apagada, na beira do lago. Alguém desenhou nela com carvão.' },
  { id: 'peste', x: PESTE.x, z: PESTE.z, r: 14, title: 'A PEDRA DA PESTE', line: 'Uma pedra com seis furos na beira da estrada. Os furos estão cheios de gelo turvo, com moedas dentro.' },
  { id: 'corte', x: CORTE.x, z: CORTE.z, r: 36, title: 'O CORTE DO GELO', line: 'Blocos de gelo serrados do lago, empilhados num trenó. A trilha do trenó sobe para o norte.' },
  { id: 'foice', x: VIGIA.x, z: VIGIA.z, r: 26, title: 'A FOICE', line: 'Daqui pra frente o céu escurece. Em cima da cidadela, uma lua fina como uma foice. Ela não se move.' },
  { id: 'quadro', x: QUADRO_DEGELO.x, z: QUADRO_DEGELO.z, r: 9, title: 'O QUADRO DO DEGELO', line: 'Onde devia estar a forca da vila, um quadro de preços. Pregado pelos Cobradores.' }
].map(fz));
/** Textos curtos para ler de perto (botão LER). */
export const GELO_READABLES = Object.freeze([
  { id: 'lanterna', x: LANTERNA.x, z: LANTERNA.z, r: 3.4, who: 'Lanterna de papel', text: 'Uma casa com fumaça na chaminé. Dois bonecos de palito: um grande, com um arco nas costas, e um pequeno, de trança. O pequeno aponta para o grande. Embaixo, em letra de criança: "VOLTA".' },
  { id: 'peste', x: PESTE.x, z: PESTE.z, r: 3.6, who: 'Pedra da Peste', text: '"Daqui pra cima não passa ninguém do sul. Deixe a moeda no vinagre. A gente deixa o pão." Por baixo, mais novo, riscado a faca: "Ninguém passou. Nem a peste, nem o dia."' },
  { id: 'treno', x: CORTE.sled.x, z: CORTE.sled.z, r: 3.6, who: 'Trenó dos Cobradores', text: '"SUBIR 12 BLOCOS POR NOITE. DEGRAU DE BAIXO PRIMEIRO. SE PINGAR, TROCA. — ORDEM DO VIGIA." No pé da tábua, a contagem: "noite 36.512".' },
  { id: 'vigia', x: VIGIA.x, z: VIGIA.z, r: 3.6, who: 'Posto da vigia', text: 'Um calendário de pau, um risco por noite. Os riscos cobrem o poste, a parede e a porta. No alto, a primeira marca, em tinta: "O SOL VOLTA DIA 21. FESTA NA ESCADA. TRAGAM PÃO."' },
  { id: 'quadro', x: QUADRO_DEGELO.x, z: QUADRO_DEGELO.z, r: 3.8, who: 'Quadro do degelo', text: '"DEGELO DE UM DEGRAU: CEM MOEDAS. QUEM ESCONDE ESTRANGEIRO DE MÃO ACESA, AJOELHA. — OS COBRADORES DA FOICE." Embaixo, uma lista curta. Só um nome tem um risco de "pago": "GERO — 2 invernos."' }
].map(fz));
/** Checkpoints/pontos do mapa nos lugares novos. */
export const GELO_POIS = Object.freeze([
  { id: 'gelo-peste', name: 'A Pedra da Peste', x: PESTE.x, z: PESTE.z, kind: 'secret', revealRadius: 22 },
  { id: 'gelo-corte', name: 'O Corte do Gelo', x: CORTE.x, z: CORTE.z, kind: 'camp', revealRadius: 30 },
  { id: 'gelo-escada', name: 'A Escada do Sol', x: ESCADA.foot.x, z: ESCADA.foot.z, kind: 'village', revealRadius: 30 }
].map(fz));

/* ===================== FALAS ('heroi' vira o nome do jogador) ===================== */
const L = (who, text) => fz({ who, text });
/** A Mira pelas costas do vulcão: quem é o irmão, o que é a escada. */
export const MIRA3_LINES = Object.freeze([
  L('Mira', 'Pelas costas do vulcão. Eu disse que era por aqui.'),
  L('heroi', 'Teu irmão. Como ele se chama?'),
  L('Mira', 'Leif. Ele ia tocar a trompa na festa do sol. Tinha dezenove anos.'),
  L('Mira', 'Em Invernália o sol some atrás da serra no inverno. Quando volta, a cidade inteira sobe a escada da cidadela e espera o primeiro raio, de joelhos.'),
  L('Mira', 'Há cem anos o raio não veio. O vigia do sol fez um pacto e a noite parou. Com todo mundo na escada.'),
  L('heroi', 'Cem anos. E você estava onde?'),
  L('Mira', 'Na Baixa, buscando mel pro pão. Quando subi, o gelo já estava no primeiro degrau.'),
  L('heroi', 'Você não tem cem anos.'),
  L('Mira', 'Cento e dezessete. Não pergunta como.'),
  L('Mira', 'A página diz que a tua irmã foi levada pra lá. Vai pelas pétalas. Eu vou pelo atalho. A gente se acha na escada.')
]);
export const ROMEIROS_LINES = Object.freeze([
  L('Bo', 'Moço! Você vem do sul? Lá tem sol todo dia?'),
  L('Ragna', 'Bo, deixa o homem.'),
  L('Ragna', 'A gente é da Invernália Baixa. Lá é noite faz cem anos. Uma vez por ano a gente desce até as cerejeiras pra ver o sol nascer.'),
  L('Bo', 'Hoje eu vi! É amarelo. Igual o pão.'),
  L('Ragna', 'Pão de sol. A gente assa pra festa do sol todo ano, mesmo sem sol. É teimosia.'),
  L('heroi', 'Por que a noite não acaba?'),
  L('Ragna', 'O vigia. Dizem que, no amanhecer da festa, ele viu alguma coisa subindo a estrada do sul. E não deixou o dia chegar.'),
  L('Ragna', 'Se você vai subir, leva um pão. E, na Baixa, cuidado com quem te ajuda. Lá tudo tem preço. Até o degelo.')
]);
export const ROMEIROS_REWARD = fz({ xp: 40 });
export function galeriaBarkLines() {
  return [L('Cobrador da Foice', 'Mais galho. As flores da escada estão murchando.'),
    L('Cobrador da Foice', 'Ô, você. A festa lá em cima tem que estar igual àquela noite. Com flor. Ordem do vigia.'),
    L('Cobrador da Foice', 'Quem atrapalha a festa, ajoelha nela.')];
}
export function corteBarkLines() {
  return [L('Cobrador da Foice', 'Mais um bloco. O degrau de baixo está pingando de novo.'),
    L('Cobrador da Foice', 'Se derrete, acorda. Foi assim com o Gero.'),
    L('Cobrador da Foice', 'E essa mão acesa aí? O vigia paga bem por ela.')];
}
export const GELO_FIGHT_REWARD = fz({ coins: 6 });
/** A Mestra do dojo (Chiyo): a flor é bonita porque cai. O vigia veio aprender a guardar uma flor. */
export function mestraLines(galeriaDone) {
  return [
    L('Mestra Chiyo', 'Você chegou junto com a última pétala do dia. Senta um pouco.'),
    L('Mestra Chiyo', 'Aqui a gente olha a flor cair. É pra isso que ela floresce. Bonita porque não fica.'),
    L('Mestra Chiyo', 'Há cem anos um homem de Invernália subiu esta escada. Halvard, o vigia do sol. Queria aprender a guardar uma flor sem ela cair.'),
    L('heroi', 'E você ensinou?'),
    L('Mestra Chiyo', 'Eu disse que não se guarda. Ele desceu bravo. No inverno seguinte, a noite parou lá em cima.'),
    L('Mestra Chiyo', galeriaDone ? 'Você espantou os homens dele da galeria. Eles descem todo ano pra cortar as minhas árvores. A festa lá em cima tem que ter flor.'
      : 'Os homens dele descem todo ano pra cortar as minhas árvores. A festa lá em cima tem que ter flor, como naquela noite.'),
    L('Mestra Chiyo', 'Leva este galho. Lá em cima nada cai há cem anos. Quando a primeira pétala cair, acabou.'),
    L('Mestra Chiyo', 'O caminho é pelo pinhal e pelo lago. Depois da vigia, é noite.')
  ];
}
/** O Aethraziel na muralha: a pergunta do ato. */
export const MURALHA_LINES = Object.freeze([
  L('Aethraziel', 'Cem anos de noite. Daqui dá pra ouvir o gelo.'),
  L('heroi', 'Você foi na frente. Achou a Lira?'),
  L('Aethraziel', 'Não. Achei o lugar onde ela esteve. Lá em cima, no trono.'),
  L('heroi', 'Aethraziel. Quem me trouxe de volta?'),
  L('Aethraziel', 'Você perguntou isso no prado.'),
  L('heroi', 'E você não respondeu.'),
  L('Aethraziel', 'Fui eu.'),
  L('heroi', 'Por quê?'),
  L('Aethraziel', 'Sobe a escada. Eu vou olhar o morro da Baixa. Tem uma gruta lá que cheira a ele.')
]);
/** O molde da Lira no gelo do trono: a memória do ato. */
export function moldeMemoryLines() {
  return [
    L('heroi', 'Um bloco de gelo oco. Do tamanho de uma menina.'),
    L('heroi', 'Tem a forma de uma trança.'),
    L('heroi', '(Inverno em Eldória. Eu voltando da caça já de noite, com neve no joelho. Uma luz na janela.)'),
    L('Lira', 'Demorou.'),
    L('heroi', '(Eu sempre volto.)'),
    L('Lira', 'Eu sei. Por isso eu deixo a lamparina acesa.'),
    L('Lira', 'Você sempre volta.'),
    L('heroi', 'Ela esteve aqui. Tiraram ela faz pouco tempo. O gelo ainda guarda a forma.')
  ];
}
/** Sunniva (103 anos): o pai dela, Arne, está ajoelhado na escada. Ela não consegue mais subir. */
export const SUNNIVA_LINES = Object.freeze({
  ask: [
    L('Sunniva', 'Você desceu da escada. Então viu o meu pai. Arne. Embaixo, à esquerda de quem sobe, de mãos abertas.'),
    L('Sunniva', 'Eu tinha três anos na noite da festa. Estava com febre. A mãe me desceu pra Baixa, pra casa da parteira.'),
    L('Sunniva', 'Ele sempre teve frio nas mãos. Faço um par de luvas todo inverno. Este é o centésimo.'),
    L('Sunniva', 'Eu não consigo mais subir. Põe nas mãos dele?'),
    L('Sunniva', 'O pai cuidava do espelho do vigia, lá no alto da torre. Subia por dentro da montanha, pela gruta do morro leste.'),
    L('Sunniva', 'Mas não sobe hoje. O frio da gruta come quem está cansado. O Bjørn tem cama, na estalagem.'),
    L('Sunniva', 'E o degelo… o Gero acordou dois invernos atrás. A filha pagou os Cobradores. Ela chamava ele de "senhor": não conseguia dizer "pai" pra um homem mais novo que ela.'),
    L('Sunniva', 'Ela morreu no inverno passado. Ele foi pro sul. Eu não sei se quero o degelo. Mas quero que o meu pai tenha luva.')
  ],
  remind: [L('Sunniva', 'Arne. Embaixo, à esquerda de quem sobe. As mãos abertas.')],
  done: [L('Sunniva', 'Ficou bom nele? Não precisa dizer. Eu sei que ficou.')]
});
export const LUVAS_LINE = '(As mãos dele estão abertas, viradas pro sul, esperando o sol. As luvas entram até o pulso.)';
export const LUVAS_REWARD = fz({ xp: 70 });

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g.clone(); gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function canvasTex(THREE, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function board(THREE, lines, { w = 512, h = 320, bg = '#cdbf9a', fg = '#2a1a0c', font = 'bold 34px serif' } = {}) {
  return canvasTex(THREE, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); const R = rng(lines.join('').length * 7); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(40,30,20,${R() * .2})`; g.fillRect(R() * w, R() * h, 2 + R() * 14, 1 + R() * 5); }
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const lh = h / (lines.length + 1); lines.forEach((l, i) => g.fillText(l, w / 2, lh * (i + 1))); });
}

/**
 * Props do Ato III. heightAt(x, z) = altura do chão. Devolve root, solids, solidAt, o raio do amanhecer (beam), a Foice
 * (moon), o galho e update(dt, t, opts).
 */
export function createGeloProps(THREE, { heightAt, low = false } = {}) {
  const root = new THREE.Group(); root.name = 'ato3-gelo';
  const solids = [], R = rng(422);
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
  const wood = std(0x6a4a30), woodDark = std(0x3e2c1e), stone = std(0x7c7a78, { flatShading: true }), bark = std(0x4a3426);
  const blossom = std(0xf2b8cc, { emissive: 0x3a1420, emissiveIntensity: .35, flatShading: true });
  const ice = new THREE.MeshStandardMaterial({ color: 0xcdeeff, roughness: .1, metalness: .05, transparent: true, opacity: .86, emissive: 0x5d9fd0, emissiveIntensity: .75 }); // brilha de leve: gente de gelo tem que ler na noite azul
  const iron = std(0x5a5e64, { metalness: .6, roughness: .45 }), coin = std(0xc8a040, { metalness: .8, roughness: .3 });
  const sunBun = std(0xd8a04a, { emissive: 0x3a2000, emissiveIntensity: .2 }), sunCream = std(0xf2d24a, { emissive: 0x4a3a00, emissiveIntensity: .35 });
  // placa legível dos dois lados (DoubleSide espelhava o texto de quem olha por trás)
  const panel = (tex, w, h) => { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(w, h), mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .85 });
    const back = new THREE.Mesh(geo, mat); back.rotation.y = Math.PI; back.position.z = -.012; g.add(new THREE.Mesh(geo, mat), back); return g; };
  const place = (o, x, z, yaw = 0, dy = 0, y) => { o.position.set(x, (y !== undefined ? y : heightAt(x, z)) + dy, z); o.rotation.y = yaw; root.add(o); return o; };
  const lamps = []; let warm = null;

  /* A galeria: tocos frescos, galhos cortados no chão e dois cestos cheios de flor. */
  { const parts = [], fl = [];
    for (const s of GALERIA.stumps) { const y = heightAt(s.x, s.z); parts.push({ g: new THREE.CylinderGeometry(.32, .4, .55, 8), m: M(s.x, y + .27, s.z) }); solids.push({ x: s.x, z: s.z, r: .45 });
      for (let k = 0; k < 3; k++) { const a = R() * 6.28, d = 1 + R() * 1.6, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; parts.push({ g: new THREE.CylinderGeometry(.05, .08, 1.6, 5), m: M(x, heightAt(x, z) + .08, z, Math.PI / 2, a, 0) });
        for (let j = 0; j < 4; j++) fl.push({ g: new THREE.IcosahedronGeometry(.14 + R() * .08, 0), m: M(x + (R() - .5) * 1.2, heightAt(x, z) + .14, z + (R() - .5) * 1.2) }); } }
    for (const b of GALERIA.baskets) { const y = heightAt(b.x, b.z); parts.push({ g: new THREE.CylinderGeometry(.55, .42, .6, 10, 1, true), m: M(b.x, y + .3, b.z) }); solids.push({ x: b.x, z: b.z, r: .6 });
      for (let j = 0; j < 12; j++) fl.push({ g: new THREE.IcosahedronGeometry(.16, 0), m: M(b.x + (R() - .5) * .7, y + .55 + R() * .25, b.z + (R() - .5) * .7) }); }
    const pm = new THREE.Mesh(mergeGeos(THREE, parts), bark); pm.castShadow = !low; pm.name = 'galeria-tocos-e-cestos'; root.add(pm);
    const fm = new THREE.Mesh(mergeGeos(THREE, fl), blossom); fm.name = 'galeria-flores-cortadas'; root.add(fm);
    const saw = new THREE.Mesh(new THREE.BoxGeometry(1.3, .04, .22), iron); saw.name = 'serrote-da-galeria'; place(saw, GALERIA.stumps[0].x + .8, GALERIA.stumps[0].z, .4, .58); }

  /* A lanterna riscada: um bonbori de papel num poste, com o desenho da Lira. */
  { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 1.3, 6), woodDark).translateY(.65));
    const tex = canvasTex(THREE, 256, 256, (c, w, h) => { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1e1a16'; c.lineWidth = 5; c.lineCap = 'round';
      c.strokeRect(40, 70, 70, 60); c.beginPath(); c.moveTo(34, 72); c.lineTo(75, 38); c.lineTo(116, 72); c.stroke(); c.beginPath(); c.moveTo(95, 50); c.lineTo(95, 28); c.stroke();
      const fig = (x, y, s) => { c.beginPath(); c.arc(x, y, 9 * s, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(x, y + 9 * s); c.lineTo(x, y + 45 * s); c.moveTo(x - 16 * s, y + 24 * s); c.lineTo(x + 16 * s, y + 24 * s); c.moveTo(x, y + 45 * s); c.lineTo(x - 12 * s, y + 66 * s); c.moveTo(x, y + 45 * s); c.lineTo(x + 12 * s, y + 66 * s); c.stroke(); };
      fig(160, 80, 1); c.beginPath(); c.arc(176, 100, 18, -1.2, 1.2); c.stroke(); fig(205, 120, .62); c.beginPath(); c.moveTo(210, 116); c.lineTo(222, 134); c.stroke();
      c.font = 'bold 44px sans-serif'; c.fillStyle = '#1e1a16'; c.textAlign = 'center'; c.fillText('VOLTA', 128, 222); });
    const paper = new THREE.MeshStandardMaterial({ map: tex, roughness: .9, emissive: 0x1a1408, emissiveIntensity: .2 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(.46, .56, .46), paper); box.position.y = 1.55; g.add(box);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(.56, .06, .56), woodDark); cap.position.y = 1.86; g.add(cap);
    g.name = 'lanterna-riscada'; place(g, LANTERNA.x, LANTERNA.z, yawTo(LANTERNA, ROUTE[13])); solids.push({ x: LANTERNA.x, z: LANTERNA.z, r: .35 }); }

  /* A Pedra da Peste: pedra lisa com seis furos de gelo turvo e moedas dentro. */
  { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.DodecahedronGeometry(.9, 1), stone); s.scale.set(1.2, .62, .9); s.position.y = .45; s.castShadow = true; g.add(s);
    const holes = [], coins = [];
    for (let i = 0; i < 6; i++) { const a = (i % 3) * .5 - .5, b = (i < 3 ? -.18 : .18); holes.push({ g: new THREE.CylinderGeometry(.11, .11, .04, 10), m: M(a, .99, b) }); coins.push({ g: new THREE.CylinderGeometry(.05, .05, .015, 8), m: M(a + .02, .995, b - .02, .2, 0, .1) }); }
    g.add(new THREE.Mesh(mergeGeos(THREE, holes), ice)); g.add(new THREE.Mesh(mergeGeos(THREE, coins), coin));
    g.name = 'pedra-da-peste'; place(g, PESTE.x, PESTE.z, yawTo(PESTE, ROUTE[33])); solids.push({ x: PESTE.x, z: PESTE.z, r: 1.1 }); }

  /* O corte do gelo: o buraco escuro no lago, blocos serrados empilhados, o trenó com a tábua de ordens e os serrotes. */
  { const h = CORTE.hole, hm = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x0c1a26, roughness: .2, metalness: .3 })); hm.rotation.x = -Math.PI / 2; hm.name = 'buraco-do-corte'; place(hm, h.x, h.z, 0, .07); hm.rotation.z = yawTo(CORTE, h);
    const bl = []; const b = CORTE.blocks;
    for (let i = 0; i < 7; i++) { const x = b.x + (i % 3 - 1) * 1.05, z = b.z + (i > 2 ? .9 : 0) + (i > 5 ? .45 : 0), y = heightAt(x, z) + .38 + (i > 5 ? .76 : 0); bl.push({ g: new THREE.BoxGeometry(1, .74, .86), m: M(x, y, z, 0, (R() - .5) * .2, 0) }); }
    const bm = new THREE.Mesh(mergeGeos(THREE, bl), ice); bm.name = 'blocos-de-gelo'; root.add(bm); solids.push({ x: b.x, z: b.z + .4, r: 1.8 });
    const s = CORTE.sled, sg = new THREE.Group(); sg.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(1.4, .12, 2.8), m: M(0, .42, 0) }, { g: new THREE.BoxGeometry(.08, .08, 3.2), m: M(-.62, .1, 0) }, { g: new THREE.BoxGeometry(.08, .08, 3.2), m: M(.62, .1, 0) },
      { g: new THREE.BoxGeometry(.1, .34, .1), m: M(-.62, .26, -.9) }, { g: new THREE.BoxGeometry(.1, .34, .1), m: M(.62, .26, -.9) }, { g: new THREE.BoxGeometry(.1, .34, .1), m: M(-.62, .26, .9) }, { g: new THREE.BoxGeometry(.1, .34, .1), m: M(.62, .26, .9) }]), wood));
    sg.add(new THREE.Mesh(new THREE.BoxGeometry(.98, .7, .84), ice).translateY(.83));
    const sign = panel(board(THREE, ['SUBIR 12 BLOCOS', 'POR NOITE', '— ORDEM DO VIGIA'], { w: 512, h: 256, font: 'bold 40px serif' }), .9, .45); sign.position.set(0, .9, 1.43); sg.add(sign);
    sg.name = 'treno-dos-cobradores'; place(sg, s.x, s.z, yawTo(s, CORTE)); solids.push({ x: s.x, z: s.z, r: 1.5 });
    const saws = []; for (let i = 0; i < 2; i++) saws.push({ g: new THREE.BoxGeometry(.12, 1.9, .03), m: M(h.x + 2.2 + i * .4, heightAt(h.x, h.z) + .95, h.z - 1.4, 0, .3, (i ? -.25 : .2)) });
    root.add(new THREE.Mesh(mergeGeos(THREE, saws), iron)); }

  /* O posto da vigia: um poste de calendário todo riscado. */
  { const g = new THREE.Group(), tex = canvasTex(THREE, 128, 512, (c, w, h) => { c.fillStyle = '#5a4430'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(230,220,200,.85)'; c.lineWidth = 2;
      for (let y = 20; y < h - 8; y += 9) for (let x = 8; x < w - 8; x += 7) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x % 35 === 15 ? -28 : 0), y + 7); c.stroke(); } });
    const post = new THREE.Mesh(new THREE.BoxGeometry(.4, 2.6, .4), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); post.position.y = 1.3; post.castShadow = true; g.add(post);
    const top = panel(board(THREE, ['O SOL VOLTA DIA 21', 'FESTA NA ESCADA'], { w: 512, h: 160, bg: '#c8b890', font: 'bold 44px serif' }), 1.2, .38); top.position.set(0, 2.45, .22); g.add(top);
    g.name = 'posto-da-vigia'; place(g, VIGIA.x, VIGIA.z, yawTo(VIGIA, ROUTE[47])); solids.push({ x: VIGIA.x, z: VIGIA.z, r: .4 }); }

  /* A festa congelada na escada: dois braseiros de gelo, os mastros com fitas, cestos de pão de sol, a trompa do Leif. */
  const escada = new THREE.Group(); escada.name = 'festa-congelada'; root.add(escada);
  { const parts = [], cloth = [], buns = [], cream = [], iceParts = [];
    for (const s of [-1, 1]) { const x = CASTLE.x + s * 15.8, z = CASTLE.z - 46, y = stairY(z);
      parts.push({ g: new THREE.CylinderGeometry(.09, .11, 6, 7), m: M(x, y + 3, z) }); parts.push({ g: new THREE.TorusGeometry(.6, .05, 5, 14), m: M(x, y + 5.6, z, Math.PI / 2) });
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; cloth.push({ g: new THREE.BoxGeometry(.08, 2.6, .02), m: M(x + Math.cos(a) * .62, y + 4.3, z + Math.sin(a) * .62, Math.sin(a) * .22, a, -Math.cos(a) * .22) }); }
      solids.push({ x, z, r: .3 });
      const bx = CASTLE.x + s * 12.2, bz = CASTLE.z - 48, by = stairY(bz);
      parts.push({ g: new THREE.CylinderGeometry(.7, .45, .7, 10), m: M(bx, by + .35, bz) }); solids.push({ x: bx, z: bz, r: .8 });
      for (let k = 0; k < 5; k++) iceParts.push({ g: new THREE.ConeGeometry(.22 + (k % 2) * .08, .9 + (k % 3) * .3, 5), m: M(bx + (k - 2) * .18, by + 1.1, bz + ((k * 7) % 3 - 1) * .15, 0, 0, (k - 2) * .12) }); }
    for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, x = CASTLE.x + sx * (2.6 + (i > 1 ? 7.5 : 0)), z = CASTLE.z - 88 + i * 9.5, y = stairY(z);
      parts.push({ g: new THREE.CylinderGeometry(.4, .3, .3, 9, 1, true), m: M(x, y + .15, z) });
      for (let k = 0; k < 5; k++) { const a = k * 1.25, bxx = x + Math.cos(a) * .18, bzz = z + Math.sin(a) * .18; buns.push({ g: new THREE.SphereGeometry(.12, 8, 5), m: M(bxx, y + .3, bzz, 0, 0, 0, 1, .7, 1) }); cream.push({ g: new THREE.SphereGeometry(.05, 6, 4), m: M(bxx, y + .38, bzz) }); } }
    const pm = new THREE.Mesh(mergeGeos(THREE, parts), woodDark); pm.castShadow = !low; escada.add(pm);
    escada.add(new THREE.Mesh(mergeGeos(THREE, cloth), std(0xd8c27a, { side: THREE.DoubleSide, emissive: 0x2a2000, emissiveIntensity: .2 })));
    escada.add(new THREE.Mesh(mergeGeos(THREE, buns), sunBun)); escada.add(new THREE.Mesh(mergeGeos(THREE, cream), sunCream));
    const im = new THREE.Mesh(mergeGeos(THREE, iceParts), ice); im.name = 'fogo-congelado'; escada.add(im);
    // a trompa de casca de bétula do Leif (longa, de boca para cima, nas mãos dele)
    const lur = new THREE.Mesh(new THREE.CylinderGeometry(.03, .11, 1.7, 8, 1, true), std(0xd8ccb0, { side: THREE.DoubleSide })); lur.name = 'trompa-do-leif';
    lur.position.set(LEIF.x + .05, LEIF.y + 1.05, LEIF.z - .62); lur.rotation.x = -1.05; escada.add(lur);
    // a lanterna da Mira, no degrau ao lado do irmão: a única chama quente da escada (acesa até o amanhecer)
    const lt = new THREE.Group(); lt.name = 'lanterna-da-mira';
    lt.add(new THREE.Mesh(new THREE.BoxGeometry(.24, .3, .24), iron));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .85 })); flame.position.y = .02; lt.add(flame); lamps.push(flame);
    const lx = LEIF.x - 1.1, lz = LEIF.z - .9; lt.position.set(lx, stairY(lz) + .15, lz); escada.add(lt);
    warm = new THREE.PointLight(0xffb060, 0, 9, 1.6); warm.position.set(lx, stairY(lz) + .9, lz); warm.name = 'luz-da-lanterna'; }

  /* O molde da Lira: bloco de gelo com a silhueta escura de uma menina de trança por dentro. */
  { const g = new THREE.Group(), block = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, .9), ice); block.position.y = .9; g.add(block);
    const tex = canvasTex(THREE, 128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(10,26,44,.92)'; c.beginPath(); c.arc(64, 52, 22, 0, 6.28); c.fill();
      c.beginPath(); c.moveTo(42, 78); c.lineTo(86, 78); c.lineTo(96, 170); c.lineTo(80, 172); c.lineTo(76, 236); c.lineTo(68, 236); c.lineTo(64, 176); c.lineTo(60, 236); c.lineTo(52, 236); c.lineTo(48, 172); c.lineTo(32, 170); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(80, 60); c.quadraticCurveTo(100, 90, 92, 128); c.lineTo(86, 126); c.quadraticCurveTo(92, 92, 76, 66); c.fill(); });
    const sil = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.56), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); sil.position.set(0, .9, .05); g.add(sil);
    g.name = 'molde-da-lira'; place(g, MOLDE.x, MOLDE.z, Math.PI); solids.push({ x: MOLDE.x, z: MOLDE.z, r: .75 }); }

  /* Na Invernália Baixa: o quadro do degelo (no lugar da guilhotina) e o baú de luvas da Sunniva. */
  { const g = new THREE.Group(); g.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.16, 2.3, .16), m: M(-.85, 1.15, 0) }, { g: new THREE.BoxGeometry(.16, 2.3, .16), m: M(.85, 1.15, 0) }]), woodDark));
    const p = panel(board(THREE, ['DEGELO DE UM DEGRAU', 'CEM MOEDAS', 'QUEM ESCONDE MÃO ACESA', 'AJOELHA', '— OS COBRADORES DA FOICE'], { w: 512, h: 400, font: 'bold 32px serif' }), 1.7, 1.3); p.position.set(0, 1.55, .09); g.add(p);
    g.name = 'quadro-do-degelo'; place(g, QUADRO_DEGELO.x, QUADRO_DEGELO.z, QUADRO_DEGELO.yaw); solids.push({ x: QUADRO_DEGELO.x, z: QUADRO_DEGELO.z, r: .6 }); }
  { const S = SUNNIVA, cx = S.x + Math.sin(S.yaw + 1.6) * 1.1, cz = S.z + Math.cos(S.yaw + 1.6) * 1.1, g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(.9, .5, .55), wood).translateY(.25));
    const gl = []; for (let i = 0; i < 9; i++) gl.push({ g: new THREE.BoxGeometry(.18, .06, .26), m: M((i % 3 - 1) * .26, .52 + Math.floor(i / 3) * .05, ((i * 5) % 3 - 1) * .12, 0, R(), 0) });
    g.add(new THREE.Mesh(mergeGeos(THREE, gl), std(0x8a3a3a, { flatShading: true })));
    g.name = 'bau-de-luvas'; place(g, cx, cz, S.yaw); solids.push({ x: cx, z: cz, r: .5 }); }

  /* A Foice: a lua fina parada no céu, atrás da cidadela (some quando amanhece). */
  const moonTex = canvasTex(THREE, 256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const gr = c.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(220,235,255,.18)'); gr.addColorStop(1, 'rgba(220,235,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#eef6ff'; c.beginPath(); c.arc(128, 128, 70, 0, 6.28); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(152, 112, 66, 0, 6.28); c.fill(); });
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  moon.scale.setScalar(low ? 70 : 90); moon.position.set(CASTLE.x - 60, CASTLE.y + 300, CASTLE.z + 420); moon.name = 'a-foice'; moon.renderOrder = -1; root.add(moon);

  /* O primeiro raio: do espelho no alto da torre até a escada. */
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const top = new THREE.Vector3(ESPELHO.x, ESPELHO.y, ESPELHO.z), foot = new THREE.Vector3(CASTLE.x, stairY(CASTLE.z - 80) + .5, CASTLE.z - 80), len = top.distanceTo(foot);
  const beamGeo = new THREE.CylinderGeometry(1.4, 4.5, len, 14, 1, true); beamGeo.translate(0, -len / 2, 0);
  const beam = new THREE.Mesh(beamGeo, beamMat); beam.position.copy(top); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), foot.clone().sub(top).normalize()); beam.visible = false; beam.name = 'primeiro-raio'; root.add(beam);
  // o espelho do vigia (Rjukan): metal polido sem mapa de ambiente fica preto — à noite reflete a lua (prata fosca); no amanhecer acende
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xcfd8e0, metalness: .25, roughness: .2, emissive: 0x7f98b0, emissiveIntensity: .45, side: THREE.DoubleSide });
  const mirror = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), mirrorMat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.66, .16, 6, 28), iron); mirror.add(rim);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(6.5, 24), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }));
  halo.position.z = .05; mirror.add(halo);
  mirror.position.set(ESPELHO.x, ESPELHO.y - 2, ESPELHO.z - 8.5); mirror.rotation.x = -.5; mirror.name = 'espelho-do-vigia'; root.add(mirror);
  const sunGlint = new THREE.Color(0xfff2c8), moonGlint = new THREE.Color(0x7f98b0);

  let dawn = 0;
  function solidAt(x, z, pad = .3) { for (const o of solids) { const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; } return false; }
  return {
    root, solids, solidAt, moon, beam, mirror, escada, iceMat: ice,
    /** A luz da lanterna fica FORA do root: o root some nas dimensões e mudar o número de luzes recompila todo shader. */
    warm,
    /** k de 0 (noite do vigia) a 1 (dia): a Foice some, o raio acende e apaga, o fogo de gelo derrete. */
    setDawn(k) { dawn = Math.max(0, Math.min(1, k)); moon.material.opacity = 1 - Math.min(1, dawn * 1.6); moon.visible = moon.material.opacity > .01;
      beamMat.opacity = Math.sin(Math.min(1, dawn) * Math.PI) * .55; beam.visible = beamMat.opacity > .01;
      const g = Math.min(1, dawn * 2.2); mirrorMat.emissive.copy(moonGlint).lerp(sunGlint, g); mirrorMat.emissiveIntensity = .45 + g * 1.9 - Math.max(0, dawn - .8) * 9; halo.material.opacity = Math.sin(Math.min(1, dawn * 1.2) * Math.PI) * .7; },
    get dawn() { return dawn; },
    update(dt, t, { night = 1 } = {}) { if (dawn <= 0) { moon.material.opacity = night; moon.visible = night > .02; } for (const l of lamps) l.material.opacity = .7 + Math.sin(t * 3 + l.position.x) * .15; if (warm) warm.intensity = (2.4 + Math.sin(t * 7.3) * .25 + Math.sin(t * 2.1) * .2) * Math.max(night, .15) * (1 - dawn * .7); }
  };
}
