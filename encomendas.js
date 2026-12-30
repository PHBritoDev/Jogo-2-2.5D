/**
 * Mod 550 (C5) — encomendas da loja: três propostas no balcão, o jogador aceita ou recusa cada uma. Só regras.
 *
 * Pedido do criador: "às vezes a loja mandar fazer umas coisas, você pode aceitar ou recusar". Pesquisa: pesquisa-pedido-3112.md.
 *  - paga mais que vender a peça solta, senão ninguém aceita; o prazo não existe e recusar não custa nada;
 *  - a proposta sai de um número, então o save guarda só o número: nada para forjar;
 *  - quem pede e para quê muda; o texto diz o que trazer, quantos e onde achar.
 */
import { material, quantos, gasta, qualidadeDoAto } from './materiais.js';
import { plantasAte, ONDE } from './plantas.js';
import { FORTE } from './moedas3d.js';
const fz = Object.freeze, inteiro = (v, a, b) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
const sorte = k => { let s = (k + 1) * 2654435761 >>> 0; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const VAGAS = 3, PAGA = 1.75, MAX_K = 99999;
const QUEM = fz({
  planta: fz([['Dona Socorro', 'Tem gente doente na vila. Com isso eu faço o remédio.'], ['Mira', 'Um cliente paga bem por isso e não quer dizer para quê.'], ['O boticário', 'Meu estoque acabou e a próxima carroça só vem no mês que vem.'], ['Uma noiva', 'É para o meu casamento. Eu queria flores de verdade.']]),
  peca: fz([['O ferreiro', 'Quero ver se dá para fazer ferramenta com isso.'], ['Mira', 'Eu compro, limpo e vendo mais caro. É assim que funciona.'], ['Um colecionador', 'Já tenho a parede pronta. Só falta isso para pendurar.']]),
  bando: fz([['Um carroceiro', 'Eles estão parando as carroças na estrada. Ninguém mais passa.'], ['Os moradores', 'De noite eles chegam perto das casas. A gente não dorme mais.']]),
  chefe: fz([['Um pai', 'Meu filho sumiu perto de onde ele fica. Acaba com ele, por favor.'], ['Mira', 'Tem um bem grande solto por aí. Juntaram dinheiro para quem der um fim nele.']])
});
/** A proposta número `k` feita no ato `a`: sempre a mesma para os mesmos números. */
export function proposta(k, a) {
  a = inteiro(a, 1, 7); const r = sorte(k), t = r(), forte = FORTE[Math.min(FORTE.length, a) - 1];
  let tipo = t < .45 ? 'planta' : t < .68 ? 'peca' : t < .88 ? 'bando' : 'chefe', pede = null, n = 1, moedas = 0, nome = '', onde = '';
  if (tipo === 'planta') { const L = plantasAte(a), q = L.slice(-4); pede = q[Math.floor(r() * q.length)]; n = 3 + Math.floor(r() * 4); if (material(pede).q > 1) n = Math.max(2, n - 2); nome = material(pede).nome; onde = 'Cresce ' + ONDE[pede] + '.'; moedas = material(pede).vende * n * PAGA; }
  else if (tipo === 'peca') { pede = ['garra', 'couro', 'cristal'][Math.floor(r() * 3)] + qualidadeDoAto(a); n = 3 + Math.floor(r() * 3); nome = material(pede).nome; onde = 'Quem deixa cair são os demônios.'; moedas = material(pede).vende * n * PAGA; }
  else if (tipo === 'bando') { n = 2 + Math.floor(r() * 2); nome = 'Bandos do mapa'; onde = 'Estão espalhados fora da estrada.'; moedas = forte * .7 * n; }
  else { nome = 'Chefe de bando'; onde = 'Anda sozinho, longe da estrada. É bem mais forte.'; moedas = forte * 1.5; }
  const [quem, porque] = QUEM[tipo][Math.floor(r() * QUEM[tipo].length)], brinde = tipo === 'chefe' ? fz({ id: 'cristal' + qualidadeDoAto(a), n: 2 }) : r() < .35 ? fz({ id: ['garra', 'couro'][Math.floor(r() * 2)] + qualidadeDoAto(a), n: 1 }) : null;
  return fz({ k, a, tipo, pede, n, nome, quem, porque, onde, moedas: Math.max(10, Math.round(moedas / 5) * 5), brinde, titulo: tipo === 'chefe' ? 'Derrote um chefe de bando' : tipo === 'bando' ? 'Derrote ' + n + ' bandos' : 'Traga ' + n + ' × ' + nome });
}
/** Estado: { n: próxima proposta, l: [{ k, a, e: 0 aberta | 1 aceita, p: quantos bandos já caíram }] } */
export function leEncomendas(raw) {
  const o = { n: 0, l: [] }; if (!raw || typeof raw !== 'object') return o; o.n = inteiro(raw.n, 0, MAX_K); const vistos = new Set();
  if (Array.isArray(raw.l)) for (const q of raw.l.slice(0, VAGAS)) { const k = inteiro(q?.k, -1, MAX_K); if (k < 0 || k >= o.n || vistos.has(k)) continue; vistos.add(k); o.l.push({ k, a: inteiro(q.a, 1, 7), e: q.e === 1 ? 1 : 0, p: inteiro(q.p, 0, 9) }); }
  return o;
}
const poe = (E, ato) => ({ k: E.n = (E.n + 1) % MAX_K || 1, a: ato, e: 0, p: 0 });
/** Enche as vagas vazias. Uma proposta aberta de um ato antigo é trocada: ninguém quer voltar por troco. */
export function abastece(E, ato) {
  let mudou = false; const novo = i => { let q, volta = 0; do { q = poe(E, ato); q.k--; } while (++volta < 12 && E.l.some((x, j) => j !== i && x && mesma(proposta(x.k, x.a), proposta(q.k, q.a)))); E.l[i] = q; mudou = true; };
  for (let i = 0; i < VAGAS; i++) if (!E.l[i] || !E.l[i].e && E.l[i].a < ato) novo(i); return mudou;
}
const mesma = (a, b) => a.tipo === b.tipo && a.pede === b.pede;
export const aceita = (E, i) => { const q = E.l[i]; if (!q || q.e) return false; q.e = 1; q.p = 0; return true; };
export function recusa(E, i, ato) { if (!E.l[i]) return false; E.l[i] = null; abastece(E, ato); return true; }
/** Quanto já tem: das peças, conta a bolsa; dos bandos, os que caíram depois de aceitar. */
export function andamento(q, bolsa) { const P = proposta(q.k, q.a), tem = P.pede ? quantos(bolsa, P.pede) : q.p; return { tem: Math.min(P.n, tem), n: P.n, pronta: q.e === 1 && tem >= P.n }; }
/** Um bando do mapa caiu. Devolve os títulos do que ficou pronto agora. */
export function bandoCaiu(E, chefe) { const L = []; for (const q of E.l) { if (!q?.e) continue; const P = proposta(q.k, q.a); if (P.tipo !== 'bando' && !(P.tipo === 'chefe' && chefe) || q.p >= P.n) continue; if (++q.p >= P.n) L.push(P.titulo); } return L; }
/** Entrega: tira as peças da bolsa e devolve o pagamento, ou null se ainda falta. */
export function entrega(E, i, bolsa, ato) { const q = E.l[i]; if (!q || !andamento(q, bolsa).pronta) return null; const P = proposta(q.k, q.a); if (P.pede && !gasta(bolsa, { [P.pede]: P.n })) return null; E.l[i] = null; abastece(E, ato); return P; }
