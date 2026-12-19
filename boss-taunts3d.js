/**
 * Mod 395 — falas curtas de chefe DURANTE a luta (sem pausar o combate).
 * Cada situação tem várias falas, nunca repete a última, respeita um intervalo global e um por situação, e some sozinha.
 * O texto aparece como legenda discreta acima dos botões; nenhuma fala trava controle, câmera ou tempo.
 */
export const VHAZRAEL_TAUNTS = Object.freeze({
  start: ['Última chance de ir embora.', 'Você também cresceu comendo do meu pão.'],
  dodge: ['Correr não diminui a dívida.', 'Pode correr. Eu espero.', 'Uma hora você cansa.'],
  heroHit: ['Esse doeu. Vou anotar.', 'Faz tempo que ninguém me acerta.', 'Você bate como quem tem fome.'],
  block: ['Esse eu vi chegando.', 'De novo pelo mesmo lado?', 'Não foi dessa vez.'],
  hurtHero: ['Fica no chão. É melhor pra você.', 'Eu não queria ter que fazer isso.'],
  heroLow: ['Cadê o seu anjo agora?', 'Desiste. Sua irmã já tá longe.'],
  repeat: ['Você só sabe esse?', 'Já decorei esse golpe.'],
  fury: ['Chega! Eu não volto a passar fome!', 'Agora eu cobro tudo. De todo mundo.'],
  nearDeath: ['Não… se eu cair, quem dá comida pra eles?', 'Espera. Eu ainda não terminei de pagar…']
});

/** Mod 447 (N3): o Arauto sabe o nome de quem devia ter morrido; fala baixo, cansado, e só perde a calma pela Isaura. */
export const VORGAZHEK_TAUNTS = Object.freeze({
  start: ['O seu nome tá no meu livro, rapaz.', 'Ninguém vai embora daqui. Nem você.'],
  dodge: ['Você corre igual a quem quer viver.', 'Fugir cansa. Eu sei bem.', 'Ainda escuto o seu coração.'],
  heroHit: ['Doeu. Fazia trinta anos que nada doía.', 'Bate. Eu já passei por pior.', 'Era pra eu cair com isso?'],
  block: ['Não. Ainda não.', 'Esse eu ouvi chegando.', 'Para com isso. Por favor.'],
  hurtHero: ['Fica sentado. Todo mundo aqui fica.', 'Eu paro se você for embora.'],
  heroLow: ['O seu coração tá devagar. Eu conheço esse som.', 'Se você cair, quem busca a menina?'],
  repeat: ['De novo isso?', 'Você bate sempre no mesmo compasso.'],
  fury: ['Deixa ela em paz! Deixa ela na janela!', 'Você não vai tocar aquele sino!'],
  nearDeath: ['O fogo… eu não tô conseguindo segurar o fogo.', 'Isaura… me perdoa.']
});
/** Mod 447 (N3): o vigia do sol trata o herói como visita; acredita que está protegendo todo mundo. */
export const ZARKHAEL_TAUNTS = Object.freeze({
  start: ['Fala baixo. Você vai acordar eles.', 'Ainda dá tempo de ajoelhar com os outros.'],
  dodge: ['Cuidado, tá escorregando.', 'Você tem pressa. Eu tenho a noite toda.', 'Corre. Aqui a manhã não chega.'],
  heroHit: ['Você bate quente. Isso derrete.', 'Essa mão… tira ela de perto do gelo.', 'Eu também já fui teimoso assim.'],
  block: ['Frio segura qualquer coisa.', 'Não passa, rapaz.', 'Esse gelo tem cem anos.'],
  hurtHero: ['Para de lutar. Lá na escada não dói.', 'Viu? É o dia que machuca.'],
  heroLow: ['Você tá tremendo. Deixa a noite te cobrir.', 'Dorme. A sua irmã ia querer que você descansasse.'],
  repeat: ['Cem anos olhando a mesma estrada. Eu reparo em repetição.', 'Esse golpe de novo?'],
  fury: ['Não vira esse espelho! Você não viu o que eu vi!', 'Eram crianças! Eu não ia deixar chegar nelas!'],
  nearDeath: ['Tá clareando… não, não, ainda não.', 'Ragnhild… segura a minha mão.']
});
/** VÉRAXION, o carteiro-mor (Mod 448, N3): educado como quem atende no balcão; perde a calma quando mexem nas cartas. */
export const VERAXION_TAUNTS = Object.freeze({
  start: ['Cuidado com as pilhas. Isso aí é a vida dos outros.', 'Eu não queria fazer isto, menino.'],
  dodge: ['Você corre feito estafeta novo.', 'Todo mundo tem tanta pressa de sofrer.', 'Fugir da notícia não muda a notícia.'],
  heroHit: ['Ai. Você está zangado com quem, menino?', 'Olhe o que você fez com o maço da letra F.', 'Sua irmã também não tinha paciência.'],
  block: ['Balcão fechado. Volte amanhã.', 'Nada passa por aqui sem selo.', 'Destinatário ausente.'],
  hurtHero: ['Viu? Saber das coisas dói assim, todo dia.', 'Sente um pouco. Eu busco água depois.'],
  heroLow: ['Fique. Eu guardo você junto da carta dela.', 'Não precisa ler mais nada, menino. Descanse.'],
  repeat: ['Esse golpe eu já li.', 'Você está se repetindo.'],
  fury: ['Larga isso! Você não sabe o que está escrito aí!', 'Eu carreguei tudo sozinho! Para ninguém chorar!'],
  nearDeath: ['Dona Firmina… hoje veio. Hoje veio carta.', 'A mala está tão pesada…']
});
/** Nome e falas de cada chefe que conversa durante a luta. */
export const BOSS_TALK = Object.freeze({
  vhazrael: Object.freeze({ name: 'VHAZRAEL', lines: VHAZRAEL_TAUNTS }),
  vorgazhek: Object.freeze({ name: 'VORGAZHEK', lines: VORGAZHEK_TAUNTS }),
  zarkhael: Object.freeze({ name: "ZAR'KHAEL", lines: ZARKHAEL_TAUNTS }),
  veraxion: Object.freeze({ name: 'VÉRAXION', lines: VERAXION_TAUNTS })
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
