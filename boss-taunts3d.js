/**
 * Mod 395 — falas curtas de chefe DURANTE a luta (sem pausar o combate).
 * Cada situação tem várias falas, nunca repete a última, respeita um intervalo global e um por situação, e some sozinha.
 * O texto aparece como legenda discreta acima dos botões; nenhuma fala trava controle, câmera ou tempo.
 */
export const VHAZRAEL_TAUNTS = Object.freeze({
  start: ['Mais um que o céu mandou sozinho.', 'Ajoelhe. Ou corra. Termina igual.'],
  dodge: ['Rápido. Por enquanto.', 'Fuja. Eu gosto da caça.', 'Vai cansar antes de mim.'],
  heroHit: ['Isso foi sorte.', 'Um arranhão. Continue.', 'Enfim, um golpe de verdade.'],
  block: ['Previsível.', 'Você bate como quem pede licença.', 'Já vi esse golpe. Três vezes.'],
  hurtHero: ['Levante. Ainda não terminei.', 'Sentiu o peso agora?'],
  heroLow: ['Seu anjo não vai descer por você.', 'Respire. Vai ser rápido.'],
  repeat: ['De novo a mesma coisa?', 'Mude alguma coisa. Por favor.'],
  fury: ['Chega de brincar.', 'O abismo tem fome. E eu sou a boca dele.'],
  nearDeath: ['Não… não para alguém como você.', 'Isso não muda nada. Outro virá.']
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
