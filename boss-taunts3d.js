/**
 * Mod 395 — falas curtas de chefe DURANTE a luta (sem pausar o combate).
 * Cada situação tem várias falas, nunca repete a última, respeita um intervalo global e um por situação, e some sozinha.
 * O texto aparece como legenda discreta acima dos botões; nenhuma fala trava controle, câmera ou tempo.
 */
export const VHAZRAEL_TAUNTS = Object.freeze({
  start: ['O morto que voltou.', 'Você também comeu do meu pão.'],
  dodge: ['Fugir não paga dívida.', 'Pode correr. Eu espero.', 'Você vai cansar antes.'],
  heroHit: ['Sorte.', 'Só isso?', 'Esse doeu. Vai pagar por ele.'],
  block: ['Previsível.', 'Esse golpe eu já vi.', 'Fraco.'],
  hurtHero: ['Levanta. Ainda não acabou.', 'Sentiu essa?'],
  heroLow: ['Seu anjo não vai te salvar.', 'Volta pra cova. Lá é de graça.'],
  repeat: ['De novo isso?', 'Tenta outra coisa.'],
  fury: ['Chega.', 'Agora eu cobro a colheita inteira.'],
  nearDeath: ['Não… eu ainda não paguei…', 'Isso não acaba comigo.']
});

export function createTauntLine(doc = globalThis.document) {
  let el = null, hideAt = 0;
  const ensure = () => {
    if (el || !doc) return el; el = doc.createElement('div'); el.id = 'boss-taunt-mod395'; el.setAttribute('aria-live', 'polite');
    el.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);max-width:min(78vw,560px);padding:6px 14px;' +
      'font:600 clamp(13px,2.1vw,17px)/1.35 Georgia,serif;color:#f6e6ff;text-align:center;letter-spacing:.01em;pointer-events:none;z-index:60;' +
      'background:linear-gradient(90deg,transparent,rgba(26,4,18,.72) 18%,rgba(26,4,18,.72) 82%,transparent);text-shadow:0 1px 2px #000,0 0 10px rgba(200,40,90,.55);' +
      'opacity:0;transition:opacity .18s ease';
    doc.body.appendChild(el); return el;
  };
  return {
    show(name, text, sec = 2.4) { const e = ensure(); if (!e) return; e.innerHTML = '<b style="color:#ff6b8a;font-size:.82em;letter-spacing:.12em">' + name + '</b><br>' + text; e.style.opacity = '1'; hideAt = performance.now() + sec * 1000; },
    tick() { if (el && hideAt && performance.now() > hideAt) { el.style.opacity = '0'; hideAt = 0; } },
    hide() { if (el) el.style.opacity = '0'; hideAt = 0; }
  };
}

/** Diretor: escolhe a fala certa para a situação, sem repetir e sem metralhar o jogador. */
export function createTauntDirector(lines, { gap = 5.5, perKind = 11, rand = Math.random } = {}) {
  let clock = 0, last = -1e9; const lastKind = {}, lastText = {};
  return {
    tick(dt) { clock += dt; },
    /** devolve a fala (string) ou null quando ainda é cedo; força=true ignora o intervalo global (fúria, fim) */
    pick(kind, force = false) {
      const pool = lines[kind]; if (!pool || !pool.length) return null;
      if (!force && (clock - last < gap || clock - (lastKind[kind] ?? -1e9) < perKind)) return null;
      let text = pool[Math.floor(rand() * pool.length)]; if (pool.length > 1 && text === lastText[kind]) text = pool[(pool.indexOf(text) + 1) % pool.length];
      last = clock; lastKind[kind] = clock; lastText[kind] = text; return text;
    },
    get clock() { return clock; }
  };
}
