/**
 * Mod 482 — os Demônios 1 a 4 nas estradas dos Atos II a VI. Lógica pura (o mundo só desenha e chama).
 *
 * Pedido do criador (27/12/2026): "veja se os demônios estão sendo usados de forma correta e se têm várias batalhas e
 * conflitos com eles". Levantamento: cada demônio só lutava em um ou dois atos, sempre em grupo da mesma espécie, e as
 * estradas (o maior trecho andado) só tinham Cobradores.
 *
 * Pesquisa: papéis que se completam em vez do mesmo inimigo repetido (Game Developer, "Enemy design in Death of a Wish");
 * cada formação faz uma pergunta ao jogador (Game Developer, "Trinity, part 5: setups"); acampamentos e elites soltos no
 * mapa (Genshin Impact). Daí a regra: nenhuma formação se repete e cada uma pede uma resposta diferente.
 *
 * Papel de cada um:  common (Demônio 1) salta e lança garras de longe · e2 (Demônio 2) controla a área com furacões ·
 *                    e3 (Demônio 3) esgrima colada, espadas do abismo · e4 (Demônio 4) pesado, cauda e bote.
 */
import { ROUTE as JORNADA } from './jornada3d.js';
import { ROUTE as SAKURA } from './sakura-route3d.js';
import { CARTAS_ROUTE } from './estrada-cartas3d.js';
import { VIA_ROUTE } from './via-contratados3d.js';
import { RIO_ROUTE } from './rio-vendido3d.js';

const fz = Object.freeze;
export const ESPECIES = fz({
  common: fz({ rig: 'enemy1', perfil: 'captor', nome: 'SEGUIDOR DA GANÂNCIA' }),
  e2: fz({ rig: 'demonio2', perfil: 'demon2', nome: 'DEMÔNIO DA VELA' }),
  e3: fz({ rig: 'demonio3', perfil: 'demon3', nome: 'DEMÔNIO DA FOICE' }),
  e4: fz({ rig: 'enemy4', perfil: 'demon4', nome: 'DEMÔNIO DA TORRE' })
});
const ROTAS = fz({ brasa: JORNADA.map(p => ({ x: p[0], z: p[1] })), gelo: SAKURA, cartas: CARTAS_ROUTE, via: VIA_ROUTE, rio: RIO_ROUTE });

/** Ponto da estrada a `s` metros do começo; `lado` > 0 = direita de quem segue, `lado` < 0 = esquerda. */
export function naEstrada(rota, s, lado = 0) {
  const r = ROTAS[rota]; let L = 0;
  for (let i = 1; i < r.length; i++) {
    const dx = r[i].x - r[i - 1].x, dz = r[i].z - r[i - 1].z, d = Math.hypot(dx, dz) || 1;
    if (L + d >= s || i === r.length - 1) { const k = Math.min(1, Math.max(0, (s - L) / d)); return { x: r[i - 1].x + dx * k - dz / d * lado, z: r[i - 1].z + dz * k + dx / d * lado }; }
    L += d;
  }
}

const V = 'Demônio da Vela', F = 'Demônio da Foice', T = 'Demônio da Torre', S = 'Seguidor da Ganância', H = 'heroi';
const l = (who, text) => fz({ who, text });
/** etapa/sub: quando vale · onde: metros da estrada · foes: [espécie, metros à frente, lado] · pergunta: o que a formação testa. */
const LUTAS = [
  { id: 'vela-vale', rota: 'brasa', etapa: 'travel2', s: 255, foes: [['e2', 5, 0], ['common', 9, -4], ['common', 9, 4]], moedas: 6,
    pergunta: 'sair do furacão enquanto os outros dois saltam',
    falas: [l(V, 'Ô, para aí. Quem entra em Cinzária acende uma vela e fica.'), l(H, 'Eu só tô de passagem.'), l(V, 'Todo mundo tava.')],
    fim: 'A estrada para Cinzária ficou livre.' },
  { id: 'vela-cinzas', rota: 'brasa', etapa: 'travel2', s: 1060, foes: [['e2', 5, -3], ['e2', 6, 3]], moedas: 8,
    pergunta: 'dois controlando a área: escolher um e não parar no meio',
    falas: [l(V, 'Esse cheiro é da rua dos oleiros. Queimaram tudo que tinham pra pagar mais um ano.'), l(V, 'E esse aí? Cadê a vela dele?'), l(V, 'Não tem. Então, se cair, fica no chão.')],
    fim: 'Cinzária está logo à frente.' },

  { id: 'foice-vinganca', rota: 'gelo', etapa: 'road3', s: 560, foes: [['e2', 5, 0], ['e2', 9, 4], ['common', 8, -4]], moedas: 8,
    pergunta: 'furacões cruzados com garras vindo de longe',
    falas: [l(V, 'Foi ele. Foi esse aí que derrubou o Arauto.'), l(V, 'A minha vela tava naquela casa. Eu tinha mais onze anos.'), l(H, 'Eu não queria apagar a vela de ninguém.'), l(V, 'Mas apagou.')],
    fim: 'Ninguém mais veio atrás de você. Siga a estrada das cerejeiras.' },
  { id: 'foice-flores', rota: 'gelo', etapa: 'road3', s: 1930, foes: [['common', 5, 0], ['common', 8, -4], ['common', 8, 4]], moedas: 7,
    pergunta: 'três que saltam: esquivar no pouso e devolver',
    falas: [l(S, 'O vigia paga bem por flor fresca. Por gente ele paga o dobro.'), l(S, 'Esse tá inteiro ainda. Cuidado com a mão dele, tá acesa.')],
    fim: 'As flores ficaram na árvore.' },
  { id: 'foice-duelo', rota: 'gelo', etapa: 'road3', s: 3430, foes: [['e3', 5, 0]], moedas: 9,
    pergunta: 'duelo de esgrima: aparar e responder',
    falas: [l(F, 'Mandei os outros irem na frente. Eu queria ver a mão acesa de perto.'), l(H, 'Já viu. Agora sai da frente.'), l(F, 'Lá onde eu nasci a gente se curva antes de lutar.')],
    fim: 'Ele caiu de pé na estrada. Continue para o norte.' },
  { id: 'foice-ponte', rota: 'gelo', etapa: 'road3', s: 6400, foes: [['e3', 5, 0], ['common', 10, -5], ['common', 10, 5]], moedas: 10,
    pergunta: 'segurar o que cola sem esquecer os que atiram',
    falas: [l(F, 'A ponte é do vigia. De noite não passa ninguém.'), l(H, 'E quando amanhece?'), l(F, 'Aqui não amanhece.')],
    fim: 'A ponte do vigia está livre.' },

  { id: 'cartas-insones', rota: 'cartas', etapa: 'road4', s: 515, foes: [['e3', 5, -3], ['e3', 7, 3]], moedas: 12,
    pergunta: 'dois esgrimistas: separar um do outro',
    falas: [l(F, 'Amanheceu em Invernália. Eu vi.'), l(F, 'Cem anos sem precisar dormir. Agora o corpo tá cobrando tudo de uma vez.'), l(H, 'Então vai dormir. Eu não quero brigar.'), l(F, 'Eu não lembro mais como é que faz.')],
    fim: 'Os dois ficaram quietos. Parece que dormiram.' },
  { id: 'cartas-saco', rota: 'cartas', etapa: 'road4', s: 1070, foes: [['e3', 5, 0], ['e2', 9, 4], ['common', 9, -4]], moedas: 13,
    pergunta: 'três papéis diferentes ao mesmo tempo',
    falas: [l(S, 'Nenhuma carta sai dessa estrada. Se o povo lê, o povo volta pra casa.'), l(H, 'E isso é ruim?'), l(S, 'Pra quem vive da espera deles, é.')],
    fim: 'As cartas continuam na estrada, para quem quiser ler.' },

  { id: 'via-fila', rota: 'via', etapa: 'via5', s: 390, foes: [['e4', 5, 0], ['common', 10, -5], ['common', 10, 5]], moedas: 14,
    pergunta: 'cauda larga na frente e garras por trás',
    falas: [l(T, 'A torre esvaziou e eu fiquei sem fila. Aí me falaram que aqui tem outra.'), l(S, 'É a da arena. Quem ganha sete lutas pede o que quiser.'), l(T, 'Então eu quero o lugar dele.')],
    fim: 'A Via está livre. O Coliseu fica à frente.' },
  { id: 'via-treino', rota: 'via', etapa: 'via5', s: 830, foes: [['e4', 5, -3], ['e3', 6, 3]], moedas: 15,
    pergunta: 'pesado e rápido juntos: usar um contra o tempo do outro',
    falas: [l(F, 'Sete lutas pra entrar. Melhor aquecer antes.'), l(T, 'Aquece com esse aí. Ele tá sozinho.'), l(H, 'Vocês podiam só passar.'), l(F, 'Podia. Mas a gente nunca mais dormiu direito.')],
    fim: 'O barulho do Coliseu já dá para ouvir daqui.' },

  { id: 'rio-gole', rota: 'rio', etapa: 'rio6', s: 85, foes: [['e4', 5, 2], ['e2', 8, -4]], moedas: 16,
    pergunta: 'furacão que segura e bote que castiga',
    falas: [l(V, 'Um gole. Me dá um gole e eu te deixo passar.'), l(H, 'Faz tempo que não tem água nesse rio.'), l(T, 'Mas você trouxe a sua. Dá pra ouvir balançando.')],
    fim: 'O leito seco segue até o deserto.' },
  { id: 'rio-sobraram', rota: 'rio', etapa: 'rio6', s: 395, foes: [['e3', 5, 0], ['e2', 8, -5], ['e4', 8, 5], ['common', 12, 0]], moedas: 24,
    pergunta: 'os quatro juntos: tudo o que se aprendeu no caminho',
    falas: [l(S, 'Ela mandou chamar todo mundo que sobrou.'), l(V, 'Eu perdi a vela.'), l(F, 'Eu perdi a noite.'), l(T, 'Eu perdi a mala.'), l(H, 'E o que ela prometeu dessa vez?'), l(S, 'Que devolve. É só a gente levar você.')],
    fim: 'Eram os últimos deste lado. O deserto começa logo ali.' }
];
export const DEMONIOS_ESTRADA = fz(LUTAS.map(o => { const c = naEstrada(o.rota, o.s);
  return fz({ ...o, x: c.x, z: c.z, falas: fz(o.falas), foes: fz(o.foes.map(([kind, frente, lado]) => fz({ kind, ...naEstrada(o.rota, o.s + frente, lado) }))) }); }));
export const RAIO_AVISTA = 17, RAIO_CARREGA = 70, RAIO_FUGA = 80;

/** A luta que este trecho pede agora (a primeira ainda não vencida, perto do herói), ou null. */
export function lutaPerto(rota, vencidas, P, raio = RAIO_AVISTA) {
  for (const e of DEMONIOS_ESTRADA) if (e.rota === rota && !vencidas.includes(e.id) && Math.hypot(P.x - e.x, P.z - e.z) < raio) return e;
  return null;
}
export const rigsDa = e => [...new Set(e.foes.map(f => ESPECIES[f.kind].rig))];
/** Lista salva dentro do progresso do ato: só entram ids que existem. */
export const vencidasValidas = v => Array.isArray(v) ? [...new Set(v.filter(id => DEMONIOS_ESTRADA.some(e => e.id === id)))] : [];
