/**
 * Mod 564 (H5) — depois de perder para um Bispo.
 * Pedido do criador (31/12/2026): "quem não vence de primeira volta ao mapa, derrota demônios e bandidos, junta dinheiro e itens e melhora
 * o equipamento"; "nasce em frente ao portal que leva a esse bispo". Referência: Elden Ring (a parede de um chefe manda explorar) e
 * Genshin Impact (a tela de derrota diz o que melhorar). O jogador escolhe: tenta de novo ou sai, e o mapa guarda o portal.
 */
const fz = Object.freeze;
export const RETIRADA_KEY = 'seven-sins-3d-portal-bispo';
/** `etapas` = quando esse Bispo está em aberto. `porta` = onde o portal aparece no mapa do mundo (a entrada do lugar). */
export const PORTAL = fz({
  bishop1: fz({ nome: 'VHAZRAEL', etapas: [4, 7], arte: 'vhazrael', cor: '#d8438f', porta: 'Mina da Fronteira', regiao: 'eldoria' }),
  bishop2: fz({ nome: 'VORGAZHEK', etapas: [13, 13], arte: 'vorgazhek', cor: '#e8452a', porta: 'Vulcão de Cinzária', regiao: 'vale' }),
  bishop3: fz({ nome: "ZAR'KHAEL", etapas: [18, 19], arte: 'zarkhael', cor: '#8a5cf0', porta: 'Cofre do Castelo de Gelo', regiao: 'inverno' }),
  bishop4: fz({ nome: 'VÉRAXION', etapas: [23, 23], arte: 'veraxion', cor: '#3f9be8', porta: 'Topo da Torre', regiao: 'cartas' })
});
export const REGIAO_NOME = fz({ eldoria: 'em Eldória', vale: 'no Vale de Cinzária', inverno: 'em Invernália', cartas: 'na Estrada das Cartas' });

export const emAberto = (r, etapa) => !!r && !!PORTAL[r.key] && etapa >= PORTAL[r.key].etapas[0] && etapa <= PORTAL[r.key].etapas[1];
export function leRetirada(raw, etapa) {
  let r = null; try { r = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (_) { return null; }
  if (!r || typeof r !== 'object' || typeof r.key !== 'string' || !Object.hasOwn(PORTAL, r.key)) return null;
  const v = { key: r.key, quedas: Math.max(1, Math.min(99, Math.floor(Number(r.quedas) || 1))) };
  return emAberto(v, etapa) ? v : null;
}

/**
 * O que fazer antes de voltar, do que ajuda mais para o que ajuda menos. Só diz o que é verdade agora; no máximo três.
 * d: { espada:{nome,nivel,max,custo}, pontosDeCaminho, pocoes, bandos, golpe:{nome,parte} } — `custo` no formato de contaMelhora().
 */
export function conselhos(d) {
  const L = [], e = d.espada, c = e && e.custo;
  if (c && e.nivel < e.max) {
    if (c.pode) L.push({ id: 'espada', acao: 'inventario', titulo: 'Sua espada já pode subir', texto: `${e.nome} vai para o nível ${e.nivel + 1}. Você tem tudo.` });
    else {
      const falta = c.pecas.filter(p => p.tem < p.n).map(p => `${p.n - p.tem}× ${p.nome}`); if (c.falta) falta.push(`${c.moedas - (d.moedas || 0)} moedas`);
      L.push({ id: 'espada', acao: null, titulo: `Espada no nível ${e.nivel + 1}`, texto: 'Falta: ' + falta.slice(0, 3).join(', ') + '.', img: c.pecas[0]?.img });
    }
  }
  if (d.caminhos > 0) L.push({ id: 'caminho', acao: 'inventario', titulo: 'Tem poder esperando você', texto: d.caminhos === 1 ? 'Um poder seu já pode escolher um caminho.' : d.caminhos + ' poderes já podem escolher um caminho.' });
  if (d.golpe && d.golpe.parte >= .25) L.push({ id: 'golpe', acao: null, titulo: 'O que mais te machucou', texto: `${d.golpe.nome}: ${Math.round(d.golpe.parte * 100)}% do dano que você levou.` });
  if (d.bandos > 0) L.push({ id: 'bandos', acao: null, titulo: 'Bandos por perto', texto: `${d.bandos} bandos ${d.onde}. Dão moedas, nível e peças.` });
  return L.slice(0, 3);
}

/** O nome que o jogador lê para cada golpe do motor. O que não tem nome não aparece. */
export const GOLPES = fz({ melee: 'Golpes de arma', throne: 'Ruptura do Trono', throneImpact: 'Ruptura do Trono', throneSecond: 'Segunda explosão do Trono', thorns: 'Floresta de Espinhos', bombard: 'Bombardeio', bombardFire: 'Fogo do Bombardeio',
  orbitalMeteor: 'Extinção Orbital', orbitalBlast: 'Extinção Orbital', axe: 'Machado', scythe: 'Foice', bite: 'Mordida da Fera', rosary: 'Espada Rosário', jaw: 'Espada Abismo' });
/** Soma o dano por golpe durante a luta, para dizer qual machucou mais. */
export function criaConta() {
  const por = new Map(); let total = 0;
  return { soma(nome, n) { if (!(n > 0)) return; total += n; if (nome) por.set(nome, (por.get(nome) || 0) + n); }, limpa() { por.clear(); total = 0; },
    pior() { let m = null; for (const [nome, n] of por) if (!m || n > m.n) m = { nome, n }; return m && total > 0 ? { nome: m.nome, parte: m.n / total } : null; } };
}

/* ---------- a tela ---------- */
let aberta = null;
export const retiradaAberta = () => !!aberta;
export function fechaRetirada() { if (!aberta) return; const a = aberta; aberta = null; a.raiz.classList.add('sai'); removeEventListener('keydown', a.tecla, true); setTimeout(() => a.raiz.remove(), 260); }
/** o: { key, vida (0–1 que sobrou do Bispo), quedas, dicas, lutar(), sair(), inventario() } */
export function abreRetirada(o) {
  fechaRetirada(); const P = PORTAL[o.key], el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const raiz = el('section'); raiz.id = 'retirada'; raiz.style.setProperty('--c', P.cor); raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', P.nome + ' venceu desta vez');
  const chefe = el('img', 'rt-chefe'); chefe.src = './assets/ui/inimigos/' + P.arte + '.webp'; chefe.alt = '';
  const folha = el('div', 'rt-folha'), tirou = Math.round((1 - Math.max(0, Math.min(1, o.vida))) * 100);
  const barra = el('div', 'rt-vida'); barra.setAttribute('role', 'img'); barra.setAttribute('aria-label', 'Vida que sobrou: ' + (100 - tirou) + '%'); const resto = el('i'); resto.style.width = 100 - tirou + '%'; barra.append(resto);
  folha.append(el('h2', '', P.nome), el('p', 'rt-sub', tirou >= 75 ? `Faltou pouco: você tirou ${tirou}% da vida.` : tirou > 0 ? `Você tirou ${tirou}% da vida.` : 'Ele venceu desta vez.'), barra);
  if (o.dicas.length) {
    const lista = el('ul', 'rt-dicas');
    for (const d of o.dicas) { const li = el('li', 'rt-' + d.id); if (d.img) { const i = el('img'); i.src = d.img; i.alt = ''; li.append(i); } const t = el('div'); t.append(el('b', '', d.titulo), el('span', '', d.texto)); li.append(t);
      if (d.acao === 'inventario') { const b = el('button', 'rt-abre', 'ABRIR'); b.type = 'button'; b.onclick = () => { fechaRetirada(); o.inventario(); }; li.append(b); } lista.append(li); }
    folha.append(lista);
  }
  const botoes = el('div', 'rt-botoes'), sair = el('button', 'rt-sair', 'SAIR E FICAR MAIS FORTE'), lutar = el('button', 'rt-lutar', 'FICAR NO PORTAL'); sair.type = lutar.type = 'button';
  sair.onclick = () => { fechaRetirada(); o.sair(); }; lutar.onclick = () => { fechaRetirada(); o.lutar?.(); }; botoes.append(sair, lutar); folha.append(botoes, el('p', 'rt-nota', 'O mapa guarda este portal. Volte quando quiser.'));
  raiz.append(chefe, folha); document.body.append(raiz);
  const tecla = e => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); lutar.click(); } }; addEventListener('keydown', tecla, true); aberta = { raiz, tecla };
  try { document.exitPointerLock?.(); } catch (_) {} setTimeout(() => sair.focus({ preventScroll: true }), 60); return raiz;
}
