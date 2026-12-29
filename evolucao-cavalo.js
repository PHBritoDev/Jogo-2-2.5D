/**
 * Mod 504 (E5) — o cavalo do herói cresce junto com a história. Só regras, sem Three (tests/evolucao-cavalo-mod504.test.mjs);
 * o corpo está em cavalo3d.js e os golpes no mundo.
 *
 * Pesquisa (docs/galaxia1/evolucao/pesquisa-cavalo-missoes.md): um cavalo só do começo ao fim, cada poder vem de uma missão da
 * história e é preciso logo depois; poucos golpes de passagem, pesados, que não acertam o mesmo inimigo duas vezes. A etapa sai
 * do ponto da história, então não há campo novo no save nem nada para o jogador forjar.
 */
const fz = Object.freeze;
export const ETAPAS = fz([
  { n: 1, id: 'emprestado', nome: 'Emprestado', altura: 2.3, forca: 0, fogo: 0, brasa: 0, veia: 0, pecas: [], poder: '', texto: 'Galopa e salta.', como: 'O Bento emprestou em Eldória.' },
  { n: 2, id: 'guerra', nome: 'De Guerra', altura: 2.42, forca: .4, fogo: 0, brasa: 0, veia: 0, pecas: ['Peitoral', 'Manta', 'Correia'], poder: 'Investida', texto: 'Montado, o GOLPE atropela tudo o que está na frente.', como: 'A Bela dá o peitoral do cavalo do pai, no começo do Ato II.' },
  { n: 3, id: 'brasa', nome: 'Em Brasa', altura: 2.48, forca: .5, fogo: .6, brasa: 1, veia: 0, pecas: ['Peitoral', 'Manta', 'Correia'], poder: 'Rastro de Fogo', texto: 'No galope, os cascos deixam fogo que queima quem pisa.', como: 'Ele atravessa o fogo de Cinzária para buscar você.' },
  { n: 4, id: 'fogo', nome: 'De Fogo', altura: 2.56, forca: .65, fogo: 1, brasa: 1, veia: .7, pecas: ['Peitoral', 'Manta', 'Correia'], poder: 'Pisada', texto: 'Parado ou devagar, o GOLPE bate os cascos e explode o chão em volta.', como: 'Acenda os três braseiros de Invernália.' },
  { n: 5, id: 'companheiro', nome: 'Companheiro', altura: 2.64, forca: .8, fogo: 1, brasa: 1, veia: .8, pecas: ['Peitoral', 'Manta', 'Correia', 'Garupa', 'Testeira'], poder: 'Chamado', texto: 'A pé, no meio da luta, chame o cavalo: ele passa atropelando todos.', como: 'Ele entra na luta contra os salteadores do Ato IV.' },
  { n: 6, id: 'alado', nome: 'Alado', altura: 2.72, forca: .85, fogo: 1, brasa: 1, veia: .8, pecas: ['Peitoral', 'Manta', 'Correia', 'Garupa', 'Testeira'], asas: true, poder: 'Voo', texto: 'PULO no ar abre as asas. São três batidas até pousar.', como: 'Recupere as suas asas, no começo do Ato V.' },
  { n: 7, id: 'tempestade', nome: 'Da Tempestade', altura: 2.78, forca: .95, fogo: 1, brasa: 1, veia: 1, cor: 'raio', pecas: ['Peitoral', 'Manta', 'Correia', 'Garupa', 'Testeira'], asas: true, poder: 'Mergulho', texto: 'No ar, o GOLPE cai como um raio. São quatro batidas de asa.', como: 'Atravesse o deserto do Ato VI.' },
  { n: 8, id: 'lendario', nome: 'Lendário', altura: 2.86, forca: 1, fogo: 1, brasa: 1, veia: 1, cor: 'ouro', pecas: ['Peitoral', 'Manta', 'Correia', 'Garupa', 'Testeira'], asas: true, poder: 'Tropel', texto: 'O Chamado passa três vezes e termina em explosão.', como: 'Chegue ao prado onde o Gaspar espera, no Ato VII.' }
].map(e => fz(e)));

/** Etapa que a história já deu. asas = o herói recuperou as dele. */
export function etapaDoCavalo(passo, sub = 0, asas = false) {
  if (passo >= 33) return 8; if (passo >= 28) return 7; if (passo > 25 || passo === 25 && asas) return 6;
  if (passo > 21 || passo === 21 && sub >= 1) return 5; if (passo > 16 || passo === 16 && sub >= 2) return 4;
  if (passo > 14 || passo === 14 && sub >= 3) return 3; if (passo > 9 || passo === 9 && sub >= 1) return 2; return 1;
}
export const etapa = n => ETAPAS[Math.max(1, Math.min(ETAPAS.length, n | 0)) - 1];

export const GOLPES = fz({
  investida: fz({ vel: 21, dura: .85, espera: 4.5, largura: 1.5, frente: 3.1, dano: n => 46 + 9 * n, joga: 3.4, tonto: 1.3 }),
  pisada: fz({ dura: .62, bate: .34, espera: 4, raio: 4.6, dano: n => 34 + 9 * n, joga: 1.8, tonto: 1.5, ate: 4.2 }),
  chamado: fz({ vel: 23, corre: 30, espera: 40, largura: 2.3, dano: n => 60 + 10 * n, joga: 3, tonto: 1.6, passadas: n => n >= 8 ? 3 : 1 }),
  mergulho: fz({ cai: -30, espera: 3, raio: 6.4, dano: n => 70 + 10 * n, joga: 3, tonto: 1.8 })
});
/** Quantos golpes dos inimigos ele aguenta antes de derrubar o herói. */
export const aguenta = n => n < 2 ? 1 : n < 4 ? 2 : 3;
/** Do Ato III em diante, 2% mais rápido por etapa. */
export const maisRapido = n => 1 + .02 * Math.max(0, n - 3);

export const VOO_CAVALO = fz({ vel: 21, batida: 8.4, entre: .28, sobe: 11, plana: -2.1, cansado: -3.6, teto: 30, folego: n => n >= 7 ? 4 : n >= 6 ? 3 : 0 });
/** Um quadro no ar com as asas abertas. v: { fol, merg }. Devolve a velocidade vertical nova. */
export function planaCavalo(v, vy, dt, altura) {
  if (v.merg) return vy + (GOLPES.mergulho.cai - vy) * (1 - Math.exp(-7 * dt)); if (vy > 0) { vy -= VOO_CAVALO.sobe * dt; if (altura > VOO_CAVALO.teto) vy = Math.min(vy, 0); return vy; }
  const a = v.fol > 0 ? VOO_CAVALO.plana : VOO_CAVALO.cansado; return vy + (a - vy) * (1 - Math.exp(-3 * dt));
}

/** Quem está na faixa que o cavalo varre neste quadro e ainda não apanhou nesta passada. */
export function naPassada(alvos, x, z, yaw, { frente, largura }, ja) {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return alvos.filter(a => { if (ja.has(a.id)) return false; const dx = a.x - x, dz = a.z - z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s), r = a.radius || .5; return f > -1.2 - r && f < frente + r && l < largura + r; });
}

/** Ato II: a barricada que os soldados deixaram antes da primeira carroça (metros da estrada). */
export const BARRICADA = fz({ s: 172, larga: 17, funda: 2.4 });
/** Ato II: na fuga, o fogo fecha a saída da praça e o cavalo atravessa para buscar o herói. */
export const PAREDE_FOGO = fz({ busca: 441, s: 468, larga: 22 });
