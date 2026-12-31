/**
 * Mod 395 — falas curtas de chefe DURANTE a luta (sem pausar o combate).
 * Cada situação tem várias falas, nunca repete a última, respeita um intervalo global e um por situação, e some sozinha.
 * O texto aparece como legenda discreta acima dos botões; nenhuma fala trava controle, câmera ou tempo.
 */
export const VHAZRAEL_TAUNTS = Object.freeze({
  volta: ['Voltou? Deus tem quantos de você?', 'Já te matei antes. Eu não canso.', 'Outra vez? Traz as asas da próxima.'],
  start: ['Eu te matei com um golpe. Quer ver de novo?', 'Sem asas você não é nada.'],
  dodge: ['Correr só adia.', 'Pode fugir. A porta está trancada.', 'Uma hora você cansa.'],
  heroHit: ['Você acertou. Não vai se repetir.', 'Isso foi sorte.', 'Vai pagar por esse.'],
  block: ['Fraco.', 'Eu vi esse chegando.', 'É só isso?'],
  hurtHero: ['Fica no chão.', 'Dói, não é? Anjo também sangra.'],
  heroLow: ['Cadê o seu Deus agora?', 'Você vai morrer aqui. Outra vez.'],
  repeat: ['Você só sabe esse?', 'Já decorei esse golpe.'],
  fury: ['Chega! Ninguém tira nada de mim!', 'Agora eu vou te partir no meio!'],
  nearDeath: ['Não… é meu! Tudo aqui é meu!', 'Ganância! Me dá mais poder!']
});

/** Mod 499: o comandante que perdeu uma guerra. Provoca e não aceita apanhar; nunca se arrepende. */
export const VORGAZHEK_TAUNTS = Object.freeze({
  volta: ['Voltou para morrer de novo? Gostei.', 'Perdeu duas batalhas. Eu perdi uma só.', 'Você de novo. A lava já te conhece.'],
  start: ['Ajoelha. Eu só peço uma vez.', 'O fogo está com fome. Serve você.'],
  dodge: ['Foge, covarde!', 'Correr não ganha guerra.', 'Para quieto!'],
  heroHit: ['Só isso?', 'Já apanhei de exército inteiro.', 'Você me arranhou. Parabéns.'],
  block: ['Que golpe fraco.', 'Eu li esse golpe antes de você.', 'Tenta outra vez.'],
  hurtHero: ['Sentiu? Isso é força.', 'É assim que se luta!'],
  heroLow: ['Já está caindo? Que pena.', 'Vou jogar você no fogo eu mesmo.'],
  repeat: ['De novo isso?', 'Só sabe esse golpe?'],
  fury: ['Eu não perco de novo!', 'Ninguém vai rir de mim outra vez!'],
  nearDeath: ['Não… de novo não!', 'Ganância! Me dá mais força!']
});
/** Mod 500: o carrasco. Calmo, conta o que os outros ainda têm para viver; só perde a calma quando a morte chega nele. */
export const ZARKHAEL_TAUNTS = Object.freeze({
  volta: ['De volta. A guilhotina ainda está quente.', 'Pouca gente eu executo duas vezes.', 'Ainda sobrou ano em você? Me dá.'],
  start: ['Quantos anos você ainda tem? Vou descobrir.', 'Ajoelha. É mais rápido.'],
  dodge: ['Todo condenado corre.', 'Correr só cansa.', 'Eu tenho tempo. Tenho o de todo mundo.'],
  heroHit: ['Isso me custou um ano. Eu tenho milhares.', 'Essa mão… quem te deu isso?', 'Você acertou. E daí?'],
  block: ['O gelo segura.', 'Já pararam golpe melhor que esse.', 'Nem rachou.'],
  hurtHero: ['Menos dez anos para você.', 'Esfria primeiro na ponta dos dedos.'],
  heroLow: ['Está no fim. Eu reconheço essa cara.', 'Falta pouco. Fica parado.'],
  repeat: ['Eu matei gente a vida toda. Sei ver repetição.', 'Mesmo golpe, mesmo erro.'],
  fury: ['Para! Esses anos são meus!', 'Eu não vou para aquele cemitério!'],
  nearDeath: ['Não… eu ainda tenho tempo. Eu tenho tempo!', 'Espera. Me dá só mais um dia.']
});
/** VÉRAXION, o juiz (Mod 507): fala dando ordem, como quem lê sentença; perde a calma quando a palavra dele não vale. */
export const VERAXION_TAUNTS = Object.freeze({
  volta: ['Réu que volta recebe pena dobrada.', 'Você já foi condenado. Veio recorrer?', 'O mesmo réu. A mesma sentença.'],
  start: ['Eu declaro aberta a sessão.', 'A sentença já está escrita.'],
  dodge: ['Eu mandei ficar parado!', 'Fugir também é crime.', 'Réu que corre é réu culpado.'],
  heroHit: ['Isso vai para o seu processo.', 'Bater no juiz dobra a pena.', 'Você me cortou? A mim?'],
  block: ['Negado.', 'Recurso recusado.', 'Isso não vale aqui.'],
  hurtHero: ['Culpado.', 'Eu falei que ia doer. Doeu.'],
  heroLow: ['Ajoelhe. É uma ordem.', 'Assine, e eu paro agora.'],
  repeat: ['Esse golpe eu já julguei.', 'De novo? Você não tem outra defesa?'],
  fury: ['Eu sou a lei! Eu!', 'Ninguém sai daqui sem a minha palavra!'],
  nearDeath: ['Pare. Eu mandei parar! Por que você não para?', 'A minha palavra… ainda vale…']
});
/** A Ganância (Mod 449, N3): fala com carinho, como quem cuida. O que assusta é que ela acredita no que diz. Forma 1 e formas 2–3. */
export const GREED_TAUNTS = Object.freeze({
  start: ['Quanto você acha que vale? Eu já fiz a conta.', 'Tudo aqui dentro é meu. Você também.'],
  dodge: ['Corre, corre. A sala é minha.', 'Ficar fugindo também custa.', 'Você cansa. Eu não.'],
  heroHit: ['Isso era meu!', 'Você vai pagar por esse golpe.', 'Quem te ensinou a mexer no que é dos outros?'],
  block: ['O que é meu ninguém tira.', 'Bate mais forte. Assim não vale nada.', 'Não. Isso fica comigo.'],
  hurtHero: ['Primeira parcela.', 'Dói? Tem mais.'],
  heroLow: ['Desiste. Eu deixo a menina viver mais um pouco.', 'Já está acabando. O que sobrar de você eu guardo.'],
  repeat: ['De novo o mesmo golpe?', 'Esse eu já conheço. Traz outro.'],
  fury: ['Ninguém leva nada daqui!', 'Chega! Você já me custou demais!'],
  nearDeath: ['Não! Eu ainda não terminei de juntar!', 'Espera. Vamos conversar. Eu pago!']
});
export const GREED2_TAUNTS = Object.freeze({
  start: ['Olha quanta coisa eu tenho para gastar em você.', 'Agora eu pego com mais mãos.'],
  dodge: GREED_TAUNTS.dodge, heroHit: GREED_TAUNTS.heroHit, block: GREED_TAUNTS.block, hurtHero: GREED_TAUNTS.hurtHero,
  heroLow: ['Quando você cair, eu pego o mundo de volta.', 'Já está acabando. O que sobrar de você eu guardo.'],
  repeat: GREED_TAUNTS.repeat,
  fury: ['Este mundo inteiro é meu! Eu paguei por ele!', 'Devolve! Devolve tudo!'],
  nearDeath: ['Se eu cair, ela cai junto! Você ouviu?', 'Não pode acabar. Eu ainda quero mais!']
});
/** Mod 509: o que a Mira diz lutando na última forma (começo, meio e fim da vida da Ganância). */
export const MIRA_BARKS = Object.freeze(['Eu abro, você bate!', 'Não olha para mim. Olha para ela!', 'Está quase! Não para por minha causa!']);
/** Mod 558: depois do Coliseu o herói tem as asas de volta; a provocação sobre a falta delas sai. */
export function falasDaHora(lines, temAsas) {
  if (!temAsas) return lines;
  return Object.fromEntries(Object.entries(lines).map(([k, L]) => { const s = L.filter(t => !/\basas\b/i.test(t)); return [k, s.length ? s : L]; }));
}
/** Nome e falas de cada chefe que conversa durante a luta. */
export const BOSS_TALK = Object.freeze({
  vhazrael: Object.freeze({ name: 'VHAZRAEL', lines: VHAZRAEL_TAUNTS }),
  vorgazhek: Object.freeze({ name: 'VORGAZHEK', lines: VORGAZHEK_TAUNTS }),
  zarkhael: Object.freeze({ name: "ZAR'KHAEL", lines: ZARKHAEL_TAUNTS }),
  veraxion: Object.freeze({ name: 'VÉRAXION', lines: VERAXION_TAUNTS }),
  greedA: Object.freeze({ name: 'GANÂNCIA', lines: GREED_TAUNTS }),
  greedB: Object.freeze({ name: 'GANÂNCIA', lines: GREED2_TAUNTS })
});

export function createTauntLine(doc = globalThis.document) {
  let el = null, hideAt = 0, relogio = 0; const marca = on => { const b = doc && doc.body; if (b && b.classList) b.classList.toggle('fala-chefe', on); }; // Mod 559: a frase de ajuda espera a fala dele acabar
  const ensure = () => {
    if (el || !doc) return el; el = doc.createElement('div'); el.id = 'boss-taunt-mod395'; el.setAttribute('aria-live', 'polite');
    el.style.cssText = 'position:fixed;left:50%;bottom:28%;transform:translateX(-50%);max-width:min(78vw,560px);padding:6px 14px;' +
      'font:600 clamp(13px,2.1vw,17px)/1.35 Georgia,serif;color:#f6e6ff;text-align:center;letter-spacing:.01em;pointer-events:none;z-index:60;' +
      'background:linear-gradient(90deg,transparent,rgba(26,4,18,.72) 18%,rgba(26,4,18,.72) 82%,transparent);text-shadow:0 1px 2px #000,0 0 10px rgba(200,40,90,.55);' +
      'opacity:0;transition:opacity .18s ease';
    doc.body.appendChild(el); return el;
  };
  return {
    show(name, text, sec = 2.4, alto = false) { const e = ensure(); if (!e) return; e.style.bottom = alto ? '37%' : '28%'; /* Mod 466: acima do botão de interagir */ e.innerHTML = '<b style="color:#ff6b8a;font-size:.82em;letter-spacing:.12em">' + name + '</b><br>' + text; e.style.opacity = '1'; marca(true); hideAt = performance.now() + sec * 1000; clearTimeout(relogio); relogio = setTimeout(() => this.tick(), sec * 1000 + 40); /* Mod 561: na cena do poder o jogo não chama tick e a frase ficava presa */ },
    tick() { if (el && hideAt && performance.now() > hideAt) { el.style.opacity = '0'; hideAt = 0; marca(false); } },
    hide() { if (el) el.style.opacity = '0'; hideAt = 0; marca(false); }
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
