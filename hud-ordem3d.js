/**
 * Mod 508 — a ordem do HUD. Cada coisa tem um lugar só, e só uma coisa fala por vez.
 *  · em cima, à esquerda: retrato, vida, mana e moedas; embaixo deles, a missão;
 *  · em cima, no meio: a bússola fora da luta e a regra da luta (barra ou fichas) dentro dela;
 *  · em cima, à direita: os menus e, embaixo deles, os avisos, um de cada vez;
 *  · embaixo, à direita: os golpes; no PC, uma fileira só com a tecla embaixo de cada poder;
 *  · embaixo, no meio: a frase de ajuda.
 * Referência: Genshin Impact e Arknights: Endfield (PC sem joystick nem botões de andar; celular em arcos em volta do golpe).
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-ato5.md. O desenho está em hud-ordem.css.
 */
/** Fila de avisos: repetido não entra, e o que ficou velho sai sem aparecer. */
export function criaFila({ dura = 2.4, max = 4 } = {}) {
  const f = []; let t = 0, atual = '';
  return { get atual() { return atual; }, get espera() { return f.length; },
    poe(texto) { if (!texto || texto === atual || f.includes(texto)) return false; f.push(texto); if (f.length > max) f.shift(); return true; },
    /** livre = pode mostrar agora. Devolve 'entra', 'sai' ou ''. */
    tick(dt, livre = true) { if (atual) { t -= dt; if (t > 0) return ''; atual = ''; t = .22; return 'sai'; } if (t > 0) { t -= dt; return ''; } if (!livre || !f.length) return ''; atual = f.shift(); t = dura; return 'entra'; } };
}
/** PC com mouse e sem dedo na tela usa o arranjo de teclado. */
export const ehTeclado = (m, tocou) => !!m && !tocou;
export function criaOrdem(doc = document, win = window) {
  const B = doc.body, $ = id => doc.getElementById(id), aviso = $('quest-toast'), missao = $('quest-box'), fila = criaFila(), mq = win.matchMedia ? win.matchMedia('(hover:hover) and (pointer:fine)') : null; let tocou = false, luta = null, mostra = 12, cena = null;
  const modo = () => { const k = ehTeclado(mq && mq.matches, tocou); B.classList.toggle('hud-teclado', k); B.classList.toggle('hud-toque', !k); };
  modo(); mq && mq.addEventListener && mq.addEventListener('change', modo);
  win.addEventListener('pointerdown', e => { const d = e.pointerType === 'touch'; if (d !== tocou && (d || e.pointerType === 'mouse')) { tocou = d; modo(); } }, { capture: true, passive: true });
  for (const b of doc.querySelectorAll('#actions button[data-key]')) { const l = b.querySelector('.btn-label'); if (l) l.dataset.key = { ESPAÇO: '␣' }[b.dataset.key] || b.dataset.key; }
  const obj = $('quest-objective'); if (obj && win.MutationObserver) { let antes = obj.textContent; new win.MutationObserver(() => { if (obj.textContent !== antes) { antes = obj.textContent; mostra = 12; } }).observe(obj, { childList: true, characterData: true, subtree: true }); }
  return { avisa: t => fila.poe(t), fila,
    /** Os detalhes da missão (selos e fragmentos) aparecem 12 s quando ela muda e somem na luta. */
    quadro(dt, { emLuta = false, emCena = false, espera = false } = {}) {
      if (emLuta !== luta) { luta = emLuta; B.classList.toggle('em-luta', luta); if (!luta) mostra = Math.max(mostra, 6); } if (emCena !== cena) cena = emCena;
      if (!luta && !cena) mostra = Math.max(0, mostra - dt); if (missao) missao.classList.toggle('resumo', luta || mostra <= 0);
      const ev = fila.tick(dt, !cena && !espera);/* com o cartão da loja aberto o aviso espera */ if (ev && aviso) { if (ev === 'entra') { aviso.textContent = fila.atual; aviso.classList.remove('hidden'); } else aviso.classList.add('hidden'); } } };
}
