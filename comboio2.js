/**
 * Mod 499 — Ato II · as duas corridas do ato: o COMBOIO (três carroças levando gente para o vulcão) e a FUGA de Cinzária.
 * Só regras e lugares, sem three.js (tests/ato2-mod499.test.mjs). O que se vê fica em comboio3d.js.
 *
 * Pesquisa: perseguição a cavalo de Red Dead 2 e de Uncharted 4 (o alvo espera por quem ficou para trás e só escapa de
 * quem está perto; cada trecho ganho fica guardado) e fuga de avalanche/onda (a parede chega perto, mas dá para ver o
 * caminho; errar custa poucos segundos). Daí: carroça com velocidade elástica, uma de cada jeito, e nuvem que nunca é
 * mais rápida do que o herói a pé correndo.
 */
import { ROUTE, TRAIL2, CITY2, GATE2 } from './jornada3d.js';
import { CITY_ALLEYS } from './sakura-route3d.js';

const prende = (v, a, b) => Math.max(a, Math.min(b, v));
/** Linha com posição por metro andado: at(s) e s(x, z). */
export function trilha(pts) {
  const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const total = c[c.length - 1];
  const ponto = s => { s = prende(s, 0, total); let i = 1; while (i < c.length - 1 && c[i] < s) i++; const a = pts[i - 1], b = pts[i], k = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k }; };
  return { total, pts,
    /** ponto e rumo (a curva é arredondada por alguns metros, para a carroça não girar de estalo) */
    em(s, folga = 5) { const a = ponto(s - folga), b = ponto(s + folga), m = ponto(s), x = (a.x + b.x + m.x * 2) / 4, z = (a.z + b.z + m.z * 2) / 4; return { x, z, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; },
    s(x, z) { let best = Infinity, r = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, L = dx * dx + dz * dz, k = L ? prende(((x - ax) * dx + (z - az) * dz) / L, 0, 1) : 0, d = Math.hypot(x - ax - dx * k, z - az - dz * k); if (d < best - 1e-9) { best = d; r = c[i - 1] + Math.sqrt(L) * k; } } return { s: r, d: best }; } };
}
const iCidade = ROUTE.findIndex(([x, z]) => x === CITY2.x && z === CITY2.z);
export const ESTRADA = trilha(ROUTE.slice(0, iCidade + 1));

/* ===================== O COMBOIO ===================== */
/** Etapas da viagem (questStep 9): 0 a Bela pede ajuda · 1, 2 e 3 as carroças · 4 entrar em Cinzária. */
export const VIAGEM = Object.freeze({ bela: 0, c1: 1, c2: 2, c3: 3, cidade: 4 });
export const BELA = Object.freeze({ x: -236, z: -44 });
/** sai/para = metros da estrada. foes: [espécie, lado, frente] em volta da carroça; o primeiro vai nas rédeas. guarda: pular nela para parar, depois lutar. solta: ninguém nas rédeas, ficar ao lado. */
export const CARROCAS = Object.freeze([
  { n: 1, tipo: 'guarda', sai: 205, para: 415, vel: 8.4, cavalos: 1, foes: [['common', 0, 1.3], ['common', -2.7, -1.6], ['e2', 2.8, -.6]], gente: [{ id: 'dario', sex: 'man', look: { hair: 'short', hairColor: 'castanho', beard: 'full' } }, { id: 'moca1', sex: 'woman', look: { hair: 'long', hairColor: 'ruivo' } }] },
  { n: 2, tipo: 'solta', sai: 480, para: 672, vel: 10.2, cavalos: 2, foes: [], gente: [{ id: 'quiteria', sex: 'woman', age: 'elder', look: { hair: 'long', hairColor: 'grisalho' } }, { id: 'moco2', sex: 'man', look: { hair: 'short', hairColor: 'preto' } }] },
  { n: 3, tipo: 'guarda', sai: 945, para: 1150, vel: 9, cavalos: 2, foes: [['common', 0, 1.3], ['e2', -2.9, -.8], ['e2', 2.9, -2.2]], gente: [{ id: 'benta', sex: 'woman', age: 'elder', look: { hair: 'long', hairColor: 'branco' } }, { id: 'moco3', sex: 'boy', look: {} }] }
].map(c => Object.freeze(c)));
export const PERTO = 7.5, SEGURA = 2.6; // metros para alcançar; segundos ao lado da carroça solta

/** Em que etapa entra quem abre um jogo antigo no meio da estrada. */
export function etapaNaEstrada(sub, s) { if (sub !== VIAGEM.bela || s < 250) return sub; return s < 440 ? VIAGEM.c1 : s < 700 ? VIAGEM.c2 : s < 1165 ? VIAGEM.c3 : VIAGEM.cidade; }

/** Velocidade elástica: foge de quem chega perto, espera quem ficou longe. */
export function velCarroca(c, folga) { return c.vel * (folga < 16 ? 1.14 : folga < 45 ? 1 : folga < 85 ? 1 - (folga - 45) / 40 * .5 : .5); }

/** Uma carroça na estrada. O herói nunca perde a missão: no fim do trecho ela para sozinha. */
export function criaCarroca(n, sHeroi = 0) {
  const def = CARROCAS[n - 1]; let s = prende(Math.max(def.sai, sHeroi + 42), def.sai, def.para - 12), v = 0, fase = 'corre', seguro = 0;
  return { def, get s() { return s; }, get v() { return v; }, get fase() { return fase; }, get seguro() { return seguro / SEGURA; }, em: () => ESTRADA.em(s),
    /** sH: metros do herói na estrada; dist: distância até a carroça. Devolve 'parou' uma vez. */
    tick(dt, sH, dist) {
      if (fase === 'parada') return ''; const folga = s - sH; let alvo = velCarroca(def, folga);
      if (fase === 'corre') { if (def.tipo === 'solta') { seguro = prende(seguro + (dist < PERTO ? dt : -dt * .3), 0, SEGURA); alvo *= 1 - .45 * seguro / SEGURA; if (seguro >= SEGURA) fase = 'freia'; } if (s > def.para - 14) fase = 'freia'; }
      if (fase === 'freia') alvo = 0; v += prende(alvo - v, -7 * dt, 3.4 * dt); s = Math.min(def.para, s + v * dt);
      if (fase === 'freia' && (v < .15 || s >= def.para)) { v = 0; fase = 'parada'; return 'parou'; } return '';
    },
    podeParar: dist => fase === 'corre' && def.tipo === 'guarda' && dist < PERTO, freia() { if (fase === 'corre') fase = 'freia'; },
    ja() { s = def.para; v = 0; fase = 'parada'; } };
}

/* ===================== A FUGA ===================== */
/** Da boca do vulcão até a estrada do leste, passando pela praça. */
const SAIDA = [[GATE2.out.x, GATE2.out.z], ...TRAIL2.slice(0, -2).reverse(), ...[...CITY_ALLEYS].reverse().slice(0, -1), /* pela rua a oeste da casa que fica entre a ruela e a praça */ [-1262, -96.8], [-1262.5, -79], [-1256, -71.5], [-1240, -66], ...ROUTE.slice(iCidade - 4, iCidade).reverse()].map(p => Object.freeze([p[0], p[1]]));
export const FUGA = trilha(SAIDA);
export const FUGA_FIM = FUGA.s(-1132, -70).s;
export const FUGA_CIDADE = FUGA.s(CITY2.x, CITY2.z).s;
/** Pontos de recomeço: a boca, o meio da trilha, a entrada da cidade e o portão. */
export const FUGA_MARCOS = Object.freeze([0, FUGA.s(-1440, -254.5).s, FUGA.s(-1300, -112).s, FUGA.s(-1212, -64).s]);
export const LARGADA = 46; // metros de vantagem ao começar e a cada recomeço
/** A nuvem: encosta em quem para, segue quem corre, nunca some de vista. */
export function velNuvem(folga) { return prende(3.4 + (folga - 12) * .13, 3.4, 15); }
/** Atrás do cavalo ela desce mais depressa: quem galopa ainda sente o calor nas costas. */
export function velNuvemCavalo(folga) { return prende(3.4 + (folga - 12) * .3, 3.4, 21); }
export function criaFuga(marco = 0) {
  let m = prende(marco | 0, 0, FUGA_MARCOS.length - 1), sH = FUGA_MARCOS[m], frente = sH - LARGADA, fase = 'corre', prox = 2.2, t = 0;
  return { get s() { return sH; }, get frente() { return frente; }, get marco() { return m; }, get fase() { return fase; }, get folga() { return sH - frente; }, inicio: () => FUGA.em(FUGA_MARCOS[m]),
    /** Devolve: '' · 'marco' · 'pego' · 'salvo' · {pedra} (onde cai a próxima, sempre à frente e com aviso) */
    tick(dt, x, z, vel, rand = Math.random, montado = false) {
      if (fase !== 'corre') return ''; t += dt; const p = FUGA.s(x, z); if (p.d < 40) sH = p.s; frente = Math.max(frente + (montado ? velNuvemCavalo : velNuvem)(sH - frente) * dt, sH - 78);
      if (sH - frente < 3) { fase = 'pego'; return 'pego'; } if (sH >= FUGA_FIM) { fase = 'salvo'; return 'salvo'; }
      if (m < FUGA_MARCOS.length - 1 && sH >= FUGA_MARCOS[m + 1]) { m++; return 'marco'; }
      prox -= dt; if (prox <= 0 && t > 2) { prox = 1.35 + rand() * .7; const a = FUGA.em(Math.min(FUGA.total, sH + Math.max(6, vel * 1.35))), q = rand(), l = q > .7 ? (q - .85) * 6 : (q < .35 ? -1 : 1) * (3.7 + rand() * 2.8); return { pedra: { x: a.x + Math.cos(a.yaw) * l, z: a.z - Math.sin(a.yaw) * l } }; } return '';
    },
    recomeca() { sH = FUGA_MARCOS[m]; frente = sH - LARGADA; fase = 'corre'; prox = 2.4; t = 0; return FUGA.em(sH); } };
}

/* ===================== FALAS (curtas, no meio da ação) ===================== */
const l = (who, text) => Object.freeze({ who, text }), H = 'heroi', fz = Object.freeze;
export const FALA_BELA = fz([
  l('Bela', 'Moço, por favor! Levaram meu pai e minha vó!'), l(H, 'Quem levou?'), l('Bela', 'O exército do VORGAZHEK. São três carroças com jaula, indo pro vulcão.'),
  l(H, 'O que ele quer com eles?'), l('Bela', 'Ele joga as pessoas no fogo. Cada uma deixa ele mais forte.'),
  l(H, 'Fica escondida aqui. Eu vou parar as três.'), l('Bela', 'Então leva isto. É o peitoral do cavalo do meu pai. Eles fecharam a estrada com uma barricada.'), l('Bela', 'Com isso no peito, o seu cavalo derruba tudo!')]);
export const BELA_ESPERA = fz([l('Bela', 'Eles foram pela estrada, pro oeste. Traz meu pai e minha vó de volta!')]);
export const BELA_PAI = fz([l('Bela', 'Meu pai voltou! Falta a minha vó. Ela está na última carroça!')]);
export const BELA_AVO = fz([l('Bela', 'A minha vó está aqui! Agora traz os outros também, moço.')]);
export const LIVRES = fz({
  1: fz([l('Dário', 'Você abriu… A minha filha! Você viu uma menina na estrada?'), l(H, 'A Bela? Está escondida perto da Garganta. Ela está bem.'), l('Dário', 'Graças a Deus. Minha mãe, a Benta, está na última carroça. Não deixa ela chegar no vulcão!'), l(H, 'Vai ficar com a sua filha. Eu busco a sua mãe.')]),
  2: fz([l('Quitéria', 'O soldado pulou e largou os cavalos. A gente ia cair no abismo!'), l(H, 'Quem é esse VORGAZHEK?'), l('Quitéria', 'Era o comandante do exército de Cinzária. Perdeu uma guerra e não aceitou.'), l('Quitéria', 'Pediu à Ganância uma força que ninguém vencesse. Hoje os soldados dele são demônios.'), l(H, 'Falta uma carroça. Volta pela estrada, o caminho está livre.')]),
  3: fz([l('Benta', 'Eu já tinha até me despedido, menino.'), l(H, 'O Dário e a Bela estão bem. Estão esperando a senhora.'), l('Benta', 'Então escuta: ontem levaram a minha rua inteira. Eles ainda estão presos lá dentro.'), l(H, 'Dentro do vulcão?'), l('Benta', 'É. A entrada é uma caverna, atrás dele. Passa por Cinzária e segue a trilha.')])
});
export const FALA_MIRA = fz([
  l('Mira', 'Vi você parar a carroça. Nada mal.'), l(H, 'Mira. Você também veio atrás do VORGAZHEK?'), l('Mira', 'Vim atrás dos presos. A última carroça já passou a ponte. Dá tempo de alcançar.'),
  l(H, 'Por que você caça demônios?'), l('Mira', 'Um Bispo congelou meu irmão, lá em Invernália. Eu ainda vou chegar nele.'), l('Mira', 'Pega a carroça. Eu vou por cima e preparo a saída do povo.')]);
