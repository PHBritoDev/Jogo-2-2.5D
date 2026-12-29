/**
 * Mod 482 — os Demônios 1 a 4 nas estradas dos Atos III a VI (no Ato II eles guardam as carroças: comboio2.js). Lógica pura (o mundo só desenha e chama).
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
import { CARTAS_ROUTE } from './estrada-cartas3d.js';
import { VIA_ROUTE } from './via-contratados3d.js';
import { RIO_ROUTE } from './rio-vendido3d.js';

const fz = Object.freeze;
export const ESPECIES = fz({
  common: fz({ rig: 'enemy1', perfil: 'captor', nome: 'SEGUIDOR DA GANÂNCIA' }),
  e2: fz({ rig: 'demonio2', perfil: 'demon2', nome: 'SOLDADO DO VULCÃO' }),
  e3: fz({ rig: 'demonio3', perfil: 'demon3', nome: 'DEMÔNIO DA FOICE' }),
  e4: fz({ rig: 'enemy4', perfil: 'demon4', nome: 'DEMÔNIO DA TORRE' }),
  e3boss: fz({ rig: 'demonio3', perfil: 'miniboss3', nome: 'CAPATAZ DO GELO', chefe: true }) // Mod 500: só na última onda da estalagem
});
const ROTAS = fz({ cartas: CARTAS_ROUTE, via: VIA_ROUTE, rio: RIO_ROUTE });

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
  { id: 'cartas-insones', rota: 'cartas', etapa: 'road4', s: 515, foes: [['e3', 5, -3], ['e3', 7, 3]], moedas: 300,
    pergunta: 'dois esgrimistas: separar um do outro',
    falas: [l(F, "O ZAR'KHAEL morreu e Invernália acordou. Foi você."), l(H, 'Então larga a foice e vai embora.'), l(F, 'Sem chefe, é de mim que a Ganância cobra. Eu preciso levar alguém.')],
    fim: 'Os dois ficaram quietos. Parece que dormiram.' },
  { id: 'cartas-saco', rota: 'cartas', etapa: 'road4', s: 1070, foes: [['e3', 5, 0], ['e2', 9, 4], ['common', 9, -4]], moedas: 340,
    pergunta: 'três papéis diferentes ao mesmo tempo',
    falas: [l(S, 'Nenhuma carta sai dessa estrada. Se o povo lê, o povo volta pra casa.'), l(H, 'E isso é ruim?'), l(S, 'Pra quem vive da espera deles, é.')],
    fim: 'As cartas continuam na estrada, para quem quiser ler.' },

  { id: 'via-fila', rota: 'via', etapa: 'via5', s: 390, foes: [['e4', 5, 0], ['common', 10, -5], ['common', 10, 5]], moedas: 550,
    pergunta: 'cauda larga na frente e garras por trás',
    falas: [l(T, 'A torre esvaziou e eu fiquei sem fila. Aí me falaram que aqui tem outra.'), l(S, 'É a da arena. Quem ganha sete lutas pede o que quiser.'), l(T, 'Então eu quero o lugar dele.')],
    fim: 'A Via está livre. O Coliseu fica à frente.' },
  { id: 'via-treino', rota: 'via', etapa: 'via5', s: 830, foes: [['e4', 5, -3], ['e3', 6, 3]], moedas: 600,
    pergunta: 'pesado e rápido juntos: usar um contra o tempo do outro',
    falas: [l(F, 'Sete lutas pra entrar. Melhor aquecer antes.'), l(T, 'Aquece com esse aí. Ele tá sozinho.'), l(H, 'Vocês podiam só passar.'), l(F, 'Podia. Mas a gente nunca mais dormiu direito.')],
    fim: 'O barulho do Coliseu já dá para ouvir daqui.' },

  { id: 'rio-gole', rota: 'rio', etapa: 'rio6', s: 85, foes: [['e4', 5, 2], ['e2', 8, -4]], moedas: 900,
    pergunta: 'furacão que segura e bote que castiga',
    falas: [l(V, 'Um gole. Me dá um gole e eu te deixo passar.'), l(H, 'Faz tempo que não tem água nesse rio.'), l(T, 'Mas você trouxe a sua. Dá pra ouvir balançando.')],
    fim: 'O leito seco segue até o deserto.' },
  { id: 'rio-sobraram', rota: 'rio', etapa: 'rio6', s: 395, foes: [['e3', 5, 0], ['e2', 8, -5], ['e4', 8, 5], ['common', 12, 0]], moedas: 1300,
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
