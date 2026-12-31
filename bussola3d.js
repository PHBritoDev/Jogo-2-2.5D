/**
 * Mod 546 (A5) — a bússola que leva o jogador até o objetivo.
 * Faixa no alto da tela que gira com a câmera (norte, leste, sul, oeste) e o ícone do objetivo por cima dela, com a distância.
 * Objetivo fora da faixa: o ícone para na ponta certa, com uma ponta mostrando para que lado virar. Quando ele entra na tela,
 * o mesmo ícone aparece também em cima do lugar. Referências em docs/galaxia1/evolucao/pesquisa-pedido-3112.md.
 */
export const BUSSOLA = Object.freeze({ abre: 150, ponta: .9 });
/** Diferença de ângulo da mira até o alvo, em graus: positivo é à direita. A câmera com yaw 0 olha para -z. */
export function desvio(dx, dz, yaw) { let a = (yaw + Math.PI - Math.atan2(dx, dz)) * 180 / Math.PI; a = (a % 360 + 540) % 360 - 180; return a; }
/** Onde o ícone fica na faixa (-1 a 1) e se ele está fora dela. */
export function naFaixa(graus) { const k = graus / (BUSSOLA.abre / 2); return Math.abs(k) <= BUSSOLA.ponta ? { k, fora: 0 } : { k: Math.sign(k || 1) * BUSSOLA.ponta, fora: k < 0 ? -1 : 1 }; }
/** 1234 m vira 1,2 km. */
export const distancia = m => m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(m) + ' m';
const PONTOS = [['N', 180], ['L', 90], ['S', 0], ['O', 270]];

export function criaBussola(raiz, marca) {
  const doc = raiz.ownerDocument, el = (t, c, pai) => { const e = doc.createElement(t); if (c) e.className = c; pai.append(e); return e; };
  const faixa = el('div', 'bs-faixa', raiz), L = [];
  for (let g = 0; g < 360; g += 15) { const p = PONTOS.find(q => q[1] === g), e = el(p ? 'b' : 'i', p && p[0] === 'N' ? 'n' : '', faixa); if (p) e.textContent = p[0]; L.push({ e, g: g * Math.PI / 180, visto: true }); }
  el('div', 'bs-meio', raiz); const alvo = el('div', 'bs-alvo', raiz), im = el('img', '', alvo), txt = el('span', '', alvo); im.src = './assets/ui/botoes/objetivo.webp'; im.alt = '';
  let largura = 0, mede = 0, lado = 0, dito = '', yawAntes = 9; const mt = marca && marca.querySelector('span');
  return {
    /** dx, dz: do herói até o ponto; tela: {x, y} em px quando o ponto aparece na tela. */
    quadro(dx, dz, yaw, metros, tela) {
      if (raiz.hidden) { raiz.hidden = false; mede = 0; } if (--mede < 0) { largura = raiz.clientWidth || 300; mede = 90; yawAntes = 9; }
      if (Math.abs(yaw - yawAntes) > .002) { yawAntes = yaw;
        for (const p of L) { const k = desvio(Math.sin(p.g), Math.cos(p.g), yaw) / (BUSSOLA.abre / 2), v = Math.abs(k) < 1.05; if (v !== p.visto) { p.visto = v; p.e.style.display = v ? '' : 'none'; } if (v) p.e.style.transform = 'translate(-50%,-50%) translateX(' + (k * largura / 2).toFixed(1) + 'px)'; } }
      const a = naFaixa(desvio(dx, dz, yaw)), t = distancia(metros); alvo.style.transform = 'translateX(' + (a.k * largura / 2).toFixed(1) + 'px)';
      if (a.fora !== lado) { lado = a.fora; alvo.className = 'bs-alvo' + (lado ? ' fora ' + (lado < 0 ? 'esq' : 'dir') : ''); }
      if (t !== dito) { dito = t; txt.textContent = t; if (mt) mt.textContent = t; }
      if (marca) { if (marca.hidden === !!tela) marca.hidden = !tela; if (tela) marca.style.transform = 'translate(' + tela.x.toFixed(1) + 'px,' + tela.y.toFixed(1) + 'px)'; }
    },
    some() { if (!raiz.hidden) raiz.hidden = true; if (marca && !marca.hidden) marca.hidden = true; }
  };
}
