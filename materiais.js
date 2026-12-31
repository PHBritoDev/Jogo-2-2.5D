/**
 * Mod 545 (G4, C1, C3, C5, C8) — o que os demônios do mapa deixam cair e para que serve. Só regras; quem desenha é o jogo.
 *
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md. O que foi aproveitado de fora: a peça do inimigo comum é a mesma que
 * melhora a arma (Genshin Impact); quem não deu sorte recebe a peça garantida depois de algumas tentativas (OSRS, "dry protection");
 * toda peça tem dois destinos, melhorar ou vender, para a sobra nunca virar lixo.
 *
 * Três famílias, três qualidades. Garra é da espada, couro é do cavalo, cristal é dos poderes. A qualidade depende do lugar.
 */
const fz = Object.freeze;
const m = (id, familia, q, nome, vende) => fz({ id, familia, q, nome, vende });
export const FAMILIAS = fz({
  garra: fz({ para: 'espada', texto: 'Melhora a sua espada.', cor: '#ff8a5a' }),
  couro: fz({ para: 'cavalo', texto: 'Treina o seu cavalo.', cor: '#e2b56a' }),
  cristal: fz({ para: 'poderes', texto: 'Dá pontos para um poder à sua escolha.', cor: '#b58aff' }),
  planta: fz({ para: 'vender', texto: 'Serve para vender e para as encomendas.', cor: '#5fd0a0' })
});
export const MATERIAIS = fz([
  m('garra1', 'garra', 1, 'Garra Rachada', 12), m('garra2', 'garra', 2, 'Garra Afiada', 55), m('garra3', 'garra', 3, 'Garra Negra', 210),
  m('couro1', 'couro', 1, 'Couro Cru', 10), m('couro2', 'couro', 2, 'Couro Duro', 45), m('couro3', 'couro', 3, 'Couro de Fera', 180),
  m('cristal1', 'cristal', 1, 'Cristal Fosco', 16), m('cristal2', 'cristal', 2, 'Cristal Vivo', 70), m('cristal3', 'cristal', 3, 'Cristal Puro', 260),
  // Mod 550 (C5): o que se colhe andando pelo mapa (plantas.js); só serve para vender e para as encomendas da loja
  m('campanula', 'planta', 1, 'Campânula Azul', 14), m('cogumelo', 'planta', 1, 'Cogumelo Vermelho', 18), m('favo', 'planta', 2, 'Favo de Mel', 60),
  m('rosabrasa', 'planta', 1, 'Rosa de Brasa', 38), m('cerejeira', 'planta', 1, 'Ramo de Cerejeira', 46), m('liriogelo', 'planta', 2, 'Lírio do Gelo', 64),
  m('amora', 'planta', 1, 'Amora da Noite', 78), m('cacto', 'planta', 2, 'Flor de Cacto', 105), m('raizouro', 'planta', 3, 'Raiz Dourada', 420)
]);
const POR = new Map(MATERIAIS.map(x => [x.id, x]));
export const material = id => POR.get(id) || null;
export const QUALIDADE = fz(['', 'comum', 'raro', 'épico']);
export const qualidadeDoAto = ato => ato <= 2 ? 1 : ato <= 4 ? 2 : 3;
export const MAX_PILHA = 999;

/** Lê o que está salvo: só entram ids que existem, em número inteiro. */
export function leMateriais(raw) {
  const o = {}; if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const { id } of MATERIAIS) { const n = Math.floor(Number(raw[id])); if (Number.isFinite(n) && n > 0) o[id] = Math.min(MAX_PILHA, n); } return o;
}
export const quantos = (bolsa, id) => bolsa[id] || 0;
export function guarda(bolsa, id, n = 1) { if (!POR.has(id) || !(n > 0)) return 0; const antes = quantos(bolsa, id), v = Math.min(MAX_PILHA, antes + Math.floor(n)); bolsa[id] = v; return v - antes; }
/** custo: { garra1: 3, … } */
export const temTudo = (bolsa, custo) => Object.entries(custo).every(([id, n]) => quantos(bolsa, id) >= n);
export function gasta(bolsa, custo) { if (!temTudo(bolsa, custo)) return false; for (const [id, n] of Object.entries(custo)) { bolsa[id] -= n; if (!bolsa[id]) delete bolsa[id]; } return true; }
/** Vende `n` peças. Devolve as moedas ganhas. */
export function vende(bolsa, id, n = 1) { const x = POR.get(id), q = Math.min(quantos(bolsa, id), Math.floor(Number(n)) || 0); if (!x || q < 1) return 0; gasta(bolsa, { [id]: q }); return q * x.vende; }

/** Chance de cada família por inimigo comum, e em quantas tentativas sem sorte a peça vem de qualquer jeito. */
export const SORTE = fz({ garra: fz({ chance: .42, certo: 4 }), couro: fz({ chance: .28, certo: 6 }), cristal: fz({ chance: .18, certo: 9 }) });
/** azar: { garra: 2, … } conta as tentativas seguidas sem a peça; muda aqui dentro. Devolve [{ id, n }]. */
export function larga({ ato = 1, chefe = false, azar = {}, sorte = Math.random } = {}) {
  const q = qualidadeDoAto(ato), saem = [];
  for (const f of Object.keys(SORTE)) {
    const S = SORTE[f]; azar[f] = (azar[f] || 0) + 1;
    if (chefe) { saem.push({ id: f + q, n: f === 'garra' ? 3 : 2 }); azar[f] = 0; continue; }
    if (sorte() < S.chance || azar[f] >= S.certo) { saem.push({ id: f + q, n: 1 }); azar[f] = 0; }
  }
  // o chefe de bando também deixa uma peça da qualidade de cima
  if (chefe && q < 3) saem.push({ id: 'garra' + (q + 1), n: 1 });
  return saem;
}
/** Mod 568: o que este inimigo pode largar agora, com a sorte de verdade. A peça que já demorou o bastante aparece como certa. */
export function chances({ ato = 1, chefe = false, azar = {} } = {}) {
  const q = qualidadeDoAto(ato), L = Object.entries(SORTE).map(([f, S]) => ({ id: f + q, n: chefe ? f === 'garra' ? 3 : 2 : 1, chance: chefe || (azar[f] || 0) + 1 >= S.certo ? 1 : S.chance }));
  if (chefe && q < 3) L.push({ id: 'garra' + (q + 1), n: 1, chance: 1 });
  return L;
}
/** Quanto valem em média as peças de um inimigo comum deste ato, em moedas. */
export function valorMedio(ato) { const q = qualidadeDoAto(ato); return Object.entries(SORTE).reduce((t, [f, S]) => { let p = 0, vivo = 1; for (let i = 1; i <= S.certo; i++) { p += vivo * i * (i === S.certo ? 1 : S.chance); vivo *= 1 - S.chance; } return t + POR.get(f + q).vende / p; }, 0); }
