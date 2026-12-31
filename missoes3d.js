/**
 * Mod 479 — tela de MISSÕES (tela de planetas, pausa e tecla J).
 * Como nos diários dos RPGs de mundo aberto: à esquerda a lista (História e Pedidos), à direita a missão escolhida com o que
 * fazer agora, quem pediu e o que se ganha. `montaMissoes` é regra pura; `abreMissoes` desenha.
 */
import { ARTE_ATO, vidaDoMenu } from './menus-vivos3d.js';
import { SIDE_QUESTS, falaDoPedido, linhaDoPedido } from './sidequests3d.js';

/** [ato, nome, primeira etapa, etapa em que o ato já acabou, do que se trata, sem contar o que vem depois] */
export const ATOS = Object.freeze([
  ['I', 'O primeiro selo', 0, 8, 'Quatro selos protegem a Ganância. VHAZRAEL carrega o primeiro e se esconde embaixo de Eldória. Ache o Bispo e quebre o selo.'],
  ['II', 'O comboio', 8, 15, 'VORGAZHEK leva moradores para o vulcão de Cinzária e usa o fogo para ficar mais forte. Solte os presos e quebre o segundo selo.'],
  ['III', 'A noite longa', 15, 20, "ZAR'KHAEL congelou Invernália e ficou com os anos de todo mundo. Defenda a estalagem, invada o castelo e quebre o terceiro selo."],
  ['IV', 'A torre', 20, 25, 'As cartas que ninguém entregou levam até a torre do último Bispo.'],
  ['V', 'O Coliseu', 25, 27, 'A Ganância pendurou as suas asas em cima da arena. São cinco lutas até elas.'],
  ['VI', 'A Ganância', 27, 30, 'A Ganância fugiu para a casa dela, no meio do deserto. Atravesse voando, vença os quatro Bispos de novo e abra o portão.'],
  ['VII', 'A volta', 30, 35, 'O Gaspar virou dragão e ataca Eldória. Salve a vila e volte ao portão para a última luta, contra a Ganância.']
].map(([n, nome, de, ate, resumo]) => Object.freeze({ n, nome, de, ate, resumo })));

const QUEM = q => String(q.offer?.[0]?.who || '').split(' · ')[0];
/** Lista pronta para desenhar. O que ainda não foi alcançado não entrega nome nem resumo. */
export function montaMissoes({ questStep = 0, titulo = '', objetivo = '', lados = {} } = {}) {
  const passo = Number.isFinite(questStep) ? questStep : 0, out = [];
  for (const a of ATOS) {
    const estado = passo >= a.ate ? 'feita' : passo >= a.de ? 'atual' : 'fechada';
    out.push({ id: 'ato-' + a.n, grupo: 'historia', estado, ato: 'ATO ' + a.n, nome: estado === 'fechada' ? 'Ainda por vir' : a.nome, resumo: estado === 'fechada' ? '' : a.resumo, agora: estado === 'atual' ? objetivo : '', etapa: estado === 'atual' ? titulo : '' });
  }
  for (const q of SIDE_QUESTS) {
    const s = lados[q.id]; if (!s || !['available', 'active', 'ready', 'done'].includes(s.state)) continue;
    const n = Math.max(0, Math.min(q.goal.count, Math.floor(Number(s.progress) || 0))), quem = QUEM(q);
    out.push({ id: q.id, grupo: 'pedidos', estado: s.state === 'done' ? 'feita' : s.state === 'available' ? 'nova' : s.state === 'ready' ? 'pronta' : 'atual', nome: q.title, quem, resumo: s.state === 'available' ? '' : falaDoPedido(q, 'offer', passo)[0].text,
      agora: s.state === 'available' ? 'Fale com ' + quem + ' em Eldória.' : s.state === 'ready' ? 'Pronto: ' + (q.returnTo || 'volte a ' + quem) + '.' : s.state === 'active' ? linhaDoPedido(q, passo) + '.' : '', conta: q.goal.count > 1 && s.state !== 'available' ? n + ' de ' + q.goal.count : '', premio: q.reward });
  }
  return out;
}
export const ESTADOS = Object.freeze({ atual: 'Em andamento', pronta: 'Falta entregar', nova: 'Nova', feita: 'Concluída', fechada: 'Bloqueada' });

const arte = m => ARTE_ATO[m.ato ? m.ato.slice(4) : 'pedidos'] || ARTE_ATO.I;
/** Quadro do ato: o lugar ao fundo e quem manda nele. Antes da luta ele é só uma sombra. */
function quadro(m) { const [lugar, chefe] = arte(m), q = el('figure', 'mi-quadro'), f = el('img', 'mi-lugar'); f.src = './assets/ui/cenas/' + lugar + '.webp'; f.alt = ''; q.append(f); if (chefe) { const c = el('img', 'mi-chefe' + (m.estado === 'feita' ? '' : ' sombra')); c.src = './' + chefe + '.webp'; c.alt = ''; q.append(c); } return q; }
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
let aberta = null;
export function missoesAbertas() { return !!aberta; }
export function fechaMissoes() { if (!aberta) return; const f = aberta.aoFechar; aberta.vida.para(); aberta.raiz.remove(); aberta = null; f?.(); }
/** `verNoMapa` só aparece quando faz sentido (com o mundo em jogo). */
export function abreMissoes(dados, { verNoMapa = null, aoFechar = null } = {}) {
  fechaMissoes(); const L = montaMissoes(dados), raiz = el('section'); raiz.id = 'missoes-panel'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'Missões');
  const folha = el('div', 'mi-folha'), topo = el('header', 'mi-topo'), fecha = el('button', 'mi-fechar', '✕'), lista = el('nav', 'mi-lista'), ficha = el('article', 'mi-ficha');
  fecha.type = 'button'; fecha.setAttribute('aria-label', 'Fechar missões'); fecha.addEventListener('click', fechaMissoes); topo.append(el('h2', '', 'Missões'), fecha); folha.append(topo, lista, ficha); raiz.append(folha);
  let sel = (L.find(m => m.estado === 'pronta') || L.find(m => m.estado === 'atual') || L[0]).id; const historia = L.find(m => m.grupo === 'historia' && m.estado === 'atual'); if (historia) sel = historia.id;
  const vida = vidaDoMenu(raiz, 'brasa', 24);
  const mostra = () => {
    lista.textContent = ficha.textContent = '';
    for (const [g, nome] of [['historia', 'História'], ['pedidos', 'Pedidos']]) {
      const itens = L.filter(m => m.grupo === g); lista.append(el('h3', '', nome)); if (!itens.length) { lista.append(el('p', 'mi-vazio', 'Converse com os moradores de Eldória: quem precisa de ajuda aparece aqui.')); continue; }
      for (const m of itens) { const b = el('button', 'mi-item ' + m.estado + (m.id === sel ? ' sel' : '')); b.type = 'button'; b.disabled = m.estado === 'fechada'; b.style.setProperty('--c', arte(m)[2]); b.append(el('i', '', m.ato ? m.ato.slice(4) : ''), el('b', '', m.nome), el('small', '', m.conta && m.estado !== 'feita' ? m.conta : ESTADOS[m.estado])); b.addEventListener('click', () => { sel = m.id; mostra(); ficha.scrollTop = 0; }); lista.append(b); }
    }
    const m = L.find(q => q.id === sel), A = arte(m); raiz.style.setProperty('--c', A[2]); vida.clima(A[3]); ficha.append(quadro(m)); ficha.append(el('span', 'mi-tipo', m.ato || 'Pedido de ' + m.quem), el('h3', '', m.nome)); if (m.resumo) ficha.append(el('p', 'mi-resumo', m.grupo === 'pedidos' ? '“' + m.resumo + '”' : m.resumo));
    if (m.agora) { const c = el('div', 'mi-agora'); c.append(el('span', '', 'O que fazer agora'), el('p', '', m.agora)); if (m.conta) c.append(el('small', '', m.conta)); ficha.append(c); } else if (m.estado === 'feita') ficha.append(el('p', 'mi-feita', 'Concluída.'));
    if (m.premio && m.estado !== 'feita') { const p = el('div', 'mi-premio'); p.append(el('span', '', 'Recompensa'), el('b', 'mi-moeda', String(m.premio.coins)), el('b', '', m.premio.xp + ' XP')); ficha.append(p); }
    if (verNoMapa && m.grupo === 'historia' && m.estado === 'atual') { const b = el('button', 'mi-mapa', 'VER NO MAPA'); b.type = 'button'; b.addEventListener('click', () => { fechaMissoes(); verNoMapa(); }); ficha.append(b); }
  };
  mostra(); raiz.addEventListener('click', e => { if (e.target === raiz) fechaMissoes(); }); document.body.append(raiz); aberta = { raiz, aoFechar, vida }; fecha.focus({ preventScroll: true }); return raiz;
}
