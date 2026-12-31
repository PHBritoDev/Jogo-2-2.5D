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
  if (aba === 'espadas') return d.espadas.map(s => ({ id: s.id, nome: s.nome, img: fotoDaEspada(s.id), cor: COR_ITEM[s.id], selo: s.equipada ? 'EM USO' : s.melhor ? 'MAIS FORTE' : '', on: s.equipada, texto: s.texto, forja: s, dados: [['Nível', s.nivel + ' de ' + s.max], ['Dano', num(s.dano)], ['Alcance', s.alcance.toFixed(1).replace('.', ',')]], acao: s.equipada ? null : { txt: 'EQUIPAR', tipo: 'espada' } }));
  if (aba === 'poderes') return [...(d.rito ? [{ id: 'espada', nome: d.rito.nome, img: d.rito.img, cor: '#d9b25a', selo: d.hab === 'espada' ? 'EM USO' : 'HABILIDADE', on: d.hab === 'espada', texto: 'A habilidade da espada que está na sua mão. Trocou de espada, trocou de habilidade.', dados: [['Mana', d.rito.mana], ['Recarga', d.rito.recarga + ' s']], acao: d.hab === 'espada' || d.travado ? null : { txt: 'USAR COMO HABILIDADE', tipo: 'habilidade' } }] : []), ...d.poderes.map(p => { const i = d.espacos.indexOf(p.id); return { id: p.id, nome: p.nome, img: fotoDoPoder(p.id), cor: COR_ITEM[p.id], selo: i >= 0 ? 'PODER ' + (i + 1) : p.id === 'ultimate' ? d.hab === 'ultimate' ? 'EM USO' : 'HABILIDADE' : '', on: i >= 0 || p.id === 'ultimate' && d.hab === 'ultimate', acao: p.id !== 'ultimate' || d.hab === 'ultimate' || d.travado ? null : { txt: 'USAR COMO HABILIDADE', tipo: 'habilidade' }, texto: p.texto, dados: [['Dano', p.dano], ['Mana', p.mana || '—'], ['Recarga', p.recarga ? p.recarga.toFixed(1).replace('.', ',') + ' s' : '—'], ...(p.nivel ? [['Nível', p.nivel]] : [])], evolui: p.evolui || null, espaco: p.cabe ? i : null }; }),
    ...(d.bispos || []).map(b => ({ id: b.id, nome: b.nome, img: b.img, cor: b.cor, selo: b.usa ? 'EM USO' : b.suprema ? 'SUPREMA' : 'HABILIDADE', on: b.usa, texto: b.texto + ' Veio de ' + b.de + '.', dados: [['Dano', b.dano], ['Mana', 'não gasta'], ['Recarga', b.recarga + ' s'], ...(b.nivel ? [['Nível', b.nivel]] : [])], evolui: b.evolui || null, acao: b.usa || d.travado ? null : { txt: 'USAR COMO HABILIDADE', tipo: 'bispo' } }))];
  if (aba === 'dons') { const E = d.evolucao; if (!E) return []; return E.atos.slice(0, Math.min(7, E.despertar + 1)).flatMap((a, i) => a.dons.map(x => { const tem = i < E.despertar, on = E.dons[i] === x.id; return { id: x.id, nome: x.nome, img: imagemDoDom(x.id, a.cor, tem), cor: '#' + a.cor.toString(16).padStart(6, '0'), selo: on ? 'EM USO' : tem && !E.dons[i] ? 'ESCOLHA' : '', on, sombra: !tem, texto: tem ? x.texto : 'Junte os três fragmentos deste ato para escolher um destes dons.', dados: tem ? [['Despertar', (i + 1) + 'º'], ['Vale', '1 dos 3']] : [['Fragmentos', a.frag.filter(q => E.fragmentos.includes(q.id)).length + ' de 3']], acao: !tem || on || d.travado ? null : { txt: 'USAR ESTE DOM', tipo: 'dom' } }; })); }
  if (aba === 'cavalos') return (d.cavalos || []).map(c => ({ id: c.id, nome: c.nome, img: './assets/ui/cavalos/' + c.id + '.webp', cor: c.cor, selo: c.usa ? 'EM USO' : c.tem ? '' : 'FALTA', on: c.usa, sombra: !c.tem, texto: c.tem ? c.texto : c.missao?.como || '', dados: c.missao ? [[c.tem ? 'Bônus para sempre' : 'Bônus da missão', c.missao.bonus + '. ' + c.missao.efeito]] : [], acao: c.tem && !c.usa ? { txt: 'MONTAR ESTE', tipo: 'cavalo' } : null }));
  return [...(d.pecas || []).map(p => ({ id: p.id, nome: p.nome, img: './assets/ui/materiais/' + p.id + '.webp', cor: COR_PECA[p.q], selo: '×' + num(p.n), on: false, texto: p.texto, dados: [['Você tem', num(p.n)], ['Vale na loja', num(p.vende) + ' cada']] })), ...d.itens.map(t => ({ ...t, dados: t.dados || [], cor: t.cor || '#c9823a' })), ...d.pactos.map(p => ({ id: 'pacto-' + p.nome, nome: p.tem ? p.nome : 'Selo inteiro', img: p.img, cor: p.cor, selo: p.tem ? 'SELO' : '', on: p.tem, sombra: !p.tem, texto: p.tem ? 'Ficou com você quando ' + p.nome + ' caiu. Sem os quatro selos, nada mais protege a Ganância.' : 'Este selo ainda está com o Bispo.', dados: [] }))];
}

/** Mod 503: barra de pontos, o que vem a seguir e os dois caminhos. */
function evolucaoDaMagia(c, d, faz) {
  const v = c.evolui, w = el('div', 'inv-magia'), barra = el('i'); barra.style.setProperty('--k', v.nivel >= 5 ? 1 : Math.min(1, v.pontos / v.de)); w.append(el('strong', '', v.nivel >= 5 ? 'Nível máximo' : v.pontos + ' de ' + v.de + ' pontos para o nível ' + v.proximo), barra, el('p', '', v.nota));
  if (v.caminhos.length) { const g = el('div', 'inv-caminhos'); for (const x of v.caminhos) { const b = el('button', x.on ? 'on' : ''); b.type = 'button'; b.disabled = !v.livre || d.travado || x.on; b.setAttribute('aria-pressed', String(x.on)); const im = el('img'); im.src = imagemDoDom(x.id, v.cor, true); im.alt = ''; b.append(im, el('b', '', x.nome), el('span', '', x.texto)); b.addEventListener('click', () => { st.sel = c.id; faz.caminho(c.id, x.id); }); g.append(b); } w.append(g); }
  return w;
}
const COR_PECA = ['', '#8d97a6', '#3f7fd6', '#d9921f'];
/** O que a melhoria pede: cada peça com quanto há na bolsa, e as moedas. O botão só acende quando dá. */
function preco(c, txt, aoTocar) {
  const w = el('div', 'inv-preco'), l = el('ul');
  for (const p of c.pecas) { const li = el('li', p.tem >= p.n ? 'tem' : 'falta'), im = el('img'); im.src = p.img; im.alt = p.nome; li.title = p.nome; li.append(im, el('span', '', num(p.tem) + '/' + num(p.n))); l.append(li); }
  const m = el('li', c.falta ? 'falta' : 'tem'), im = el('img'); im.src = './assets/ui/botoes/moeda.webp'; im.alt = 'Moedas'; m.append(im, el('span', '', num(c.moedas))); l.append(m);
  const b = el('button', 'inv-acao', txt); b.type = 'button'; b.disabled = !c.pode; b.addEventListener('click', aoTocar); w.append(l, b); return w;
}
const degraus = (n, max) => { const o = el('ol', 'inv-degraus'); o.setAttribute('aria-label', 'Nível ' + n + ' de ' + max); for (let i = 1; i <= max; i++) o.append(el('li', i <= n ? 'on' : '')); return o; };
/** Mod 567: a escolha dos níveis 3, 6 e 9. Trocar é de graça. */
function marcasDe(c, L, nome, cor, faz) {
  const w = el('div', 'inv-forja inv-marcas'); w.append(el('h4', '', nome));
  for (const v of L) { w.append(el('p', 'inv-marca-nv' + (v.aberta ? '' : ' fechada'), 'Nível ' + v.nivel + (v.aberta ? v.ops.some(o => o.on) ? '' : ' · escolha uma' : ' · fechada')));
    const g = el('div', 'inv-caminhos'); for (const o of v.ops) { const b = el('button', o.on ? 'on' : ''); b.type = 'button'; b.disabled = !v.aberta || o.on; b.setAttribute('aria-pressed', String(o.on)); const im = el('img'); im.src = './assets/ui/marcas/' + o.id + '.webp'; im.alt = ''; b.append(im, el('b', '', o.nome), el('span', '', o.texto)); b.addEventListener('click', () => { if (c) st.sel = c; faz.marca(v.vaga, o.id); }); g.append(b); } w.append(g); }
  return w;
}
/** Mod 545 (C1, C2): subir a espada e fundir as antigas na que está em uso. */
function forjaDaEspada(c, d, faz) {
  const s = c.forja, w = el('div', 'inv-forja'); w.append(degraus(s.nivel, s.max));
  if (s.custo) w.append(preco(s.custo, 'SUBIR PARA O NÍVEL ' + (s.nivel + 1), () => { st.sel = c.id; faz.sobeEspada(c.id); }), el('p', '', 'Cada nível dá 6% mais dano. Uma peça melhor vale por três da mais simples.')); else w.append(el('p', '', 'Esta espada está no nível máximo.'));
  if (s.fundidas.length) w.append(el('p', 'inv-feita', s.unica ? 'As cinco espadas são uma só.' : 'Já tem dentro dela: ' + s.fundidas.join(', ') + '.'));
  if (s.fundir.length) { w.append(el('h4', '', 'Fundir uma espada antiga nesta'), el('p', '', 'A antiga some para sempre. Esta ganha 8% de dano e fica com o maior nível das duas.'));
    for (const f of s.fundir) { const certeza = st.funde === f.id, b = el('button', 'inv-funde' + (certeza ? ' certeza' : '')); b.type = 'button'; b.disabled = !f.pode || d.travado; const im = el('img'); im.src = fotoDaEspada(f.id); im.alt = ''; b.append(im, el('b', '', certeza ? 'Toque de novo para fundir' : f.nome + (f.nivel ? ' · nível ' + f.nivel : '')), el('span', '', num(f.moedas) + ' moedas')); b.addEventListener('click', () => { st.sel = c.id; if (certeza) { st.funde = ''; faz.fundeEspada(f.id); } else { st.funde = f.id; desenhaInventario(document.getElementById('inv-panel'), d, faz); } }); w.append(b); } }
  return w;
}
function treinoDoCavalo(t, faz) {
  const w = el('div', 'inv-forja'), dl = el('dl', 'inv-dados'); w.append(el('h4', '', 'Treino · nível ' + t.nivel + ' de ' + t.max), degraus(t.nivel, t.max));
  for (const [k, v] of [['Vida do cavalo', num(t.vida)], ['Velocidade', '+' + Math.round((t.passo - 1) * 100) + '%']]) { const q = el('div'); q.append(el('dt', '', k), el('dd', '', v)); dl.append(q); }
  w.append(dl); if (t.custo) w.append(preco(t.custo, 'TREINAR', faz.sobeCavalo)); else w.append(el('p', '', 'Seu cavalo está no nível máximo.')); return w;
}
function cristaisDaMagia(c, d, faz) {
  const w = el('div', 'inv-forja'); w.append(el('h4', '', 'Dar cristais a este poder'));
  if (!d.cristais.length) { w.append(el('p', '', 'Os demônios do mapa largam cristais. Usar o poder em luta também dá pontos.')); return w; }
  const g = el('div', 'inv-cristais'); for (const x of d.cristais) { const b = el('button'); b.type = 'button'; b.disabled = !c.evolui.podeCristal; b.title = x.nome; const im = el('img'); im.src = x.img; im.alt = x.nome; b.append(im, el('b', '', '×' + num(x.n)), el('span', '', '+' + x.pontos + ' pontos')); b.addEventListener('click', () => { st.sel = c.id; faz.usaCristal(c.id, x.id); }); g.append(b); }
  w.append(g); if (!c.evolui.podeCristal) w.append(el('p', '', 'Este poder já chegou ao limite desta parte da história.')); return w;
}
/** Mod 557: os quatro pedaços, um de cada Bispo. Juntos, fecham uma pedra só. */
function formaFinal(corpo, d, faz) {
  const F = d.forma, mesa = el('div', 'inv-forma' + (F.pronta ? ' pronta' : '')), ficha = el('article', 'inv-ficha'); ficha.style.setProperty('--c', '#b3261e'); corpo.append(mesa, ficha);
  F.pedacos.forEach((p, i) => { const s = el('div', 'inv-pedaco p' + i + (p.tem ? '' : ' falta')), im = el('img'); s.style.setProperty('--c', p.cor); im.src = p.img; im.alt = p.tem ? 'Fragmento de ' + p.nome : 'Falta o fragmento de ' + p.nome; s.append(im); mesa.append(s); });
  ficha.append(el('h3', '', F.pronta ? 'Forma final' : 'Fragmentos dos Bispos · ' + F.pedacos.filter(p => p.tem).length + ' de 4')); const w = el('div', 'inv-dentro'), dl = el('dl', 'inv-dados'); ficha.append(w); w.append(el('p', 'inv-texto', F.texto));
  for (const [k, v] of F.dados) { const q = el('div'); q.append(el('dt', '', k), el('dd', '', v)); dl.append(q); } w.append(dl); if (F.pronta) return;
  const b = el('button', 'inv-acao', 'JUNTAR OS QUATRO'); b.type = 'button'; b.disabled = !F.pode; b.addEventListener('click', () => { if (mesa.classList.contains('junta')) return; b.disabled = true; mesa.classList.add('junta'); setTimeout(faz.forma, 1250); }); w.append(b); if (F.nota) w.append(el('p', 'inv-texto', F.nota));
}
/** Abre o inventário direto em uma aba. */
export function abaDoInventario(id) { st.aba = id; st.sel = ''; }
const st = { aba: 'espadas', sel: '', funde: '' }; let vida = null;
export function desenhaInventario(painel, d, faz) {
  const q = s => painel.querySelector(s), heroi = q('#inv-heroi'), abas = q('#inv-abas'), corpo = q('#inv-body'); if (!heroi || !abas || !corpo) return;
  if (!vida) vida = vidaDoMenu(painel, 'brasa', 30);
  const uso = d.espadas.find(s => s.equipada) || d.espadas[0];
  heroi.textContent = ''; if (d.retrato) { const im = el('img', 'inv-retrato'); im.src = d.retrato; im.alt = ''; heroi.append(im); }
  const pl = el('div', 'inv-placa'), nv = el('span', 'inv-nivel', 'Nível ' + d.nivel), barra = el('i', 'inv-xp'); barra.style.setProperty('--k', d.xp); pl.append(el('strong', '', d.nome), nv, barra);
  const nums = el('dl', 'inv-nums'); for (const [k, v] of [['Vida', num(d.vida)], ['Mana', num(d.mana)], ['Dano', num(uso.dano)], ['Moedas', num(d.moedas)]]) { const b = el('div'); b.append(el('dt', '', k), el('dd', '', v)); nums.append(b); } pl.append(nums); heroi.append(pl);
  abas.textContent = ''; if (st.aba === 'forma' && !d.forma) st.aba = 'espadas';
  for (const [id, nome] of d.forma ? [...ABAS, ['forma', 'Forma final']] : ABAS) { const b = el('button', id === st.aba ? 'on' : '', nome); b.type = 'button'; b.setAttribute('aria-pressed', String(id === st.aba)); b.addEventListener('click', () => { st.aba = id; st.sel = ''; desenhaInventario(painel, d, faz); corpo.scrollTop = 0; }); abas.append(b); }
  if (st.aba === 'forma') { corpo.textContent = ''; formaFinal(corpo, d, faz); return; }
  const L = cartas(d, st.aba), atual = L.find(c => c.id === st.sel) || L.find(c => c.on) || L[0]; corpo.textContent = '';
  const grade = el('div', 'inv-grade'), ficha = el('article', 'inv-ficha'); corpo.append(grade, ficha);
  if (!atual) { ficha.append(el('p', 'inv-texto', st.aba === 'poderes' ? 'Você ainda não tem nenhum poder. A Mira vende na loja.' : st.aba === 'cavalos' ? 'Você ainda não tem cavalo. O Bento tem um em Eldória.' : 'Nada aqui por enquanto.')); return; }
  for (const c of L) { const b = el('button', 'inv-carta' + (c === atual ? ' sel' : '') + (c.on ? ' uso' : '') + (c.sombra ? ' sombra' : '')); b.type = 'button'; b.style.setProperty('--c', c.cor); b.setAttribute('aria-pressed', String(c === atual)); const f = el('span', 'inv-foto'); if (c.img) { const im = el('img'); im.src = c.img; im.alt = ''; im.loading = 'lazy'; f.append(im); } if (c.selo) f.append(el('em', '', c.selo)); b.append(f, el('b', '', c.nome)); b.addEventListener('click', () => { st.sel = c.id; desenhaInventario(painel, d, faz); }); grade.append(b); }
  ficha.style.setProperty('--c', atual.cor); ficha.append(el('h3', '', atual.nome)); const dentro = el('div', 'inv-dentro'); ficha.append(dentro); dentro.append(el('p', 'inv-texto', atual.texto));
  if (atual.dados.length) { const dl = el('dl', 'inv-dados'); for (const [k, v] of atual.dados) { const b = el('div'); b.append(el('dt', '', k), el('dd', '', String(v))); dl.append(b); } dentro.append(dl); }
  if (atual.acao) { const b = el('button', 'inv-acao', atual.acao.txt); b.type = 'button'; b.addEventListener('click', () => { st.sel = atual.id; faz[atual.acao.tipo](atual.id); }); /* Mod 493: a ficha fica no item tocado */ dentro.append(b); }
  if (atual.forja) { dentro.append(forjaDaEspada(atual, d, faz)); if (atual.forja.marcas) { const m = marcasDe(atual.id, atual.forja.marcas, 'Marcas da espada', atual.cor, faz); if (!atual.forja.equipada) for (const b of m.querySelectorAll('button')) b.disabled = true; dentro.append(m); } }
  if (atual.evolui) { dentro.append(evolucaoDaMagia(atual, d, faz)); if (d.cristais && atual.evolui.nivel < 5) dentro.append(cristaisDaMagia(atual, d, faz)); }
  if (st.aba === 'cavalos' && d.treino) dentro.append(treinoDoCavalo(d.treino, faz), marcasDe('', d.treino.marcas, 'Marcas do cavalo', '', faz));
  if (st.aba === 'cavalos' && d.cavaloEtapas) dentro.append(evolucaoDoCavalo(d.cavaloEtapas));
  if (Number.isInteger(atual.espaco)) { const w = el('div', 'inv-espacos'); w.append(el('span', '', d.travado ? 'Troque os poderes fora de combate.' : 'Colocar no botão')); d.espacos.forEach((id, i) => { const b = el('button', id === atual.id ? 'on' : ''); b.type = 'button'; b.disabled = d.travado || id === atual.id; b.setAttribute('aria-label', 'Espaço ' + (i + 1)); const im = el('img'); im.src = fotoDoPoder(id); im.alt = ''; b.append(im, el('b', '', String(i + 1))); b.addEventListener('click', () => faz.espaco(i, atual.id)); w.append(b); }); dentro.append(w); }
}
