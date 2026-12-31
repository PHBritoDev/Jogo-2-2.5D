/** Mod 552 (C9) — o medidor da doma: para que lado o cavalo joga, quanto falta para cair e para que lado segurar. */
export function criaDomaUI(pai = document.body) {
  const el = document.createElement('div'); el.id = 'doma'; el.hidden = true; el.setAttribute('role', 'status');
  const seta = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M27 5 11 20l16 15" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  el.innerHTML = '<div class="dm-lado dm-e">' + seta + '<kbd></kbd></div><div class="dm-meio"><b></b><div class="dm-barra"><i></i><u></u></div><div class="dm-tempo"><u></u></div></div><div class="dm-lado dm-d">' + seta + '<kbd></kbd></div>';
  pai.append(el); const q = s => el.querySelector(s), e = q('.dm-e'), d = q('.dm-d'), pino = q('.dm-barra i'), tempo = q('.dm-tempo u'), txt = q('b');
  return { el, /** L: criaDoma; aponta para o lado que o jogador deve segurar. */
    mostra(L, toque) {
      if (!L) { if (!el.hidden) el.hidden = true; return; } el.hidden = false; const seg = L.lado ? -L.lado : 0, prox = L.falta < .42 ? -L.prox : 0;
      e.classList.toggle('on', seg < 0); d.classList.toggle('on', seg > 0); e.classList.toggle('vem', prox < 0 && seg >= 0); d.classList.toggle('vem', prox > 0 && seg <= 0);
      pino.style.left = (50 + L.eq * 48).toFixed(1) + '%'; el.classList.toggle('perigo', Math.abs(L.eq) > .62); tempo.style.transform = 'scaleX(' + Math.min(1, L.t / L.dura).toFixed(3) + ')';
      const t = 'Segure para o lado da seta e não caia'; if (txt.textContent !== t) txt.textContent = t; const a = toque ? '' : 'A', b = toque ? '' : 'D', k = el.querySelectorAll('kbd'); if (k[0].textContent !== a) { k[0].textContent = a; k[1].textContent = b; }
    } };
}
