/**
 * Mod 567 — as marcas: nos níveis 3, 6 e 9 a espada e o cavalo ganham uma escolha que muda o jeito de lutar, não só o número. Só regras.
 *
 * Pesquisa: docs/galaxia1/evolucao/MELHORIAS-E-CHANCES.md. God of War Ragnarök é criticado por ter muita peça que só soma número e que ninguém
 * nota; o que segura o jogador é a escolha que aparece no golpe seguinte. Por isso cada marca acende em um momento que a pessoa provoca
 * (terminar a sequência, esquivar na hora certa, atravessar com o DASH) e a troca é de graça: errar a escolha não custa nada.
 */
const fz = Object.freeze;
const m = (id, nome, texto) => fz({ id, nome, texto });
/** De quem é, em que nível abre e as duas opções. */
export const MARCAS = fz([
  fz({ vaga: 'e3', de: 'espada', nivel: 3, ops: fz([m('eco', 'Eco', 'O último golpe da sequência se repete sozinho, com metade da força.'), m('passo', 'Passo Cortante', 'O DASH corta todo mundo que você atravessar.')]) }),
  fz({ vaga: 'e6', de: 'espada', nivel: 6, ops: fz([m('ferida', 'Ferida Aberta', 'Cinco golpes no mesmo alvo abrem uma ferida que dói por 5 segundos.'), m('contra', 'Contra-ataque', 'Depois da Esquiva Perfeita, o próximo golpe bate 90% mais forte.')]) }),
  fz({ vaga: 'e9', de: 'espada', nivel: 9, ops: fz([m('irmas', 'Lâminas Irmãs', 'A sequência completa chama espadas de luz. Cada espada fundida traz mais uma.'), m('horizonte', 'Corte do Horizonte', 'Com a vida acima de 70%, o último golpe da sequência voa 14 metros para a frente.')]) }),
  fz({ vaga: 'c3', de: 'cavalo', nivel: 3, ops: fz([m('couro', 'Couro Grosso', 'Seu cavalo perde 30% menos vida.'), m('passada', 'Passada Longa', 'Seu cavalo galopa 10% mais rápido.')]) }),
  fz({ vaga: 'c6', de: 'cavalo', nivel: 6, ops: fz([m('coracao', 'Coração Forte', 'Quando cai, seu cavalo volta em 25 segundos em vez de 1 minuto.'), m('ouvido', 'Bom Ouvido', 'Ele atende o Chamado na metade do tempo.')]) }),
  fz({ vaga: 'c9', de: 'cavalo', nivel: 9, ops: fz([m('tropel', 'Peso de Guerra', 'Investida, Pisada e Mergulho batem 30% mais forte.'), m('escudeiro', 'Escudeiro', 'Subir no cavalo cura 12% da sua vida, uma vez a cada 30 segundos.')]) })
]);
const VAGA = new Map(MARCAS.map(x => [x.vaga, x]));
/** O que está salvo, só com escolha que existe e que alguma espada (ou o cavalo) já alcançou. */
export function leMarcas(raw, nivelEspada = 0, nivelCavalo = 0) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, s = {};
  for (const x of MARCAS) if ((x.de === 'espada' ? nivelEspada : nivelCavalo) >= x.nivel && x.ops.some(o => o.id === r[x.vaga])) s[x.vaga] = r[x.vaga];
  return s;
}
/** A escolha vale enquanto o que está em uso tiver o nível da vaga. */
export const marcaLigada = (marcas, id, nivel) => { for (const x of MARCAS) if (marcas[x.vaga] === id) return nivel >= x.nivel; return false; };
export function poeMarca(marcas, vaga, id, nivel) { const x = VAGA.get(vaga); if (!x || nivel < x.nivel || !x.ops.some(o => o.id === id) || marcas[vaga] === id) return false; marcas[vaga] = id; return true; }
/** As vagas de um dono, prontas para a ficha: aberta, escolhida e o que falta. */
export const vagas = (marcas, de, nivel) => MARCAS.filter(x => x.de === de).map(x => ({ vaga: x.vaga, nivel: x.nivel, aberta: nivel >= x.nivel, ops: x.ops.map(o => ({ ...o, on: marcas[x.vaga] === o.id })) }));
export const porEscolher = (marcas, de, nivel) => MARCAS.filter(x => x.de === de && nivel >= x.nivel && !marcas[x.vaga]).length;

export const FORCA = fz({ eco: .5, passo: .7, ferida: .32, golpesDaFerida: 5, segundosDaFerida: 5, contra: 1.9, janela: 2600, irmas: 1.5, esperaIrmas: 6000, horizonte: 1.1, vooDoCorte: 14, vidaDoCorte: .7, couro: .7, passada: 1.1, volta: 25, chamado: .5, tropel: 1.3, escudeiro: .12, esperaEscudeiro: 30000 });
export const quantasIrmas = fundidas => Math.min(6, 2 + Math.max(0, fundidas | 0));

/** Conta os golpes seguidos no mesmo alvo. Devolve o id quando a ferida abre; trocar de alvo ou demorar 3 s zera. */
export function criaFerida() {
  let id = null, n = 0, t = -9; const abertas = new Map();
  return { acerta(alvo, agora) { if (alvo !== id || agora - t > 3) { id = alvo; n = 0; } t = agora; if (abertas.has(alvo) || ++n < FORCA.golpesDaFerida) return false; n = 0; abertas.set(alvo, { ate: agora + FORCA.segundosDaFerida, prox: agora + 1 }); return true; },
    /** Um quadro: quem sangra agora. */
    quadro(agora) { const L = []; for (const [k, f] of abertas) { if (agora >= f.prox) { f.prox += 1; L.push(k); } if (agora >= f.ate) abertas.delete(k); } return L; },
    limpa() { abertas.clear(); id = null; n = 0; }, get abertas() { return abertas.size; } };
}
