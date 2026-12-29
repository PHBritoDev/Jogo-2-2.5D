/**
 * Ato III · a estrada de Invernália, a escadaria do castelo e as falas de quem está nela (cenas do ato: act3-flow.js).
 * Mod 500 — história nova: ZAR'KHAEL, o carrasco, tocou a cidade alta inteira na escadaria há três invernos e ficou com os
 * anos de todos. Os demônios dele descem de noite para pegar quem sobrou na vila de baixo.
 *
 * A estrada tem no máximo duas emboscadas, e cada parada muda alguma coisa para a noite do cerco:
 *  Mira (quem é o irmão) → Ragna e Bo (fugiram; o Bjørn quer notícia) → AS CEREJEIRAS DERRUBADAS (luta 1) → óleo → a Mestra
 *  (como ZAR'KHAEL luta) → Eskil (óleo) → óleo → O TRENÓ (luta 2: soltar o Haldor) → o posto da vigia (quantos já levaram) →
 *  três fugitivos congelados → a escadaria.
 * Os modelos (cerejeira, trenó, posto, gelo da porta, braseiros) são do Blender: CercoKit.glb (tools/blender/m500_kit_cerco.py).
 */
import { ROUTE, CASTLE } from './sakura-route3d.js';
import { TOWN_STORY, PLAZA } from './invernalia-town3d.js';

const fz = o => Object.freeze(o);
const r1 = n => Math.round(n * 10) / 10;
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
/** Ponto no trecho i→i+1 da estrada (t de 0 a 1), afastado d metros para um lado (side = +1/−1). */
export function along(i, t, side = 0, d = 0) {
  const a = ROUTE[i], b = ROUTE[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
  return { x: r1(a.x + dx * t + (-dz / l) * side * d), z: r1(a.z + dz * t + (dx / l) * side * d) };
}

/* ===================== LUGARES ===================== */
/** Índices do eixo da rota: Mira 1 · Ragna 5 · cerejeiras 8 · óleo 13 · dojo 22 · Eskil 30 · óleo 35 · trenó 41 · posto 47 ·
 *  fugitivos 51 · escadaria 57–60. */
export const MIRA3 = fz({ ...along(1, .55, 1, 4.5) });
export const RAGNA = fz({ ...along(5, .3, -1, 5), ragna: fz(along(5, .3, -1, 5.2)), bo: fz(along(5, .31, -1, 3.8)) });
/** Tronco derrubado: a base (−3,1 m) aponta para o meio da estrada e a copa para fora. Sobra uma passagem de três metros. */
const tronco = (i, t, side) => { const c = along(i, t, side, 4.9), o = along(i, t, side, 6); return fz({ ...c, yaw: Math.atan2(-(o.z - c.z), o.x - c.x) }); };
export const CEREJEIRAS = fz({ ...along(8, .72), foes: Object.freeze([along(8, .8, 1, 3), along(8, .83, -1, 3.4), along(8, .87, 1, .5)].map(fz)),
  troncos: Object.freeze([tronco(8, .9, 1), tronco(8, .94, -1)]) });
/** Óleo largado por quem fugiu: vale fogo na noite do cerco. */
export const OLEOS = Object.freeze([fz({ id: 'oleo1', ...along(13, .5, 1, 4.6) }), fz({ id: 'oleo2', ...along(35, .5, -1, 4.6) })]);
/** O trenó com o Haldor acorrentado, na margem do lago (lado +1 é o lago). */
export const TRENO = fz({ ...along(41, .5), foes: Object.freeze([along(41, .55, 1, 3), along(41, .6, -1, 2.5), along(41, .64, 1, .5)].map(fz)), sled: fz(along(41, .5, 1, 5.4)) });
export const POSTO = fz({ ...along(47, .3, -1, 6.2) });
/** Três moradores que fugiam pela estrada, congelados no meio da corrida (vinham de Invernália). */
export const FUGITIVOS = Object.freeze([['man', 'Homem-Lavrador', .5, 1, 3.6], ['woman', 'Mulher-Camponesa', .46, 1, 4.6], ['boy', 'Menino-Aprendiz', .44, 1, 3.4]].map(([sex, variant, t, s, d], n) => {
  const p = along(51, t, s, d), q = along(51, t - .12, s, d); return fz({ id: 'fugitivo' + n, sex, variant, ...p, yaw: yawTo(p, q) }); }));

/** A escadaria da frente do castelo (local z −101 a −41, 12 m de subida), virada para o sul (−z). */
export const ESCADA = fz({ x: CASTLE.x, z0: CASTLE.z - 101, z1: CASTLE.z - 41, y0: CASTLE.y - 12, y1: CASTLE.y, half: 17.5, foot: fz({ x: CASTLE.x, z: CASTLE.z - 108 }) });
/** Altura do degrau (o chão da escada) em z do mundo. */
// Mod 447: os degraus desenhados têm 1,5 m de fundo e 30 cm de altura. A conta antiga era a de uma rampa e enterrava o povo.
export const DEGRAU = fz({ fundo: 1.5, alto: .3, base: .34 });
const degrauDe = z => Math.max(0, Math.min(Math.round((ESCADA.z1 - ESCADA.z0) / DEGRAU.fundo), Math.round((z - ESCADA.z0) / DEGRAU.fundo)));
export function stairY(z) { return ESCADA.y0 + DEGRAU.base + DEGRAU.alto * degrauDe(z); }
/** Meio do degrau mais perto de z (um pouco para a frente: os pés de quem ajoelha ficam atrás). */
export function stairMid(z) { return ESCADA.z0 + DEGRAU.fundo * degrauDe(z) - .18; }
/** Altura para quem desce andando: a mesma escada sem os saltos de 30 cm. */
export function stairWalkY(z) { const t = Math.max(0, Math.min(1, (z - ESCADA.z0) / (ESCADA.z1 - ESCADA.z0))); return ESCADA.y0 + (ESCADA.y1 - ESCADA.y0) * t + DEGRAU.base; }
/** Os ajoelhados, virados escada abaixo, de costas para o castelo. Famílias juntas, um corredor livre no meio. lx = deslocamento leste-oeste no eixo da escada; quem sobe tem +x à esquerda. */
const K = (id, name, lx, lz, sex, extra) => fz({ id, name, x: CASTLE.x + lx, z: CASTLE.z + lz, yaw: Math.PI, sex, ...(extra || {}) });
export const AJOELHADOS = Object.freeze([
  K('elin', 'Elin', -4.2, -98.5, 'girl', { hair: 'long', hairColor: 'loiro', variant: 'Menina-Florzinha' }),
  K('arne', 'Arne', 5.2, -95.5, 'man', { hair: 'short', hairColor: 'castanho', beard: 'full', variant: 'Homem-Ferreiro' }),
  K('k1', '', -9.5, -92, 'woman', { hair: 'long', hairColor: 'castanho', variant: 'Mulher-Padeira' }),
  K('k2', '', 11.5, -86, 'man', { hair: 'short', hairColor: 'preto', variant: 'Homem-Lavrador' }),
  K('hilda', 'Hilda', 7.6, -77, 'woman', { hair: 'long', hairColor: 'ruivo', variant: 'Mulher-Camponesa' }),
  K('k3', '', -12.5, -74, 'boy', { variant: 'Menino-Aprendiz' }),
  K('k4', '', -6.8, -66, 'woman', { hair: 'long', hairColor: 'loiro', variant: 'Mulher-Pescadora' }),
  K('k5', '', 13.4, -62, 'man', { hair: 'balding', hairColor: 'grisalho', variant: 'Homem-Mercador' }),
  K('leif', 'Leif', -4, -52, 'man', { hair: 'short', hairColor: 'loiro', variant: 'Homem-Mercador' }),
  K('k6', '', 9.8, -50, 'girl', { variant: 'Menina-Florzinha' }),
  K('k7', '', -6.6, -97, 'woman', { hair: 'long', hairColor: 'castanho', variant: 'Mulher-Padeira' }),
  K('k8', '', 7.4, -96.5, 'boy', { variant: 'Menino-Aprendiz' }),
  K('k9', '', -14.2, -88, 'man', { hair: 'short', hairColor: 'ruivo', beard: 'full', variant: 'Homem-Ferreiro' }),
  K('k10', '', -11.8, -87, 'girl', { hair: 'long', hairColor: 'ruivo', variant: 'Menina-Florzinha' }),
  K('k11', '', 14.6, -80, 'woman', { hair: 'long', hairColor: 'preto', variant: 'Mulher-Camponesa' }),
  K('k12', '', 4.2, -70, 'man', { hair: 'short', hairColor: 'loiro', variant: 'Homem-Lavrador' }),
  K('k13', '', -15.4, -60, 'woman', { hair: 'long', hairColor: 'grisalho', variant: 'Mulher-Pescadora' }),
  K('k14', '', -9.6, -56, 'man', { hair: 'balding', hairColor: 'castanho', variant: 'Homem-Mercador' }),
  K('k15', '', 5.6, -45, 'woman', { hair: 'long', hairColor: 'castanho', variant: 'Mulher-Padeira' }),
  K('k16', '', -13, -46, 'boy', { variant: 'Menino-Aprendiz' })
].map(k => { const z = stairMid(k.z); return fz({ ...k, z, y: Math.round(stairY(z) * 100) / 100 }); }));
/** Põe um morador de joelhos (o kit de animação não tem essa pose): coxa reta, canela para trás, mãos no colo, abertas ou empurrando alguém (o Leif).
 *  Devolve a altura do joelho acima da base do corpo, para quem chama descer o corpo até o degrau. */
export function kneelPose(THREE, holder, hands = 'colo') {
  const bone = {}; holder.updateMatrixWorld(true);
  // os dois esqueletos dos moradores usam nomes diferentes para os mesmos ossos
  const nome = n => n.toLowerCase().replace('upperleg', 'upleg').replace('lowerleg', 'leg').replace('upperarm', 'arm').replace('lowerarm', 'forearm').replace(/toes$/, 'toebase');
  holder.traverse(o => { if (o.isBone && !bone[nome(o.name)]) bone[nome(o.name)] = o; });
  const inv = new THREE.Quaternion(), qh = holder.getWorldQuaternion(new THREE.Quaternion()), a = new THREE.Vector3(), b = new THREE.Vector3(), qw = new THREE.Quaternion(), qp = new THREE.Quaternion();
  const aim = (from, to, x, y, z) => { const f = bone[from], t = bone[to]; if (!f || !t) return; f.updateWorldMatrix(true, true);
    const cur = t.getWorldPosition(b).sub(f.getWorldPosition(a)).normalize(), want = new THREE.Vector3(x, y, z).normalize().applyQuaternion(qh);
    f.getWorldQuaternion(qw).premultiply(inv.setFromUnitVectors(cur, want)); f.parent.getWorldQuaternion(qp).invert(); f.quaternion.copy(qp.multiply(qw)); f.updateMatrixWorld(true); };
  for (const [side, s] of [['left', 1], ['right', -1]]) {
    aim(side + 'upleg', side + 'leg', s * .1, -1, .16); aim(side + 'leg', side + 'foot', 0, -.04, -1); aim(side + 'foot', side + 'toebase', 0, -.3, -1);
    if (hands === 'empurra') { aim(side + 'arm', side + 'forearm', s * .16, -.12, 1); aim(side + 'forearm', side + 'hand', s * .04, .12, 1); }
    else if (hands === 'abertas') { aim(side + 'arm', side + 'forearm', s * .3, -1, .22); aim(side + 'forearm', side + 'hand', s * .12, -.12, 1); }
    else { aim(side + 'arm', side + 'forearm', s * .28, -1, .12); aim(side + 'forearm', side + 'hand', -s * .34, -.5, .8); } }
  holder.updateMatrixWorld(true); if (!bone.leftleg) return 0;
  return (holder.worldToLocal(bone.leftleg.getWorldPosition(a)).y + holder.worldToLocal((bone.rightleg || bone.leftleg).getWorldPosition(b)).y) / 2;
}
export const LEIF = AJOELHADOS.find(k => k.id === 'leif');
export const ARNE = AJOELHADOS.find(k => k.id === 'arne');
export const ELIN = AJOELHADOS.find(k => k.id === 'elin');
/** A porta do castelo, fechada com gelo até ZAR'KHAEL cair. */
export const PORTA_GELO = fz({ x: CASTLE.x, z: CASTLE.z - 40.4, y: CASTLE.y, half: 6 });
/** Na vila: a Sunniva, na porta de casa. */
export const SUNNIVA = fz({ x: TOWN_STORY.villager.x, z: TOWN_STORY.villager.z, yaw: yawTo(TOWN_STORY.villager, PLAZA) });

/** Eventos únicos (chegar perto). */
export const GELO_EVENTS = Object.freeze([
  { id: 'cerejeiras', x: CEREJEIRAS.x, z: CEREJEIRAS.z, r: 34, title: 'A ESTRADA FECHADA', line: 'Derrubaram as cerejeiras no meio da estrada. Quem foge de Invernália tem que parar aqui.' },
  { id: 'treno', x: TRENO.x, z: TRENO.z, r: 36, title: 'O TRENÓ', line: 'Um trenó parado na beira do lago. Tem alguém acorrentado em cima dele.' },
  { id: 'posto', x: POSTO.x, z: POSTO.z, r: 26, title: 'O POSTO DA VIGIA', line: 'O posto está vazio. Alguém deixou uma conta riscada na parede.' },
  { id: 'fugitivos', x: FUGITIVOS[0].x, z: FUGITIVOS[0].z, r: 24, title: 'QUEM TENTOU FUGIR', line: 'Três pessoas congeladas no meio da corrida. O gelo pegou todas pelas costas.' }
].map(fz));
/** Textos curtos para ler de perto (botão LER). */
export const GELO_READABLES = Object.freeze([
  { id: 'posto', x: POSTO.x, z: POSTO.z, r: 3.8, who: 'Parede do posto', text: '"Primeira noite: a cidade alta inteira. Depois: quatro, seis, seis, nove. Eles saem do morro quando escurece. Hoje levaram meu parceiro. Vou embora."' }
].map(fz));
/** Pontos do mapa nos lugares novos. */
export const GELO_POIS = Object.freeze([
  { id: 'gelo-posto', name: 'O Posto da Vigia', x: POSTO.x, z: POSTO.z, kind: 'secret', revealRadius: 22 },
  { id: 'gelo-treno', name: 'A Margem do Trenó', x: TRENO.x, z: TRENO.z, kind: 'camp', revealRadius: 30 },
  { id: 'gelo-escada', name: 'A Escadaria do Castelo', x: ESCADA.foot.x, z: ESCADA.foot.z, kind: 'village', revealRadius: 30 }
].map(fz));

/* ===================== FALAS ('heroi' vira o nome do jogador) ===================== */
const L = (who, text) => fz({ who, text });
/** A Mira na estrada: quem é o irmão e quem é o Bispo. */
export const MIRA3_LINES = Object.freeze([
  L('Mira', 'Demorou. A cidade fica depois das montanhas. Vou te contar o que tem lá antes de a gente chegar.'),
  L('heroi', "ZAR'KHAEL. Quem é ele?"),
  L('Mira', 'Era o carrasco do rei. Matou tanta gente que ficou com medo da própria morte. A Ganância prometeu que ele nunca ia morrer.'),
  L('heroi', 'E o que ela cobrou?'),
  L('Mira', 'Os anos dos outros. Quem ele toca congela, e os anos que a pessoa ia viver ficam com ele.'),
  L('Mira', 'Meu irmão está lá, congelado, faz três invernos. O nome dele é Leif.'),
  L('heroi', 'A gente vai tirar ele de lá.'),
  L('Mira', 'Eu corto pela serra e te espero na escadaria do castelo. Passa no dojo: a Mestra Chiyo já lutou com ele.')
]);
export const RAGNA_LINES = Object.freeze([
  L('Bo', 'Mãe, ele tem espada! Ele pode ajudar o pai!'),
  L('Ragna', 'Calma, Bo. Moço, você está indo para Invernália? Quase ninguém faz esse caminho. A gente está fugindo de lá.'),
  L('heroi', 'Estou. O que aconteceu na vila?'),
  L('Ragna', 'Toda noite descem demônios do morro e levam gente. Meu marido, o Bjørn, juntou quem sobrou na estalagem dele.'),
  L('heroi', 'E ele não veio com vocês?'),
  L('Ragna', 'Nossa filha está congelada na escadaria do castelo. Ele não sai de lá sem ela.'),
  L('Ragna', 'Se encontrar o Bjørn, diz que a gente passou. Ele deve estar sem dormir.')
]);
export const RAGNA_REWARD = fz({ xp: 40 });
export function cerejeirasBarkLines() { return [L('Demônio', 'Ninguém foge de Invernália.'), L('Demônio', 'Esse está entrando. Melhor ainda!')]; }
export function trenoBarkLines() { return [L('Haldor', 'Ei! Você aí na estrada! Me tira daqui!'), L('Demônio', 'Cala a boca. Esse vai pro Bispo.')]; }
/** O Haldor, solto do trenó. */
export const HALDOR_LINES = Object.freeze([
  L('Haldor', 'Obrigado. Eu saí para pescar e eles me pegaram antes de escurecer. Agora nem de dia dá.'),
  L('heroi', 'Para onde iam te levar?'),
  L('Haldor', "Pro castelo. O ZAR'KHAEL precisa de gente toda noite, senão ele envelhece tudo de uma vez."),
  L('Haldor', 'Eu fico na vila de baixo, na estalagem do Bjørn. Se você vai enfrentar eles, leva fogo. Eles odeiam fogo.')
]);
export const GELO_FIGHT_REWARD = fz({ coins: 150 });
/** Eskil: óleo para os braseiros. */
export const ESKIL_LINES = fz({
  da: [
    L('Eskil', 'Cuidado aí, amigo. Daqui para cima o frio não é o pior.'),
    L('heroi', 'Eu sei. Estou indo para a estalagem do Bjørn.'),
    L('Eskil', 'Então leva isto pra ele: óleo de lampião. Demônio de gelo não chega perto de fogo aceso.'),
    L('Eskil', 'Não precisa pagar. Minha irmã está dentro daquela estalagem.')
  ],
  depois: [L('Eskil', 'O óleo é para os braseiros da praça. Acende antes de escurecer, que de noite não dá tempo.')],
  fim: [L('Eskil', 'Derreteu tudo? E a minha irmã está bem? …Hoje eu fecho a banca mais cedo.')]
});
/** A Mestra do dojo (Chiyo): já lutou com ele; diz como ele luta. */
export function mestraLines(luta) {
  return [
    L('Mestra Chiyo', luta ? 'Eu ouvi a luta nas cerejeiras. Obrigada. Sente, tome um chá. Você está sangrando.' : 'Você andou bastante. Sente, tome um chá.'),
    L('heroi', "A senhora já lutou com o ZAR'KHAEL?"),
    L('Mestra Chiyo', 'Uma vez. Cortei o braço dele. O braço voltou na hora, e um aluno meu envelheceu cinquenta anos na minha frente.'),
    L('heroi', 'Ele troca os ferimentos pelos anos que roubou.'),
    L('Mestra Chiyo', 'Isso. Enquanto ele tiver anos guardados, não adianta acertar. Ache onde ele guarda e quebre primeiro.'),
    L('Mestra Chiyo', 'E não pare na frente dele. Ele levanta a arma devagar, como carrasco. Quando ela desce, já é tarde.'),
    L('Mestra Chiyo', 'O caminho: o pinhal, o lago e depois a escadaria do castelo. Vá antes de escurecer.')
  ];
}
/** A Sunniva: o filho dela, Arne, está ajoelhado na escadaria (missão opcional). */
export const SUNNIVA_LINES = fz({
  ask: [
    L('Sunniva', 'Você passou pela escadaria? Então viu meu filho. O Arne. O de barba, embaixo, de mãos abertas.'),
    L('heroi', 'Vi. Eu sinto muito.'),
    L('Sunniva', 'Não sente ainda. Eu fiz luvas para ele. Minhas pernas não sobem mais até lá. Você põe nas mãos dele?'),
    L('heroi', 'Ponho.'),
    L('Sunniva', 'Quando ele acordar, vai estar com frio. Quero que a primeira coisa que ele sinta seja isso.')
  ],
  remind: [L('Sunniva', 'O Arne é o de barba, embaixo, à esquerda de quem sobe. As mãos estão abertas, é só encaixar.')],
  done: [L('Sunniva', 'Serviram? Eu fiz de cabeça, pelo tamanho que eu lembrava. Obrigada, meu filho.')]
});
export const LUVAS_LINE = '(As luvas serviram. Ela lembrava o tamanho certo.)';
export const LUVAS_REWARD = fz({ xp: 70 });

/* ===================== MALHAS ===================== */
function mergeGeos(THREE, parts) {
  const pos = [], nor = [];
  for (const { g, m } of parts) { const gg = g.index ? g.toNonIndexed() : g.clone(); gg.applyMatrix4(m); pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}

/**
 * O que fica na estrada e na escadaria. heightAt(x, z) = altura do chão. Os modelos entram em addKit(kit) quando o
 * CercoKit.glb chega; os sólidos já valem antes. setPorta(false) derrete a porta do castelo.
 */
export function createGeloProps(THREE, { heightAt, low = false } = {}) {
  const root = new THREE.Group(); root.name = 'ato3-gelo';
  const solids = [], M = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  // o gelo de quem está ajoelhado: brilha de leve, senão some na noite azul
  const ice = new THREE.MeshStandardMaterial({ color: 0xcdeeff, roughness: .1, metalness: .05, transparent: true, opacity: .86, emissive: 0x5d9fd0, emissiveIntensity: .75 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x5a5e64, metalness: .6, roughness: .45 });
  const lamps = [], oleos = {}; let warm = null, porta = null, portaOn = true;

  for (const k of CEREJEIRAS.troncos) for (let x = -2.8; x <= 2.5; x += .85) solids.push({ x: k.x + Math.cos(k.yaw) * x, z: k.z - Math.sin(k.yaw) * x, r: .42 });
  solids.push({ x: TRENO.sled.x, z: TRENO.sled.z, r: 1.3 });
  const py = yawTo(POSTO, along(47, .3)); // a frente aberta olha para a estrada
  for (const [x, z, r] of [[0, -.8, .6], [-1.1, -.7, .5], [1.1, -.7, .5], [-1.3, .1, .3], [1.3, .1, .3]]) solids.push({ x: POSTO.x + Math.cos(py) * x + Math.sin(py) * z, z: POSTO.z - Math.sin(py) * x + Math.cos(py) * z, r });
  const fechada = []; for (let x = -PORTA_GELO.half; x <= PORTA_GELO.half; x += 1.2) fechada.push({ x: PORTA_GELO.x + x, z: PORTA_GELO.z, r: 1.35 });

  /* a lanterna da Mira, no degrau ao lado do irmão: a única chama quente da escadaria */
  { const lt = new THREE.Group(); lt.name = 'lanterna-da-mira';
    lt.add(new THREE.Mesh(mergeGeos(THREE, [{ g: new THREE.BoxGeometry(.24, .03, .24), m: M(0, -.14, 0) }, { g: new THREE.ConeGeometry(.19, .1, 4), m: M(0, .19, 0, 0, Math.PI / 4) }, { g: new THREE.TorusGeometry(.05, .01, 5, 10), m: M(0, .28, 0) },
      ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ({ g: new THREE.BoxGeometry(.02, .28, .02), m: M(a * .1, 0, b * .1) }))]), iron));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .85 })); flame.position.y = .02; lt.add(flame); lamps.push(flame);
    const lx = LEIF.x - 1.1, lz = LEIF.z - .9; lt.position.set(lx, stairY(lz) + .15, lz); root.add(lt);
    warm = new THREE.PointLight(0xffb060, 0, 9, 1.6); warm.position.set(lx, stairY(lz) + .9, lz); warm.name = 'luz-da-lanterna'; }

  function solidAt(x, z, pad = .3) {
    for (const o of solids) { const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; }
    if (portaOn && Math.abs(z - PORTA_GELO.z) < 3) for (const o of fechada) { const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; }
    return false;
  }
  return {
    root, solids, solidAt, iceMat: ice, oleos,
    /** A luz da lanterna fica FORA do root: o root some nas áreas internas, e mudar o número de luzes recompila todo shader. */
    warm,
    addKit(kit) {
      const poe = (nome, x, z, yaw = 0, y) => { const src = kit[nome]; if (!src) return null; const o = src.clone(); o.position.set(x, y !== undefined ? y : heightAt(x, z), z); o.rotation.y = yaw; o.traverse(m => { if (m.isMesh) { m.castShadow = !low; m.receiveShadow = true; } }); root.add(o); return o; };
      for (const k of CEREJEIRAS.troncos) poe('Tronco', k.x, k.z, k.yaw);
      const t = poe('Treno', TRENO.sled.x, TRENO.sled.z, yawTo(along(41, .4), along(41, .6)) - Math.PI / 2); if (t) t.name = 'treno-dos-demonios';
      const p = poe('Posto', POSTO.x, POSTO.z, py); if (p) p.name = 'posto-da-vigia';
      for (const o of OLEOS) { const m = poe('Oleo', o.x, o.z, .4); if (m) { m.scale.setScalar(1.25); oleos[o.id] = m; } }
      porta = poe('ParedeGelo', PORTA_GELO.x, PORTA_GELO.z, 0, PORTA_GELO.y); if (porta) { porta.name = 'porta-de-gelo'; porta.visible = portaOn; }
    },
    get porta() { return porta; },
    setPorta(on) { portaOn = !!on; if (porta) { porta.visible = portaOn; porta.scale.set(1, 1, 1); } },
    /** k de 0 (inteira) a 1 (derretida). */
    derretePorta(k) { if (porta) { porta.visible = k < 1; porta.scale.set(1, Math.max(.02, 1 - k), 1); } if (k >= .7) portaOn = false; },
    update(dt, t, { night = 0, leif = true } = {}) { for (const l of lamps) l.material.opacity = .7 + Math.sin(t * 3 + l.position.x) * .15; if (warm) warm.intensity = leif ? (2.4 + Math.sin(t * 7.3) * .25 + Math.sin(t * 2.1) * .2) * Math.max(night, .3) : 0; }
  };
}
