/**
 * Mod 500 — a noite na estalagem (Ato III). Regras puras, sem three.js (tests/ato3-mod500.test.mjs).
 *
 * Pesquisa: ondas pedem apresentação, escalada, um respiro no meio e um clímax; o respiro só vale se der uma decisão curta; e cada
 * onda precisa fazer uma pergunta nova, não só ter mais vida. Missão de defesa cansa quando a defesa não importa: aqui os
 * demônios vão mesmo na porta, e o fogo e as tábuas mudam o resultado.
 *
 *  - A PORTA tem vida. Um demônio por vez (dois na última onda) larga o herói e bate nela.
 *  - Os três BRASEIROS queimam quem chega perto. O fogo apaga no fim de cada onda e acender custa óleo.
 *  - Entre as ondas há uma FOLGA curta: pregar tábuas, reacender, ou chamar a próxima onda na porta.
 *  - Porta quebrada ou herói caído: a onda recomeça como estava quando começou.
 */
export const CERCO = Object.freeze({
  porta: 100, folga: 40, tabua: 20, tabuaTempo: 1.1, golpe: 1.5 /* Mod 561: a tropa do Ato III dobrou de vida no 559 e a porta caía em 50 s */, alivio: .25, alcance: 2.6,
  fogoRaio: 5.2, fogoDano: .035, fogoPasso: 1, oleoBjorn: 3, oleoEskil: 3, oleoCama: 2, custo: 1
});

/** Cada onda: quem vem, de onde (u leste, v ao longo da rua; coordenadas da vila), a hora no céu e o que ela pergunta. */
export const ONDAS = Object.freeze([
  { hora: 21, nome: 'OS PRIMEIROS', pergunta: 'Aprender: eles vão na porta', foes: [['e3', 27, -10], ['e3', 23, -11.5], ['e3', 23, -8.6]], porta: 1,
    aviso: 'Eles vêm da gruta. Não deixe chegarem na porta!' },
  { hora: 23.4, nome: 'PELOS DOIS LADOS', pergunta: 'Escolher um lado', foes: [['e3', -1, -31], ['e3', 1.5, -33], ['e3', 1, 31], ['e3', -1.5, 33]], porta: 1,
    aviso: 'Vêm dos dois lados da rua! Use o fogo para segurar um deles.' },
  { hora: 2, nome: 'OS ACORRENTADOS', pergunta: 'Salvar gente ou guardar a porta', foes: [['e3', -20, 2], ['e3', -20, -3], ['e3', -18, 5]], porta: 1, presos: true,
    aviso: 'Eles pegaram três moradores! Solte todo mundo antes de amanhecer.' },
  { hora: 4.6, nome: 'O CAPATAZ', pergunta: 'Um forte na frente, dois na porta', foes: [['e3boss', 0, -29], ['e3', -4, -31], ['e3', 4, -31]], porta: 2,
    aviso: 'O Capataz do Gelo veio derrubar a porta ele mesmo.' }
].map(Object.freeze));

/** Os três braseiros em volta da praça (u, v). */
export const BRASEIROS = Object.freeze([[3.5, -6.5], [3.5, 5.5], [-9, 1.5]].map(([u, v]) => Object.freeze({ u, v })));

/** Limpa o que veio do jogo salvo. */
export function leCerco(v) {
  const n = (x, min, max, d) => Number.isFinite(+x) ? Math.max(min, Math.min(max, +x)) : d;
  const o = v && typeof v === 'object' ? v : {};
  return { oleo: Math.round(n(o.oleo, 0, 12, 0)), porta: Math.max(20, n(o.porta, 0, CERCO.porta, CERCO.porta)), bjorn: o.bjorn ? 1 : 0, eskil: o.eskil ? 1 : 0, cama: o.cama ? 1 : 0,
    fogo: [0, 1, 2].map(i => Array.isArray(o.fogo) && o.fogo[i] ? 1 : 0) };
}

/** Estado da noite. fase: 'antes' (acendendo o fogo) · 'luta' · 'folga' · 'fim'. */
export function criaCerco(salvo) {
  const s = leCerco(salvo), c = { ...s, onda: 0, fase: 'antes', resta: 0, porta0: s.porta, oleo0: s.oleo, fogo0: s.fogo.slice(), passo: 0, falhas: 0 };
  Object.defineProperty(c, 'acesos', { get: () => c.fogo.filter(Boolean).length });
  return Object.assign(c, {
    ganhaOleo(n) { c.oleo = Math.min(12, c.oleo + n); return c.oleo; },
    acende(i) { if (c.fase === 'fim' || c.fogo[i] || c.oleo < CERCO.custo) return false; c.oleo -= CERCO.custo; c.fogo[i] = 1; return true; },
    prega() { if (c.fase !== 'folga' || c.porta >= CERCO.porta) return false; c.porta = Math.min(CERCO.porta, c.porta + CERCO.tabua); return true; },
    /** Guarda como a onda começou, para recomeçar dela. */
    comeca(onda) { c.onda = onda; c.fase = 'luta'; c.passo = 0; c.porta0 = c.porta; c.oleo0 = c.oleo; c.fogo0 = c.fogo.slice(); },
    /** Quem perde a mesma onda volta com a porta inteira, e cada queda deixa a batida 25% mais fraca (até metade). */
    recomeca() { c.falhas++; c.fase = 'folga'; c.resta = CERCO.folga; c.porta = CERCO.porta; c.oleo = c.oleo0; c.fogo = c.fogo0.slice(); },
    bate(dano = CERCO.golpe) { if (c.fase !== 'luta') return c.porta; c.porta = Math.max(0, c.porta - dano * Math.max(.5, 1 - c.falhas * CERCO.alivio)); return c.porta; },
    vence() { c.falhas = 0; c.fogo = [0, 0, 0]; if (c.onda >= ONDAS.length - 1) { c.fase = 'fim'; return 'fim'; } c.onda++; c.fase = 'folga'; c.resta = CERCO.folga; return 'folga'; },
    /** Devolve true quando a folga acaba. */
    tick(dt) { if (c.fase !== 'folga') return false; c.resta = Math.max(0, c.resta - dt); return c.resta === 0; },
    /** Marca o próximo segundo de queimadura do fogo. */
    queima(dt) { c.passo += dt; if (c.passo < CERCO.fogoPasso) return false; c.passo -= CERCO.fogoPasso; return true; },
    salva() { return { oleo: c.oleo, porta: Math.round(c.porta), bjorn: c.bjorn, eskil: c.eskil, cama: c.cama, fogo: c.fogo.slice() }; }
  });
}
/** Quais demônios vão na porta: os mais perto dela que não estão brigando com o herói. vagas = quantos por vez. O chefe nunca vai. */
export function escolheBatedores(foes, porta, heroi, vagas, atuais = []) {
  const livres = foes.filter(f => f.alive && !f.boss && !f.apanhou && (atuais.includes(f.id) || Math.hypot(f.x - heroi.x, f.z - heroi.z) > 3.4));
  return livres.sort((a, b) => (atuais.includes(b.id) - atuais.includes(a.id)) || Math.hypot(a.x - porta.x, a.z - porta.z) - Math.hypot(b.x - porta.x, b.z - porta.z)).slice(0, vagas).map(f => f.id);
}
/** O texto do objetivo durante a noite. */
export function objetivoCerco(c) {
  if (c.fase === 'luta') return ONDAS[c.onda].presos ? null : 'Não deixe os demônios quebrarem a porta da estalagem';
  if (c.fase === 'folga') return c.porta < CERCO.porta ? (c.acesos < 3 && c.oleo > 0 ? 'Pregue tábuas na porta e acenda o fogo de novo' : 'Pregue tábuas na porta antes da próxima onda') : c.acesos < 3 && c.oleo > 0 ? 'Acenda o fogo de novo antes da próxima onda' : 'Tudo pronto. Chame a próxima onda na porta';
  return null;
}
