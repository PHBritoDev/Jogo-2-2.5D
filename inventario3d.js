/**
 * Mod 480 — inventário: o herói de corpo inteiro à esquerda; à direita, cartas com foto em três abas e a ficha clara do que foi tocado.
 * O jogo entrega os dados prontos (`d`) e as ações; aqui só se desenha.
 */
import { imagemDoDom } from './evolucao3d.js';
import { fotoDaEspada, fotoDoPoder, COR_ITEM, vidaDoMenu } from './menus-vivos3d.js';
export const ABAS = Object.freeze([['espadas', 'Espadas'], ['poderes', 'Poderes'], ['itens', 'Itens'], ['dons', 'Dons'], ['cavalos', 'Cavalos']]);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined && txt !== '') e.textContent = txt; return e; };
const num = v => Number(v || 0).toLocaleString('pt-BR');

/** Cartas de cada aba, sem tela (testável). */
/** Mod 504: a trilha do cavalo. As etapas valem para todas as pelagens. */
function evolucaoDoCavalo({ n, todas }) {
  const w = el('section', 'inv-trilha'), agora = todas[n - 1], prox = todas[n], linha = el('ol'); w.append(el('h4', '', 'Cavalo ' + agora.nome + ' · etapa ' + n + ' de ' + todas.length));
  for (const e of todas) { const li = el('li', e.n < n ? 'foi' : e.n === n ? 'foi agora' : '', String(e.n)); li.title = e.n <= n ? e.nome : 'Ainda não'; linha.append(li); } w.append(linha);
  const lista = el('dl'), junta = (a, b) => { const q = el('div'); q.append(el('dt', '', a), el('dd', '', b)); lista.append(q); };
  for (const e of todas) if (e.n <= n && e.poder) junta(e.poder, e.texto); w.append(lista);
  if (prox) { const q = el('p', 'inv-prox'); q.append(el('b', '', 'Próxima etapa: '), prox.como); w.append(q); } return w;
}
export function cartas(d, aba) {
  if (aba === 'espadas') return d.espadas.map(s => ({ id: s.id, nome: s.nome, img: fotoDaEspada(s.id), cor: COR_ITEM[s.id], selo: s.equipada ? 'EM USO' : s.melhor ? 'MAIS FORTE' : '', on: s.equipada, texto: s.texto, dados: [['Dano', num(s.dano)], ['Alcance', s.alcance.toFixed(1).replace('.', ',')]], acao: s.equipada ? null : { txt: 'EQUIPAR', tipo: 'espada' } }));
  if (aba === 'poderes') return [...d.poderes.map(p => { const i = d.espacos.indexOf(p.id); return { id: p.id, nome: p.nome, img: fotoDoPoder(p.id), cor: COR_ITEM[p.id], selo: i >= 0 ? 'ESPAÇO ' + (i + 1) : p.id === 'ultimate' ? 'TECLA 4' : '', on: i >= 0, texto: p.texto, dados: [['Dano', p.dano], ['Mana', p.mana || '—'], ['Recarga', p.recarga ? p.recarga.toFixed(1).replace('.', ',') + ' s' : '—'], ...(p.nivel ? [['Nível', p.nivel]] : [])], evolui: p.evolui || null, espaco: p.cabe ? i : null }; }),
    ...(d.bispos || []).map(b => ({ id: b.id, nome: b.nome, img: b.img, cor: b.cor, selo: b.usa ? 'TECLA B' : 'BISPO', on: b.usa, texto: b.texto + ' A força ficou na sua marca quando ' + b.de + ' caiu.', dados: [['Dano', b.dano], ['Mana', 'não gasta'], ['Recarga', b.recarga + ' s']], acao: b.usa || d.travado ? null : { txt: 'USAR ESTE', tipo: 'bispo' } }))];
  if (aba === 'dons') { const E = d.evolucao; if (!E) return []; return E.atos.slice(0, Math.min(7, E.despertar + 1)).flatMap((a, i) => a.dons.map(x => { const tem = i < E.despertar, on = E.dons[i] === x.id; return { id: x.id, nome: x.nome, img: imagemDoDom(x.id, a.cor, tem), cor: '#' + a.cor.toString(16).padStart(6, '0'), selo: on ? 'EM USO' : tem && !E.dons[i] ? 'ESCOLHA' : '', on, sombra: !tem, texto: tem ? x.texto : 'Junte os três fragmentos deste ato para escolher um destes dons.', dados: tem ? [['Despertar', (i + 1) + 'º'], ['Vale', '1 dos 3']] : [['Fragmentos', a.frag.filter(q => E.fragmentos.includes(q.id)).length + ' de 3']], acao: !tem || on || d.travado ? null : { txt: 'USAR ESTE DOM', tipo: 'dom' } }; })); }
  if (aba === 'cavalos') return (d.cavalos || []).map(c => ({ id: c.id, nome: c.nome, img: './assets/ui/cavalos/' + c.id + '.webp', cor: c.cor, selo: c.usa ? 'EM USO' : c.tem ? '' : 'FALTA', on: c.usa, sombra: !c.tem, texto: c.tem ? c.texto : c.bispos === 1 ? 'Vem com você depois que o primeiro Bispo cair.' : 'Vem com você depois que ' + c.bispos + ' Bispos caírem.', dados: [], acao: c.tem && !c.usa ? { txt: 'MONTAR ESTE', tipo: 'cavalo' } : null }));
  return [...d.itens.map(t => ({ ...t, dados: t.dados || [], cor: t.cor || '#c9823a' })), ...d.pactos.map(p => ({ id: 'pacto-' + p.nome, nome: p.tem ? p.nome : 'Pacto perdido', img: p.img, cor: p.cor, selo: p.tem ? 'PACTO' : '', on: p.tem, sombra: !p.tem, texto: p.tem ? 'Ficou com você quando ' + p.nome + ' caiu. Os quatro pactos abrem o caminho no deserto.' : 'Este pacto ainda está com o Bispo que o guarda.', dados: [] }))];
}

/** Mod 503: barra de pontos, o que vem a seguir e os dois caminhos. */
function evolucaoDaMagia(c, d, faz) {
  const v = c.evolui, w = el('div', 'inv-magia'), barra = el('i'); barra.style.setProperty('--k', v.nivel >= 5 ? 1 : Math.min(1, v.pontos / v.de)); w.append(el('strong', '', v.nivel >= 5 ? 'Magia no nível máximo' : v.pontos + ' de ' + v.de + ' pontos para o nível ' + v.proximo), barra, el('p', '', v.nota));
  if (v.caminhos.length) { const g = el('div', 'inv-caminhos'); for (const x of v.caminhos) { const b = el('button', x.on ? 'on' : ''); b.type = 'button'; b.disabled = !v.livre || d.travado || x.on; b.setAttribute('aria-pressed', String(x.on)); const im = el('img'); im.src = imagemDoDom(x.id, v.cor, true); im.alt = ''; b.append(im, el('b', '', x.nome), el('span', '', x.texto)); b.addEventListener('click', () => { st.sel = c.id; faz.caminho(c.id, x.id); }); g.append(b); } w.append(g); }
  return w;
}
const st = { aba: 'espadas', sel: '' }; let vida = null;
export function desenhaInventario(painel, d, faz) {
  const q = s => painel.querySelector(s), heroi = q('#inv-heroi'), abas = q('#inv-abas'), corpo = q('#inv-body'); if (!heroi || !abas || !corpo) return;
  if (!vida) vida = vidaDoMenu(painel, 'brasa', 30);
  const uso = d.espadas.find(s => s.equipada) || d.espadas[0];
  heroi.textContent = ''; if (d.retrato) { const im = el('img', 'inv-retrato'); im.src = d.retrato; im.alt = ''; heroi.append(im); }
  const pl = el('div', 'inv-placa'), nv = el('span', 'inv-nivel', 'Nível ' + d.nivel), barra = el('i', 'inv-xp'); barra.style.setProperty('--k', d.xp); pl.append(el('strong', '', d.nome), nv, barra);
  const nums = el('dl', 'inv-nums'); for (const [k, v] of [['Vida', num(d.vida)], ['Mana', num(d.mana)], ['Dano', num(uso.dano)], ['Moedas', num(d.moedas)]]) { const b = el('div'); b.append(el('dt', '', k), el('dd', '', v)); nums.append(b); } pl.append(nums); heroi.append(pl);
  abas.textContent = ''; for (const [id, nome] of ABAS) { const b = el('button', id === st.aba ? 'on' : '', nome); b.type = 'button'; b.setAttribute('aria-pressed', String(id === st.aba)); b.addEventListener('click', () => { st.aba = id; st.sel = ''; desenhaInventario(painel, d, faz); corpo.scrollTop = 0; }); abas.append(b); }
  const L = cartas(d, st.aba), atual = L.find(c => c.id === st.sel) || L.find(c => c.on) || L[0]; corpo.textContent = '';
  const grade = el('div', 'inv-grade'), ficha = el('article', 'inv-ficha'); corpo.append(grade, ficha);
  if (!atual) { ficha.append(el('p', 'inv-texto', st.aba === 'poderes' ? 'Você ainda não tem nenhum poder. A Mira vende na loja.' : st.aba === 'cavalos' ? 'Você ainda não tem cavalo. O Bento empresta um em Eldória.' : 'Nada aqui por enquanto.')); return; }
  for (const c of L) { const b = el('button', 'inv-carta' + (c === atual ? ' sel' : '') + (c.on ? ' uso' : '') + (c.sombra ? ' sombra' : '')); b.type = 'button'; b.style.setProperty('--c', c.cor); b.setAttribute('aria-pressed', String(c === atual)); const f = el('span', 'inv-foto'); if (c.img) { const im = el('img'); im.src = c.img; im.alt = ''; im.loading = 'lazy'; f.append(im); } if (c.selo) f.append(el('em', '', c.selo)); b.append(f, el('b', '', c.nome)); b.addEventListener('click', () => { st.sel = c.id; desenhaInventario(painel, d, faz); }); grade.append(b); }
  ficha.style.setProperty('--c', atual.cor); ficha.append(el('h3', '', atual.nome)); const dentro = el('div', 'inv-dentro'); ficha.append(dentro); dentro.append(el('p', 'inv-texto', atual.texto));
  if (atual.dados.length) { const dl = el('dl', 'inv-dados'); for (const [k, v] of atual.dados) { const b = el('div'); b.append(el('dt', '', k), el('dd', '', String(v))); dl.append(b); } dentro.append(dl); }
  if (atual.acao) { const b = el('button', 'inv-acao', atual.acao.txt); b.type = 'button'; b.addEventListener('click', () => { st.sel = atual.id; faz[atual.acao.tipo](atual.id); }); /* Mod 493: a ficha fica no item tocado */ dentro.append(b); }
  if (atual.evolui) dentro.append(evolucaoDaMagia(atual, d, faz));
  if (st.aba === 'cavalos' && d.cavaloEtapas) dentro.append(evolucaoDoCavalo(d.cavaloEtapas));
  if (Number.isInteger(atual.espaco)) { const w = el('div', 'inv-espacos'); w.append(el('span', '', d.travado ? 'Troque os poderes fora de combate.' : 'Colocar no espaço')); d.espacos.forEach((id, i) => { const b = el('button', id === atual.id ? 'on' : ''); b.type = 'button'; b.disabled = d.travado || id === atual.id; b.setAttribute('aria-label', 'Espaço ' + (i + 1)); const im = el('img'); im.src = fotoDoPoder(id); im.alt = ''; b.append(im, el('b', '', String(i + 1))); b.addEventListener('click', () => faz.espaco(i, atual.id)); w.append(b); }); dentro.append(w); }
}
