/**
 * Mod 550 (D2) — a tela da loja, refeita: a cena da Mira à esquerda e, à direita, uma prateleira de figuras grandes com a ficha do item
 * escolhido ao lado. Todas as abas usam a mesma tela. Só desenho: quem decide preço, posse e ação é o jogo.
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md (loja).
 */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const seguro = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const MOEDA = '<i class="lj-moeda" aria-label="moedas"></i>';
/** Uma figura da prateleira: { id, nome, img, cor, estado, preco, conta, novo, parte (0..1), pronta } */
function figura(q, sel, toca, escolhe) {
  const b = el('button', 'lj-item e-' + (q.estado || 'livre') + (sel ? ' on' : '') + (q.pronta ? ' pronta' : '') + (q.solta ? ' solta' : '')); b.type = 'button'; b.dataset.id = q.id; b.style.setProperty('--c', q.cor || '#d9a548'); b.setAttribute('aria-pressed', sel ? 'true' : 'false');
  b.innerHTML = '<span class="lj-foto"><img src="' + q.img + '" alt="" loading="lazy">' + (q.estado === 'fechado' ? '<i class="lj-cadeado"></i>' : '') + (q.conta ? '<b class="lj-conta">' + seguro(q.conta) + '</b>' : '') + (q.novo ? '<b class="lj-novo">NOVO</b>' : '') + (q.parte !== undefined ? '<i class="lj-parte"><i style="width:' + Math.round(q.parte * 100) + '%"></i></i>' : '') + '</span><span class="lj-nome">' + seguro(q.nome) + '</span><span class="lj-preco">' + (q.preco ?? '') + '</span>';
  toca(b, () => escolhe(q.id)); return b;
}
function ficha(caixa, f, toca) {
  const cor = f.cor || '#d9a548'; caixa.style.setProperty('--c', cor); caixa.innerHTML = '';
  const meio = el('div', 'lj-meio'); meio.innerHTML = '<div class="lj-capa' + (f.solta ? ' solta' : '') + (f.fechado ? ' fechado' : '') + '"><img src="' + f.img + '" alt=""></div><div class="lj-titulo"><span>' + seguro(f.tag) + '</span><h3>' + seguro(f.nome) + '</h3></div>' +
    (f.quem ? '<p class="lj-quem"><b>' + seguro(f.quem) + '</b>' + seguro(f.fala) + '</p>' : '') + (f.texto ? '<p class="lj-texto">' + seguro(f.texto) + '</p>' : '') +
    (f.barras?.length ? '<dl class="lj-barras">' + f.barras.map(b => '<div><dt>' + b.nome + '</dt><dd><i><i style="width:' + Math.round(Math.max(0, Math.min(1, b.k)) * 100) + '%"></i></i><b>' + seguro(b.v) + '</b></dd></div>').join('') + '</dl>' : '') +
    (f.usar ? '<p class="lj-usar"><b>COMO USAR</b>' + seguro(f.usar) + '</p>' : '');
  const pe = el('div', 'lj-pe'); if (f.motivo) pe.append(el('p', 'lj-motivo', seguro(f.motivo))); if (f.paga) pe.append(el('p', 'lj-paga', f.paga));
  const A = el('div', 'lj-acoes'); for (const a of f.acoes || []) { const b = el('button', a.cls || ''); b.type = 'button'; b.innerHTML = a.txt; b.disabled = !!a.off; toca(b, a.faz); A.append(b); } if (A.children.length) pe.append(A); caixa.append(meio); if (pe.children.length) caixa.append(pe);
}
/** m: { abas: [{ id, nome, icone, on, fechada, conta }], aviso, topo, grupos: [{ nome, conta, itens }], sel, ficha } */
export function desenhaLoja(raiz, m, { toca, aba, escolhe }) {
  const nav = raiz.querySelector('#shop-tabs'), corpo = raiz.querySelector('#shop-body'), fic = raiz.querySelector('#shop-ficha'), igual = corpo.dataset.aba === m.aba, rola = igual ? corpo.scrollTop : 0, rolaF = fic.dataset.id === m.aba + m.sel ? fic.querySelector('.lj-meio')?.scrollTop || 0 : 0;
  nav.innerHTML = ''; for (const a of m.abas) { const b = el('button', (a.on ? 'on' : '') + (a.fechada ? ' fechada' : ''), '<span class="tab-ic"><img src="' + a.icone + '" alt=""></span><span class="tab-tx">' + a.nome + '</span>' + (a.conta ? '<b class="tab-n">' + a.conta + '</b>' : '')); b.type = 'button'; b.setAttribute('aria-label', a.nome); toca(b, () => aba(a.id)); nav.append(b); }
  corpo.dataset.aba = m.aba; corpo.innerHTML = '<p class="lj-aviso">' + seguro(m.aviso) + '</p>'; if (m.topo) corpo.append(m.topo);
  for (const g of m.grupos) { if (g.nome) corpo.append(el('h4', 'lj-grupo', seguro(g.nome) + (g.conta ? '<span>' + g.conta + '</span>' : ''))); for (const q of g.itens) corpo.append(figura(q, q.id === m.sel, toca, escolhe)); }
  if (m.vazio) corpo.append(el('div', 'lj-vazio', '<strong>' + m.vazio[0] + '</strong><span>' + m.vazio[1] + '</span>')); if (!igual) { corpo.classList.remove('entra'); void corpo.offsetWidth; corpo.classList.add('entra'); } corpo.scrollTop = rola;
  fic.hidden = !m.ficha; raiz.classList.toggle('sem-ficha', !m.ficha); if (m.ficha) { const troca = fic.dataset.id !== m.aba + m.sel; fic.dataset.id = m.aba + m.sel; ficha(fic, m.ficha, toca); if (troca) { fic.classList.remove('entra'); void fic.offsetWidth; fic.classList.add('entra'); } else fic.querySelector('.lj-meio').scrollTop = rolaF; }
}
