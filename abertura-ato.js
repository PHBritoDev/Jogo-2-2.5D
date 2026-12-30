/**
 * Mod 526 — abertura de cada ato. Antes era uma caixinha de texto, e a do Ato I nem aparecia.
 * Uma lâmina de luz atravessa a tela preta e mostra quem espera no fim do ato; a mesma lâmina corta a tela em duas e
 * devolve o jogo. Arte: os retratos 3D dos próprios personagens. Sem caixa, sem fundo de estoque.
 */
export const ATOS = Object.freeze({
  1: { num: 'I', nome: 'O Primeiro Selo', linha: 'Eles levaram gente demais. Eu vou buscar todo mundo.', arte: './Vhazrael-vs.webp', cor: '#e0262f', luz: '#ffb08a', po: 'brasa' },
  2: { num: 'II', nome: 'O Comboio', linha: 'Tem uma cidade inteira no caminho daquele vulcão.', arte: './Vorgazhek-vs.webp', cor: '#ff5a1e', luz: '#ffd08a', po: 'brasa' },
  3: { num: 'III', nome: 'A Noite Longa', linha: 'Três invernos sem amanhecer. Hoje isso acaba.', arte: './Zarkhael-vs.webp', cor: '#8a5cff', luz: '#d8e6ff', po: 'neve' },
  4: { num: 'IV', nome: 'A Torre do Juiz', linha: 'Ninguém nunca saiu inocente daquela torre.', arte: './Veraxion-vs.webp', cor: '#3f9fc8', luz: '#ffe3a0', po: 'cinza' },
  5: { num: 'V', nome: 'O Coliseu', linha: 'Ela vai me oferecer tudo o que eu perdi.', arte: './assets/ui/atos/heroi.webp', cor: '#c81e2c', luz: '#ffd9c0', po: 'brasa' },
  6: { num: 'VI', nome: 'A Ganância', linha: 'Os quatro selos caíram. Agora é ela.', arte: './Ganancia-vs.webp', cor: '#e0a52a', luz: '#fff0b8', po: 'ouro' },
  7: { num: 'VII', nome: 'A Volta', linha: 'A porta dela está aberta. E a minha casa está pegando fogo.', arte: './assets/ui/atos/gaspar.webp', cor: '#ff4a16', luz: '#ffc070', po: 'brasa' }
});
export const DURA = 5.4, CORTE = .75;
const NUMS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const PO = { brasa: { sobe: -46, cor: ['#ffb050', '#ff5a20'], r: 1.7 }, ouro: { sobe: -22, cor: ['#ffe9a0', '#d89a20'], r: 2 }, neve: { sobe: 38, cor: ['#ffffff', '#b8c8ff'], r: 2.2 }, cinza: { sobe: 16, cor: ['#cfd6da', '#7a8890'], r: 1.8 } };

export function createAberturaAto(card, { som = () => {}, aoFechar = () => {} } = {}) {
  let vivo = false, fim = 0, relogio = 0, quadro = 0;
  const doc = card.ownerDocument, cria = (tag, c, t) => { const e = doc.createElement(tag); if (c) e.className = c; if (t) e.textContent = t; return e; };
  function conteudo(A) {
    const f = cria('div', 'aa-cena'), arte = cria('img', 'aa-arte'); arte.src = A.arte; arte.alt = ''; arte.decoding = 'async';
    const texto = cria('div', 'aa-texto'), nome = cria('h2', 'aa-nome');
    for (const p of A.nome.split(' ')) { const s = cria('span', '', p); nome.append(s, ' '); }
    [...nome.children].forEach((s, i) => { s.style.animationDelay = (1.15 + i * .13) + 's'; });
    const trilha = cria('ol', 'aa-trilha'); NUMS.forEach((n, i) => { const li = cria('li', n === A.num ? 'agora' : i < NUMS.indexOf(A.num) ? 'feito' : '', n); trilha.append(li); });
    texto.append(cria('p', 'aa-ato', 'ATO ' + A.num), nome, cria('i', 'aa-fio'), cria('p', 'aa-linha', '“' + A.linha + '”'), trilha);
    f.append(cria('b', 'aa-num', A.num), arte, cria('i', 'aa-sombra'), texto); return f;
  }
  function poeira(cv, A) {
    const g = cv.getContext('2d'); if (!g) return; const P = PO[A.po], w = cv.width = Math.min(1280, card.clientWidth || 1280), h = cv.height = Math.round(w * (card.clientHeight || 720) / (card.clientWidth || 1280));
    const N = w < 900 ? 46 : 90, G = Array.from({ length: N }, () => ({ x: Math.random() * w, y: Math.random() * h, z: .3 + Math.random(), f: Math.random() * 6.3, c: P.cor[Math.random() < .5 ? 0 : 1] })); let antes = 0;
    const passo = t => { if (!vivo || !cv.isConnected) return; quadro = requestAnimationFrame(passo); const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; g.clearRect(0, 0, w, h);
      for (const p of G) { p.y += P.sobe * p.z * dt; p.x += Math.sin(t / 900 + p.f) * 14 * p.z * dt; if (p.y < -8) p.y = h + 8; if (p.y > h + 8) p.y = -8; const r = P.r * p.z, a = .35 + .5 * Math.abs(Math.sin(t / 500 + p.f)); g.globalAlpha = a; g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, r, r * 1.7, p.f, 0, 6.3); g.fill(); } };
    quadro = requestAnimationFrame(passo);
  }
  function acaba() { clearTimeout(relogio); cancelAnimationFrame(quadro); vivo = false; card.classList.add('hidden'); card.classList.remove('aa', 'aa-corta'); card.replaceChildren(); aoFechar(); }
  /** Corta a tela em duas. Chamado sozinho no fim, no toque ou pela cena. */
  function fecha(ja = false) {
    if (!vivo) return; if (ja) { acaba(); return; } if (fim) return; fim = 1; clearTimeout(relogio);
    const cena = card.querySelector('.aa-cena'); cena.classList.add('aa-pronta'); const outra = cena.cloneNode(true); cena.classList.add('aa-a'); outra.classList.add('aa-b'); card.append(outra, cria('i', 'aa-lamina')); card.classList.add('aa-corta'); som('corta'); relogio = setTimeout(acaba, CORTE * 1000);
  }
  function abre(n, { sozinha = true } = {}) {
    const A = ATOS[n]; if (!A) return false; if (vivo) acaba(); vivo = true; fim = 0; card.style.setProperty('--ato', A.cor); card.style.setProperty('--luz', A.luz); card.setAttribute('aria-label', `Ato ${A.num}: ${A.nome}`);
    const cv = cria('canvas', 'aa-po'); card.replaceChildren(conteudo(A), cv, cria('i', 'aa-passa')); card.classList.add('aa'); card.classList.remove('hidden', 'aa-corta'); poeira(cv, A); som('abre');
    if (sozinha) relogio = setTimeout(() => fecha(), DURA * 1000); return true;
  }
  card.addEventListener('pointerdown', () => { if (vivo && !fim) fecha(); });
  return { abre, fecha, get aberta() { return vivo; } };
}
