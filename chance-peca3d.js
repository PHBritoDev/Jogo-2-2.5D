/**
 * Mod 568 — a chance das peças em cima do inimigo. Fica presa à barra do alvo, só no começo de cada luta: com número o tempo todo na cabeça de
 * cada um, a tela enchia e ninguém via o golpe chegando. A peça que falta para a próxima melhoria vem com aro dourado.
 * As chances saem de materiais.js, com a mesma conta de quem larga.
 */
export const DURA = 6;
export const texto = c => c >= 1 ? 'certo' : Math.round(c * 100) + '%';
export function criaChancePeca(barra, agora = () => performance.now() / 1000) {
  const doc = barra.ownerDocument, w = doc.createElement('div'); w.id = 'alvo-pecas'; w.hidden = true; barra.append(w); let chave = '', ate = 0;
  return { /** chave: a luta de agora. lista() só é chamada quando a luta muda. */
    mostra(k, lista) {
      if (!k) { if (!w.hidden && agora() >= ate) { w.hidden = true; } return; }
      if (k !== chave) { chave = k; ate = agora() + DURA; w.textContent = '';
        for (const x of lista()) { const s = doc.createElement('span'), im = doc.createElement('img'), b = doc.createElement('b'); if (x.falta) s.className = 'falta'; im.src = './assets/ui/materiais/' + x.id + '.webp'; im.alt = x.nome; b.textContent = (x.n > 1 ? x.n + ' · ' : '') + texto(x.chance); s.append(im, b); w.append(s); }
        w.hidden = false; w.classList.remove('sai'); void w.offsetWidth; }
      else if (!w.hidden) { const r = ate - agora(); if (r <= 0) w.hidden = true; else w.classList.toggle('sai', r < .6); }
    } };
}
